const express = require('express');
const { MotherProfile, RiskLog, VisitAssignment, SchemeConfig } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { checkAllSchemes } = require('../services/schemeEligibility');

const router = express.Router();

router.use(protect, authorize('mother'));

router.get('/profile', async (req, res) => {
  const profile = await MotherProfile.findOne({ userId: req.user.userId }).populate('userId', 'name');
  if (!profile) return res.status(404).json({ message: 'Profile not found.' });
  res.json({
    name: profile.userId?.name,
    age: profile.age,
    pregnancyWeek: profile.pregnancyWeek,
    stage: profile.stage,
    region: profile.region,
    distanceToHospitalKm: profile.distanceToHospitalKm,
    nurseVisitActive: profile.nurseVisitActive,
    eligibleSchemes: profile.eligibleSchemes,
    assignedDoctorId: profile.assignedDoctorId,
    assignedNurseId: profile.assignedNurseId
  });
});

router.get('/visits', async (req, res) => {
  const profile = await MotherProfile.findOne({ userId: req.user.userId });
  const visits = await VisitAssignment.find({ motherId: profile._id }).sort({ createdAt: -1 });
  res.json(visits);
});

router.get('/schemes', async (req, res) => {
  const profile = await MotherProfile.findOne({ userId: req.user.userId });
  const results = await checkAllSchemes({ ...profile.toObject(), state: '' }, SchemeConfig);
  res.json(results);
});

module.exports = router;
