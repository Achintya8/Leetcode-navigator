import Queue from 'bull';
import cron from 'node-cron';
import { REDIS_URL } from '../config/redis';
import { syncGithubSubmissions } from '../services/githubService';
import { SyncLog } from '../models/SyncLog';

// 1. Create Bull Queue
export const syncQueue = new Queue('github-sync', REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000, // Start with 5s backoff
    },
    removeOnComplete: true,
  },
});

// 2. Define Queue Processor
syncQueue.process(async (job) => {
  console.log(`[Job ${job.id}] Sync execution started.`);
  
  const syncLog = new SyncLog({
    status: 'failed', // Default to failed if crash occurs
    problemsAdded: 0,
    problemsUpdated: 0,
    syncErrors: [],
    startedAt: new Date(),
  });
  await syncLog.save();

  try {
    job.progress(10);
    
    const result = await syncGithubSubmissions((progress) => {
      console.log(`[Job ${job.id}] ${progress}`);
      job.log(progress);
    });

    job.progress(90);

    // Determine status
    let finalStatus: 'success' | 'partial' | 'failed' = 'success';
    if (result.errors.length > 0) {
      finalStatus = (result.added > 0 || result.updated > 0) ? 'partial' : 'failed';
    }

    syncLog.status = finalStatus;
    syncLog.problemsAdded = result.added;
    syncLog.problemsUpdated = result.updated;
    syncLog.syncErrors = result.errors;
    syncLog.completedAt = new Date();
    await syncLog.save();

    job.progress(100);
    console.log(`[Job ${job.id}] Sync completed. Status: ${finalStatus}`);
    
    return {
      status: finalStatus,
      added: result.added,
      updated: result.updated,
      errorsCount: result.errors.length,
    };
  } catch (error: any) {
    console.error(`[Job ${job.id}] Exception encountered during sync job:`, error);
    syncLog.status = 'failed';
    syncLog.syncErrors.push(error.message);
    syncLog.completedAt = new Date();
    await syncLog.save();
    throw error;
  }
});

// 3. Schedule Daily 2 AM UTC Sync via Node-cron
export const startCronScheduler = () => {
  // Cron pattern: 0 2 * * * (Minutes Hours Day-of-month Month Day-of-week)
  cron.schedule('0 2 * * *', async () => {
    console.log('Daily cron scheduler triggered for GitHub Sync (2 AM UTC)...');
    try {
      const activeJobs = await syncQueue.getJobs(['waiting', 'active']);
      if (activeJobs.length === 0) {
        await syncQueue.add({});
        console.log('Daily sync job pushed into sync queue.');
      } else {
        console.log('Sync job is already in queue or running. Skipping daily cron trigger.');
      }
    } catch (err) {
      console.error('Error adding daily cron job to sync queue:', err);
    }
  }, {
    timezone: 'UTC',
  });
  console.log('Daily cron scheduler registered (2 AM UTC).');
};
