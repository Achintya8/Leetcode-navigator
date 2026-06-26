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
    const problems = await Problem.find().limit(5);
    console.log('--- FILE HEADER INSPECTION ---');
    for (const p of problems) {
      console.log(`Path: ${p.filePath}`);
      console.log(`Parsed Title: ${p.title}`);
      console.log(`Parsed Difficulty: ${p.difficulty}`);
      console.log(`Parsed Topics: ${p.topics.join(', ')}`);
      console.log('Code Snippet:');
      console.log(p.sourceCode.substring(0, 250));
      console.log('--------------------------------------\n');
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();
