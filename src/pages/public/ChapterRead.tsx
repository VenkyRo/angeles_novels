import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowLeft, 
  ThumbsUp, 
  Bookmark, 
  MessageSquare, 
  Type, 
  Moon, 
  Sun, 
  Send 
} from 'lucide-react';

interface Comment {
  _id: string;
  content: string;
  createdAt: string;
  userId: {
    _id: string;
    name: string;
  };
}

interface ChapterDetails {
  _id: string;
  chapterNumber: number;
  title: string;
  content: string;
  views: number;
  likesCount: number;
  isLikedByCurrentUser: boolean;
  isBookmarkedByCurrentUser: boolean;
  novelId: {
    _id: string;
    title: string;
    slug: string;
    publishStatus: string;
  };
  createdAt: string;
}

interface NavigationData {
  previousChapter: { _id: string; chapterNumber: number; title: string } | null;
  nextChapter: { _id: string; chapterNumber: number; title: string } | null;
}

export default function ChapterRead() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const { isAuthenticated, addToast } = useAuth();
  const navigate = useNavigate();

  const [chapter, setChapter] = useState<ChapterDetails | null>(null);
  const [nav, setNav] = useState<NavigationData | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Custom reading preference States for ultimate Telugu comfort
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg');
  const [isSerif, setIsSerif] = useState<boolean>(true);
  const [isDarkCanvas, setIsDarkCanvas] = useState<boolean>(false);

  useEffect(() => {
    const fetchChapterDetails = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        // 1. Load Chapter Details
        const chRes = await axios.get(`/api/chapters/${chapterId}`);
        if (chRes.data.success) {
          setChapter(chRes.data.chapter);
        }

        // 2. Load Sequence Navigation
        const navRes = await axios.get(`/api/chapters/${chapterId}/navigation`);
        if (navRes.data.success) {
          setNav(navRes.data.navigation);
        }

        // 3. Load Comments
        const commRes = await axios.get(`/api/chapters/${chapterId}/comments`);
        if (commRes.data.success) {
          setComments(commRes.data.comments);
        }
      } catch (err: any) {
        console.error('Chapter Read Error:', err);
        setErrorMsg(err.response?.data?.message || 'Could not load chapter content.');
      } finally {
        setLoading(false);
      }
    };

    if (chapterId) {
      fetchChapterDetails();
    }
  }, [chapterId, isAuthenticated]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      addToast('Please login to like chapters.', 'info');
      return;
    }
    if (!chapter) return;

    try {
      const isLiked = chapter.isLikedByCurrentUser;
      const url = `/api/chapters/${chapter._id}/like`;
      
      const res = isLiked 
        ? await axios.delete(url)
        : await axios.post(url);

      if (res.data.success) {
        setChapter({
          ...chapter,
          isLikedByCurrentUser: !isLiked,
          likesCount: res.data.likesCount
        });
        addToast(isLiked ? 'Removed from liked chapters' : 'Chapter added to liked list', 'success');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated) {
      addToast('Please login to bookmark chapters.', 'info');
      return;
    }
    if (!chapter) return;

    try {
      const isBookmarked = chapter.isBookmarkedByCurrentUser;
      const url = `/api/bookmarks/${chapter._id}`;
      
      const res = isBookmarked
        ? await axios.delete(url)
        : await axios.post(url);

      if (res.data.success) {
        setChapter({
          ...chapter,
          isBookmarkedByCurrentUser: !isBookmarked
        });
        addToast(isBookmarked ? 'Removed from saved bookmarks' : 'Chapter added to bookmarks', 'success');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      addToast('Please log in to leave user comments.', 'info');
      return;
    }
    if (!newComment.trim() || !chapter) return;

    try {
      const res = await axios.post(`/api/chapters/${chapter._id}/comments`, { content: newComment });
      if (res.data.success) {
        addToast(res.data.message || 'Comment submitted and is pending administrator review.', 'success');
        setNewComment('');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Comment submission failed.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center py-24 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-500"></div>
        <p className="text-slate-500 text-sm">Turning the Telugu page...</p>
      </div>
    );
  }

  if (errorMsg || !chapter) {
    return (
      <div className="flex-1 bg-slate-950 py-20 px-4 text-center">
        <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 p-10 rounded-xl shadow-xl">
          <p className="text-red-400 font-bold mb-4">Error Page</p>
          <p className="text-slate-300 text-sm mb-6">{errorMsg || 'This chapter could not be resolved.'}</p>
          <button
            onClick={() => navigate('/novels')}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2 rounded-lg text-xs"
          >
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  // Map font styles
  const fontClass = isSerif ? 'font-serif' : 'font-sans';
  const sizeClass = 
    fontSize === 'sm' ? 'text-sm sm:text-md' :
    fontSize === 'md' ? 'text-md sm:text-lg' :
    fontSize === 'lg' ? 'text-lg sm:text-xl leading-relaxed' :
    'text-xl sm:text-2xl leading-loose';

  const themeClass = isDarkCanvas 
    ? 'bg-[#1A1A1B] text-amber-50/90 border-[#2a2a2b]' 
    : 'bg-white text-gray-900 border-gray-100';

  const navCardClass = isDarkCanvas 
    ? 'bg-[#1A1A1B] hover:bg-zinc-800 text-slate-200 border-zinc-800' 
    : 'bg-white hover:bg-amber-50/40 text-gray-800 border-gray-100 shadow-sm';

  const navCardTitleClass = isDarkCanvas ? 'text-white' : 'text-gray-950';

  const commentBoxClass = isDarkCanvas 
    ? 'bg-[#1A1A1B] border-zinc-800' 
    : 'bg-white border-gray-100 shadow-sm';

  const elementBgClass = isDarkCanvas ? 'bg-zinc-950 border-zinc-800 text-slate-200' : 'bg-[#FDFCF7] border-gray-200 text-gray-800';

  return (
    <div className={`flex-1 ${isDarkCanvas ? 'bg-zinc-950' : 'bg-[#FDFCF7]'} py-8 pb-24 transition-colors`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Detail Return Link */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            id="back-to-novel-btn"
            to={`/novels/${chapter.novelId.slug}`}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-600 font-bold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Series Details</span>
          </Link>

          {/* Quick preference control bar */}
          <div className={`flex items-center gap-3 border rounded-lg p-1 text-gray-500 shadow-sm ${isDarkCanvas ? 'bg-[#1A1A1B] border-zinc-800' : 'bg-white border-gray-150'}`}>
            {/* Serif/Sans selector */}
            <button
              onClick={() => setIsSerif(!isSerif)}
              title="Toggle Serif Font"
              className="p-1.5 rounded hover:bg-amber-500/10 hover:text-amber-600 transition-colors cursor-pointer"
            >
              <Type className="h-4 w-4" />
            </button>
            {/* Dark mode selector */}
            <button
              onClick={() => setIsDarkCanvas(!isDarkCanvas)}
              title="Toggle Deep Dark Reader Layout"
              className="p-1.5 rounded hover:bg-amber-500/10 hover:text-amber-600 transition-colors cursor-pointer"
            >
              {isDarkCanvas ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4" />}
            </button>
            {/* Font sizing scale */}
            <div className="flex items-center gap-1 border-l border-gray-200 pl-2">
              <button onClick={() => setFontSize('sm')} className={`text-[10px] px-1.5 py-0.5 rounded cursor-pointer ${fontSize === 'sm' ? 'bg-amber-600 text-white font-bold' : ''}`}>A</button>
              <button onClick={() => setFontSize('md')} className={`text-xs px-1.5 py-0.5 rounded cursor-pointer ${fontSize === 'md' ? 'bg-amber-600 text-white font-bold' : ''}`}>A</button>
              <button onClick={() => setFontSize('lg')} className={`text-sm px-1.5 py-0.5 rounded cursor-pointer ${fontSize === 'lg' ? 'bg-amber-600 text-white font-bold' : ''}`}>A</button>
              <button onClick={() => setFontSize('xl')} className={`text-md px-1.5 py-0.5 rounded cursor-pointer ${fontSize === 'xl' ? 'bg-amber-600 text-white font-bold' : ''}`}>A</button>
            </div>
          </div>
        </div>

        {/* Structured Reading Canvas */}
        <article className={`${themeClass} border rounded-xl p-6 sm:p-10 shadow-sm transition-all`}>
          <div className={`text-center border-b pb-6 mb-8 ${isDarkCanvas ? 'border-zinc-805/30' : 'border-gray-100'}`}>
            <span className="text-amber-600 font-extrabold text-xs tracking-wider uppercase">
              {chapter.novelId.title}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 mb-2">
              Chapter {chapter.chapterNumber}: {chapter.title}
            </h1>
            <div className="text-xs text-gray-400 font-medium flex items-center justify-center gap-1">
              <span>{chapter.views} core reads</span>
              <span>•</span>
              <span>Published: {new Date(chapter.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Core Story Telugu Area wrapper */}
          <div className={`${fontClass} ${sizeClass} whitespace-pre-wrap leading-relaxed select-text tracking-wide antialiased mb-10`}>
            {chapter.content}
          </div>

          {/* Like / Bookmark Action Center */}
          <div className={`border-t pt-8 flex items-center justify-center gap-6 ${isDarkCanvas ? 'border-zinc-800' : 'border-gray-100'}`}>
            <button
              onClick={handleLikeToggle}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                chapter.isLikedByCurrentUser 
                  ? 'bg-rose-500/10 border-rose-500 text-rose-500' 
                  : (isDarkCanvas ? 'bg-zinc-800 border-zinc-700 text-slate-300 hover:text-white' : 'bg-gray-50 border-gray-250 text-gray-700 hover:bg-gray-100')
              }`}
            >
              <ThumbsUp className={`h-4 w-4 ${chapter.isLikedByCurrentUser ? 'fill-rose-500' : ''}`} />
              <span>{chapter.isLikedByCurrentUser ? 'Liked' : 'Like'} ({chapter.likesCount})</span>
            </button>

            <button
              onClick={handleBookmarkToggle}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                chapter.isBookmarkedByCurrentUser
                  ? 'bg-amber-500/10 border-amber-500 text-amber-600 font-extrabold'
                  : (isDarkCanvas ? 'bg-zinc-800 border-zinc-700 text-slate-300 hover:text-white' : 'bg-gray-50 border-gray-250 text-gray-700 hover:bg-gray-100')
              }`}
            >
              <Bookmark className={`h-4 w-4 ${chapter.isBookmarkedByCurrentUser ? 'fill-amber-500' : ''}`} />
              <span>{chapter.isBookmarkedByCurrentUser ? 'Bookmarked' : 'Add Bookmark'}</span>
            </button>
          </div>
        </article>

        {/* Chapters sequence flow buttons (for middle-sized/desktop viewport, will sync with sticky) */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          {nav?.previousChapter ? (
            <Link
              id="desktop-prev-btn"
              to={`/read/${nav.previousChapter._id}`}
              className={`flex items-center gap-2 p-4 rounded-xl text-left transition-colors border ${navCardClass}`}
            >
              <ChevronLeft className="h-5 w-5 text-amber-655" />
              <div>
                <div className="text-[10px] text-gray-400 uppercase tracking-widest font-black">Previous Chapter</div>
                <div className={`text-xs sm:text-sm font-bold truncate max-w-[180px] ${navCardTitleClass}`}>Ch. {nav.previousChapter.chapterNumber}: {nav.previousChapter.title}</div>
              </div>
            </Link>
          ) : (
            <div className={`border p-4 rounded-xl flex items-center justify-center text-xs font-bold italic ${isDarkCanvas ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-white border-gray-100 text-gray-400'}`}>
              First Chapter reached
            </div>
          )}

          {nav?.nextChapter ? (
            <Link
              id="desktop-next-btn"
              to={`/read/${nav.nextChapter._id}`}
              className={`flex items-center justify-between p-4 rounded-xl text-right transition-colors border ${navCardClass}`}
            >
              <div className="text-left">
                <div className="text-[10px] text-gray-400 uppercase tracking-widest font-black">Next Chapter</div>
                <div className={`text-xs sm:text-sm font-bold truncate max-w-[180px] ${navCardTitleClass}`}>Ch. {nav.nextChapter.chapterNumber}: {nav.nextChapter.title}</div>
              </div>
              <ChevronRight className="h-5 w-5 text-amber-655" />
            </Link>
          ) : (
            <div className={`border p-4 rounded-xl flex items-center justify-center text-xs font-bold italic ${isDarkCanvas ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-white border-gray-100 text-gray-400'}`}>
              Ending of available chapters
            </div>
          )}
        </div>

        {/* Guest prompt blocker if anonymous */}
        {!isAuthenticated && (
          <div className={`mt-12 border p-6 sm:p-8 rounded-xl text-center shadow-sm ${isDarkCanvas ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-gray-105'}`}>
            <h3 className={`font-bold text-lg mb-2 ${isDarkCanvas ? 'text-white' : 'text-gray-950'}`}>Engaging with the author?</h3>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-6 max-w-sm mx-auto font-medium">
              Create a free reader membership account or login to bookmark episodes, save reading history, like chapters, and join the discussion!
            </p>
            <div className="inline-flex gap-3">
              <Link to="/login" className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-5 py-2.5 rounded-lg text-xs shadow-sm">
                Login
              </Link>
              <Link to="/register" className={`px-5 py-2.5 rounded-lg text-xs font-bold border transition-colors ${isDarkCanvas ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'}`}>
                Register Free
              </Link>
            </div>
          </div>
        )}

        {/* Comments Section list */}
        <section className={`mt-12 border rounded-xl p-6 sm:p-8 shadow-sm ${commentBoxClass}`}>
          <h2 className={`text-sm sm:text-lg font-bold tracking-tight flex items-center gap-2 border-b pb-4 mb-6 ${isDarkCanvas ? 'text-white border-zinc-800/80' : 'text-gray-950 border-gray-100'}`}>
            <MessageSquare className="h-5 w-5 text-amber-600" />
            <span>Discussion ({comments.length})</span>
          </h2>

          {isAuthenticated ? (
            <form onSubmit={handleCommentSubmit} className="mb-8 flex gap-3">
              <input
                id="chapter-comment-input"
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts about this chapter..."
                className={`flex-1 border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-amber-500 ${elementBgClass}`}
              />
              <button
                id="comment-submit-btn"
                type="submit"
                className="bg-amber-600 hover:bg-amber-500 text-white px-5 rounded-lg font-bold flex items-center justify-center transition-colors cursor-pointer shadow-sm"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          ) : null}

          {comments.length === 0 ? (
            <p className="text-gray-400 text-xs italic text-center py-6">
              No approved comments yet. Be the first to start the discussion!
            </p>
          ) : (
            <div className="space-y-4">
              {comments.map((comm) => (
                <div key={comm._id} className={`border p-4 rounded-lg shadow-sm ${isDarkCanvas ? 'bg-zinc-950/80 border-zinc-800 text-slate-100' : 'bg-[#FDFCF7]/60 border-gray-100 text-gray-800'}`}>
                   <div className="flex items-center justify-between mb-1.5">
                     <span className="text-xs font-bold text-amber-700">
                       {comm.userId?.name || 'Anonymous Reader'}
                     </span>
                     <span className="text-[10px] text-gray-400 font-medium">
                       {new Date(comm.createdAt).toLocaleDateString()}
                     </span>
                   </div>
                   <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                     {comm.content}
                   </p>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>

      {/* Sticky footer sequence selector for smart Mobile devices */}
      <div className={`md:hidden fixed bottom-0 left-0 right-0 border-t backdrop-blur-md px-4 py-3 z-40 flex items-center justify-between shadow-2xl ${isDarkCanvas ? 'bg-zinc-950/95 border-zinc-800 text-slate-300' : 'bg-white/95 border-gray-150 text-gray-800'}`}>
        {nav?.previousChapter ? (
          <Link
            id="mobile-sticky-prev"
            to={`/read/${nav.previousChapter._id}`}
            className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-amber-655 py-1"
          >
            <ChevronLeft className="h-4 w-4 text-amber-600" />
            <span>Prev Chapter</span>
          </Link>
        ) : (
          <span className="text-[10px] text-gray-400 italic">First Episode</span>
        )}

        <Link
          to={`/novels/${chapter.novelId.slug}`}
          className="text-[10px] uppercase tracking-widest font-black text-gray-400 hover:text-amber-605"
        >
          Contents
        </Link>

        {nav?.nextChapter ? (
          <Link
            id="mobile-sticky-next"
            to={`/read/${nav.nextChapter._id}`}
            className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-amber-655 py-1"
          >
            <span>Next Chapter</span>
            <ChevronRight className="h-4 w-4 text-amber-600" />
          </Link>
        ) : (
          <span className="text-[10px] text-gray-400 italic">Reading Complete</span>
        )}
      </div>

    </div>
  );
}
