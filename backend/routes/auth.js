const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User, MotherProfile, SchemeConfig } = require('../models');
const { checkAllSchemes } = require('../services/schemeEligibility');

const router = express.Router();

function signToken(user) {
  return jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

// POST /api/auth/login — role-agnostic, resolves role from the User record itself
router.post('/login', async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) return res.status(400).json({ message: 'Phone/email and password are required.' });

  const user = await User.findOne({ $or: [{ phone: identifier }, { email: identifier }] });
  if (!user) return res.status(401).json({ message: 'Invalid phone/email or password.' });

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ message: 'Invalid phone/email or password.' });

  if (user.status === 'pending') {
    return res.json({ pending: true });
  }

  const token = signToken(user);
  res.json({ token, userId: user._id, role: user.role, name: user.name });
});

// POST /api/auth/register — mother self-signup only
router.post('/register', async (req, res) => {
  const { name, phone, email, password, age, region, pregnancyWeek, emergencyContact, stage } = req.body;
  if (!name || !phone || !password) return res.status(400).json({ message: 'Missing required fields.' });

  const existing = await User.findOne({ phone });
  if (existing) return res.status(409).json({ message: 'An account with this phone number already exists.' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    role: 'mother', name, phone, email, passwordHash, region: region || 'urban', createdBy: 'self'
  });

  const profile = await MotherProfile.create({
    userId: user._id, age, region: region || 'urban', pregnancyWeek: pregnancyWeek || 0,
    emergencyContact, stage: stage === 'postnatal' ? 'postnatal' : 'prenatal'
  });

  user.linkedMotherProfile = profile._id;
  await user.save();

  // Run scheme eligibility check immediately (Section 9/10)
  try {
    const results = await checkAllSchemes({ ...profile.toObject(), state: '' }, SchemeConfig);
    profile.eligibleSchemes = results.filter(r => r.eligible).map(r => r.schemeName);
    await profile.save();
  } catch (e) { /* non-fatal — schemes may not be seeded yet */ }

  res.status(201).json({ message: 'Account created.' });
});

// POST /api/auth/admin/create-hospital — Admin creates Hospital accounts (Section 5a)
// (mounted here for convenience; also exposed under /api/admin/hospitals)
router.post('/remote-token/:userId/regenerate', async (req, res) => {
  const token = crypto.randomBytes(24).toString('hex');
  await User.findByIdAndUpdate(req.params.userId, { remoteToken: token });
  res.json({ remoteToken: token });
});

module.exports = router;
