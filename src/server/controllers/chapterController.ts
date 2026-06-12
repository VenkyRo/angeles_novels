import { Request, Response } from 'express';
import Chapter from '../models/Chapter.js';
import Novel from '../models/Novel.js';
import Bookmark from '../models/Bookmark.js';
import Comment from '../models/Comment.js';
import { AuthRequest } from '../middleware/auth.js';

// In-memory view safeguard to prevent view spamming
const viewSafeguard = new Map<string, number>();
const VIEW_SPAM_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes cooldown

export async function getLikedChapters(req: AuthRequest, res: Response): Promise<any> {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in' });
  }
  try {
    const chapters = await Chapter.find({ likedBy: req.user._id })
      .populate('novelId', 'title slug')
      .sort({ updatedAt: -1 });
    return res.status(200).json({ success: true, chapters });
  } catch (err: any) {
    console.error('Get Liked Chapters Error:', err);
    return res.status(500).json({ success: false, message: 'Server error retrieving liked chapters' });
  }
}

export async function getChaptersByNovelSlug(req: AuthRequest, res: Response): Promise<any> {
  const { slug } = req.params;
  const isAdminRequest = req.user && req.user.role === 'ADMIN';

  try {
    const novel = await Novel.findOne({ slug });
    if (!novel) {
      return res.status(404).json({ success: false, message: 'Novel not found' });
    }

    const query: any = { novelId: novel._id };
    if (!isAdminRequest) {
      query.publishStatus = 'PUBLISHED';
    }

    const chapters = await Chapter.find(query)
      .select('chapterNumber title publishStatus publishedAt views likedBy')
      .sort({ chapterNumber: 1 });

    return res.status(200).json({ success: true, chapters });
  } catch (err: any) {
    console.error('Get Novel Chapters Error:', err);
    return res.status(500).json({ success: false, message: 'Server error retrieving chapters list' });
  }
}

export async function getChapterById(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;
  const isAdminRequest = req.user && req.user.role === 'ADMIN';

  try {
    const chapter = await Chapter.findById(chapterId).populate('novelId', 'title slug publishStatus');
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    if (chapter.publishStatus === 'DRAFT' && !isAdminRequest) {
      return res.status(403).json({ success: false, message: 'This chapter is currently in draft and cannot be viewed' });
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const safeguardKey = `${clientIp}-${chapterId}`;
    const now = Date.now();
    const lastViewedAt = viewSafeguard.get(safeguardKey);

    if (!lastViewedAt || (now - lastViewedAt > VIEW_SPAM_COOLDOWN_MS)) {
      chapter.views = (chapter.views || 0) + 1;
      await chapter.save();
      
      if (chapter.novelId) {
        await Novel.findByIdAndUpdate(chapter.novelId._id, { $inc: { totalViews: 1 } });
      }

      viewSafeguard.set(safeguardKey, now);
      if (viewSafeguard.size > 1000) {
        for (const [key, timestamp] of viewSafeguard.entries()) {
          if (now - timestamp > VIEW_SPAM_COOLDOWN_MS) {
            viewSafeguard.delete(key);
          }
        }
      }
    }

    let isLikedByCurrentUser = false;
    let isBookmarkedByCurrentUser = false;

    if (req.user) {
      isLikedByCurrentUser = chapter.likedBy.includes(req.user._id);
      const bookmark = await Bookmark.findOne({ userId: req.user._id, chapterId: chapter._id });
      isBookmarkedByCurrentUser = !!bookmark;
    }

    return res.status(200).json({
      success: true,
      chapter: {
        ...chapter.toObject(),
        isLikedByCurrentUser,
        isBookmarkedByCurrentUser,
        likesCount: chapter.likedBy.length
      }
    });
  } catch (err: any) {
    console.error('Get Chapter ID Error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading chapter content' });
  }
}

export async function getChapterNavigation(req: Request, res: Response): Promise<any> {
  const { chapterId } = req.params;

  try {
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    const publishedChapters = await Chapter.find({
      novelId: chapter.novelId,
      publishStatus: 'PUBLISHED'
    })
      .select('_id chapterNumber title')
      .sort({ chapterNumber: 1 });

    const currentIndex = publishedChapters.findIndex((c) => c._id.toString() === chapter._id.toString());

    let previousChapter = null;
    let nextChapter = null;

    if (currentIndex !== -1) {
      if (currentIndex > 0) {
        previousChapter = publishedChapters[currentIndex - 1];
      }
      if (currentIndex < publishedChapters.length - 1) {
        nextChapter = publishedChapters[currentIndex + 1];
      }
    }

    return res.status(200).json({
      success: true,
      navigation: {
        previousChapter,
        nextChapter
      }
    });
  } catch (err: any) {
    console.error('Chapter Navigation Query Error:', err);
    return res.status(500).json({ success: false, message: 'Server error resolving chapter navigation sequence' });
  }
}

