const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const prisma = new PrismaClient();

// Generate unique Application ID
const generateApplicationId = async () => {
  const count = await prisma.application.count();
  return `BIT${String(count + 1).padStart(5, '0')}`;
};

// Submit Application (Student)
router.post('/submit', async (req, res) => {
  try {
    const {
      fullName,
      collegeId,
      mobileNumber,
      email,
      source,
      destination,
      routeNumber,
      duration,
      startDate
    } = req.body;

    // Validation
    if (!fullName || !collegeId || !mobileNumber || !email || !source || !routeNumber || !duration || !startDate) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if collegeId already applied
    const existingApp = await prisma.application.findUnique({
      where: { collegeId }
    });

    if (existingApp && existingApp.status === 'Pending') {
      return res.status(409).json({ error: 'Application already pending for this college ID' });
    }

    // Generate Application ID
    const applicationId = await generateApplicationId();

    // Calculate end date
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(startDate);

    const durationMap = {
      '1 Month': 1,
      '3 Months': 3,
      '6 Months': 6,
      '1 Year': 12
    };

    endDateObj.setMonth(endDateObj.getMonth() + (durationMap[duration] || 3));

    // Create application
    const application = await prisma.application.create({
      data: {
        applicationId,
        fullName,
        collegeId,
        mobileNumber,
        email,
        source,
        destination: destination || 'BIT Campus',
        routeNumber,
        duration,
        startDate: startDateObj,
        endDate: endDateObj,
        status: 'Pending'
      }
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        applicationId: application.applicationId,
        fullName: application.fullName,
        collegeId: application.collegeId,
        status: application.status,
        submittedAt: application.createdAt
      }
    });
  } catch (error) {
    console.error('Submit error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Application Status (Student)
router.get('/status/:applicationId', async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await prisma.application.findUnique({
      where: { applicationId }
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Status error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all applications with filters (for listing in frontend)
router.get('/', async (req, res) => {
  try {
    const { status, search, limit = 10, skip = 0 } = req.query;

    let where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { collegeId: { contains: search, mode: 'insensitive' } },
        { applicationId: { contains: search, mode: 'insensitive' } }
      ];
    }

    const applications = await prisma.application.findMany({
      where,
      take: parseInt(limit),
      skip: parseInt(skip),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.application.count({ where });

    res.json({
      success: true,
      data: applications,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;