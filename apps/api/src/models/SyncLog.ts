import { Schema, model, Document } from 'mongoose';
import { ISyncLog } from '@leetcode-navigator/shared-types';

export interface SyncLogDocument extends Omit<ISyncLog, '_id'>, Document {}

const SyncLogSchema = new Schema<SyncLogDocument>(
  {
    status: { type: String, enum: ['success', 'partial', 'failed'], required: true },
    problemsAdded: { type: Number, default: 0 },
    problemsUpdated: { type: Number, default: 0 },
    syncErrors: { type: [String], default: [] },
    startedAt: { type: Date, required: true },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export const SyncLog = model<SyncLogDocument>('SyncLog', SyncLogSchema);
export default SyncLog;
