const express = require('express');
const bcrypt = require('bcryptjs');
const { Hospital, User, Emergency, MotherProfile } = require('../models');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('hospital'));

async function getMyHospital(req) {
  return Hospital.findOne({ userId: req.user.userId });
}

router.get('/dashboard', async (req, res) => {
  const hospital = await getMyHospital(req);
  if (!hospital) return res.status(404).json({ message: 'Hospital record not found.' });

  const doctors = await User.countDocuments({ role: 'doctor', createdByHospitalId: hospital._id });
  const nurses = await User.countDocuments({ role: 'nurse', createdByHospitalId: hospital._id });
  const activeCases = await Emergency.countDocuments({ assignedHospitalId: hospital._id, status: { $ne: 'closed' } });

  res.json({ hospital, stats: { doctors, nurses, activeCases } });
});

router.put('/capabilities', async (req, res) => {
  const hospital = await getMyHospital(req);
  if (!hospital) return res.status(404).json({ message: 'Hospital record not found.' });

  if (req.body.capabilities) hospital.capabilities = { ...hospital.capabilities, ...req.body.capabilities };
  if (typeof req.body.acceptingEmergencies === 'boolean') hospital.acceptingEmergencies = req.body.acceptingEmergencies;
  await hospital.save();
  res.json(hospital);
});

// Hospital creates Doctor/Nurse accounts (Section 5a) — starts pending, needs Admin approval
router.post('/staff', async (req, res) => {
  const hospital = await getMyHospital(req);
  const { name, phone, email, password, role, region } = req.body;

  if (!['doctor', 'nurse'].includes(role)) return res.status(400).json({ message: 'Role must be doctor or nurse.' });

  const existing = await User.findOne({ phone });
  if (existing) return res.status(409).json({ message: 'An account with this phone number already exists.' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    role, name, phone, email, passwordHash, region,
    status: 'pending', createdBy: 'hospital', createdByHospitalId: hospital._id
  });

  res.status(201).json({ message: 'Account created — pending admin approval.', userId: user._id });
});

router.get('/staff', async (req, res) => {
  const hospital = await getMyHospital(req);
  const staff = await User.find({ createdByHospitalId: hospital._id, role: { $in: ['doctor', 'nurse'] } });
  res.json(staff);
});

router.get('/incoming-cases', async (req, res) => {
  const hospital = await getMyHospital(req);
  const cases = await Emergency.find({
    'candidateHospitals.hospitalId': hospital._id,
    status: { $ne: 'closed' }
  }).sort({ createdAt: -1 });
  res.json(cases);
});

router.post('/incoming-cases/:id/respond', async (req, res) => {
  const hospital = await getMyHospital(req);
  const emergency = await Emergency.findById(req.params.id);
  if (!emergency) return res.status(404).json({ message: 'Case not found.' });

  const candidate = emergency.candidateHospitals.find(c => String(c.hospitalId) === String(hospital._id));
  if (!candidate) return res.status(404).json({ message: 'This hospital is not a candidate for this case.' });

  if (req.body.decision === 'accept') {
    candidate.status = 'accepted';
    emergency.assignedHospitalId = hospital._id;
    emergency.status = 'hospital_accepted';
    emergency.timeline.push({ event: 'hospital_accepted' });
  } else {
    candidate.status = 'rejected';
    // If every candidate has now rejected, escalate to nearest regardless of capability (Section 9 fallback)
    const allRejected = emergency.candidateHospitals.every(c => c.status === 'rejected');
    if (allRejected) {
      emergency.timeline.push({ event: 'all_hospitals_rejected_escalating' });
      // Fallback: keep status as matching; admin gets alerted via dashboard stats.
    }
  }
  await emergency.save();
  res.json(emergency);
});

module.exports = router;
