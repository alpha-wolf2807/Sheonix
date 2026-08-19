const express = require('express');
const bcrypt = require('bcryptjs');
const { User, Hospital, MotherProfile, RiskLog, Emergency, SchemeConfig, VoiceQA, VoiceLog, VisitAssignment } = require('../models');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('admin'));

// Admin creates Hospital accounts — top of the hierarchy (Section 5a)
router.post('/hospitals', async (req, res) => {
  const { name, phone, email, password, region } = req.body;

  const existing = await User.findOne({ phone });
  if (existing) return res.status(409).json({ message: 'An account with this phone number already exists.' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    role: 'hospital', name, phone, email, passwordHash, region, status: 'active', createdBy: 'admin'
  });

  const hospital = await Hospital.create({
    userId: user._id, name, region, createdByAdminId: req.user.userId
  });

  res.status(201).json({ message: 'Hospital created.', hospitalId: hospital._id });
});

router.get('/hospitals', async (req, res) => {
  const hospitals = await Hospital.find();
  const withCounts = await Promise.all(hospitals.map(async (h) => {
    const doctorCount = await User.countDocuments({ role: 'doctor', createdByHospitalId: h._id });
    const nurseCount = await User.countDocuments({ role: 'nurse', createdByHospitalId: h._id });
    return { ...h.toObject(), doctorCount, nurseCount };
  }));
  res.json(withCounts);
});

router.get('/pending-approvals', async (req, res) => {
  const pending = await User.find({ status: 'pending' }).select('name role region createdBy createdAt');
  res.json(pending);
});

router.put('/approve/:id', async (req, res) => {
  const { decision } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Account not found.' });

  if (decision === 'approve') {
    user.status = 'active';
    await user.save();
  } else {
    await User.findByIdAndDelete(req.params.id);
  }
  res.json({ message: `Account ${decision}d.` });
});

router.get('/dashboard-stats', async (req, res) => {
  const totalMothers = await MotherProfile.countDocuments();
  const latestRisks = await RiskLog.aggregate([
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$motherId', status: { $first: '$status' } } }
  ]);
  const stable = latestRisks.filter(r => r.status === 'stable').length;
  const needsAttention = latestRisks.filter(r => r.status === 'needs_attention').length;
  const urgent = latestRisks.filter(r => r.status === 'urgent').length;

  const activeEmergencies = await Emergency.countDocuments({ status: { $ne: 'closed' } });
  const pendingApprovals = await User.countDocuments({ status: 'pending' });
  const hospitals = await Hospital.countDocuments();
  const missedVisits = await VisitAssignment.countDocuments({ status: 'pending' });

  const closedEmergencies = await Emergency.find({ status: { $in: ['arrived', 'closed'] }, etaMinutes: { $ne: null } });
  const avgAmbulanceEta = closedEmergencies.length
    ? Math.round(closedEmergencies.reduce((s, e) => s + (e.etaMinutes || 0), 0) / closedEmergencies.length)
    : null;

  res.json({ totalMothers, stable, needsAttention, urgent, activeEmergencies, pendingApprovals, hospitals, missedVisits, avgAmbulanceEta });
});

router.get('/schemes', async (req, res) => {
  res.json(await SchemeConfig.find());
});

router.put('/schemes/:name', async (req, res) => {
  const scheme = await SchemeConfig.findOneAndUpdate({ schemeName: req.params.name }, { active: req.body.active }, { new: true });
  res.json(scheme);
});

router.get('/voice-qa', async (req, res) => {
  res.json(await VoiceQA.find().sort({ createdAt: -1 }));
});

router.post('/voice-qa', async (req, res) => {
  const qa = await VoiceQA.create(req.body);
  res.status(201).json(qa);
});

router.get('/voice-qa/unanswered', async (req, res) => {
  const unanswered = await VoiceLog.find({ matchedQAId: null }).sort({ createdAt: -1 }).limit(50);
  res.json(unanswered);
});

module.exports = router;
