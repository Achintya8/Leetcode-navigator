import { Router, Request, Response } from 'express';
import { syncQueue } from '../jobs/syncQueue';
import { SyncLog } from '../models/SyncLog';
import crypto from 'crypto';

export const syncRouter = Router();

// POST /api/sync (Manual sync trigger)
syncRouter.post('/', async (req: Request, res: Response) => {
  try {
    // Check if sync is already running
    const activeJobs = await syncQueue.getJobs(['active', 'waiting']);
    if (activeJobs.length > 0) {
      return res.status(409).json({
        message: 'A synchronization job is already running or queued.',
        jobId: activeJobs[0].id,
      });
    }

    const job = await syncQueue.add({});
    res.json({
      message: 'Sync job queued successfully',
      jobId: job.id,
    });
  } catch (error: any) {
    console.error('Error manual syncing:', error);
    res.status(500).json({ error: 'Failed to schedule manual sync' });
  }
});

// GET /api/sync/status (Current sync status and last logs)
syncRouter.get('/status', async (req: Request, res: Response) => {
  try {
    const activeJobs = await syncQueue.getJobs(['active', 'waiting']);
    const isSyncing = activeJobs.length > 0;

    // Fetch the most recent sync logs
    const recentLogs = await SyncLog.find()
      .sort({ startedAt: -1 })
      .limit(5);

    res.json({
      isSyncing,
      activeJobId: (isSyncing && activeJobs[0]) ? activeJobs[0].id : null,
      lastSyncLog: recentLogs[0] || null,
      history: recentLogs,
    });
  } catch (error: any) {
    console.error('Error fetching sync status:', error);
    res.status(500).json({ error: 'Failed to fetch sync status' });
  }
});

// POST /api/sync/webhook (GitHub Webhook handler)
syncRouter.post('/webhook', async (req: Request, res: Response) => {
  try {
    const signature = req.headers['x-hub-signature-256'];
    const secret = process.env.WEBHOOK_SECRET;

    // Optional webhook verification
    if (secret && signature) {
      const payload = JSON.stringify(req.body);
      const hmac = crypto.createHmac('sha256', secret);
      const digest = 'sha256=' + hmac.update(payload).digest('hex');

      if (signature !== digest) {
        return res.status(401).json({ error: 'Invalid webhook signature' });
      }
    }

    // Check if it's a push event on the target branch
    const ref = req.body.ref; // e.g. "refs/heads/main"
    const targetBranch = process.env.GITHUB_BRANCH || 'main';

    if (ref === `refs/heads/${targetBranch}`) {
      console.log(`GitHub push event received for branch ${targetBranch}. Enqueuing sync...`);
      await syncQueue.add({});
      return res.json({ message: 'Sync queued from webhook event' });
    }

    res.json({ message: 'Event ignored (not pushing to target branch)' });
  } catch (error: any) {
    console.error('Webhook processing failed:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});
