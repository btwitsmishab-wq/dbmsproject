import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { query, logAudit } from '../services/db.js';

const router = Router();

// List elections (public)
router.get('/elections', async (req, res) => {
  const rows = await query('SELECT * FROM elections ORDER BY starts_at DESC');
  res.json(rows);
});

// Get election details including candidates
router.get('/elections/:id', [param('id').isInt()], handleValidation, async (req, res) => {
  const id = Number(req.params.id);
  const elections = await query('SELECT * FROM elections WHERE id = ?', [id]);
  if (!elections.length) return res.status(404).json({ message: 'Not found' });
  const candidates = await query('SELECT * FROM candidates WHERE election_id = ?', [id]);
  res.json({ ...elections[0], candidates });
});

// Create election (admin)
router.post(
  '/elections',
  authenticate,
  requireRole('admin'),
  [
    body('title').isString().isLength({ min: 3 }),
    body('description').optional().isString(),
    body('starts_at').isISO8601(),
    body('ends_at').isISO8601()
  ],
  handleValidation,
  async (req, res) => {
    const { title, description, starts_at, ends_at } = req.body;
    const result = await query(
      'INSERT INTO elections (title, description, starts_at, ends_at, created_by) VALUES (?,?,?,?,?)',
      [title, description || null, starts_at, ends_at, req.user.id]
    );
    await logAudit({ userId: req.user.id, action: 'CREATE', entity: 'elections', entityId: result.insertId, ip: req.ip });
    res.status(201).json({ id: result.insertId, title, description, starts_at, ends_at });
  }
);

// Update election (admin)
router.put(
  '/elections/:id',
  authenticate,
  requireRole('admin'),
  [
    param('id').isInt(),
    body('title').optional().isString().isLength({ min: 3 }),
    body('description').optional().isString(),
    body('starts_at').optional().isISO8601(),
    body('ends_at').optional().isISO8601()
  ],
  handleValidation,
  async (req, res) => {
    const id = Number(req.params.id);
    const { title, description, starts_at, ends_at } = req.body;
    await query(
      'UPDATE elections SET title = COALESCE(?, title), description = COALESCE(?, description), starts_at = COALESCE(?, starts_at), ends_at = COALESCE(?, ends_at) WHERE id = ?',
      [title ?? null, description ?? null, starts_at ?? null, ends_at ?? null, id]
    );
    await logAudit({ userId: req.user.id, action: 'UPDATE', entity: 'elections', entityId: id, ip: req.ip });
    res.json({ id, title, description, starts_at, ends_at });
  }
);

// Delete election (admin)
router.delete('/elections/:id', authenticate, requireRole('admin'), [param('id').isInt()], handleValidation, async (req, res) => {
  const id = Number(req.params.id);
  await query('DELETE FROM elections WHERE id = ?', [id]);
  await logAudit({ userId: req.user.id, action: 'DELETE', entity: 'elections', entityId: id, ip: req.ip });
  res.json({ id });
});

// Candidate CRUD (admin)
router.post(
  '/elections/:id/candidates',
  authenticate,
  requireRole('admin'),
  [param('id').isInt(), body('name').isString().isLength({ min: 2 }), body('party').optional().isString()],
  handleValidation,
  async (req, res) => {
    const electionId = Number(req.params.id);
    const { name, party } = req.body;
    const result = await query(
      'INSERT INTO candidates (election_id, name, party) VALUES (?,?,?)',
      [electionId, name, party || null]
    );
    await logAudit({ userId: req.user.id, action: 'CREATE', entity: 'candidates', entityId: result.insertId, ip: req.ip });
    res.status(201).json({ id: result.insertId, election_id: electionId, name, party });
  }
);

router.delete(
  '/candidates/:candidateId',
  authenticate,
  requireRole('admin'),
  [param('candidateId').isInt()],
  handleValidation,
  async (req, res) => {
    const candidateId = Number(req.params.candidateId);
    await query('DELETE FROM candidates WHERE id = ?', [candidateId]);
    await logAudit({ userId: req.user.id, action: 'DELETE', entity: 'candidates', entityId: candidateId, ip: req.ip });
    res.json({ id: candidateId });
  }
);

export default router;



