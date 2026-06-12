import { Router } from 'express';
import { signupLimiter, commentLimiter } from '../middleware/rateLimiter.js';
import { 
  register, 
  login, 
  getMe 
} from '../controllers/authController.js';
import { 
  getAllNovels, 
  getNovelBySlug, 
  createNovel, 
  updateNovel, 
  deleteNovel 
} from '../controllers/novelController.js';
import { 
  getChaptersByNovelSlug, 
  getChapterById, 
  getChapterNavigation, 
  likeChapter, 
  unlikeChapter, 
  createChapter, 
  updateChapter, 
  deleteChapter,
  getLikedChapters 
} from '../controllers/chapterController.js';
import { 
  getSavedBookmarks, 
  addBookmark, 
  removeBookmark 
} from '../controllers/bookmarkController.js';
import { 
  getChapterComments, 
  addComment, 
  getAllComments, 
  approveComment, 
  deleteComment 
} from '../controllers/commentController.js';
import { 
  getAdminDashboard, 
  getAllUsers, 
  banUser, 
  unbanUser, 
  deleteUser 
} from '../controllers/adminController.js';
import { protect, optionalProtect, adminOnly } from '../middleware/auth.js';
import { upload } from '../utils/cloudinary.js';

const router = Router();

// ==========================================
// 1. PUBLIC ROUTES (Anonymous/Visitor Access)
// ==========================================
router.get('/novels', optionalProtect, getAllNovels);
router.get('/novels/:slug', optionalProtect, getNovelBySlug);
router.get('/novels/:slug/chapters', optionalProtect, getChaptersByNovelSlug);
router.get('/chapters/:chapterId', optionalProtect, getChapterById);
router.get('/chapters/:chapterId/navigation', getChapterNavigation);
router.get('/chapters/:chapterId/comments', getChapterComments);

// ==========================================
// 2. AUTHENTICATION ROUTES (with Rate Limits)
// ==========================================
router.post('/auth/register', signupLimiter, register);
router.post('/auth/login', signupLimiter, login);
router.get('/auth/me', protect, getMe);

// ==========================================
// 3. READER ROUTES (Requires Login)
// ==========================================
router.post('/chapters/:chapterId/like', protect, likeChapter);
router.delete('/chapters/:chapterId/like', protect, unlikeChapter);
router.get('/chapters/liked', protect, getLikedChapters);
router.post('/bookmarks/:chapterId', protect, addBookmark);
router.delete('/bookmarks/:chapterId', protect, removeBookmark);
router.get('/bookmarks', protect, getSavedBookmarks);
router.post('/chapters/:chapterId/comments', protect, commentLimiter, addComment);

// ==========================================
// 4. ADMIN USER & COMMENTS PANELS (Protected)
// ==========================================
router.get('/admin/dashboard', protect, adminOnly, getAdminDashboard);
router.get('/admin/novels', protect, adminOnly, getAllNovels);
router.post('/admin/novels', protect, adminOnly, upload.single('coverImage'), createNovel);
router.put('/admin/novels/:novelId', protect, adminOnly, upload.single('coverImage'), updateNovel);
router.delete('/admin/novels/:novelId', protect, adminOnly, deleteNovel);

// Admin Chapter Management
router.get('/admin/novels/:novelId/chapters', protect, adminOnly, getChaptersByNovelSlug);
router.post('/admin/novels/:novelId/chapters', protect, adminOnly, createChapter);
router.put('/admin/chapters/:chapterId', protect, adminOnly, updateChapter);
router.delete('/admin/chapters/:chapterId', protect, adminOnly, deleteChapter);

// Admin User Management
router.get('/admin/users', protect, adminOnly, getAllUsers);
router.patch('/admin/users/:userId/ban', protect, adminOnly, banUser);
router.patch('/admin/users/:userId/unban', protect, adminOnly, unbanUser);
router.delete('/admin/users/:userId', protect, adminOnly, deleteUser);

// Admin Comment Moderation
router.get('/admin/comments', protect, adminOnly, getAllComments);
router.patch('/admin/comments/:commentId/approve', protect, adminOnly, approveComment);
router.delete('/api/admin/comments/:commentId', protect, adminOnly, deleteComment); // keep original alias route
router.delete('/admin/comments/:commentId', protect, adminOnly, deleteComment);

export default router;
