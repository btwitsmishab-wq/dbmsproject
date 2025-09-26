import { Router } from 'express';
import bcrypt from 'bcrypt';
import { body } from 'express-validator';
import { handleValidation } from '../middleware/validate.js';
import { query, logAudit } from '../services/db.js';
import { issueToken, authenticate } from '../middleware/auth.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').isString().isLength({ min: 2 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 })
  ],
  handleValidation,
  async (req, res) => {
    const { name, email, password } = req.body;
    const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ message: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      'INSERT INTO users (name, email, role, password_hash) VALUES (?,?,"voter",?)',
      [name, email, passwordHash]
    );
    const user = { id: result.insertId, name, email, role: 'voter' };
    await logAudit({ userId: user.id, action: 'REGISTER', entity: 'users', entityId: user.id, ip: req.ip });
    const token = issueToken(user);
    res.status(201).json({ token, user });
  }
);

router.post(
  '/login',
  [body('email').isEmail().normalizeEmail(), body('password').isString().isLength({ min: 6 })],
  handleValidation,
  async (req, res) => {
    const { email, password } = req.body;
    const rows = await query('SELECT id, name, email, role, password_hash FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    delete user.password_hash;
    await logAudit({ userId: user.id, action: 'LOGIN', entity: 'users', entityId: user.id, ip: req.ip });
    const token = issueToken(user);
    res.json({ token, user });
  }
);

router.get('/me', authenticate, async (req, res) => {
  const rows = await query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
  res.json(rows[0] || null);
});

export default router;



