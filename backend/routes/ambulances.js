const express = require('express');
const { Ambulance, Emergency, MotherProfile, Hospital } = require('../models');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('ambulance'));

async function getMyAmbulance(req) {
  return Ambulance.findOne({ userId: req.user.userId });
}

router.get('/requests', async (req, res) => {
  const cases = await Emergency.find({ status: 'hospital_accepted', assignedAmbulanceId: null })
    .populate({ path: 'motherId', populate: { path: 'userId', select: 'name' } })
    .populate('assignedHospitalId');
  res.json(cases.map(c => ({
    _id: c._id,
    motherName: c.motherId?.userId?.name || 'Mother',
    hospitalName: c.assignedHospitalId?.name || 'Hospital'
  })));
});

router.post('/requests/:id/accept', async (req, res) => {
  const ambulance = await getMyAmbulance(req);
  const emergency = await Emergency.findById(req.params.id);
  if (!emergency) return res.status(404).json({ message: 'Case not found.' });

  emergency.assignedAmbulanceId = ambulance._id;
  emergency.status = 'ambulance_assigned';
  emergency.timeline.push({ event: 'ambulance_assigned' });
  await emergency.save();

  ambulance.status = 'on_trip';
  await ambulance.save();

  res.json(emergency);
});

router.get('/active-trip', async (req, res) => {
  const ambulance = await getMyAmbulance(req);
  const trip = await Emergency.findOne({ assignedAmbulanceId: ambulance._id, status: { $nin: ['closed', 'arrived'] } })
    .populate({ path: 'motherId', populate: { path: 'userId', select: 'name' } })
    .populate('assignedHospitalId');
  if (!trip) return res.json(null);

  res.json({
    _id: trip._id, status: trip.status,
    motherName: trip.motherId?.userId?.name || 'Mother',
    hospitalName: trip.assignedHospitalId?.name || 'Hospital'
  });
});

router.put('/trips/:id/status', async (req, res) => {
  const { status } = req.body;
  const emergency = await Emergency.findById(req.params.id);
  if (!emergency) return res.status(404).json({ message: 'Trip not found.' });

  emergency.status = status;
  emergency.timeline.push({ event: status });

  if (status === 'arrived') {
    const ambulance = await getMyAmbulance(req);
    if (ambulance) { ambulance.status = 'available'; await ambulance.save(); }
  }

  await emergency.save();
  res.json(emergency);
});

module.exports = router;
