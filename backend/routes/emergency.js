const express = require('express');
const { MotherProfile, RiskLog, Emergency, User } = require('../models');
const { protect } = require('../middleware/auth');
const { determineRequiredCapabilities, rankCandidateHospitals } = require('../services/emergencyMatching');
const { sendSMS } = require('../services/smsService');

const router = express.Router();

const RATE_LIMIT_MINUTES = 5;

/**
 * Shared logic for every trigger channel: app, remote (token), remote_simulator,
 * sms_fallback. All funnel through here so the workflow is identical regardless
 * of how the signal arrived.
 */
async function triggerEmergency(motherId, triggeredVia) {
  const profile = await MotherProfile.findById(motherId);
  if (!profile) throw Object.assign(new Error('Mother profile not found.'), { status: 404 });

  const recentCutoff = new Date(Date.now() - RATE_LIMIT_MINUTES * 60 * 1000);
  const recent = await Emergency.findOne({ motherId: profile._id, createdAt: { $gte: recentCutoff } });
  if (recent) {
    throw Object.assign(new Error('An SOS was already sent in the last 5 minutes for this mother.'), { status: 429 });
  }

  const latestRisk = await RiskLog.findOne({ motherId: profile._id }).sort({ createdAt: -1 });
  const requiredCapabilities = determineRequiredCapabilities(latestRisk, 'obstetric');
  const candidateHospitals = await rankCandidateHospitals(requiredCapabilities, profile.region);

  const emergency = await Emergency.create({
    motherId: profile._id,
    triggeredVia,
    status: 'matching',
    requiredCapabilities,
    candidateHospitals,
    etaMinutes: candidateHospitals[0]?.etaMinutes,
    timeline: [{ event: 'triggered' }, { event: 'matching_started' }]
  });

  const notifyIds = [profile.assignedDoctorId, profile.assignedNurseId].filter(Boolean);
  const notifyUsers = await User.find({ _id: { $in: notifyIds } });
  for (const u of notifyUsers) {
    if (u.phone) await sendSMS(u.phone, 'SOS triggered for your assigned mother. Open Sheon to view details.', 'sos');
  }

  return emergency;
}

router.post('/trigger', protect, async (req, res) => {
  try {
    let motherId = req.body.motherId;
    if (req.user.role === 'mother') {
      const profile = await MotherProfile.findOne({ userId: req.user.userId });
      motherId = profile._id;
    }
    const emergency = await triggerEmergency(motherId, req.body.triggeredVia || 'app');
    res.status(201).json(emergency);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

router.get('/active', protect, async (req, res) => {
  const cases = await Emergency.find({ status: { $ne: 'closed' } }).sort({ createdAt: -1 }).populate({
    path: 'motherId',
    populate: { path: 'userId', select: 'name' }
  });
  res.json(cases.map(c => ({
    _id: c._id,
    motherName: c.motherId?.userId?.name || 'Mother',
    status: c.status,
    requiredCapabilities: c.requiredCapabilities,
    etaMinutes: c.etaMinutes
  })));
});

module.exports = { router, triggerEmergency };
