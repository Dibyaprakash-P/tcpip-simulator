import { Router } from 'express';
import Simulation from '../models/Simulation.js';

const router = Router();

// GET /api/simulations — fetch all (newest first, max 50)
router.get('/', async (_req, res) => {
  try {
    const simulations = await Simulation.find()
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();
    res.json(simulations);
  } catch (err) {
    console.error('Error fetching simulations:', err);
    res.status(500).json({ error: 'Failed to fetch simulations' });
  }
});

// POST /api/simulations — save a new simulation record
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

// DELETE /api/simulations — clear all history
router.delete('/', async (_req, res) => {
  try {
    await Simulation.deleteMany({});
    res.json({ success: true, message: 'All history cleared' });
  } catch (err) {
    console.error('Error clearing history:', err);
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

export default router;
