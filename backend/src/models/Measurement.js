import mongoose from 'mongoose';

const measurementSchema = new mongoose.Schema({
  // Основні поля для нашого API
  stationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Station'
  },
  type: {
    type: String,
    enum: ['air_quality', 'water_quality', 'soil_quality', 'noise_level'],
  },
  value: {
    type: Number,
    min: 0
  },
  unit: {
    type: String,
    trim: true
  },
  measuredAt: {
    type: Date,
    default: Date.now
  },
  description: {
    type: String,
    trim: true
  },
  parameters: {
    temperature: Number,
    humidity: Number,
    windSpeed: Number,
    pressure: Number
  },
  
  // Поля для SaveEcoBot інтеграції
  station_id: {
    type: String,
    index: true
  },
  measurement_time: {
    type: Date,
    index: true
  },
  pollutants: [{
    pollutant: String, // PM2.5, PM10, NO2, SO2, O3, CO тощо
    value: Number,
    unit: String,
    averaging_period: String, // '1h', '24h', 'realtime'
    quality_flag: {
      type: String,
      enum: ['valid', 'invalid', 'questionable'],
      default: 'valid'
    }
  }],
  
  // Розділимо metadata на окремі поля
  source: {
    type: String,
    enum: ['manual', 'SaveEcoBot', 'API'],
    default: 'manual'
  },
  original_data: mongoose.Schema.Types.Mixed
}, {
  timestamps: true
});

// Індекси для швидкого пошуку
measurementSchema.index({ stationId: 1, type: 1, measuredAt: -1 });
measurementSchema.index({ measuredAt: -1 });
measurementSchema.index({ station_id: 1, measurement_time: -1 });
measurementSchema.index({ source: 1 });

const Measurement = mongoose.model('Measurement', measurementSchema);

export default Measurement;