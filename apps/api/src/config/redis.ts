import dotenv from 'dotenv';

dotenv.config();

export const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

console.log(`Configured Redis connection URL: ${REDIS_URL}`);
