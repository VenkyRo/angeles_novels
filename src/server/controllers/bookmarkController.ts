import { Response } from 'express';
import Bookmark from '../models/Bookmark.js';
import Chapter from '../models/Chapter.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getSavedBookmarks(req: AuthRequest, res: Response): Promise<any> {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in to retrieve bookmarks' });
  }

  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id })
      .populate({
        path: 'novelId',
        select: 'title slug coverImageUrl category'
      })
      .populate({
        path: 'chapterId',
        select: 'chapterNumber title publishStatus'
      })
      .sort({ createdAt: -1 });

    // Filter bookmarks whose chapters might have been deleted or became draft
    const validBookmarks = bookmarks.filter((b: any) => b.novelId && b.chapterId && b.chapterId.publishStatus === 'PUBLISHED');

    return res.status(200).json({ success: true, bookmarks: validBookmarks });
  } catch (err: any) {
    console.error('Get Bookmarks Error:', err);
    return res.status(500).json({ success: false, message: 'Server error retrieving bookmarks list' });
  }
}

export async function addBookmark(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;

  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in' });
  }

  try {
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    // Check if duplicate bookmark exists
    const existingBookmark = await Bookmark.findOne({ userId: req.user._id, chapterId });
    if (existingBookmark) {
      return res.status(400).json({ success: false, message: 'This chapter has already been bookmarked' });
    }

    const bookmark = await Bookmark.create({
      userId: req.user._id,
      novelId: chapter.novelId,
      chapterId: chapter._id
    });

    return res.status(201).json({ success: true, message: 'Bookmark saved successfully', bookmark });
  } catch (err: any) {
    console.error('Add Bookmark Error:', err);
    return res.status(500).json({ success: false, message: 'Server error adding bookmark' });
  }
}

export async function removeBookmark(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;

  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in' });
  }

  try {
    const deleted = await Bookmark.findOneAndDelete({ userId: req.user._id, chapterId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Bookmark not found' });
    }

    return res.status(200).json({ success: true, message: 'Bookmark removed successfully' });
  } catch (err: any) {
    console.error('Remove Bookmark Error:', err);
    return res.status(500).json({ success: false, message: 'Server error removing bookmark' });
  }
}
