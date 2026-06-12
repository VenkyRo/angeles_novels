import mongoose, { Schema, Document } from 'mongoose';

export interface INovel extends Document {
  title: string;
  slug: string;
  author: string;
  category: string;
  shortSummary: string;
  description: string;
  coverImageUrl: string;
  coverImagePublicId: string;
  tags: string[];
  novelStatus: 'ONGOING' | 'COMPLETED';
  publishStatus: 'DRAFT' | 'PUBLISHED';
  totalViews: number;
  createdAt: Date;
  updatedAt: Date;
}

const NovelSchema = new Schema<INovel>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    shortSummary: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    coverImageUrl: { type: String, default: '' },
    coverImagePublicId: { type: String, default: '' },
    tags: [{ type: String, trim: true }],
    novelStatus: { type: String, enum: ['ONGOING', 'COMPLETED'], default: 'ONGOING' },
    publishStatus: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT' },
    totalViews: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default (mongoose.models.Novel as mongoose.Model<INovel>) || mongoose.model<INovel>('Novel', NovelSchema);
