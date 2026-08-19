const express = require('express');
const { MotherProfile, RiskLog, User } = require('../models');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('doctor'));

router.get('/dashboard', async (req, res) => {
  const mothers = await MotherProfile.find({ assignedDoctorId: req.user.userId }).populate('userId', 'name');
  const latestRisks = await RiskLog.find({ motherId: { $in: mothers.map(m => m._id) } }).sort({ createdAt: -1 });
  const latestByMother = {};
  for (const r of latestRisks) if (!latestByMother[r.motherId]) latestByMother[r.motherId] = r;

  const list = mothers.map(m => ({
    _id: m._id, name: m.userId?.name, pregnancyWeek: m.pregnancyWeek, region: m.region,
    riskStatus: latestByMother[m._id]?.status || 'assessment_pending'
  }));

  const stats = {
    urgent: list.filter(m => m.riskStatus === 'urgent').length,
    needsReview: list.filter(m => m.riskStatus === 'needs_attention').length,
    stable: list.filter(m => m.riskStatus === 'stable').length
  };

  // Sort urgent-first for the prioritized view
  list.sort((a, b) => {
    const order = { urgent: 0, needs_attention: 1, assessment_pending: 2, stable: 3 };
    return order[a.riskStatus] - order[b.riskStatus];
  });

  res.json({ stats, mothers: list });
});

router.get('/mothers', async (req, res) => {
  const mothers = await MotherProfile.find({ assignedDoctorId: req.user.userId }).populate('userId', 'name');
  const latestRisks = await RiskLog.find({ motherId: { $in: mothers.map(m => m._id) } }).sort({ createdAt: -1 });
  const latestByMother = {};
  for (const r of latestRisks) if (!latestByMother[r.motherId]) latestByMother[r.motherId] = r;

  res.json(mothers.map(m => ({
    _id: m._id, name: m.userId?.name, pregnancyWeek: m.pregnancyWeek, region: m.region,
    assignedNurseId: m.assignedNurseId,
    riskStatus: latestByMother[m._id]?.status || 'assessment_pending'
  })));
});

router.get('/mothers/:id', async (req, res) => {
  const profile = await MotherProfile.findById(req.params.id).populate('userId', 'name');
  if (!profile || String(profile.assignedDoctorId) !== String(req.user.userId)) {
    return res.status(404).json({ message: 'Mother not found under your care.' });
  }
  const risk = await RiskLog.findOne({ motherId: profile._id }).sort({ createdAt: -1 });
  const nurse = profile.assignedNurseId ? await User.findById(profile.assignedNurseId) : null;

  res.json({
    profile: {
      name: profile.userId?.name, pregnancyWeek: profile.pregnancyWeek, region: profile.region,
      assignedNurseId: profile.assignedNurseId
    },
    risk,
    silentFlags: risk?.silentFlags || [],
    assignedNurseName: nurse?.name
  });
});

router.get('/available-nurses', async (req, res) => {
  const nurses = await User.find({ role: 'nurse', status: 'active' });
  res.json(nurses.map(n => ({ _id: n._id, name: n.name, region: n.region })));
});

// Core: assign a nurse to a mother — activates her Nurse Visit capability (Section 5b/5c)
router.put('/assign-nurse', async (req, res) => {
  const { motherId, nurseId } = req.body;
  const profile = await MotherProfile.findById(motherId);
  if (!profile || String(profile.assignedDoctorId) !== String(req.user.userId)) {
    return res.status(403).json({ message: 'You can only assign nurses to your own mothers.' });
  }

  const nurse = await User.findOne({ _id: nurseId, role: 'nurse' });
  if (!nurse) return res.status(404).json({ message: 'Nurse not found.' });

  profile.assignedNurseId = nurseId;
  profile.nurseVisitActive = true; // the ONLY place this flips to true
  await profile.save();

  res.json({ message: 'Nurse assigned.', profile });
});

module.exports = router;
