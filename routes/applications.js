// routes/applications.js

const express = require('express');
const { PrismaClient } = require('@prisma/client');
const QRCode = require('qrcode');

const router = express.Router();
const prisma = new PrismaClient();

// ================= GENERATE APPLICATION ID =================
const generateApplicationId = async () => {
  const count = await prisma.application.count();
  return `BIT${String(count + 1).padStart(5, '0')}`;
};

// ================= SUBMIT APPLICATION =================
router.post('/submit', async (req, res) => {
  try {
    console.log('📝 Submit application:', req.body);

    const {
      fullName,
      collegeId,
      mobileNumber,
      email,
      course,
      semester,
      source,
      routeNumber,
      duration,
      startDate,

      // 🔥 ADDED
      photoUrl,
      receiptUrl
    } = req.body;

    // ✅ VALIDATION
    if (
      !fullName ||
      !collegeId ||
      !mobileNumber ||
      !email ||
      !course ||
      !semester ||
      !source ||
      !routeNumber ||
      !duration ||
      !startDate ||
      !photoUrl ||       // 🔥 REQUIRED NOW
      !receiptUrl        // 🔥 REQUIRED NOW
    ) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // ✅ CHECK DUPLICATE
    const existing = await prisma.application.findFirst({
      where: { collegeId }
    });

    if (existing && existing.status === 'Pending') {
      return res.status(409).json({
        success: false,
        error: 'Application already pending for this college ID'
      });
    }

    // ✅ GENERATE ID
    const applicationId = await generateApplicationId();

    // ✅ GENERATE QR
    const qr = await QRCode.toDataURL(applicationId);

    // ✅ DATE CALCULATION
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(startDate);

    const durationMap = {
      '1 Month': 1,
      '3 Months': 3,
      '6 Months': 6,
      '1 Year': 12
    };

    endDateObj.setMonth(
      endDateObj.getMonth() + (durationMap[duration] || 3)
    );

    // ✅ SAVE TO DB (FIXED)
    const app = await prisma.application.create({
      data: {
        fullName,
        collegeId,
        mobileNumber,
        email,
        source,
        course,
        semester,
        destination: 'BIT Campus',
        routeNumber,
        duration,
        startDate: startDateObj,
        endDate: endDateObj,
        applicationId,

        // 🔥 IMPORTANT FIX
        photo: photoUrl,
        idProof: receiptUrl,

        passQRCode: qr,
        status: 'Pending'
      }
    });

    console.log('✅ Application created:', applicationId);

    // ✅ FINAL RESPONSE
    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        applicationId: app.applicationId,
        fullName: app.fullName,
        collegeId: app.collegeId,
        course: app.course,
        semester: app.semester,

        // 🔥 IMPORTANT
        photoUrl: app.photo,

        status: app.status,
        submittedAt: app.createdAt
      }
    });

  } catch (err) {
    console.error('❌ Submit error:', err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// ================= GET STATUS =================
router.get('/status/:applicationId', async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await prisma.application.findUnique({
      where: { applicationId }
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }

    res.json({
      success: true,
      data: {
        ...application,

        // 🔥 FIX FOR FRONTEND
        photoUrl: application.photo
      }
    });

  } catch (error) {
    console.error('❌ Status error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ================= GET ALL =================
router.get('/', async (req, res) => {
  try {
    const { status, limit = 10, skip = 0 } = req.query;

    let where = {};
    if (status) {
      where.status = status;
    }

    const applications = await prisma.application.findMany({
      where,
      take: parseInt(limit),
      skip: parseInt(skip),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.application.count({ where });

    // 🔥 map photoUrl
    const mapped = applications.map(app => ({
      ...app,
      photoUrl: app.photo
    }));

    res.json({
      success: true,
      data: mapped,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip)
      }
    });

  } catch (error) {
    console.error('❌ Get applications error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;