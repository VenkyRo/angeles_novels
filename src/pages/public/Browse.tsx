import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Eye, BookOpen, Clock, SortAsc, HelpCircle } from 'lucide-react';

interface NovelData {
  _id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  shortSummary: string;
  coverImageUrl: string;
  totalViews: number;
  chaptersCount: number;
  novelStatus: 'ONGOING' | 'COMPLETED';
}

export default function Browse() {
  const location = useLocation();

  // Helper to extract search parameters
  const getQueryParam = (name: string) => {
    return new URLSearchParams(location.search).get(name) || '';
  };

  const [novels, setNovels] = useState<NovelData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(getQueryParam('search'));
  const [category, setCategory] = useState(getQueryParam('category'));
  const [sort, setSort] = useState(getQueryParam('sort') || 'latest');

  // Trigger reloading whenever category or search param in route updates
  useEffect(() => {
    setSearch(getQueryParam('search'));
    setCategory(getQueryParam('category'));
  }, [location.search]);

  // Fetch novels based on filters
  useEffect(() => {
    const fetchNovelsObj = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/api/novels', {
          params: { search, category, sort }
        });
        if (res.data.success) {
          setNovels(res.data.novels);
        }
      } catch (err) {
        console.error('Browse Page fetch issue:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNovelsObj();
  }, [search, category, sort]);

  const categories = [
    { name: 'All Categories', value: '' },
    { name: 'Romance (ప్రణయం)', value: 'Romance' },
    { name: 'Thriller (ఉత్కంఠ)', value: 'Thriller' },
    { name: 'Mythology (పౌరాణికం)', value: 'Mythology' },
    { name: 'Suspense (నిగూఢం)', value: 'Suspense' },
    { name: 'Social (సామాజిక)', value: 'Social' }
  ];

  return (
    <div className="bg-[#FDFCF7] text-slate-800 min-h-screen py-10 flex-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-950 tracking-tight mb-2">
            Explore Telugu Series
          </h1>
          <p className="text-gray-500 text-sm max-w-xl font-medium">
            Filter, sort, and search our catalog of serialized Telugu novels. Use comfortable custom tools to locate your next story.
          </p>
        </div>

        {/* Filter Toolbar controls */}
        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between shadow-sm">
          
          {/* Live search input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <input
              id="browse-search-input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author, or keyword..."
              className="w-full bg-[#FDFCF7] border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-400"
            />
          </div>

          {/* Filters shelf */}
          <div className="flex flex-wrap items-center gap-4">
            
            {/* Category filter dropdown */}
            <div className="flex flex-col gap-1.5 min-w-[160px]">
              <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Category</label>
              <select
                id="browse-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-white border border-gray-250 text-gray-800 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-amber-500"
              >
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Sorting trigger dropdown */}
            <div className="flex flex-col gap-1.5 min-w-[160px]">
              <label className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Sort By</label>
              <select
                id="browse-sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-white border border-gray-250 text-gray-800 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-amber-500"
              >
                <option value="latest">Latest Published</option>
                <option value="popular">Most Popular (Views)</option>
                <option value="alphabetical">A-Z Alphabetical</option>
              </select>
            </div>

          </div>
        </div>

        {/* Results grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-600"></div>
            <p className="text-gray-500 text-sm font-semibold">Filtering Telugu treasures...</p>
          </div>
        ) : novels.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-16 text-center max-w-xl mx-auto shadow-sm">
            <div className="inline-flex p-4 rounded-full bg-[#FDFCF7] text-gray-400 mb-4 border border-gray-100">
              <HelpCircle className="h-8 w-8 text-amber-600" />
            </div>
            <h3 className="text-gray-950 font-black text-xl mb-2">No Match Discovered</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              We couldn't locate any novels matching your active query parameters. Try selecting a different category or clearing the search terms.
            </p>
            <button
              onClick={() => { setSearch(''); setCategory(''); setSort('latest'); }}
              className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 rounded-full text-xs font-bold leading-none transition-all cursor-pointer shadow-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {novels.map((novel) => (
              <div
                key={novel._id}
                className="bg-white border border-gray-100 rounded-xl p-4 sm:p-5 flex gap-4 group hover:border-gray-200 shadow-sm hover:shadow-md transition-all novel-card-hover"
              >
                {/* Novel thumbnail */}
                <Link to={`/novels/${novel.slug}`} className="w-24 sm:w-28 flex-shrink-0 aspect-[3/4] rounded-lg overflow-hidden block relative bg-gray-100 shadow-sm">
                  <img
                    src={novel.coverImageUrl || '/uploads/placeholder-cover.jpg'}
                    alt={novel.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/uploads/placeholder-cover.jpg';
                    }}
                  />
                </Link>

                {/* Details layout column */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-amber-700 font-extrabold bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-md inline-block mb-2 uppercase tracking-wide">
                      {novel.category}
                    </span>
                    <Link to={`/novels/${novel.slug}`}>
                      <h3 className="font-extrabold text-gray-950 text-sm sm:text-base mb-1 line-clamp-1 group-hover:text-amber-600 transition-colors">
                        {novel.title}
                      </h3>
                    </Link>
                    <p className="text-gray-500 text-xs mb-2 font-semibold">By {novel.author}</p>
                    <p className="text-gray-500 text-xs line-clamp-2 leading-relaxed font-normal mb-3">
                      {novel.shortSummary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                    <span className="text-[10px] text-gray-500 flex items-center gap-1 font-medium">
                      <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                      <span>{novel.chaptersCount} Chapters</span>
                    </span>
                    <span className="text-[10px] text-gray-500 flex items-center gap-1 font-medium">
                      <Eye className="h-3.5 w-3.5 text-gray-400" />
                      <span>{novel.totalViews} views</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
