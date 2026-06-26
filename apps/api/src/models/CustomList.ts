import { Schema, model, Document } from 'mongoose';
import { ICustomList } from '@leetcode-navigator/shared-types';

export interface CustomListDocument extends Omit<ICustomList, '_id'>, Document {}

const CustomListSchema = new Schema<CustomListDocument>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, default: '' },
    problemIds: [{ type: Schema.Types.ObjectId, ref: 'Problem' }],
    order: { type: [Number], default: [] },
  },
  { timestamps: true }
);

export const CustomList = model<CustomListDocument>('CustomList', CustomListSchema);
export default CustomList;
