import mongoose, { Schema, Document } from 'mongoose';

export interface IBookmark extends Document {
  userId: mongoose.Types.ObjectId;
  novelId: mongoose.Types.ObjectId;
  chapterId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const BookmarkSchema = new Schema<IBookmark>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  novelId: { type: Schema.Types.ObjectId, ref: 'Novel', required: true },
  chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter', required: true },
  createdAt: { type: Date, default: Date.now }
});

// Compound unique index to prevent duplicate bookmarks for the same user and chapter
BookmarkSchema.index({ userId: 1, chapterId: 1 }, { unique: true });

export default (mongoose.models.Bookmark as mongoose.Model<IBookmark>) || mongoose.model<IBookmark>('Bookmark', BookmarkSchema);
