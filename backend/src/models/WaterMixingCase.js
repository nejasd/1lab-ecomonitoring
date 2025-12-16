import mongoose from 'mongoose';

const waterMixingCaseSchema = new mongoose.Schema(
  {
    river: {
      type: String,
      required: [true, 'River name is required'],
      trim: true,
      maxlength: [200, 'River name cannot exceed 200 characters'],
    },
    Qr: {
      type: Number,
      required: [true, 'River flow rate (Qr) is required'],
      min: [0.001, 'River flow rate must be greater than 0'],
      max: [10000, 'River flow rate cannot exceed 10000 m³/s'],
    },
    Qd: {
      type: Number,
      required: [true, 'Discharge flow rate (Qd) is required'],
      min: [0.001, 'Discharge flow rate must be greater than 0'],
      max: [100, 'Discharge flow rate cannot exceed 100 m³/s'],
    },
    Cbg: {
      type: Number,
      required: [true, 'Background concentration (Cbg) is required'],
      min: [0, 'Background concentration cannot be negative'],
      max: [1000, 'Background concentration cannot exceed 1000 mg/L'],
    },
    Cd: {
      type: Number,
      required: [true, 'Discharge concentration (Cd) is required'],
      min: [0, 'Discharge concentration cannot be negative'],
      max: [10000, 'Discharge concentration cannot exceed 10000 mg/L'],
    },
    n: {
      type: Number,
      required: [true, 'Mixing coefficient (n) is required'],
      min: [1, 'Mixing coefficient must be at least 1'],
      max: [10, 'Mixing coefficient cannot exceed 10'],
      default: 1,
    },
    Cmax: {
      type: Number,
      required: [true, 'Maximum concentration (Cmax) is required'],
      min: [0, 'Maximum concentration cannot be negative'],
    },
    pollutant: {
      type: String,
      trim: true,
      maxlength: [100, 'Pollutant name cannot exceed 100 characters'],
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient querying
waterMixingCaseSchema.index({ river: 1, createdAt: -1 });
waterMixingCaseSchema.index({ Cmax: -1 });
waterMixingCaseSchema.index({ createdAt: -1 });

// Virtual for dilution ratio
waterMixingCaseSchema.virtual('dilutionRatio').get(function () {
  return this.Qr / (this.Qr + this.Qd);
});

// Virtual for concentration reduction
waterMixingCaseSchema.virtual('reductionPercent').get(function () {
  if (this.Cd === 0) return 0;
  return ((this.Cd - this.Cmax) / this.Cd) * 100;
});

const WaterMixingCase = mongoose.model('WaterMixingCase', waterMixingCaseSchema);

export default WaterMixingCase;
