const express = require('express');
const { PrismaClient } = require('@prisma/client');
const QRCode = require('qrcode');

const router = express.Router(); // ✅ IMPORTANT
const prisma = new PrismaClient();

// ================= STATS =================
router.get('/stats', async (req, res) => {
  try {
    const total = await prisma.application.count();
    const pending = await prisma.application.count({ where: { status: 'Pending' } });
    const approved = await prisma.application.count({ where: { status: 'Approved' } });
    const rejected = await prisma.application.count({ where: { status: 'Rejected' } });

    res.json({
      success: true,
      data: { total, pending, approved, rejected }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ================= GET APPLICATIONS =================
router.get('/applications', async (req, res) => {
  try {
    const apps = await prisma.application.findMany({
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: apps });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ================= GENERATE BUS PASS =================
router.put('/applications/:id/generate-pass', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { issuedDate, validTill } = req.body;

    const app = await prisma.application.update({
      where: { id },
      data: {
        status: "Approved",
        startDate: new Date(issuedDate),
        endDate: new Date(validTill)
      }
    });

    res.json({
      success: true,
      data: app
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// ================= REJECT =================
router.put('/applications/:id/reject', async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: 'Rejected',
        rejectReason: "Rejected by admin"
      }
    });

    res.json({
      success: true,
      data: updated
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router; // ✅ IMPORTANT