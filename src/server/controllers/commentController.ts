import { Request, Response } from 'express';
import Comment from '../models/Comment.js';
import Chapter from '../models/Chapter.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getChapterComments(req: Request, res: Response): Promise<any> {
  const { chapterId } = req.params;

  try {
    const comments = await Comment.find({ chapterId, status: 'APPROVED' })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, comments });
  } catch (err: any) {
    console.error('Get Chapter Comments Error:', err);
    return res.status(500).json({ success: false, message: 'Server error retrieving comments' });
  }
}

export async function addComment(req: AuthRequest, res: Response): Promise<any> {
  const { chapterId } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ success: false, message: 'Comment content is required' });
  }

  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in' });
  }

  try {
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    const comment = await Comment.create({
      userId: req.user._id,
      novelId: chapter.novelId,
      chapterId: chapter._id,
      content,
      status: 'PENDING' // must default to pending approval
    });

    return res.status(201).json({
      success: true,
      message: 'Comment submitted successfully and is pending administrator approval.',
      comment
    });
  } catch (err: any) {
    console.error('Add Comment Error:', err);
    return res.status(500).json({ success: false, message: 'Server error saving comment' });
  }
}

// Admin API: Get all comments
export async function getAllComments(req: AuthRequest, res: Response): Promise<any> {
  const { status } = req.query;
  const query: any = {};

  if (status) {
    query.status = status; // 'PENDING', 'APPROVED', 'REJECTED'
  }

  try {
    const comments = await Comment.find(query)
      .populate('userId', 'name email')
      .populate('novelId', 'title slug')
      .populate('chapterId', 'chapterNumber title')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, comments });
  } catch (err: any) {
    console.error('Get All Comments Error:', err);
    return res.status(500).json({ success: false, message: 'Server error retrieving system comments' });
  }
}

// Admin API: Approve Comment
export async function approveComment(req: AuthRequest, res: Response): Promise<any> {
  const { commentId } = req.params;
  const { status } = req.body; // should be 'APPROVED' or 'REJECTED'

  if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Please specify status as APPROVED or REJECTED' });
  }

  try {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    comment.status = status;
    await comment.save();

    return res.status(200).json({ success: true, message: `Comment status set to ${status}`, comment });
  } catch (err: any) {
    console.error('Approve Comment Error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating comment approval status' });
  }
}

// Admin API: Delete Comment
export async function deleteComment(req: AuthRequest, res: Response): Promise<any> {
  const { commentId } = req.params;

  try {
    const comment = await Comment.findByIdAndDelete(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    return res.status(200).json({ success: true, message: 'Comment deleted successfully' });
  } catch (err: any) {
    console.error('Delete Comment Error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting comment' });
  }
}
