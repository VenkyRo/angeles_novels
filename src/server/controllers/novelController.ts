import { Request, Response } from 'express';
import Novel from '../models/Novel.js';
import Chapter from '../models/Chapter.js';
import Bookmark from '../models/Bookmark.js';
import Comment from '../models/Comment.js';
import { uploadImage, deleteImage } from '../utils/cloudinary.js';
import { AuthRequest } from '../middleware/auth.js';
import mongoose from 'mongoose';

// Helper to slugify Telugu and English strings
function generateSlug(title: string): string {
  let slug = title
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // replace spaces with hyphens
    .replace(/[^\w\u0c00-\u0c7f-]+/g, ''); // retain words, hyphens, and Telugu symbols
  
  if (!slug) {
    slug = 'novel-' + Math.floor(Math.random() * 100000);
  }
  return slug;
}

// Make sure slug is globally unique
async function makeUniqueSlug(title: string): Promise<string> {
  const baseSlug = generateSlug(title);
  let slug = baseSlug;
  let count = 0;
  
  while (await Novel.findOne({ slug })) {
    count++;
    slug = `${baseSlug}-${count}`;
  }
  return slug;
}

export async function getAllNovels(req: AuthRequest, res: Response): Promise<any> {
  const { search, category, status, publishStatus, sort } = req.query;
  const query: any = {};

  // For public visitors vs Admins
  const isAdminRequest = req.user && req.user.role === 'ADMIN';
  
  if (!isAdminRequest) {
    query.publishStatus = 'PUBLISHED';
  } else if (publishStatus) {
    query.publishStatus = publishStatus; // 'PUBLISHED' or 'DRAFT'
  }

  if (category) {
    query.category = category;
  }

  if (status) {
    query.novelStatus = status; // 'ONGOING' or 'COMPLETED'
  }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { author: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } }
    ];
  }

  try {
    let sortQuery: any = { updatedAt: -1 }; // default: latest edited/updated first

    if (sort === 'latest') {
      sortQuery = { updatedAt: -1 };
    } else if (sort === 'popular') {
      sortQuery = { totalViews: -1 };
    } else if (sort === 'alphabetical') {
      sortQuery = { title: 1 };
    }

    const novels = await Novel.find(query).sort(sortQuery);

    // Complement novels with total published chapters count
    const novelsWithChaptersCount = await Promise.all(
      novels.map(async (novel) => {
        const chapterQuery: any = { novelId: novel._id };
        if (!isAdminRequest) {
          chapterQuery.publishStatus = 'PUBLISHED';
        }
        const chaptersCount = await Chapter.countDocuments(chapterQuery);
        return {
          ...novel.toObject(),
          chaptersCount
        };
      })
    );

    return res.status(200).json({ success: true, novels: novelsWithChaptersCount });
  } catch (err: any) {
    console.error('Get Novels Error:', err);
    return res.status(500).json({ success: false, message: 'Server error retrieving novels' });
  }
}

export async function getNovelBySlug(req: AuthRequest, res: Response): Promise<any> {
  const { slug } = req.params;
  const isAdminRequest = req.user && req.user.role === 'ADMIN';

  try {
    const novel = await Novel.findOne({ slug });
    if (!novel) {
      return res.status(404).json({ success: false, message: 'Novel not found' });
    }

    if (novel.publishStatus === 'DRAFT' && !isAdminRequest) {
      return res.status(403).json({ success: false, message: 'You do not have access to view this draft novel' });
    }

    // Retrieve chapters belonging to this novel
    const chapterQuery: any = { novelId: novel._id };
    if (!isAdminRequest) {
      chapterQuery.publishStatus = 'PUBLISHED';
    }

    const chapters = await Chapter.find(chapterQuery)
      .select('chapterNumber title publishStatus publishedAt views likedBy')
      .sort({ chapterNumber: 1 });

    // Calculate sum of likes across all these chapters
    let totalLikes = 0;
    chapters.forEach((ch) => {
      if (ch.likedBy) {
        totalLikes += ch.likedBy.length;
      }
    });

    const novelObject = {
      ...novel.toObject(),
      chapters,
      totalLikes,
      chaptersCount: chapters.length
    };

    return res.status(200).json({ success: true, novel: novelObject });
  } catch (err: any) {
    console.error('Get Novel Slug Error:', err);
    return res.status(500).json({ success: false, message: 'Server error retrieving novel details' });
  }
}

