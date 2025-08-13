import { Router } from 'express';
import { prisma } from '../index.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Create a check-in (QR/MANUAL/AUTO)
router.post('/', auth(), async (req, res) => {
  const { booking_id, method } = req.body;
  const booking = await prisma.booking.findUnique({ where: { id: BigInt(booking_id) } });
  if (!booking) return res.status(404).json({ error:'Booking not found' });
  if (req.user.role !== 'ADMIN' && booking.userId !== req.user.id) return res.status(403).json({ error:'Forbidden' });

  const checkin = await prisma.checkIn.create({
    data: {
      bookingId: booking.id,
      userId: req.user.id,
      method
    }
  });
  // Auto-update status to CHECKED_IN
  await prisma.booking.update({ where: { id: booking.id }, data: { status: 'CHECKED_IN' } });
  res.status(201).json(checkin);
});

// List check-ins for my bookings
router.get('/me', auth(), async (req, res) => {
  const items = await prisma.checkIn.findMany({
    where: { userId: req.user.id },
    include: { booking: true },
    orderBy: { checkinTime: 'desc' }
  });
  res.json(items);
});

export default router;
