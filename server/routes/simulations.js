import { Router } from 'express';
import Simulation from '../models/Simulation.js';

const router = Router();

// GET /api/simulations?userId=xxx — fetch only this user's simulations
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const simulations = await Simulation.find({ userId })
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();
    res.json(simulations);
  } catch (err) {
    console.error('Error fetching simulations:', err);
    res.status(500).json({ error: 'Failed to fetch simulations' });
  }
});

// POST /api/simulations — save a new simulation record (userId in body)
router.post('/', async (req, res) => {
  try {
    const sim = new Simulation(req.body);
    const saved = await sim.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error saving simulation:', err);
    res.status(400).json({ error: 'Failed to save simulation', details: err.message });
  }
});

// DELETE /api/simulations/:id — delete one record
router.delete('/:id', async (req, res) => {
  try {
    await Simulation.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting simulation:', err);
    res.status(500).json({ error: 'Failed to delete simulation' });
  }
});

// DELETE /api/simulations?userId=xxx — clear only this user's history
router.delete('/', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    await Simulation.deleteMany({ userId });
    res.json({ success: true, message: 'Your history cleared' });
  } catch (err) {
    console.error('Error clearing history:', err);
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

export default router;
