const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Get all routes
router.get('/', async (req, res) => {
  try {
    const routes = await prisma.route.findMany({
      where: { isActive: true },
      orderBy: { routeNumber: 'asc' }
    });

    res.json({
      success: true,
      data: routes
    });
  } catch (error) {
    console.error('Get routes error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single route
router.get('/:id', async (req, res) => {
  try {
    const route = await prisma.route.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    res.json({
      success: true,
      data: route
    });
  } catch (error) {
    console.error('Get route error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;