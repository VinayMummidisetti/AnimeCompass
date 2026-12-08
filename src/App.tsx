import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar/Navbar';
import { OnboardingModal } from './components/OnboardingModal/OnboardingModal';
import { ToastContainer } from './components/Toast/ToastContainer';
import { AnimeProvider } from './context/AnimeContext';
import { AnimeDetails } from './pages/AnimeDetails';
import { Discover } from './pages/Discover';
import { Home } from './pages/Home';
import { MyCollection } from './pages/MyCollection';
import { Preferences } from './pages/Preferences';
import { Recommendations } from './pages/Recommendations';

export function App() {
  return (
    <BrowserRouter>
      <AnimeProvider>
        <div className="min-h-screen flex flex-col bg-[#06060d] text-slate-100">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/anime/:id" element={<AnimeDetails />} />
              <Route path="/recommendations" element={<Recommendations />} />
              <Route path="/collection" element={<MyCollection />} />
              <Route path="/preferences" element={<Preferences />} />
            </Routes>
          </main>
          <footer className="border-t border-white/10 py-8 mt-16 bg-[#07070d]/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center gap-3">
              <div className="font-display font-bold text-base text-white tracking-wide">
                Anime<span className="text-violet-400">Compass</span>
              </div>
              <nav
                aria-label="Footer navigation"
                className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-300"
              >
                <Link to="/" className="hover:text-violet-300 transition">
                  Home
                </Link>
                <span className="text-slate-600">·</span>
                <Link to="/discover" className="hover:text-violet-300 transition">
                  Discover
                </Link>
                <span className="text-slate-600">·</span>
                <Link to="/recommendations" className="hover:text-violet-300 transition">
                  AI Picks
                </Link>
                <span className="text-slate-600">·</span>
                <Link to="/collection" className="hover:text-violet-300 transition">
                  Collection
                </Link>
                <span className="text-slate-600">·</span>
                <Link to="/preferences" className="hover:text-violet-300 transition">
                  Profile
                </Link>
              </nav>
              <div className="text-xs text-slate-500">
                © 2026 Mummidisetti Vinay. All Rights Reserved.
              </div>
            </div>
          </footer>
          <OnboardingModal />
          <ToastContainer />
        </div>
      </AnimeProvider>
    </BrowserRouter>
  );
}

export default App;
