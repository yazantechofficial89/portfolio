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
          ? 'bg-[#040a14]/88 backdrop-blur-2xl border-b border-sky-300/20 py-3 shadow-[0_8px_32px_0_rgba(2,6,23,0.85),0_0_22px_rgba(56,189,248,0.14)]'
          : 'bg-[#040a14]/55 backdrop-blur-xl py-4 border-b border-sky-300/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo - Arctic Winter Frost Emblem */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-400 via-cyan-300 to-indigo-400 p-[1.5px] shadow-[0_0_24px_rgba(56,189,248,0.4)] group-hover:shadow-[0_0_32px_rgba(125,211,252,0.7)] transition-all">
            <div className="w-full h-full bg-[#071121] rounded-[10px] flex items-center justify-center group-hover:bg-[#0c1b33] transition-colors border border-sky-300/35 p-0.5">
              <img
                src="/yg-logo.png"
                alt="YG Logo"
                className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(125,211,252,0.85)] group-hover:scale-110 transition-transform"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-sky-200 transition-colors">
              Yazan <span className="text-sky-400">Gupta</span>
            </span>
            <span className="text-[9px] text-cyan-300 tracking-widest font-mono uppercase -mt-0.5 font-bold flex items-center gap-1">
              <span>❄️</span>
              <span>WINTER EDITION</span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links - Frosted Glacier Pill Bar */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#091526]/85 border border-sky-300/20 p-1.5 rounded-full px-2.5 backdrop-blur-2xl shadow-[inset_0_1px_1px_0_rgba(224,242,254,0.1),0_8px_20px_rgba(2,6,23,0.75)]">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `relative px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-colors ${
                  isActive ? 'text-white font-bold' : 'text-slate-300 hover:text-sky-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute inset-0 bg-gradient-to-r from-sky-500/35 via-cyan-500/30 to-indigo-500/30 border border-sky-300/55 rounded-full shadow-[inset_0_1px_0_0_rgba(240,249,255,0.22),0_0_15px_rgba(56,189,248,0.35)]"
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
                  ? 'bg-sky-500/15 text-sky-200 border-sky-300/35 hover:border-sky-300/60 shadow-[0_0_14px_rgba(56,189,248,0.2)]'
                  : 'bg-[#091526]/80 text-slate-400 border-slate-600/40 hover:text-sky-200 hover:border-sky-300/35'
              }`}
            >
              <Snowflake className={`w-3.5 h-3.5 ${snowEnabled ? 'text-sky-300' : 'text-slate-400'}`} />
              <span>{snowEnabled ? 'Snow On' : 'Snow Off'}</span>
            </button>
          )}

          <Link
            to="/contact"
            className="group relative inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-sky-500 via-cyan-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 border border-sky-200/35 transition-all duration-300 shadow-[0_0_22px_rgba(56,189,248,0.4)] hover:shadow-[0_0_32px_rgba(56,189,248,0.65)] hover:-translate-y-0.5 active:translate-y-0"
          >
            <Snowflake className="w-3.5 h-3.5 text-sky-100 group-hover:rotate-45 transition-transform" />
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
                  ? 'bg-sky-500/15 text-sky-200 border-sky-300/35'
                  : 'bg-[#091526] text-slate-400 border-slate-600/40'
              }`}
            >
              <Snowflake className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-300 hover:text-white bg-[#091526] border border-sky-300/25 focus:outline-none backdrop-blur-md"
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
            className="lg:hidden bg-[#040a14]/98 border-b border-sky-300/25 backdrop-blur-2xl px-4 pt-3 pb-6 shadow-[0_20px_50px_rgba(2,6,23,0.95)]"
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
                        ? 'bg-sky-500/20 border border-sky-300/50 text-sky-100 font-bold shadow-[inset_0_1px_0_0_rgba(240,249,255,0.18)]'
                        : 'text-slate-300 hover:text-white hover:bg-sky-500/10'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 text-center py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-sky-500 via-cyan-500 to-indigo-500 text-sm shadow-[0_0_24px_rgba(56,189,248,0.45)]"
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
