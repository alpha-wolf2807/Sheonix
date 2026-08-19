const express = require('express');
const { MotherProfile, RiskLog } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/latest', async (req, res) => {
  let motherId = req.query.motherId;
  if (req.user.role === 'mother') {
    const profile = await MotherProfile.findOne({ userId: req.user.userId });
    motherId = profile?._id;
  }
  if (!motherId) return res.status(400).json({ message: 'motherId required.' });

  const latest = await RiskLog.findOne({ motherId }).sort({ createdAt: -1 });
  if (!latest) return res.json({ status: 'assessment_pending', calibratedScore: null, factorBreakdown: {} });
  res.json(latest);
});

router.get('/history/:motherId', async (req, res) => {
  const logs = await RiskLog.find({ motherId: req.params.motherId }).sort({ createdAt: -1 }).limit(20);
  res.json(logs);
});

module.exports = router;
