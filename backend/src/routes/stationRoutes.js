import express from 'express';
import Station from '../models/Station.js';
import { validateBody } from '../middleware/validation.js';

const router = express.Router();

// GET /api/stations - list stations with simple pagination
router.get('/', async (req, res, next) => {
	try {
		const { limit = 50, skip = 0, q } = req.query;
		const filter = {};
		if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { location: new RegExp(q, 'i') }, { station_id: new RegExp(q, 'i') }];

		const stations = await Station.find(filter).limit(Number(limit)).skip(Number(skip)).lean();
		res.json({ success: true, data: stations });
	} catch (err) {
		next(err);
	}
});

// GET /api/stations/:id
router.get('/:id', async (req, res, next) => {
	try {
		const station = await Station.findById(req.params.id);
		if (!station) return res.status(404).json({ success: false, message: 'Station not found' });
		res.json({ success: true, data: station });
	} catch (err) {
		next(err);
	}
});

// POST /api/stations
router.post('/', validateBody(['name', 'location']), async (req, res, next) => {
	try {
		const payload = req.body;
		const station = new Station(payload);
		await station.save();
		res.status(201).json({ success: true, data: station });
	} catch (err) {
		next(err);
	}
});

// PUT /api/stations/:id
router.put('/:id', async (req, res, next) => {
	try {
		const updated = await Station.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
		if (!updated) return res.status(404).json({ success: false, message: 'Station not found' });
		res.json({ success: true, data: updated });
	} catch (err) {
		next(err);
	}
});

// DELETE /api/stations/:id
router.delete('/:id', async (req, res, next) => {
	try {
		const removed = await Station.findByIdAndDelete(req.params.id);
		if (!removed) return res.status(404).json({ success: false, message: 'Station not found' });
		res.json({ success: true, message: 'Deleted' });
	} catch (err) {
		next(err);
	}
});

export default router;
