import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import WaterMixingCase from '../src/models/WaterMixingCase.js';
import { compute } from '../src/utils/waterMixingCalculator.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecomonitoring';

async function seedWaterMixing() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Read seed data
    const dataPath = path.join(__dirname, 'waterMixing.json');
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const seedData = JSON.parse(rawData);

    console.log(`Found ${seedData.length} water mixing cases to seed`);

    // Clear existing data
    const deleteResult = await WaterMixingCase.deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} existing cases`);

    // Calculate Cmax for each case and insert
    const casesToInsert = seedData.map((item) => {
      const calculation = compute({
        Cbg: item.Cbg,
        Cd: item.Cd,
        Qr: item.Qr,
        Qd: item.Qd,
        n: item.n,
      });

      return {
        river: item.river,
        Qr: item.Qr,
        Qd: item.Qd,
        Cbg: item.Cbg,
        Cd: item.Cd,
        n: item.n,
        Cmax: calculation.result.Cmax,
        pollutant: item.pollutant,
        notes: item.notes,
      };
    });

    const result = await WaterMixingCase.insertMany(casesToInsert);
    console.log(`✅ Successfully seeded ${result.length} water mixing cases`);

    // Show some stats
    const stats = await WaterMixingCase.aggregate([
      {
        $group: {
          _id: null,
          avgCmax: { $avg: '$Cmax' },
          maxCmax: { $max: '$Cmax' },
          minCmax: { $min: '$Cmax' },
          count: { $sum: 1 },
        },
      },
    ]);

    console.log('\nStatistics:');
    console.log(`  Total cases: ${stats[0].count}`);
    console.log(`  Avg Cmax: ${stats[0].avgCmax.toFixed(3)} mg/L`);
    console.log(`  Max Cmax: ${stats[0].maxCmax.toFixed(3)} mg/L`);
    console.log(`  Min Cmax: ${stats[0].minCmax.toFixed(3)} mg/L`);

    await mongoose.connection.close();
    console.log('\n✅ Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding water mixing data:', error);
    process.exit(1);
  }
}

seedWaterMixing();
