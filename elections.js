const express = require('express');
const { body, validationResult } = require('express-validator');
const Election = require('../models/Election');
const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/elections
// @desc    Create a new election (Admin only)
router.post('/', auth, adminAuth, [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be between 20 and 2000 characters'),
  body('positions').isArray({ min: 1 }).withMessage('At least one position is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('registrationStartDate').isISO8601().withMessage('Valid registration start date is required'),
  body('registrationEndDate').isISO8601().withMessage('Valid registration end date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      positions,
      startDate,
      endDate,
      registrationStartDate,
      registrationEndDate,
      allowedDepartments,
      allowedYears
    } = req.body;

    // Validate dates
    if (new Date(registrationEndDate) >= new Date(startDate)) {
      return res.status(400).json({ message: 'Registration must end before voting starts' });
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: 'Start date must be before end date' });
    }

    const election = new Election({
      title,
      description,
      positions,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      registrationStartDate: new Date(registrationStartDate),
      registrationEndDate: new Date(registrationEndDate),
      allowedDepartments: allowedDepartments || [],
      allowedYears: allowedYears || [],
      createdBy: req.user.id,
      status: 'draft'
    });

    await election.save();

    res.status(201).json(election);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/elections
// @desc    Get all elections
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};

    if (status) query.status = status;

    const elections = await Election.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(elections);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/elections/active
// @desc    Get active elections
router.get('/active', async (req, res) => {
  try {
    const now = new Date();
    const elections = await Election.find({
      status: { $in: ['registration', 'voting'] },
      startDate: { $lte: now },
      endDate: { $gte: now }
    })
      .populate('createdBy', 'name email')
      .sort({ startDate: 1 });

    res.json(elections);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/elections/:id
// @desc    Get election by ID
router.get('/:id', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    res.json(election);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/elections/:id
// @desc    Update election (Admin only)
router.put('/:id', auth, adminAuth, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    const {
      title,
      description,
      positions,
      startDate,
      endDate,
      registrationStartDate,
      registrationEndDate,
      status,
      allowedDepartments,
      allowedYears
    } = req.body;

    if (title) election.title = title;
    if (description) election.description = description;
    if (positions) election.positions = positions;
    if (startDate) election.startDate = new Date(startDate);
    if (endDate) election.endDate = new Date(endDate);
    if (registrationStartDate) election.registrationStartDate = new Date(registrationStartDate);
    if (registrationEndDate) election.registrationEndDate = new Date(registrationEndDate);
    if (status) election.status = status;
    if (allowedDepartments) election.allowedDepartments = allowedDepartments;
    if (allowedYears) election.allowedYears = allowedYears;

    await election.save();

    res.json(election);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/elections/:id
// @desc    Delete election (Admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    await election.deleteOne();

    res.json({ message: 'Election deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/elections/:id/results
// @desc    Get election results
router.get('/:id/results', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    if (!election.resultsPublished && req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Results not yet published' });
    }

    const candidates = await Candidate.find({
      electionId: election._id,
      status: 'approved'
    }).populate('userId', 'name email studentId department year');

    const votes = await Vote.find({ electionId: election._id });

    // Calculate results by position
    const results = election.positions.map(position => {
      const positionCandidates = candidates.filter(c => c.position === position);
      const positionVotes = votes.filter(v => v.position === position);
      const positionResults = positionCandidates.map(candidate => {
        const voteCount = positionVotes.filter(v => 
          v.candidateId.toString() === candidate._id.toString()
        ).length;

        return {
          candidate: {
            id: candidate._id,
            name: candidate.userId.name,
            studentId: candidate.userId.studentId,
            department: candidate.userId.department,
            bio: candidate.bio,
            manifesto: candidate.manifesto
          },
          voteCount,
          percentage: positionVotes.length > 0 ? ((voteCount / positionVotes.length) * 100).toFixed(2) : 0
        };
      }).sort((a, b) => b.voteCount - a.voteCount);

      return {
        position,
        candidates: positionResults,
        totalVotes: positionVotes.length
      };
    });

    res.json({
      election: {
        id: election._id,
        title: election.title,
        totalVotes: votes.length,
        totalVoters: election.totalVoters
      },
      results
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