export async function likeChapter(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;

  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in to like chapters' });
  }

  try {
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    const userId = req.user._id;

    if (chapter.likedBy.includes(userId)) {
      return res.status(400).json({ success: false, message: 'You have already liked this chapter' });
    }

    chapter.likedBy.push(userId);
    await chapter.save();

    return res.status(200).json({
      success: true,
      message: 'Chapter liked successfully',
      likesCount: chapter.likedBy.length
    });
  } catch (err: any) {
    console.error('Like Chapter Error:', err);
    return res.status(500).json({ success: false, message: 'Server error processing chapter like' });
  }
}

export async function unlikeChapter(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;

  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in' });
  }

  try {
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    const userId = req.user._id;

    if (!chapter.likedBy.includes(userId)) {
      return res.status(400).json({ success: false, message: 'You have not liked this chapter yet' });
    }

    chapter.likedBy = chapter.likedBy.filter((id: any) => id.toString() !== userId.toString());
    await chapter.save();

    return res.status(200).json({
      success: true,
      message: 'Like removed successfully',
      likesCount: chapter.likedBy.length
    });
  } catch (err: any) {
    console.error('Unlike Chapter Error:', err);
    return res.status(500).json({ success: false, message: 'Server error processing unlike' });
  }
}

export async function createChapter(req: AuthRequest, res: Response): Promise<any> {
  const { novelId } = req.params;
  const { chapterNumber, title, content, publishStatus } = req.body;

  if (!chapterNumber || !title || !content) {
    return res.status(400).json({ success: false, message: 'Please provide chapter number, title, and content' });
  }

  try {
    const novel = await Novel.findById(novelId);
    if (!novel) {
      return res.status(404).json({ success: false, message: 'Parent novel not found' });
    }

    const duplicate = await Chapter.findOne({ novelId, chapterNumber });
    if (duplicate) {
      return res.status(400).json({ success: false, message: `Chapter number ${chapterNumber} already exists in this novel` });
    }

    const chapter = await Chapter.create({
      novelId,
      chapterNumber: Number(chapterNumber),
      title,
      content,
      publishStatus: publishStatus || 'DRAFT',
      publishedAt: publishStatus === 'PUBLISHED' ? new Date() : null
    });

    return res.status(201).json({ success: true, message: 'Chapter added successfully', chapter });
  } catch (err: any) {
    console.error('Create Chapter Error:', err);
    return res.status(500).json({ success: false, message: 'Server error creating chapter' });
  }
}

export async function updateChapter(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;
  const { chapterNumber, title, content, publishStatus } = req.body;

  try {
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    if (chapterNumber && Number(chapterNumber) !== chapter.chapterNumber) {
      const duplicate = await Chapter.findOne({ novelId: chapter.novelId, chapterNumber: Number(chapterNumber) });
      if (duplicate) {
        return res.status(400).json({ success: false, message: `Chapter number ${chapterNumber} already exists in this novel` });
      }
      chapter.chapterNumber = Number(chapterNumber);
    }

    if (title) chapter.title = title;
    if (content) chapter.content = content;
    
    if (publishStatus) {
      if (publishStatus === 'PUBLISHED' && chapter.publishStatus !== 'PUBLISHED') {
        chapter.publishedAt = new Date();
      } else if (publishStatus === 'DRAFT') {
        chapter.publishedAt = null;
      }
      chapter.publishStatus = publishStatus;
    }

    await chapter.save();

    return res.status(200).json({ success: true, message: 'Chapter updated successfully', chapter });
  } catch (err: any) {
    console.error('Update Chapter Error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating chapter' });
  }
}

export async function deleteChapter(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;

  try {
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    await Bookmark.deleteMany({ chapterId });
    await Comment.deleteMany({ chapterId });

    await Chapter.findByIdAndDelete(chapterId);

    return res.status(200).json({ success: true, message: 'Chapter and its linked metadata successfully deleted' });
  } catch (err: any) {
    console.error('Delete Chapter Error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting chapter' });
  }
}
