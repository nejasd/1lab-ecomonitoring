import express from 'express';
import fetch from 'node-fetch';
import Station from '../models/Station.js';
import Measurement from '../models/Measurement.js';

const router = express.Router();

// GET /api/saveecobot/sync
// Fetch public SaveEcoBot feed and upsert stations + measurements
router.get('/sync', async (req, res, next) => {
  try {
    console.log('🔄 Starting SaveEcoBot data sync...');

    const url = process.env.SAVEECOBOT_API || 'https://api.saveecobot.com/output.json';
    const response = await fetch(url);

    if (!response.ok) {
      const err = new Error(`SaveEcoBot API error: ${response.statusText}`);
      err.status = response.status;
      throw err;
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      return res.status(400).json({ success: false, message: 'Unexpected SaveEcoBot payload format' });
    }

    let stationsUpserted = 0;
    let measurementsInserted = 0;

    // Iterate through returned entries. The shape may vary; we try to be defensive.
    for (const item of data) {
      // expected station identifier in SaveEcoBot payload
      const stationId = item.station_id || item.station || item.id || item.stationId;

      const stationDoc = {
        station_id: stationId || undefined,
        name: item.station_name || item.name || item.local_name || `Station ${stationId || ''}`,
        location: item.city_name || item.location || item.area || 'unknown',
        city_name: item.city_name,
        station_name: item.station_name || item.name,
        local_name: item.local_name,
        timezone: item.timezone,
        platform_name: item.platform_name,
        measured_parameters: item.measured_parameters || [],
        source: 'SaveEcoBot'
      };

      // Geo
      if (item.geoLocation && Array.isArray(item.geoLocation.coordinates)) {
        stationDoc.geoLocation = {
          type: 'Point',
          coordinates: item.geoLocation.coordinates
        };
      } else if (item.longitude && item.latitude) {
        stationDoc.geoLocation = { type: 'Point', coordinates: [Number(item.longitude), Number(item.latitude)] };
      }

      // Upsert station by station_id when available, otherwise by name+location
      const query = stationDoc.station_id ? { station_id: stationDoc.station_id } : { name: stationDoc.name, location: stationDoc.location };

      const station = await Station.findOneAndUpdate(query, { $set: stationDoc }, { upsert: true, new: true, setDefaultsOnInsert: true });
      stationsUpserted++;

      // Measurements: Save common top-level measurements or pollutants array
      const measurementBase = {
        stationId: station._id,
        station_id: stationDoc.station_id,
        source: 'SaveEcoBot',
        original_data: item
      };

      // If payload includes pollutants array or measurements, create Measurement documents
      if (Array.isArray(item.pollutants) && item.pollutants.length) {
        const doc = new Measurement({
          ...measurementBase,
          measurement_time: item.measurement_time ? new Date(item.measurement_time) : undefined,
          measuredAt: item.measurement_time ? new Date(item.measurement_time) : undefined,
          pollutants: item.pollutants
        });
        await doc.save();
        measurementsInserted++;
      } else if (item.value !== undefined || item.measurement !== undefined) {
        const doc = new Measurement({
          ...measurementBase,
          value: Number(item.value ?? item.measurement),
          unit: item.unit || undefined,
          measuredAt: item.measurement_time ? new Date(item.measurement_time) : new Date()
        });
        await doc.save();
        measurementsInserted++;
      }
    }

    res.json({ success: true, stationsUpserted, measurementsInserted });
  } catch (err) {
    next(err);
  }
});

// GET /api/saveecobot - basic info
router.get('/', (req, res) => {
  res.json({ success: true, message: 'SaveEcoBot integration endpoint', sync: '/api/saveecobot/sync' });
});

export default router;