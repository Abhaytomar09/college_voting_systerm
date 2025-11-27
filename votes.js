const express = require('express');
const { body, validationResult } = require('express-validator');
const Vote = require('../models/Vote');
const Election = require('../models/Election');
const Candidate = require('../models/Candidate');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/votes
// @desc    Cast a vote
router.post('/', auth, [
  body('electionId').notEmpty().withMessage('Election ID is required'),
  body('position').trim().notEmpty().withMessage('Position is required'),
  body('candidateId').notEmpty().withMessage('Candidate ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { electionId, position, candidateId } = req.body;

    // Check if election exists
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    // Check if election is in voting phase
    const now = new Date();
    if (election.status !== 'voting') {
      return res.status(400).json({ message: 'Voting is not currently open for this election' });
    }

    if (now < election.startDate || now > election.endDate) {
      return res.status(400).json({ message: 'Voting period has not started or has ended' });
    }

    // Check if user is eligible to vote
    if (election.allowedDepartments.length > 0 && !election.allowedDepartments.includes(req.user.department)) {
      return res.status(403).json({ message: 'You are not eligible to vote in this election' });
    }

    if (election.allowedYears.length > 0 && !election.allowedYears.includes(req.user.year)) {
      return res.status(403).json({ message: 'You are not eligible to vote in this election' });
    }

    // Check if candidate exists and is approved
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    if (candidate.electionId.toString() !== electionId) {
      return res.status(400).json({ message: 'Candidate does not belong to this election' });
    }

    if (candidate.position !== position) {
      return res.status(400).json({ message: 'Candidate position does not match' });
    }

    if (candidate.status !== 'approved') {
      return res.status(400).json({ message: 'Candidate is not approved' });
    }

    // Check if user has already voted for this position
    const existingVote = await Vote.findOne({
      voterId: req.user.id,
      electionId,
      position
    });

    if (existingVote) {
      return res.status(400).json({ message: 'You have already voted for this position' });
    }

    // Create vote
    const vote = new Vote({
      voterId: req.user.id,
      electionId,
      position,
      candidateId,
      ipAddress: req.ip
    });

    await vote.save();

    // Update candidate vote count
    candidate.voteCount += 1;
    await candidate.save();

    // Update election vote count
    election.totalVotes += 1;
    await election.save();

    // Mark user as voted if they've voted for all positions
    const totalPositions = election.positions.length;
    const userVotes = await Vote.countDocuments({
      voterId: req.user.id,
      electionId
    });

    if (userVotes >= totalPositions) {
      await User.findByIdAndUpdate(req.user.id, { hasVoted: true });
    }

    res.status(201).json({ message: 'Vote cast successfully', vote });
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already voted for this position' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/votes/my-votes
// @desc    Get current user's votes
router.get('/my-votes', auth, async (req, res) => {
  try {
    const votes = await Vote.find({ voterId: req.user.id })
      .populate('electionId', 'title')
      .populate({
        path: 'candidateId',
        populate: {
          path: 'userId',
          select: 'name studentId'
        }
      })
      .sort({ votedAt: -1 });

    res.json(votes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/votes/election/:electionId
// @desc    Get votes for a specific election (for statistics)
router.get('/election/:electionId', auth, async (req, res) => {
  try {
    const election = await Election.findById(req.params.electionId);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    // Only allow admins to see all votes
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const votes = await Vote.find({ electionId: req.params.electionId })
      .populate('voterId', 'name studentId')
      .populate({
        path: 'candidateId',
        populate: {
          path: 'userId',
          select: 'name studentId'
        }
      })
      .sort({ votedAt: -1 });

    res.json(votes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
