require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const mothersRoutes = require('./routes/mothers');
const riskRoutes = require('./routes/risk');
const { router: visitsRoutes } = require('./routes/visits');
const { router: emergencyRoutes } = require('./routes/emergency');
const remoteRoutes = require('./routes/remote');
const chatRoutes = require('./routes/chat');
const communityRoutes = require('./routes/community');
const voiceRoutes = require('./routes/voice');
const nursesRoutes = require('./routes/nurses');
const doctorsRoutes = require('./routes/doctors');
const hospitalsRoutes = require('./routes/hospitals');
const ambulancesRoutes = require('./routes/ambulances');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || '*' }
});

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'sheon-backend' }));

app.use('/api/auth', authRoutes);
app.use('/api/mothers', mothersRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/visits', visitsRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/remote', remoteRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/nurses', nursesRoutes);
app.use('/api/doctors', doctorsRoutes);
app.use('/api/hospitals', hospitalsRoutes);
app.use('/api/ambulances', ambulancesRoutes);
app.use('/api/admin', adminRoutes);

// Socket.IO — real-time layer for chat (Section 5e). Rooms are joined by
// roomId, matching the same convention used in routes/chat.js.
io.on('connection', (socket) => {
  socket.on('join', (roomId) => socket.join(roomId));
  socket.on('leave', (roomId) => socket.leave(roomId));
  socket.on('message', (payload) => {
    io.to(payload.roomId).emit('message', payload);
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('[db] Connected to MongoDB Atlas');
    server.listen(PORT, () => console.log(`[server] Sheon backend running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('[db] Connection failed:', err.message);
    process.exit(1);
  });
