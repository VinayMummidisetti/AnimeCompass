import {
  BrainCircuit,
  Compass,
  FolderHeart,
  History,
  Home,
  Menu,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAnime } from '../../context/AnimeContext';
import {
  addSearchHistory,
  clearSearchHistory,
  loadSearchHistory,
} from '../../data/storage';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/recommendations', label: 'AI Picks', icon: BrainCircuit },
  { to: '/collection', label: 'Collection', icon: FolderHeart },
  { to: '/preferences', label: 'Profile', icon: SlidersHorizontal },
];

export function Navbar() {
  const { catalog, setOnboardingOpen } = useAnime();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [history, setHistory] = useState<string[]>(() => loadSearchHistory());
  const [mobileOpen, setMobileOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    const matches: { id: number; name: string; type: string; rating: number | null; score: number }[] = [];

    for (const a of catalog) {
      const lower = a.name.toLowerCase();
      let score = 0;
      if (lower.startsWith(q)) score = 3;
      else if (lower.includes(q)) score = 2;
      else if (tokens.every((t) => lower.includes(t))) score = 1;

      if (score > 0) {
        matches.push({
          id: a.id,
          name: a.name,
          type: a.type,
          rating: a.rating,
          score,
        });
      }
    }

    matches.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.rating ?? 0) - (a.rating ?? 0);
    });

    return matches.slice(0, 8);
  }, [query, catalog]);

  const handleSubmit = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    setHistory(addSearchHistory(trimmed));
    setFocused(false);
    setMobileOpen(false);
    navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        Math.min(prev + 1, suggestions.length - 1)
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        const picked = suggestions[activeIndex];
        setHistory(addSearchHistory(picked.name));
        setFocused(false);
        setQuery('');
        navigate(`/anime/${picked.id}`);
      } else {
        handleSubmit(query);
      }
    } else if (e.key === 'Escape') {
      setFocused(false);
    }
  };

  const showDropdown =
    focused && (suggestions.length > 0 || (query.trim() === '' && history.length > 0));

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07070d]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <img
            src="/logo.png"
            alt="AnimeCompass Logo"
            className="h-9 w-auto object-contain drop-shadow-[0_0_10px_rgba(56,189,248,0.3)] group-hover:scale-105 transition-transform"
          />
          <div className="leading-tight">
            <div className="font-display font-bold text-base tracking-tight text-white">
              Anime<span className="text-violet-400">Compass</span>
            </div>
            <div className="text-[10px] text-slate-400 tracking-wide">
              by Vny
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Search Bar */}
        <div
          ref={searchContainerRef}
          className="relative flex-1 max-w-xs sm:max-w-sm hidden md:block"
        >
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search anime titles..."
              aria-label="Search anime titles"
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-500/60 focus:bg-white/10 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 text-slate-400 hover:text-white"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {showDropdown && (
            <div className="absolute left-0 right-0 mt-2 glass-panel rounded-2xl border border-white/15 shadow-2xl overflow-hidden z-50">
              {suggestions.length > 0 ? (
                <div className="py-1.5">
                  {suggestions.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setHistory(addSearchHistory(item.name));
                        setFocused(false);
                        setQuery('');
                        navigate(`/anime/${item.id}`);
                      }}
                      className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 text-sm transition-colors ${
                        idx === activeIndex
                          ? 'bg-violet-500/25 text-white'
                          : 'text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate">{item.name}</span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {item.type}
                        {item.rating !== null ? ` • ★ ${item.rating.toFixed(1)}` : ''}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleSubmit(query)}
                    className="w-full px-3.5 py-2 text-left text-xs text-violet-300 hover:bg-violet-500/10 border-t border-white/10 font-medium"
                  >
                    View all results for &ldquo;{query}&rdquo;
                  </button>
                </div>
              ) : (
                <div className="p-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" /> Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearSearchHistory();
                        setHistory([]);
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {history.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleSubmit(h)}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 border border-white/10"
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-600/25 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Tune Taste
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#090912] px-4 py-4 space-y-3">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit(query);
              }}
              placeholder="Search anime titles..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                      : 'bg-white/5 text-slate-300 border border-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setOnboardingOpen(true);
            }}
            className="w-full py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Tune Taste Profile
          </button>
        </div>
      )}
    </header>
  );
}
