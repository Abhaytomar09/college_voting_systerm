const express = require('express');
const { body, validationResult } = require('express-validator');
const Campaign = require('../models/Campaign');
const Candidate = require('../models/Candidate');
const { auth, candidateAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/campaigns
// @desc    Create a new campaign
router.post('/', auth, [
  body('candidateId').notEmpty().withMessage('Candidate ID is required'),
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 50, max: 5000 }).withMessage('Description must be between 50 and 5000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { candidateId, title, description, images, videos, socialLinks } = req.body;

    // Verify candidate exists and belongs to user
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    if (candidate.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (candidate.status !== 'approved') {
      return res.status(400).json({ message: 'Candidate must be approved before creating campaigns' });
    }

    const campaign = new Campaign({
      candidateId,
      electionId: candidate.electionId,
      title,
      description,
      images: images || [],
      videos: videos || [],
      socialLinks: socialLinks || {}
    });

    await campaign.save();
    await campaign.populate('candidateId', 'userId position');

    res.status(201).json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/campaigns
// @desc    Get all campaigns
router.get('/', async (req, res) => {
  try {
    const { electionId, candidateId } = req.query;
    const query = {};

    if (electionId) query.electionId = electionId;
    if (candidateId) query.candidateId = candidateId;

    const campaigns = await Campaign.find(query)
      .populate({
        path: 'candidateId',
        populate: {
          path: 'userId',
          select: 'name email studentId department year'
        }
      })
      .populate('electionId', 'title')
      .sort({ createdAt: -1 });

    res.json(campaigns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/campaigns/:id
// @desc    Get campaign by ID
router.get('/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate({
        path: 'candidateId',
        populate: {
          path: 'userId',
          select: 'name email studentId department year'
        }
      })
      .populate('electionId', 'title positions');

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    // Increment views
    campaign.views += 1;
    await campaign.save();

    res.json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/campaigns/:id
// @desc    Update campaign
router.put('/:id', auth, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    const candidate = await Candidate.findById(campaign.candidateId);
    if (candidate.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { title, description, images, videos, socialLinks } = req.body;

    if (title) campaign.title = title;
    if (description) campaign.description = description;
    if (images) campaign.images = images;
    if (videos) campaign.videos = videos;
    if (socialLinks) campaign.socialLinks = { ...campaign.socialLinks, ...socialLinks };

    await campaign.save();

    res.json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/campaigns/:id
// @desc    Delete campaign
router.delete('/:id', auth, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    const candidate = await Candidate.findById(campaign.candidateId);
    if (candidate.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await campaign.deleteOne();

    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/campaigns/:id/like
// @desc    Like/Unlike campaign
router.post('/:id/like', auth, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    const userId = req.user.id;
    const isLiked = campaign.likes.includes(userId);

    if (isLiked) {
      campaign.likes = campaign.likes.filter(id => id.toString() !== userId.toString());
    } else {
      campaign.likes.push(userId);
    }

    await campaign.save();

    res.json({ liked: !isLiked, likesCount: campaign.likes.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
