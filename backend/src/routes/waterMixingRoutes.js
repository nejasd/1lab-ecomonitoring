import express from 'express';
import WaterMixingCase from '../models/WaterMixingCase.js';
import { compute, generateSyntheticData } from '../utils/waterMixingCalculator.js';
import { validateBody, validateQuery } from '../middleware/validation.js';

const router = express.Router();

/**
 * POST /api/water-mixing/calc
 * Calculate water mixing and optionally save to database
 */
router.post(
  '/calc',
  validateBody(['Cbg', 'Cd', 'Qr', 'Qd', 'n']),
  async (req, res, next) => {
    try {
      const { river, Cbg, Cd, Qr, Qd, n, pollutant, notes, save = false } = req.body;

      // Validate ranges
      if (Cbg < 0) return res.status(400).json({ success: false, error: 'Cbg must be >= 0' });
      if (Cd < 0) return res.status(400).json({ success: false, error: 'Cd must be >= 0' });
      if (Qr <= 0) return res.status(400).json({ success: false, error: 'Qr must be > 0' });
      if (Qd <= 0) return res.status(400).json({ success: false, error: 'Qd must be > 0' });
      if (n < 1 || n > 10) return res.status(400).json({ success: false, error: 'n must be between 1 and 10' });

      // Perform calculation
      const calculation = compute({ Cbg, Cd, Qr, Qd, n });

      // Optionally save to database
      let savedCase = null;
      if (save && river) {
        savedCase = await WaterMixingCase.create({
          river,
          Qr,
          Qd,
          Cbg,
          Cd,
          n,
          Cmax: calculation.result.Cmax,
          pollutant,
          notes,
        });
      }

      res.json({
        success: true,
        data: {
          ...calculation,
          saved: savedCase ? { id: savedCase._id, createdAt: savedCase.createdAt } : null,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/water-mixing/generate
 * Generate synthetic test data
 */
router.post('/generate', (req, res) => {
  try {
    const { river, seasonalPhase } = req.body;
    const data = generateSyntheticData({ river, seasonalPhase });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/water-mixing
 * List all water mixing cases with pagination and filtering
 */
router.get('/', async (req, res, next) => {
  try {
    const { limit = 50, skip = 0, river, sortBy = '-createdAt' } = req.query;
    
    const filter = {};
    if (river) {
      filter.river = { $regex: river, $options: 'i' };
    }

    const cases = await WaterMixingCase.find(filter)
      .sort(sortBy)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    const total = await WaterMixingCase.countDocuments(filter);

    res.json({
      success: true,
      data: cases,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        hasMore: total > parseInt(skip) + cases.length,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/water-mixing/:id
 * Get a specific water mixing case by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const mixingCase = await WaterMixingCase.findById(req.params.id);
    
    if (!mixingCase) {
      return res.status(404).json({ success: false, error: 'Case not found' });
    }

    res.json({ success: true, data: mixingCase });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/water-mixing
 * Create a new water mixing case
 */
router.post(
  '/',
  validateBody(['river', 'Qr', 'Qd', 'Cbg', 'Cd', 'n', 'Cmax']),
  async (req, res, next) => {
    try {
      const mixingCase = await WaterMixingCase.create(req.body);
      res.status(201).json({ success: true, data: mixingCase });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/water-mixing/:id
 * Update a water mixing case
 */
router.put('/:id', async (req, res, next) => {
  try {
    const mixingCase = await WaterMixingCase.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!mixingCase) {
      return res.status(404).json({ success: false, error: 'Case not found' });
    }

    res.json({ success: true, data: mixingCase });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/water-mixing/:id
 * Delete a water mixing case
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const mixingCase = await WaterMixingCase.findByIdAndDelete(req.params.id);

    if (!mixingCase) {
      return res.status(404).json({ success: false, error: 'Case not found' });
    }

    res.json({ success: true, message: 'Case deleted successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/water-mixing/stats/summary
 * Get statistics for water mixing cases
 */
router.get('/stats/summary', async (req, res, next) => {
  try {
    const stats = await WaterMixingCase.aggregate([
      {
        $group: {
          _id: null,
          totalCases: { $sum: 1 },
          avgCmax: { $avg: '$Cmax' },
          maxCmax: { $max: '$Cmax' },
          minCmax: { $min: '$Cmax' },
          avgQr: { $avg: '$Qr' },
          avgQd: { $avg: '$Qd' },
          avgN: { $avg: '$n' },
        },
      },
    ]);

    const riverStats = await WaterMixingCase.aggregate([
      {
        $group: {
          _id: '$river',
          count: { $sum: 1 },
          avgCmax: { $avg: '$Cmax' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      data: {
        overall: stats[0] || {},
        byRiver: riverStats,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
