import { Schema, model, Document } from 'mongoose';
import { IProblem } from '@leetcode-navigator/shared-types';

export interface ProblemDocument extends Omit<IProblem, '_id'>, Document {}

const ProblemSchema = new Schema<ProblemDocument>(
  {
    problemNumber: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
    topics: { type: [String], default: [] },
    sourceCode: { type: String, required: true },
    filePath: { type: String, required: true },
    githubSha: { type: String, required: true },
    lastSyncedAt: { type: Date, required: true },
    starred: { type: Boolean, default: false, index: true },
    notes: { type: String, default: '' },
    customLists: [{ type: Schema.Types.ObjectId, ref: 'CustomList' }],
    visualizationConfig: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Problem = model<ProblemDocument>('Problem', ProblemSchema);
export default Problem;
