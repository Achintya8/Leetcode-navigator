import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { Problem } from '../models/Problem';

// Load root dotenv
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/leetcode-navigator';

async function main() {
  try {
    await mongoose.connect(MONGODB_URI);
    const count = await Problem.countDocuments();
    console.log(`Total Problems in DB: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();
