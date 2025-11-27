const express = require('express');
const Election = require('../models/Election');
const Candidate = require('../models/Candidate');
const Vote = require('../models/Vote');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Apply admin auth to all routes
router.use(auth);
router.use(adminAuth);

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCandidates = await Candidate.countDocuments();
    const totalElections = await Election.countDocuments();
    const totalVotes = await Vote.countDocuments();

    const pendingCandidates = await Candidate.countDocuments({ status: 'pending' });
    const activeElections = await Election.countDocuments({ status: { $in: ['registration', 'voting'] } });

    const recentElections = await Election.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('createdBy', 'name');

    const recentCandidates = await Candidate.find({ status: 'pending' })
      .populate('userId', 'name email studentId')
      .populate('electionId', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      statistics: {
        totalUsers,
        totalCandidates,
        totalElections,
        totalVotes,
        pendingCandidates,
        activeElections
      },
      recentElections,
      recentCandidates
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/elections/:id/status
// @desc    Update election status
router.put('/elections/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['draft', 'registration', 'voting', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const election = await Election.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    res.json(election);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/elections/:id/publish-results
// @desc    Publish election results
router.put('/elections/:id/publish-results', async (req, res) => {
  try {
    const election = await Election.findByIdAndUpdate(
      req.params.id,
      { resultsPublished: true },
      { new: true }
    );

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    res.json({ message: 'Results published successfully', election });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
