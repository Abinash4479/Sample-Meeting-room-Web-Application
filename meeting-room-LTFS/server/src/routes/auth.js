import { Router } from 'express';
import { prisma } from '../index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';

const router = Router();

router.post('/register',
  body('name').isLength({min:2}),
  body('email').isEmail(),
  body('password').isLength({min:6}),
async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { name, email, password, department } = req.body;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'Email already registered' });
  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, password: hash, department } });
  const token = jwt.sign({ id:user.id, email:user.email, role:user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id:user.id, name:user.name, email:user.email, role:user.role, department:user.department } });
});

router.post('/login',
  body('email').isEmail(),
  body('password').isLength({min:6}),
async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error:'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error:'Invalid credentials' });
  const token = jwt.sign({ id:user.id, email:user.email, role:user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id:user.id, name:user.name, email:user.email, role:user.role, department:user.department } });
});

export default router;
