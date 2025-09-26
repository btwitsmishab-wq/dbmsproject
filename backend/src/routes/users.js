import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { query, logAudit } from '../services/db.js';

const router = Router();

router.get('/', authenticate, requireRole('admin'), async (req, res) => {
  const users = await query('SELECT id, name, email, role, created_at FROM users ORDER BY id DESC');
  res.json(users);
});

router.patch(
  '/:id/role',
  authenticate,
  requireRole('admin'),
  [param('id').isInt(), body('role').isIn(['voter', 'admin'])],
  handleValidation,
  async (req, res) => {
    const userId = Number(req.params.id);
    const { role } = req.body;
    await query('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
    await logAudit({ userId: req.user.id, action: 'UPDATE_ROLE', entity: 'users', entityId: userId, meta: { role }, ip: req.ip });
    res.json({ id: userId, role });
  }
);

export default router;



