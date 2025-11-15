import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import stationRoutes from './routes/stationRoutes.js';
import measurementRoutes from './routes/measurementRoutes.js';
import saveecobotRoutes from './routes/saveecobot.js';
import errorHandler from './middleware/error.js';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Small in-memory service info (no DB persistence)
const SERVICE_INFO = {
  success: true,
  message: 'Eco Monitoring API',
  version: '1.0.0',
  endpoints: { stations: '/api/stations', measurements: '/api/measurements', saveecobot: '/api/saveecobot' },
  usage: {
    stations: 'GET /api/stations | GET /api/stations/:id | POST {name,location} | PUT/DELETE /api/stations/:id',
    measurements: 'GET /api/measurements | GET /api/measurements/:id | POST {stationId,...} | PUT/DELETE /api/measurements/:id',
    saveecobot: 'GET /api/saveecobot | GET /api/saveecobot/sync'
  },
  health: '/health'
};

app.get('/', (req, res) => res.json(SERVICE_INFO));

// Mount routes
app.use('/api/stations', stationRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/saveecobot', saveecobotRoutes);

app.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Not Found' }));

// Error handler
app.use(errorHandler);

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecomonitoring';
const PORT = process.env.PORT || 3000;

mongoose.connect(MONGO).then(async () => {
  // Persist a small service info document for discovery/versioning
  try {
    const info = {
      key: 'api_info',
      success: true,
      message: 'Eco Monitoring API',
      version: '1.0.0',
      endpoints: {
        stations: '/api/stations',
        measurements: '/api/measurements',
        saveecobot: '/api/saveecobot'
      },
      health: '/health'
    };

    await ServiceInfo.findOneAndUpdate({ key: 'api_info' }, { $set: info }, { upsert: true, new: true, setDefaultsOnInsert: true });
    console.log('ServiceInfo upserted');
  } catch (e) {
    console.error('Failed to persist ServiceInfo:', e.message || e);
  }

  app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
}).catch(err => {
  console.error('MongoDB connection error:', err.message || err);
  // still start server in case user wants to use non-db routes
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Server listening on ${port} (Mongo connection failed)`));
});

export default app;
