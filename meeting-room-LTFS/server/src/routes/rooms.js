import { Router } from 'express';
import { prisma } from '../index.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Public search
router.get('/', async (req, res) => {
  const { q, location, minCapacity, amenity } = req.query;
  const where = {
    AND: [
      q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { location: { contains: q, mode: 'insensitive' } }] } : {},
      location ? { location: { contains: location, mode: 'insensitive' } } : {},
      minCapacity ? { capacity: { gte: Number(minCapacity) } } : {},
    ]
  };
  const rooms = await prisma.room.findMany({ where, orderBy: { name: 'asc' } });
  // amenity filter since amenities stored as text
  const filtered = amenity ? rooms.filter(r => (r.amenities || '').toLowerCase().includes(amenity.toLowerCase())) : rooms;
  res.json(filtered);
});

// Admin: create room
router.post('/', auth('ADMIN'), async (req, res) => {
  const { name, location, capacity, amenities = '', description, image_url } = req.body;
  const room = await prisma.room.create({ data: { name, location, capacity: Number(capacity), amenities, imageUrl: image_url } });
  res.status(201).json(room);
});

// Admin: update room
router.put('/:id', auth('ADMIN'), async (req, res) => {
  const id = BigInt(req.params.id);
  const { name, location, capacity, amenities, image_url } = req.body;
  const room = await prisma.room.update({ where: { id }, data: { name, location, capacity: Number(capacity), amenities, imageUrl: image_url } });
  res.json(room);
});

// Admin: delete room
router.delete('/:id', auth('ADMIN'), async (req, res) => {
  const id = BigInt(req.params.id);
  await prisma.booking.deleteMany({ where: { roomId: id } });
  await prisma.room.delete({ where: { id } });
  res.json({ ok: true });
});

// Get room by id
router.get('/:id', async (req,res)=>{
  const id = BigInt(req.params.id);
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) return res.status(404).json({ error:'Not found' });
  res.json(room);
});

export default router;
