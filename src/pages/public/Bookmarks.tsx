import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { BookMarked, Eye, Trash2, ArrowRight } from 'lucide-react';

interface BookmarkItem {
  _id: string;
  novelId: {
    _id: string;
    title: string;
    slug: string;
    coverImageUrl: string;
    category: string;
  };
  chapterId: {
    _id: string;
    chapterNumber: number;
    title: string;
  };
}

export default function Bookmarks() {
  const { user, addToast } = useAuth();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarksObj = async () => {
      try {
        const res = await axios.get('/api/bookmarks');
        if (res.data.success) {
          setBookmarks(res.data.bookmarks);
        }
      } catch (err) {
        console.error('Bookmarks load issue:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookmarksObj();
  }, []);

  const handleDelete = async (chapterId: string) => {
    try {
      const res = await axios.delete(`/api/bookmarks/${chapterId}`);
      if (res.data.success) {
        setBookmarks((prev) => prev.filter((item) => item.chapterId._id !== chapterId));
        addToast('Chapter bookmark successfully removed.', 'success');
      }
    } catch {
      addToast('Could not delete the selected bookmark.', 'error');
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-800 py-12 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Header Title section */}
        <div className="flex items-center gap-3 border-b border-gray-150 pb-5 mb-8">
          <div className="p-2.5 rounded-lg bg-amber-100 border border-amber-200 text-amber-700 shadow-sm">
            <BookMarked className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">Saved Chapters Bookmarks</h1>
            <p className="text-gray-500 text-xs sm:text-sm font-medium">Manage your progress and return immediately to reading list</p>
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-500 mx-auto mb-3"></div>
            <p className="text-gray-400 text-xs font-medium">Accessing personal reading vault...</p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-sm">
            <BookMarked className="h-10 w-10 text-gray-400 mx-auto mb-4" />
            <h3 className="text-gray-950 font-bold text-lg mb-1">Your Reading Shelf is Empty</h3>
            <p className="text-gray-500 text-xs leading-relaxed mb-6 font-medium">
              You haven't bookmarked any Telugu chapters yet. Open novel listings and click "Add Bookmark" to add content to your shelf.
            </p>
            <Link
              to="/novels"
              className="inline-flex bg-amber-600 hover:bg-amber-500 text-white font-bold px-5 py-2.5 rounded-lg text-xs tracking-wide shadow-sm"
            >
              Browse Novel Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {bookmarks.map((b) => (
              <div
                key={b._id}
                className="bg-white border border-gray-105 rounded-xl p-4 sm:p-5 flex gap-4 sm:gap-5 items-center hover:border-amber-500/35 shadow-sm transition-all group"
              >
                
                {/* Book cover thumbnail */}
                <Link to={`/novels/${b.novelId?.slug}`} className="w-16 sm:w-20 aspect-[3/4] rounded-lg overflow-hidden flex-shrink-0 bg-gray-50 block shadow-sm border border-gray-100">
                  <img
                    src={b.novelId?.coverImageUrl || '/uploads/placeholder-cover.jpg'}
                    alt={b.novelId?.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/uploads/placeholder-cover.jpg';
                    }}
                  />
                </Link>

                {/* Details info */}
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-amber-700 font-extrabold bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full inline-block mb-1.5">
                    {b.novelId?.category}
                  </span>
                  
                  <Link to={`/novels/${b.novelId?.slug}`} className="hover:text-amber-600 transition-colors font-bold text-gray-955 text-sm sm:text-md block mb-1 truncate">
                    {b.novelId?.title}
                  </Link>

                  <h3 className="text-gray-500 text-xs sm:text-sm truncate font-medium">
                    Chapter {b.chapterId?.chapterNumber}: <span className="text-gray-800 font-semibold">{b.chapterId?.title}</span>
                  </h3>
                </div>

                {/* Action button triggers */}
                <div className="flex items-center gap-2 flex-shrink-0 pl-2">
                  <button
                    onClick={() => handleDelete(b.chapterId?._id)}
                    title="Remove Bookmark"
                    className="p-2 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 sm:h-5 w-4 sm:w-5" />
                  </button>
                  
                  <Link
                    id={`bookmark-continue-btn-${b.chapterId?.chapterNumber}`}
                    to={`/read/${b.chapterId?._id}`}
                    className="bg-white hover:bg-amber-600 hover:text-white border border-gray-200 hover:border-amber-600 text-gray-700 p-2 sm:px-4 sm:py-2 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                  >
                    <span className="hidden sm:inline">Go Read</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
