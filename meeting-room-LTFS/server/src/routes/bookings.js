import { Router } from 'express';
import { prisma } from '../index.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Create booking
router.post('/', auth(), async (req, res) => {
  const { room_id, title, description, start_time, end_time, recurrence_id } = req.body;
  const s = new Date(start_time);
  const e = new Date(end_time);
  if (!(s < e)) return res.status(400).json({ error:'Invalid time range' });

  // conflict check: overlapping if (start < E && end > S) and status=BOOKED
  const conflict = await prisma.booking.findFirst({
    where: {
      roomId: BigInt(room_id),
      status: 'BOOKED',
      AND: [{ startTime: { lt: e } }, { endTime: { gt: s } }]
    }
  });
  if (conflict) return res.status(409).json({ error:'Time slot already booked' });

  const booking = await prisma.booking.create({
    data: {
      userId: req.user.id,
      roomId: BigInt(room_id),
      title,
      description,
      startTime: s,
      endTime: e,
      recurrenceId: recurrence_id ? BigInt(recurrence_id) : null
    }
  });
  res.status(201).json(booking);
});

// List my bookings
router.get('/me', auth(), async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { userId: req.user.id },
    include: { room: true },
    orderBy: { startTime: 'desc' }
  });
  res.json(bookings);
});

// Admin: list all bookings (optional filters)
router.get('/', auth('ADMIN'), async (req, res) => {
  const { room_id, user_id, status } = req.query;
  const where = {
    AND: [
      room_id ? { roomId: BigInt(room_id) } : {},
      user_id ? { userId: BigInt(user_id) } : {},
      status ? { status } : {}
    ]
  };
  const bookings = await prisma.booking.findMany({
    where,
    include: { user: true, room: true },
    orderBy: { startTime: 'desc' }
  });
  res.json(bookings);
});

// Update booking status (admin)
router.post('/:id/status', auth('ADMIN'), async (req, res) => {
  const id = BigInt(req.params.id);
  const { status } = req.body;
  const updated = await prisma.booking.update({ where: { id }, data: { status } });
  res.json(updated);
});

// Cancel booking (owner or admin)
router.post('/:id/cancel', auth(), async (req, res) => {
  const id = BigInt(req.params.id);
  const b = await prisma.booking.findUnique({ where: { id } });
  if (!b) return res.status(404).json({ error:'Not found' });
  if (req.user.role !== 'ADMIN' && b.userId !== req.user.id) return res.status(403).json({ error:'Forbidden' });
  const updated = await prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
  res.json(updated);
});

// Availability view for a room
router.get('/availability/:roomId', async (req, res) => {
  const roomId = BigInt(req.params.roomId);
  const { from, to } = req.query;
  const start = from ? new Date(from) : new Date();
  const end = to ? new Date(to) : new Date(Date.now() + 7*24*60*60*1000);
  const bookings = await prisma.booking.findMany({
    where: {
      roomId,
      status: 'BOOKED',
      AND: [{ startTime: { lt: end } }, { endTime: { gt: start } }]
    },
    orderBy: { startTime: 'asc' }
  });
  res.json(bookings);
});

export default router;
