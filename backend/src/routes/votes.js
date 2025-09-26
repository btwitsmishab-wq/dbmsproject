import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate, requireRole } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { query, withTransaction, logAudit } from '../services/db.js';

const router = Router();

// Cast a vote (voter). Enforces one vote per election via DB unique constraint and transactional checks.
router.post(
  '/votes',
  authenticate,
  requireRole('voter', 'admin'),
  [
    body('election_id').isInt(),
    body('candidate_id').isInt()
  ],
  handleValidation,
  async (req, res) => {
    const voterId = req.user.id;
    const { election_id, candidate_id } = req.body;

    try {
      const result = await withTransaction(async (conn) => {
        const [electionRows] = await conn.execute('SELECT id, starts_at, ends_at FROM elections WHERE id = ?', [election_id]);
        if (!electionRows.length) throw Object.assign(new Error('Election not found'), { status: 404 });
        const now = new Date();
        const { starts_at, ends_at } = electionRows[0];
        if (now < new Date(starts_at) || now > new Date(ends_at)) {
          throw Object.assign(new Error('Election is not active'), { status: 400 });
        }

        const [candidateRows] = await conn.execute('SELECT id FROM candidates WHERE id = ? AND election_id = ?', [candidate_id, election_id]);
        if (!candidateRows.length) throw Object.assign(new Error('Candidate not found for election'), { status: 404 });

        const [existingRows] = await conn.execute('SELECT id FROM votes WHERE election_id = ? AND voter_id = ?', [election_id, voterId]);
        if (existingRows.length) throw Object.assign(new Error('User already voted in this election'), { status: 409 });

        const [insert] = await conn.execute(
          'INSERT INTO votes (election_id, candidate_id, voter_id) VALUES (?,?,?)',
          [election_id, candidate_id, voterId]
        );
        return insert.insertId;
      });

      await logAudit({ userId: voterId, action: 'VOTE', entity: 'votes', entityId: result, meta: { election_id, candidate_id }, ip: req.ip });
      res.status(201).json({ id: result, election_id, candidate_id });
    } catch (err) {
      res.status(err.status || 500).json({ message: err.message || 'Vote failed' });
    }
  }
);

// Results per election (admin or public based on requirement; here public)
router.get('/elections/:id/results', async (req, res) => {
  const electionId = Number(req.params.id);
  const rows = await query(
    `SELECT c.id as candidate_id, c.name as candidate_name, c.party,
            COUNT(v.id) as votes
     FROM candidates c
     LEFT JOIN votes v ON v.candidate_id = c.id
     WHERE c.election_id = ?
     GROUP BY c.id, c.name, c.party
     ORDER BY votes DESC, c.name ASC`,
    [electionId]
  );
  res.json(rows);
});

export default router;



