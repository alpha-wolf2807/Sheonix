const express = require('express');
const { ChatMessage, MotherProfile, User } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

function buildRoomId(roomType, idA, idB) {
  const sorted = [String(idA), String(idB)].sort();
  return `${roomType}_${sorted[0]}_${sorted[1]}`;
}

// Resolve the "other side" of a mother_doctor / nurse_doctor conversation
// for the currently authenticated mother or nurse.
async function resolveCounterpartForSelf(req, roomType) {
  if (roomType === 'mother_doctor' && req.user.role === 'mother') {
    const profile = await MotherProfile.findOne({ userId: req.user.userId });
    return profile?.assignedDoctorId;
  }
  if (roomType === 'nurse_doctor' && req.user.role === 'nurse') {
    // A nurse may share multiple doctors across assigned mothers; use the first for simplicity in MVP.
    const profile = await MotherProfile.findOne({ assignedNurseId: req.user.userId });
    return profile?.assignedDoctorId;
  }
  return null;
}

// GET /api/chat/:roomType/messages  (mother/nurse side — auto-resolves the doctor)
// GET /api/chat/:roomType/messages?with=<counterpartId>  (doctor side — explicit)
router.get('/:roomType/messages', async (req, res) => {
  const { roomType } = req.params;
  let counterpartId = req.query.with;
  if (!counterpartId) counterpartId = await resolveCounterpartForSelf(req, roomType);
  if (!counterpartId) return res.json([]);

  const roomId = buildRoomId(roomType, req.user.userId, counterpartId);
  const messages = await ChatMessage.find({ roomId }).sort({ createdAt: 1 });
  res.json(messages);
});

// POST /api/chat/:roomType/send — receiverId required for doctor side, auto-resolved for mother/nurse side
router.post('/:roomType/send', async (req, res) => {
  const { roomType } = req.params;
  const { message, urgentFlag } = req.body;
  let receiverId = req.body.receiverId;
  if (!receiverId) receiverId = await resolveCounterpartForSelf(req, roomType);
  if (!receiverId) return res.status(400).json({ message: 'No counterpart found for this conversation.' });

  const receiver = await User.findById(receiverId);
  const roomId = buildRoomId(roomType, req.user.userId, receiverId);

  const chatMessage = await ChatMessage.create({
    roomId, roomType,
    senderId: req.user.userId, senderRole: req.user.role,
    receiverId, receiverRole: receiver?.role || 'doctor',
    message, urgentFlag: !!urgentFlag
  });

  res.status(201).json(chatMessage);
});

// GET /api/chat/:roomType/threads — doctor-side inbox listing, grouped by counterpart
router.get('/:roomType/threads', async (req, res) => {
  const { roomType } = req.params;
  const messages = await ChatMessage.find({
    roomType,
    $or: [{ senderId: req.user.userId }, { receiverId: req.user.userId }]
  }).sort({ createdAt: -1 });

  const threadMap = new Map();
  for (const m of messages) {
    const counterpartId = String(m.senderId) === String(req.user.userId) ? m.receiverId : m.senderId;
    if (!threadMap.has(String(counterpartId))) {
      threadMap.set(String(counterpartId), { counterpartId, unread: 0 });
    }
    if (!m.read && String(m.receiverId) === String(req.user.userId)) {
      threadMap.get(String(counterpartId)).unread += 1;
    }
  }

  const counterpartIds = [...threadMap.keys()];
  const users = await User.find({ _id: { $in: counterpartIds } });
  const result = counterpartIds.map((id) => {
    const u = users.find(u => String(u._id) === id);
    return { ...threadMap.get(id), counterpartName: u?.name || 'Unknown' };
  });

  res.json(result);
});

module.exports = router;
