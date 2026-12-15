import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import clsx from 'clsx';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logoImg from '../assets/rij_new_white_bg_full.jpeg';
import updatesConfig from '../data/updates.json';
import journalData from '../data/journal.json';

function getLatestSectionPath() {
  const windowDays = updatesConfig.windowDays ?? 28;
  const now = new Date();
  const cutoffMs = now.getTime() - windowDays * 24 * 60 * 60 * 1000;

  const sectionDates = { ...updatesConfig.sections };

  // Auto-detect latest journal entry date so Admin Panel posts highlight automatically
  if (Array.isArray(journalData) && journalData.length > 0) {
    const latestJournalDate = journalData.reduce((max, entry) => {
      return entry.date && entry.date > max ? entry.date : max;
    }, '');
    if (latestJournalDate && (!sectionDates['/journal'] || latestJournalDate > sectionDates['/journal'])) {
      sectionDates['/journal'] = latestJournalDate;
    }
  }

  let latestPath = null;
  let latestTime = -Infinity;

  for (const [path, dateStr] of Object.entries(sectionDates)) {
    const t = new Date(`${dateStr}T00:00:00`).getTime();
    if (!Number.isNaN(t) && t >= cutoffMs && t <= now.getTime() + 86400000 && t > latestTime) {
      latestTime = t;
      latestPath = path;
    }
  }

  return latestPath;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const latestSectionPath = useMemo(() => getLatestSectionPath(), []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Projects', path: '/projects' },
    { name: 'Certifications', path: '/certifications' },
    { name: 'Journal', path: '/journal' },
    { name: 'Research Papers', path: '/papers' },
  ];

  const [isHovered, setIsHovered] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    if (isHovered) {
      const timer = setInterval(() => setTime(new Date()), 1000);
      return () => clearInterval(timer);
    }
  }, [isHovered]);

  const formatTime = (date) => {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    const day = date.getDate();
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = months[date.getMonth()];
    const year = String(date.getFullYear()).slice(-2);

    const getOrdinal = (d) => {
      if (d > 3 && d < 21) return 'th';
      switch (d % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };

    return {
      hhmmss: `${hh}:${mm}:${ss}`,
      day: day,
      ordinal: getOrdinal(day),
      monthYear: `${month}'${year}`
    };
  };

  const timeParts = formatTime(time);

  return (
    <nav className="w-full fixed top-0 left-0 right-0 z-[100] bg-secondary border-b-2 border-primary flex justify-between items-center px-4 sm:px-8 py-3" style={{ backgroundColor: 'var(--secondary)' }}>
      {/* Logo Section */}
      <Link 
        to="/" 
        className="flex items-center gap-3 group overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="w-10 h-10 border-2 border-primary overflow-hidden bg-background flex-shrink-0">
          <img src={logoImg} alt="Rijaul Haque" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
        </div>
        <div className="relative min-w-[150px] md:min-w-[200px] h-8 flex items-center">
          <AnimatePresence mode="wait">
            {!isHovered ? (
              <motion.span
                key="name"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="text-xl md:text-2xl font-extrabold tracking-tighter text-primary uppercase whitespace-nowrap"
              >
                RIJAUL HAQUE
              </motion.span>
            ) : (
              <motion.span
                key="time"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="text-sm md:text-lg font-extrabold tracking-widest text-primary uppercase whitespace-nowrap"
              >
                {timeParts.hhmmss}, {timeParts.day}<sup className="text-[10px] md:text-[12px]">{timeParts.ordinal}</sup> {timeParts.monthYear}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </Link>
      <div className="bg-background border-2 border-primary hidden md:flex items-center">
        <div className="flex items-center space-x-6 lg:space-x-12 px-6 py-3 border-r-2 border-primary">
          {navLinks.map((link) => {
            const isLatest = link.path === latestSectionPath;
            return (
              <Link
                key={link.name}
                to={link.path}
                title={isLatest ? 'Recently updated' : undefined}
                className={clsx(
                  'relative inline-flex items-center transition-colors duration-200 text-lg md:text-xl font-bold hover:text-foreground/70',
                  location.pathname === link.path ? 'text-primary' : 'text-primary/70'
                )}
              >
                <span>{link.name}</span>
                {isLatest && (
                  <span
                    className="relative -top-2 ml-1 flex h-2.5 w-2.5"
                    aria-label="Recently updated"
                  >
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-background" />
                  </span>
                )}
              </Link>
            );
          })}
        </div>
        <button
          onClick={() => setIsDark(!isDark)}
          className="px-4 text-primary hover:text-primary/70 transition-colors"
        >
          {isDark ? <Sun size={24} /> : <Moon size={24} />}
        </button>
      </div>

      {/* Mobile Menu Button Section */}
      <div className="md:hidden flex items-center gap-3">
        <button
          onClick={() => setIsDark(!isDark)}
          className="p-2 border-2 border-primary text-primary bg-secondary"
        >
          {isDark ? <Sun size={24} /> : <Moon size={24} />}
        </button>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 border-2 border-primary text-primary bg-secondary"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="absolute top-16 right-4 md:hidden bg-background border-2 border-primary w-56 shadow-[8px_8px_0px_var(--shadow-color)] z-[100]">
          <div className="flex flex-col py-2">
            {navLinks.map((link) => {
              const isLatest = link.path === latestSectionPath;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-3 text-lg font-bold text-primary hover:bg-primary/10 border-b border-primary/20 last:border-0 flex items-center justify-between"
                >
                  <span>{link.name}</span>
                  {isLatest && (
                    <span className="relative flex h-2.5 w-2.5" aria-label="Recently updated">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
