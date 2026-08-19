const express = require('express');
const { VoiceQA, VoiceLog, MotherProfile } = require('../models');
const { protect } = require('../middleware/auth');
const { matchVoiceQuery } = require('../services/voiceMatch');

const router = express.Router();
router.use(protect);

router.post('/ask', async (req, res) => {
  const { transcript } = req.body;
  if (!transcript) return res.status(400).json({ message: 'transcript is required.' });

  const qaList = await VoiceQA.find({ active: true });
  const match = matchVoiceQuery(transcript, qaList);

  let motherId = null;
  if (req.user.role === 'mother') {
    const profile = await MotherProfile.findOne({ userId: req.user.userId });
    motherId = profile?._id;
  }

  if (match) {
    await VoiceLog.create({ motherId, transcript, matchedQAId: match.qa._id, matchedConfidence: match.confidence });
    return res.json({ answer: match.qa.answer, matchedQAId: match.qa._id });
  }

  await VoiceLog.create({ motherId, transcript, matchedQAId: null, matchedConfidence: 0 });
  res.json({ answer: "I don't have an answer for that yet — I'll make sure it gets added.", matchedQAId: null });
});

module.exports = router;
