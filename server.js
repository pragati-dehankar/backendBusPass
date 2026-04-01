// server.js

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= ROUTES =================
const applicationRoutes = require('./routes/applications');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin'); // ✅ ADD THIS

// ================= ROUTE USE =================
app.use('/api/applications', applicationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes); // ✅ VERY IMPORTANT

// ================= TEST ROUTE =================
app.get('/', (req, res) => {
  res.send('Backend running 🚀');
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});