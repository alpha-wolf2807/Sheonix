const express = require('express');
const { MotherProfile, VisitAssignment, VisitReport, RiskLog, User } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { recalculateRisk } = require('../services/riskCompute');

const router = express.Router();
router.use(protect, authorize('nurse'));

router.get('/dashboard', async (req, res) => {
  const assignedMothers = await MotherProfile.find({ assignedNurseId: req.user.userId });
  const pendingVisitDocs = await VisitAssignment.find({ nurseId: req.user.userId, status: 'pending' })
    .populate({ path: 'motherId', populate: { path: 'userId', select: 'name' } })
    .sort({ createdAt: -1 });

  const motherIds = assignedMothers.map(m => m._id);
  const latestRisks = await RiskLog.find({ motherId: { $in: motherIds } }).sort({ createdAt: -1 });
  const latestByMother = {};
  for (const r of latestRisks) {
    if (!latestByMother[r.motherId]) latestByMother[r.motherId] = r;
  }
  const urgentCount = Object.values(latestByMother).filter(r => r.status === 'urgent').length;

  const pendingVisits = pendingVisitDocs.map(v => ({
    _id: v._id,
    motherName: v.motherId?.userId?.name || 'Mother',
    requestedVia: v.requestedVia,
    createdAt: v.createdAt,
    motherRiskStatus: latestByMother[v.motherId?._id]?.status || 'assessment_pending'
  }));

  res.json({
    stats: { assigned: assignedMothers.length, pendingVisits: pendingVisitDocs.length, urgent: urgentCount },
    pendingVisits
  });
});

router.get('/mothers', async (req, res) => {
  const mothers = await MotherProfile.find({ assignedNurseId: req.user.userId }).populate('userId', 'name');
  const latestRisks = await RiskLog.find({ motherId: { $in: mothers.map(m => m._id) } }).sort({ createdAt: -1 });
  const latestByMother = {};
  for (const r of latestRisks) if (!latestByMother[r.motherId]) latestByMother[r.motherId] = r;

  res.json(mothers.map(m => ({
    _id: m._id, name: m.userId?.name, pregnancyWeek: m.pregnancyWeek, region: m.region,
    riskStatus: latestByMother[m._id]?.status || 'assessment_pending'
  })));
});

router.get('/visits', async (req, res) => {
  const visits = await VisitAssignment.find({ nurseId: req.user.userId })
    .populate({ path: 'motherId', populate: { path: 'userId', select: 'name' } })
    .sort({ createdAt: -1 });
  res.json(visits.map(v => ({
    _id: v._id, motherName: v.motherId?.userId?.name || 'Mother', status: v.status, requestedVia: v.requestedVia
  })));
});

router.put('/visits/:id/start', async (req, res) => {
  const visit = await VisitAssignment.findOneAndUpdate(
    { _id: req.params.id, nurseId: req.user.userId },
    { status: 'started', gpsStart: req.body.gpsStart || {} },
    { new: true }
  );
  if (!visit) return res.status(404).json({ message: 'Visit not found.' });
  res.json(visit);
});

// Core: submit checkup vitals — assigned-nurse-only authorization (Section 5d)
router.post('/visits/:id/report', async (req, res) => {
  const visit = await VisitAssignment.findById(req.params.id);
  if (!visit) return res.status(404).json({ message: 'Visit not found.' });

  // Authorization: only the mother's actual assigned nurse may submit.
  const profile = await MotherProfile.findById(visit.motherId);
  if (String(profile.assignedNurseId) !== String(req.user.userId)) {
    return res.status(403).json({ message: 'You are not the assigned nurse for this mother.' });
  }

  const report = await VisitReport.create({
    visitId: visit._id,
    vitals: req.body.vitals,
    symptoms: req.body.symptoms || [],
    recommendations: req.body.recommendations
  });

  visit.status = 'completed';
  await visit.save();

  const riskLog = await recalculateRisk(profile._id, req.body.vitals, req.body.symptoms || []);

  res.status(201).json({ report, riskLog });
});

router.get('/alerts', async (req, res) => {
  const mothers = await MotherProfile.find({ assignedNurseId: req.user.userId });
  const risks = await RiskLog.find({ motherId: { $in: mothers.map(m => m._id) }, status: { $in: ['urgent', 'needs_attention'] } })
    .sort({ createdAt: -1 }).populate({ path: 'motherId', populate: { path: 'userId', select: 'name' } });

  const seen = new Set();
  const alerts = [];
  for (const r of risks) {
    if (seen.has(String(r.motherId?._id))) continue;
    seen.add(String(r.motherId?._id));
    alerts.push({
      _id: r._id,
      motherName: r.motherId?.userId?.name || 'Mother',
      status: r.status,
      reason: r.silentFlags?.length ? `Flag: ${r.silentFlags.join(', ')}` : 'Elevated risk score'
    });
  }
  res.json(alerts);
});

module.exports = router;
