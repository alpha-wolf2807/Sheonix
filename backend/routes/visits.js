const express = require('express');
const { MotherProfile, VisitAssignment, User } = require('../models');
const { protect } = require('../middleware/auth');
const { sendSMS } = require('../services/smsService');

const router = express.Router();

/**
 * Shared logic so /api/visits/request (authenticated app), the Remote
 * (token-based), and the Remote Simulator (demo, carries motherId) all
 * funnel through one authoritative path.
 */
async function requestVisitForMother(motherId, requestedVia) {
  const profile = await MotherProfile.findById(motherId);
  if (!profile) throw Object.assign(new Error('Mother profile not found.'), { status: 404 });

  if (!profile.nurseVisitActive || !profile.assignedNurseId) {
    throw Object.assign(new Error("A nurse hasn't been assigned yet — your doctor will do this shortly."), { status: 409 });
  }

  const visit = await VisitAssignment.create({
    motherId: profile._id,
    nurseId: profile.assignedNurseId,
    requestedVia,
    status: 'pending'
  });

  const nurse = await User.findById(profile.assignedNurseId);
  if (nurse?.phone) {
    await sendSMS(nurse.phone, `New nurse visit request from your assigned mother (via ${requestedVia}).`, 'visit_reminder');
  }

  return visit;
}

// Authenticated app path
router.post('/request', protect, async (req, res) => {
  try {
    let motherId = req.body.motherId;
    if (req.user.role === 'mother') {
      const profile = await MotherProfile.findOne({ userId: req.user.userId });
      motherId = profile._id;
    }
    const visit = await requestVisitForMother(motherId, req.body.requestedVia || 'app');
    res.status(201).json(visit);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

module.exports = { router, requestVisitForMother };
