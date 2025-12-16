import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import stationRoutes from './routes/stationRoutes.js';
import measurementRoutes from './routes/measurementRoutes.js';
import saveecobotRoutes from './routes/saveecobot.js';
import waterMixingRoutes from './routes/waterMixingRoutes.js';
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
  endpoints: { 
    stations: '/api/stations', 
    measurements: '/api/measurements', 
    saveecobot: '/api/saveecobot',
    waterMixing: '/api/water-mixing'
  },
  usage: {
    stations: 'GET /api/stations | GET /api/stations/:id | POST {name,location} | PUT/DELETE /api/stations/:id',
    measurements: 'GET /api/measurements | GET /api/measurements/:id | POST {stationId,...} | PUT/DELETE /api/measurements/:id',
    saveecobot: 'GET /api/saveecobot | GET /api/saveecobot/sync',
    waterMixing: 'POST /api/water-mixing/calc {Cbg,Cd,Qr,Qd,n} | GET /api/water-mixing | POST /api/water-mixing/generate'
  },
  health: '/health'
};

app.get('/', (req, res) => res.json(SERVICE_INFO));

// Mount routes
app.use('/api/stations', stationRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/saveecobot', saveecobotRoutes);
app.use('/api/water-mixing', waterMixingRoutes);

app.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Not Found' }));

// Error handler
app.use(errorHandler);

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecomonitoring';
const PORT = process.env.PORT || 3000;

mongoose.connect(MONGO).then(async () => {
  console.log('✅ Connected to MongoDB');
  app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
}).catch(err => {
  console.error('MongoDB connection error:', err.message || err);
  // still start server in case user wants to use non-db routes
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Server listening on ${port} (Mongo connection failed)`));
});

export default app;
