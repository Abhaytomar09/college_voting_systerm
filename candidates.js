const express = require('express');
const { body, validationResult } = require('express-validator');
const Candidate = require('../models/Candidate');
const User = require('../models/User');
const Election = require('../models/Election');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/candidates/register
// @desc    Register as a candidate
router.post('/register', auth, [
  body('electionId').notEmpty().withMessage('Election ID is required'),
  body('position').trim().notEmpty().withMessage('Position is required'),
  body('bio').trim().isLength({ min: 50, max: 1000 }).withMessage('Bio must be between 50 and 1000 characters'),
  body('manifesto').trim().isLength({ min: 100, max: 5000 }).withMessage('Manifesto must be between 100 and 5000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { electionId, position, bio, manifesto } = req.body;

    // Check if election exists and registration is open
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    const now = new Date();
    if (now < election.registrationStartDate || now > election.registrationEndDate) {
      return res.status(400).json({ message: 'Candidate registration is not currently open' });
    }

    // Check if position is valid
    if (!election.positions.includes(position)) {
      return res.status(400).json({ message: 'Invalid position for this election' });
    }

    // Check if user is already a candidate for this election
    const existingCandidate = await Candidate.findOne({
      userId: req.user.id,
      electionId
    });

    if (existingCandidate) {
      return res.status(400).json({ message: 'You are already registered as a candidate for this election' });
    }

    // Update user role to candidate
    await User.findByIdAndUpdate(req.user.id, {
      role: 'candidate',
      registeredAsCandidate: true
    });

    // Create candidate
    const candidate = new Candidate({
      userId: req.user.id,
      electionId,
      position,
      bio,
      manifesto,
      status: 'pending'
    });

    await candidate.save();

    res.status(201).json({ message: 'Candidate registration successful. Awaiting admin approval.', candidate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/candidates
// @desc    Get all candidates (with filters)
router.get('/', async (req, res) => {
  try {
    const { electionId, position, status } = req.query;
    const query = {};

    if (electionId) query.electionId = electionId;
    if (position) query.position = position;
    if (status) query.status = status;

    const candidates = await Candidate.find(query)
      .populate('userId', 'name email studentId department year')
      .populate('electionId', 'title')
      .sort({ createdAt: -1 });

    res.json(candidates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/candidates/:id
// @desc    Get candidate by ID
router.get('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id)
      .populate('userId', 'name email studentId department year')
      .populate('electionId', 'title positions');

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/candidates/:id/approve
// @desc    Approve candidate (Admin only)
router.put('/:id/approve', auth, adminAuth, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    candidate.status = 'approved';
    candidate.approvedBy = req.user.id;
    candidate.approvedAt = new Date();

    await candidate.save();

    res.json({ message: 'Candidate approved successfully', candidate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/candidates/:id/reject
// @desc    Reject candidate (Admin only)
router.put('/:id/reject', auth, adminAuth, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    candidate.status = 'rejected';

    await candidate.save();

    res.json({ message: 'Candidate rejected', candidate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/candidates/election/:electionId
// @desc    Get candidates for a specific election
router.get('/election/:electionId', async (req, res) => {
  try {
    const candidates = await Candidate.find({
      electionId: req.params.electionId,
      status: 'approved'
    })
      .populate('userId', 'name email studentId department year')
      .sort({ position: 1, createdAt: 1 });

    res.json(candidates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
