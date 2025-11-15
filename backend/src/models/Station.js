import mongoose from 'mongoose';

const stationSchema = new mongoose.Schema({
  // Основні поля для сумісності з нашим API
  name: { 
    type: String, 
    required: true,
    trim: true 
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  coordinates: {
    latitude: { type: Number },
    longitude: { type: Number }
  },
  description: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Поля для SaveEcoBot інтеграції
  station_id: {
    type: String,
    unique: true,
    sparse: true // дозволяє null значення для backward compatibility
  },
  city_name: String,
  station_name: String,
  local_name: String,
  timezone: String,
  platform_name: String,
  measured_parameters: [String],
  
  // Геолокація у форматі GeoJSON для SaveEcoBot
  geoLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: [Number] // [longitude, latitude]
  },
  
  // Метадані як окремі поля щоб уникнути конфліктів
  source: {
    type: String,
    default: 'manual'
  },
  last_measurement: Date,
  
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Індекси
stationSchema.index({ station_id: 1 });
stationSchema.index({ geoLocation: '2dsphere' });
stationSchema.index({ source: 1 });

// Методи
stationSchema.methods.updateLastMeasurement = async function() {
  this.last_measurement = new Date();
  return this.save();
};

const Station = mongoose.model('Station', stationSchema);

export default Station;
