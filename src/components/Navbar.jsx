import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Snowflake } from 'lucide-react';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Skills', path: '/skills' },
  { name: 'Projects', path: '/projects' },
  { name: 'Experience', path: '/experience' },
  { name: 'Certifications', path: '/certifications' },
  { name: 'Contact', path: '/contact' },
];

export default function Navbar({ snowEnabled = true, onToggleSnow }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#05030a]/88 backdrop-blur-2xl border-b border-purple-300/20 py-3 shadow-[0_8px_32px_0_rgba(2,1,8,0.85),0_0_22px_rgba(168,85,247,0.14)]'
          : 'bg-[#05030a]/55 backdrop-blur-xl py-4 border-b border-purple-300/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo - Arctic Winter Frost Emblem */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-400 via-fuchsia-300 to-indigo-400 p-[1.5px] shadow-[0_0_24px_rgba(168,85,247,0.4)] group-hover:shadow-[0_0_32px_rgba(192,132,252,0.7)] transition-all">
            <div className="w-full h-full bg-[#0a0616] rounded-[10px] flex items-center justify-center group-hover:bg-[#140d29] transition-colors border border-purple-300/35 p-0.5">
              <img
                src="/yg-logo.png"
                alt="YG Logo"
                className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(192,132,252,0.85)] group-hover:scale-110 transition-transform"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-purple-200 transition-colors">
              Yazan <span className="text-purple-400">Gupta</span>
            </span>
            <span className="text-[9px] text-violet-300 tracking-widest font-mono uppercase -mt-0.5 font-bold flex items-center gap-1">
              <span>❄️</span>
              <span>WINTER EDITION</span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links - Frosted Glacier Pill Bar */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#0c0818]/85 border border-purple-300/20 p-1.5 rounded-full px-2.5 backdrop-blur-2xl shadow-[inset_0_1px_1px_0_rgba(243,232,255,0.1),0_8px_20px_rgba(2,1,8,0.75)]">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `relative px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-colors ${
                  isActive ? 'text-white font-bold' : 'text-zinc-300 hover:text-purple-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute inset-0 bg-gradient-to-r from-purple-500/35 via-violet-500/30 to-indigo-500/30 border border-purple-300/55 rounded-full shadow-[inset_0_1px_0_0_rgba(250,245,255,0.22),0_0_15px_rgba(168,85,247,0.35)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Action Buttons - Snow Toggle & Winter Frost CTA */}
        <div className="hidden lg:flex items-center gap-2.5">
          {onToggleSnow && (
            <button
              type="button"
              onClick={onToggleSnow}
              aria-label={snowEnabled ? 'Pause snowfall animation' : 'Play snowfall animation'}
              title={snowEnabled ? 'Pause Snowfall' : 'Play Snowfall'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-mono font-medium border transition-all cursor-pointer ${
                snowEnabled
                  ? 'bg-purple-500/15 text-purple-200 border-purple-300/35 hover:border-purple-300/60 shadow-[0_0_14px_rgba(168,85,247,0.2)]'
                  : 'bg-[#0c0818]/80 text-zinc-400 border-zinc-600/40 hover:text-purple-200 hover:border-purple-300/35'
              }`}
            >
              <Snowflake className={`w-3.5 h-3.5 ${snowEnabled ? 'text-purple-300' : 'text-zinc-400'}`} />
              <span>{snowEnabled ? 'Snow On' : 'Snow Off'}</span>
            </button>
          )}

          <Link
            to="/contact"
            className="group relative inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-purple-600 via-violet-500 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 border border-purple-200/35 transition-all duration-300 shadow-[0_0_22px_rgba(168,85,247,0.4)] hover:shadow-[0_0_32px_rgba(168,85,247,0.65)] hover:-tranzinc-y-0.5 active:tranzinc-y-0"
          >
            <Snowflake className="w-3.5 h-3.5 text-purple-100 group-hover:rotate-45 transition-transform" />
            <span>Hire Me</span>
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="lg:hidden flex items-center gap-2">
          {onToggleSnow && (
            <button
              type="button"
              onClick={onToggleSnow}
              aria-label={snowEnabled ? 'Pause snowfall animation' : 'Play snowfall animation'}
              title={snowEnabled ? 'Pause Snowfall' : 'Play Snowfall'}
              className={`p-2 rounded-xl border transition-colors ${
                snowEnabled
                  ? 'bg-purple-500/15 text-purple-200 border-purple-300/35'
                  : 'bg-[#0c0818] text-zinc-400 border-zinc-600/40'
              }`}
            >
              <Snowflake className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-zinc-300 hover:text-white bg-[#0c0818] border border-purple-300/25 focus:outline-none backdrop-blur-md"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-[#05030a]/98 border-b border-purple-300/25 backdrop-blur-2xl px-4 pt-3 pb-6 shadow-[0_20px_50px_rgba(2,1,8,0.95)]"
          >
            <div className="flex flex-col gap-1.5">
              {navLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-purple-500/20 border border-purple-300/50 text-purple-100 font-bold shadow-[inset_0_1px_0_0_rgba(250,245,255,0.18)]'
                        : 'text-zinc-300 hover:text-white hover:bg-purple-500/10'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 text-center py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 via-violet-500 to-indigo-500 text-sm shadow-[0_0_24px_rgba(168,85,247,0.45)]"
              >
                Hire Me / Get In Touch
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
