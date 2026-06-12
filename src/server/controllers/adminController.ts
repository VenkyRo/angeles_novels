import { Response } from 'express';
import User from '../models/User.js';
import Novel from '../models/Novel.js';
import Chapter from '../models/Chapter.js';
import Bookmark from '../models/Bookmark.js';
import Comment from '../models/Comment.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getAdminDashboard(req: AuthRequest, res: Response): Promise<any> {
  try {
    // 1. Core counters in parallel
    const [
      totalNovels,
      publishedNovels,
      draftNovels,
      totalChapters,
      publishedChapters,
      draftChapters,
      totalUsers,
      totalBannedUsers,
      pendingComments,
      approvedComments,
      totalBookmarks
    ] = await Promise.all([
      Novel.countDocuments(),
      Novel.countDocuments({ publishStatus: 'PUBLISHED' }),
      Novel.countDocuments({ publishStatus: 'DRAFT' }),
      Chapter.countDocuments(),
      Chapter.countDocuments({ publishStatus: 'PUBLISHED' }),
      Chapter.countDocuments({ publishStatus: 'DRAFT' }),
      User.countDocuments({ role: 'USER' }),
      User.countDocuments({ isBanned: true, role: 'USER' }),
      Comment.countDocuments({ status: 'PENDING' }),
      Comment.countDocuments({ status: 'APPROVED' }),
      Bookmark.countDocuments()
    ]);

    // 2. Views and Likes Aggregations from Chapters
    const chaptersData = await Chapter.find().select('views likedBy');
    let totalChapterViews = 0;
    let totalLikes = 0;

    chaptersData.forEach((ch) => {
      totalChapterViews += ch.views || 0;
      if (ch.likedBy) {
        totalLikes += ch.likedBy.length;
      }
    });

    // 3. Recently Added/Modified Content
    const [
      recentNovels,
      recentChapters,
      recentComments,
      recentUsers
    ] = await Promise.all([
      Novel.find().select('title slug author category publishStatus updatedAt').sort({ createdAt: -1 }).limit(5),
      Chapter.find().populate('novelId', 'title slug').sort({ createdAt: -1 }).limit(5),
      Comment.find({ status: 'PENDING' }).populate('userId', 'name').populate('novelId', 'title slug').populate('chapterId', 'chapterNumber').sort({ createdAt: -1 }).limit(5),
      User.find({ role: 'USER' }).select('name email isBanned createdAt').sort({ createdAt: -1 }).limit(5)
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalNovels,
        publishedNovels,
        draftNovels,
        totalChapters,
        publishedChapters,
        draftChapters,
        totalUsers,
        totalBannedUsers,
        pendingComments,
        approvedComments,
        totalChapterViews,
        totalLikes,
        totalBookmarks
      },
      recent: {
        novels: recentNovels,
        chapters: recentChapters,
        comments: recentComments,
        users: recentUsers
      }
    });
  } catch (err: any) {
    console.error('Admin Dashboard Stats Error:', err);
    return res.status(500).json({ success: false, message: 'Server error generating dashboard analytics' });
  }
}

export async function getAllUsers(req: AuthRequest, res: Response): Promise<any> {
  const { search, isBanned } = req.query;
  const query: any = { role: 'USER' }; // do not manage other admin logins unless configured

  if (isBanned === 'true') {
    query.isBanned = true;
  } else if (isBanned === 'false') {
    query.isBanned = false;
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  try {
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, users });
  } catch (err: any) {
    console.error('Get All Users Error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading reading memberships' });
  }
}

export async function banUser(req: AuthRequest, res: Response): Promise<any> {
  const { userId } = req.params;
  const { reason } = req.body;

  if (!reason || !reason.trim()) {
    return res.status(400).json({ success: false, message: 'Please specify a reason for banning this user' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'ADMIN') {
      return res.status(400).json({ success: false, message: 'Administrator accounts cannot be banned' });
    }

    user.isBanned = true;
    user.banReason = reason;
    user.bannedAt = new Date();
    await user.save();

    return res.status(200).json({ success: true, message: `Reader has been banned. Reason: ${reason}`, user });
  } catch (err: any) {
    console.error('Ban User Error:', err);
    return res.status(500).json({ success: false, message: 'Server error banning user' });
  }
}

export async function unbanUser(req: AuthRequest, res: Response): Promise<any> {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isBanned = false;
    user.banReason = '';
    user.bannedAt = null;
    await user.save();

    return res.status(200).json({ success: true, message: 'User has been unbanned successfully', user });
  } catch (err: any) {
    console.error('Unban User Error:', err);
    return res.status(500).json({ success: false, message: 'Server error unbanning user' });
  }
}

export async function deleteUser(req: AuthRequest, res: Response): Promise<any> {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'ADMIN') {
      return res.status(400).json({ success: false, message: 'Cannot delete administrator account' });
    }

    // Cascading cleanups
    // 1. Delete comments and bookmarks
    await Comment.deleteMany({ userId });
    await Bookmark.deleteMany({ userId });

    // 2. Remove user's likes from chapters
    await Chapter.updateMany({}, { $pull: { likedBy: user._id } });

    // 3. Delete user
    await User.findByIdAndDelete(userId);

    return res.status(200).json({ success: true, message: 'User account and all associated activity deleted successfully' });
  } catch (err: any) {
    console.error('Delete User Error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
}
