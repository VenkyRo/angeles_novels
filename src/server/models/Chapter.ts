import mongoose, { Schema, Document } from 'mongoose';

export interface IChapter extends Document {
  novelId: mongoose.Types.ObjectId;
  chapterNumber: number;
  title: string;
  content: string;
  publishStatus: 'DRAFT' | 'PUBLISHED';
  publishedAt: Date | null;
  views: number;
  likedBy: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const ChapterSchema = new Schema<IChapter>(
  {
    novelId: { type: Schema.Types.ObjectId, ref: 'Novel', required: true },
    chapterNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    publishStatus: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT' },
    publishedAt: { type: Date, default: null },
    views: { type: Number, default: 0 },
    likedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

// Add unique compound index for novelId + chapterNumber
ChapterSchema.index({ novelId: 1, chapterNumber: 1 }, { unique: true });

export default (mongoose.models.Chapter as mongoose.Model<IChapter>) || mongoose.model<IChapter>('Chapter', ChapterSchema);
