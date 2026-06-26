import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { SyncLog } from '../models/SyncLog';

// Load root dotenv
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/leetcode-navigator';

async function main() {
  try {
    await mongoose.connect(MONGODB_URI);
    const logs = await SyncLog.find().sort({ startedAt: -1 }).limit(3);
    console.log('--- RECENT SYNC LOGS ---');
    console.log(JSON.stringify(logs, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Failed:', err);
    process.exit(1);
  }
}

main();
