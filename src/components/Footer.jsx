import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { personalData } from '../data/portfolioData';
import { Github, Linkedin, Instagram, WhatsApp } from './Icons';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-20 bg-[#090612]/95 backdrop-blur-2xl border-t border-purple-300/30 shadow-[0_-15px_40px_rgba(168,85,247,0.12)] pt-12 pb-8">
      {/* Glowing Ice Crystal Top Accent Bar */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-purple-400 to-indigo-400 shadow-[0_0_16px_rgba(168,85,247,0.85)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-8 border-b border-purple-200/10">

          {/* Brand Logo & Title */}
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="w-12 h-12 rounded-2xl bg-[#0c0818] border-2 border-purple-400/50 group-hover:border-purple-300 flex items-center justify-center transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] group-hover:shadow-[0_0_28px_rgba(192,132,252,0.6)] p-1.5">
              <img
                src="/yg-logo.png"
                alt="YG Logo"
                className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(192,132,252,0.85)] group-hover:scale-110 transition-transform"
              />
            </div>
            <div>
              <span className="font-black text-xl text-white tracking-tight block">
                Yazan <span className="text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.75)]">Gupta</span>
              </span>
              <p className="text-xs text-purple-100 font-mono font-medium tracking-wide mt-0.5">
                ❄️ Full-Stack Web Developer &bull; <span className="text-indigo-300 font-bold">Winter Edition</span>
              </p>
            </div>
          </Link>

          {/* High-Contrast Nav Quick Links */}
          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-sm font-semibold text-white">
            <Link to="/" className="hover:text-purple-300 transition-colors py-1">Home</Link>
            <Link to="/about" className="hover:text-purple-300 transition-colors py-1">About</Link>
            <Link to="/skills" className="hover:text-purple-300 transition-colors py-1">Skills</Link>
            <Link to="/projects" className="hover:text-purple-300 transition-colors py-1">Projects</Link>
            <Link to="/certifications" className="hover:text-purple-300 transition-colors py-1">Certifications</Link>
            <Link to="/experience" className="hover:text-purple-300 transition-colors py-1">Experience</Link>
            <Link to="/contact" className="hover:text-purple-300 transition-colors py-1">Contact</Link>
          </nav>

          {/* Social Icons & Back to Top */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <a
                href={personalData.socials.github}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-[#140d29] border border-purple-300/30 hover:border-white text-zinc-200 hover:text-white hover:shadow-[0_0_15px_rgba(250,245,255,0.4)] flex items-center justify-center transition-all"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={personalData.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-[#140d29] border border-purple-300/30 hover:border-purple-400 text-zinc-200 hover:text-purple-300 hover:shadow-[0_0_15px_rgba(168,85,247,0.5)] flex items-center justify-center transition-all"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={personalData.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-[#140d29] border border-purple-300/30 hover:border-indigo-400 text-zinc-200 hover:text-indigo-300 hover:shadow-[0_0_15px_rgba(129,140,248,0.5)] flex items-center justify-center transition-all"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={personalData.socials.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-[#140d29] border border-purple-300/30 hover:border-emerald-400 text-zinc-200 hover:text-emerald-400 hover:shadow-[0_0_15px_rgba(52,211,153,0.5)] flex items-center justify-center transition-all"
                title="WhatsApp"
              >
                <WhatsApp className="w-4 h-4 fill-current" />
              </a>
            </div>

            {/* Back to top button */}
            <button
              onClick={scrollToTop}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 via-violet-500 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 text-white shadow-[0_0_18px_rgba(168,85,247,0.4)] hover:shadow-[0_0_26px_rgba(168,85,247,0.65)] flex items-center justify-center transition-all cursor-pointer ml-1"
              title="Scroll to top"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Bottom copyright notice */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-300 font-mono gap-3">
          <p className="flex items-center gap-1.5 text-zinc-200">
            <span>&copy; 2026 {personalData.name}. All rights reserved.</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="text-purple-300 font-bold">❄️ Winter 2026 &bull; CSE '28</span>
            <span className="text-zinc-600">&bull;</span>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1.5 text-purple-200 hover:text-white px-2.5 py-1 rounded-md bg-[#140d29] border border-purple-300/30 hover:border-purple-300/60 transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Analytics</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
