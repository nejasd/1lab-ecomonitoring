import express from 'express';
import Measurement from '../models/Measurement.js';
import Station from '../models/Station.js';
import { validateBody } from '../middleware/validation.js';

const router = express.Router();

// GET /api/measurements - list with filters
router.get('/', async (req, res, next) => {
	try {
		const { limit = 50, skip = 0, stationId, source, q } = req.query;
		const filter = {};
		if (stationId) filter.stationId = stationId;
		if (source) filter.source = source;
		if (q) filter.$text = { $search: q };

		const measurements = await Measurement.find(filter).limit(Number(limit)).skip(Number(skip)).sort({ measuredAt: -1 }).lean();
		res.json({ success: true, data: measurements });
	} catch (err) {
		next(err);
	}
});

// GET /api/measurements/:id
router.get('/:id', async (req, res, next) => {
	try {
		const m = await Measurement.findById(req.params.id).populate('stationId');
		if (!m) return res.status(404).json({ success: false, message: 'Measurement not found' });
		res.json({ success: true, data: m });
	} catch (err) {
		next(err);
	}
});

// POST /api/measurements
router.post('/', validateBody(['stationId']), async (req, res, next) => {
	try {
		const { stationId } = req.body;
		// ensure station exists
		const station = await Station.findById(stationId);
		if (!station) return res.status(400).json({ success: false, message: 'Invalid stationId' });

		const m = new Measurement(req.body);
		await m.save();
		// update station last_measurement
		station.last_measurement = m.measuredAt || new Date();
		await station.save();
		res.status(201).json({ success: true, data: m });
	} catch (err) {
		next(err);
	}
});

// PUT /api/measurements/:id
router.put('/:id', async (req, res, next) => {
	try {
		const updated = await Measurement.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
		if (!updated) return res.status(404).json({ success: false, message: 'Measurement not found' });
		res.json({ success: true, data: updated });
	} catch (err) {
		next(err);
	}
});

// DELETE /api/measurements/:id
router.delete('/:id', async (req, res, next) => {
	try {
		const removed = await Measurement.findByIdAndDelete(req.params.id);
		if (!removed) return res.status(404).json({ success: false, message: 'Measurement not found' });
		res.json({ success: true, message: 'Deleted' });
	} catch (err) {
		next(err);
	}
});

export default router;
