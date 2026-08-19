const express = require('express');
const { User, MotherProfile } = require('../models');
const { triggerEmergency } = require('./emergency');
const { requestVisitForMother } = require('./visits');

const router = express.Router();

async function resolveMotherByToken(token) {
  const user = await User.findOne({ remoteToken: token, role: 'mother' });
  if (!user) throw Object.assign(new Error('Invalid or expired Remote.'), { status: 404 });
  const profile = await MotherProfile.findOne({ userId: user._id });
  if (!profile) throw Object.assign(new Error('Mother profile not found.'), { status: 404 });
  return profile;
}

router.post('/:token/sos', async (req, res) => {
  try {
    const profile = await resolveMotherByToken(req.params.token);
    const emergency = await triggerEmergency(profile._id, 'remote');
    res.status(201).json({ ok: true, emergencyId: emergency._id });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

router.post('/:token/nurse-visit', async (req, res) => {
  try {
    const profile = await resolveMotherByToken(req.params.token);
    const visit = await requestVisitForMother(profile._id, 'remote');
    res.status(201).json({ ok: true, visitId: visit._id });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

module.exports = router;
