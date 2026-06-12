import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { User, Mail, Calendar, BookMarked, ThumbsUp, LogOut, Trash2, ArrowRight } from 'lucide-react';

interface BookmarkItem {
  _id: string;
  novelId: {
    _id: string;
    title: string;
    slug: string;
    coverImageUrl: string;
  };
  chapterId: {
    _id: string;
    chapterNumber: number;
    title: string;
  };
}

interface LikedChapterItem {
  _id: string;
  chapterNumber: number;
  title: string;
  novelId: {
    _id: string;
    title: string;
    slug: string;
  };
}

export default function Profile() {
  const { user, logoutUser, addToast } = useAuth();
  const navigate = useNavigate();

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [likedChapters, setLikedChapters] = useState<LikedChapterItem[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);

  useEffect(() => {
    const fetchUserListsObj = async () => {
      try {
        const bookmarksRes = await axios.get('/api/bookmarks');
        if (bookmarksRes.data.success) {
          setBookmarks(bookmarksRes.data.bookmarks);
        }

        const likedRes = await axios.get('/api/chapters/liked');
        if (likedRes.data.success) {
          setLikedChapters(likedRes.data.chapters);
        }
      } catch (err) {
        console.error('Profile arrays fetching issue:', err);
      } finally {
        setLoadingLists(false);
      }
    };
    fetchUserListsObj();
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const removeBookmarkItem = async (chapterId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await axios.delete(`/api/bookmarks/${chapterId}`);
      if (res.data.success) {
        setBookmarks((prev) => prev.filter((b) => b.chapterId._id !== chapterId));
        addToast('Bookmark removed.', 'success');
      }
    } catch {
      addToast('Could not delete bookmark.', 'error');
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-800 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Card Header */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 mb-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm relative overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-44 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-amber-500/5 via-transparent to-transparent pointer-events-none"></div>

          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-650 flex items-center justify-center text-white font-black text-xl shadow-md">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-gray-955 tracking-tight flex items-center gap-2 justify-center sm:justify-start">
                <span>{user?.name}</span>
                {user?.role === 'ADMIN' && (
                  <span className="bg-amber-100 border border-amber-200 text-amber-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full inline-block uppercase tracking-wider">
                    Admin
                  </span>
                )}
              </h1>
              <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 text-gray-500 text-xs mt-1.5 font-medium">
                <span className="flex items-center gap-1.5 justify-center">
                  <Mail className="h-3.5 w-3.5 text-gray-400" />
                  <span>{user?.email}</span>
                </span>
                <span className="hidden sm:inline text-gray-200">|</span>
                <span className="flex items-center gap-1.5 justify-center">
                  <Calendar className="h-3.5 w-3.5 text-gray-400" />
                  <span>Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="bg-[#FDFCF7] hover:bg-rose-50 text-gray-600 hover:text-red-600 border border-gray-200 px-5 py-2.5 rounded-lg text-xs font-bold font-sans transition-colors cursor-pointer flex items-center gap-2 shadow-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout Account</span>
          </button>
        </div>

        {/* Saved Items lists */}
        {loadingLists ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-500"></div>
            <p className="text-gray-400 text-xs">Loading collection metadata...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Bookmarks Column */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h2 className="text-md sm:text-lg font-bold text-gray-950 tracking-tight flex items-center gap-2 border-b border-gray-100 pb-4 mb-6">
                <BookMarked className="h-5 w-5 text-amber-600" />
                <span>My Saved Bookmarks ({bookmarks.length})</span>
              </h2>

              {bookmarks.length === 0 ? (
                <div className="py-12 text-center text-gray-400 text-xs italic font-medium">
                  You haven't bookmarked any chapters. Browse original stories to add them here!
                </div>
              ) : (
                <div className="space-y-4">
                  {bookmarks.map((b) => (
                    <div key={b._id} className="bg-[#FDFCF7]/60 border border-gray-100 p-3.5 rounded-lg flex items-center gap-4 hover:border-amber-500/30 transition-colors group">
                      
                      {/* Novel image thumbnail */}
                      <div className="h-16 w-12 rounded overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200/50">
                        <img
                          src={b.novelId?.coverImageUrl || '/uploads/placeholder-cover.jpg'}
                          alt={b.novelId?.title}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/uploads/placeholder-cover.jpg';
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <Link to={`/novels/${b.novelId?.slug}`} className="hover:text-amber-600 block font-bold text-gray-950 text-xs sm:text-sm truncate">
                          {b.novelId?.title}
                        </Link>
                        <Link to={`/read/${b.chapterId?._id}`} className="hover:text-amber-700 text-gray-500 text-xs block mt-1 hover:underline truncate font-medium">
                          Chapter {b.chapterId?.chapterNumber}: {b.chapterId?.title}
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => removeBookmarkItem(b.chapterId?._id, e)}
                          title="Remove bookmark"
                          className="p-1.5 rounded-md hover:bg-rose-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <Link
                          to={`/read/${b.chapterId?._id}`}
                          className="p-1.5 rounded-md hover:bg-amber-600 hover:text-white text-gray-400 transition-all border border-transparent hover:border-amber-600 shadow-sm hover:shadow"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Liked Chapters Column */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h2 className="text-md sm:text-lg font-bold text-gray-950 tracking-tight flex items-center gap-2 border-b border-gray-100 pb-4 mb-6">
                <ThumbsUp className="h-5 w-5 text-rose-500" />
                <span>Liked Episodes ({likedChapters.length})</span>
              </h2>

              {likedChapters.length === 0 ? (
                <div className="py-12 text-center text-gray-400 text-xs italic font-medium">
                  No episodes liked yet. Show gratitude to writer efforts during active reads!
                </div>
              ) : (
                <div className="space-y-4">
                  {likedChapters.map((ch) => (
                    <div key={ch._id} className="bg-[#FDFCF7]/60 border border-gray-100 p-3.5 rounded-lg flex items-center justify-between gap-4 hover:border-rose-500/10 transition-colors">
                      <div className="min-w-0">
                        <Link to={`/read/${ch._id}`} className="font-bold text-gray-950 text-xs sm:text-sm hover:text-amber-600 truncate block">
                          {ch.novelId?.title || 'Unknown Novel'} — Ch.{ch.chapterNumber}
                        </Link>
                        <span className="text-gray-500 text-xs leading-none truncate block mt-0.5 font-medium">
                          {ch.title}
                        </span>
                      </div>

                      <Link
                        to={`/read/${ch._id}`}
                        className="bg-white hover:bg-amber-50/40 text-amber-700 font-extrabold border border-gray-200 px-3 py-1.5 rounded text-[11px] leading-tight flex-shrink-0 shadow-sm transition-colors"
                      >
                        Read Again
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
