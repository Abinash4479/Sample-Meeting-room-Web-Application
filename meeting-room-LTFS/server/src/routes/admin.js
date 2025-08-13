import { Router } from 'express';
import { prisma } from '../index.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Simple analytics: latest logs + counts
router.get('/analytics', auth('ADMIN'), async (req, res) => {
  const [countUsers, countRooms, countBookings, logs] = await Promise.all([
    prisma.user.count(),
    prisma.room.count(),
    prisma.booking.count(),
    prisma.analyticsLog.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })
  ]);
  res.json({ countUsers, countRooms, countBookings, logs });
});

export default router;