export async function createNovel(req: AuthRequest, res: Response): Promise<any> {
  const { title, author, category, shortSummary, description, tags, novelStatus, publishStatus } = req.body;

  if (!title || !author || !category || !shortSummary || !description) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    const slug = await makeUniqueSlug(title);
    let coverImageUrl = '';
    let coverImagePublicId = '';

    if (req.file) {
      const uploadResult = await uploadImage(req.file.path);
      coverImageUrl = uploadResult.url;
      coverImagePublicId = uploadResult.publicId;
    } else {
      coverImageUrl = '/uploads/placeholder-cover.jpg';
    }

    // Parse tags if sent as string (e.g. from FormData)
    let parsedTags = tags || [];
    if (typeof tags === 'string') {
      try {
        parsedTags = JSON.parse(tags);
      } catch {
        parsedTags = tags.split(',').map((t: string) => t.trim()).filter(Boolean);
      }
    }

    const novel = await Novel.create({
      title,
      slug,
      author,
      category,
      shortSummary,
      description,
      coverImageUrl,
      coverImagePublicId,
      tags: parsedTags,
      novelStatus: novelStatus || 'ONGOING',
      publishStatus: publishStatus || 'DRAFT'
    });

    return res.status(201).json({ success: true, message: 'Novel created successfully', novel });
  } catch (err: any) {
    console.error('Create Novel Error:', err);
    return res.status(500).json({ success: false, message: 'Server error creating novel' });
  }
}

export async function updateNovel(req: AuthRequest, res: Response): Promise<any> {
  const { novelId } = req.params;
  const { title, author, category, shortSummary, description, tags, novelStatus, publishStatus } = req.body;

  try {
    const novel = await Novel.findById(novelId);
    if (!novel) {
      return res.status(404).json({ success: false, message: 'Novel not found' });
    }

    // If title has changed, rewrite slug uniquely
    if (title && title.trim() !== novel.title) {
      novel.slug = await makeUniqueSlug(title);
      novel.title = title;
    }

    if (author) novel.author = author;
    if (category) novel.category = category;
    if (shortSummary) novel.shortSummary = shortSummary;
    if (description) novel.description = description;
    if (novelStatus) novel.novelStatus = novelStatus;
    if (publishStatus) novel.publishStatus = publishStatus;

    if (tags) {
      let parsedTags = tags;
      if (typeof tags === 'string') {
        try {
          parsedTags = JSON.parse(tags);
        } catch {
          parsedTags = tags.split(',').map((t: string) => t.trim()).filter(Boolean);
        }
      }
      novel.tags = parsedTags;
    }

    // Handle new Cover Image Upload
    if (req.file) {
      // Delete previous image from Cloudinary
      if (novel.coverImagePublicId && novel.coverImagePublicId !== 'local_storage') {
        await deleteImage(novel.coverImagePublicId);
      }
      
      const uploadResult = await uploadImage(req.file.path);
      novel.coverImageUrl = uploadResult.url;
      novel.coverImagePublicId = uploadResult.publicId;
    }

    await novel.save();

    return res.status(200).json({ success: true, message: 'Novel updated successfully', novel });
  } catch (err: any) {
    console.error('Update Novel Error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating novel' });
  }
}

export async function deleteNovel(req: AuthRequest, res: Response): Promise<any> {
  const { novelId } = req.params;

  try {
    const novel = await Novel.findById(novelId);
    if (!novel) {
      return res.status(404).json({ success: false, message: 'Novel not found' });
    }

    // Delete Cover Image
    if (novel.coverImagePublicId && novel.coverImagePublicId !== 'local_storage') {
      await deleteImage(novel.coverImagePublicId);
    }

    // Cascading Delete: Chapter, Bookmark, Comments, Likes
    await Chapter.deleteMany({ novelId });
    await Bookmark.deleteMany({ novelId });
    await Comment.deleteMany({ novelId });
    
    // Delete the novel itself
    await Novel.findByIdAndDelete(novelId);

    return res.status(200).json({ success: true, message: 'Novel and all of its associated data deleted successfully' });
  } catch (err: any) {
    console.error('Delete Novel Error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting novel' });
  }
}
