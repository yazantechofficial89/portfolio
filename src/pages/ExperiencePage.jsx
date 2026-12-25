import React from 'react';
import confetti from 'canvas-confetti';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Download,
  ArrowRight,
  ExternalLink,
  Snowflake,
  Award,
  Layers,
  Building2,
  Clock
} from 'lucide-react';
import { experienceData } from '../data/portfolioData';
import { trackResumeDownload } from '../utils/trackResumeDownload';
import PageBackground from '../components/PageBackground';

export default function ExperiencePage() {
  const handleDownload = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#ffffff', '#e0f2fe', '#7dd3fc', '#38bdf8', '#2dd4bf', '#818cf8'],
    });
    trackResumeDownload('experience');
  };

  const getTimelineIcon = (role = '') => {
    const lower = role.toLowerCase();
    if (lower.includes('b.tech') || lower.includes('bachelor') || lower.includes('education')) {
      return GraduationCap;
    }
    if (lower.includes('hackathon') || lower.includes('youth') || lower.includes('award')) {
      return Award;
    }
    return Briefcase;
  };

  return (
    <div className="pt-28 pb-24 relative overflow-hidden bg-transparent text-zinc-100 min-h-screen">
      <PageBackground variant="frost" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative z-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-pill text-purple-200 border-purple-300/30 bg-purple-500/10 text-xs font-mono tracking-wider uppercase mb-3">
            <Snowflake className="w-3.5 h-3.5 text-purple-400" />
            ❄️ Career Journey &amp; Academic Foundation
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
            Work Experience &amp; <span className="text-gradient">Education</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-300 leading-relaxed font-normal">
            A chronological timeline of my hands-on MERN stack development, B.Tech studies at Echelon Institute of Technology, and real-world project achievements.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <a
              href="/api/download-resume?source=experience"
              download="Yazan_Gupta_Resume.pdf"
              target="_blank"
              rel="noreferrer"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 via-violet-500 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 shadow-[0_0_20px_rgba(168,85,247,0.35)] transition-all text-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Complete Resume</span>
            </a>

            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-zinc-200 liquid-pill hover:bg-purple-500/15 hover:text-white transition-all text-sm"
            >
              <span>Explore Projects</span>
              <ArrowRight className="w-4 h-4 text-purple-400" />
            </Link>
          </div>
        </div>

        {/* 3 Metric Cards - Frost Glass */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl liquid-glass-interactive">
            <div className="w-10 h-10 rounded-xl bg-[#0c0818] border border-purple-300/25 flex items-center justify-center text-purple-200 mb-3 shadow-[inset_0_1px_1px_rgba(243,232,255,0.14)]">
              <Clock className="w-5 h-5 text-purple-200" />
            </div>
            <div className="text-2xl font-extrabold text-white text-gradient">1 Year</div>
            <div className="text-xs font-medium text-zinc-200 font-mono mt-0.5">Hands-on MERN Experience</div>
            <p className="text-xs text-zinc-400 mt-2 font-normal">
              Building full-stack web applications with React, Node, Express, and MongoDB.
            </p>
          </div>

          <div className="p-6 rounded-2xl liquid-glass-interactive">
            <div className="w-10 h-10 rounded-xl bg-[#0c0818] border border-purple-300/25 flex items-center justify-center text-purple-200 mb-3 shadow-[inset_0_1px_1px_rgba(243,232,255,0.14)]">
              <GraduationCap className="w-5 h-5 text-purple-200" />
            </div>
            <div className="text-2xl font-extrabold text-white text-gradient">2024–2028</div>
            <div className="text-xs font-medium text-zinc-200 font-mono mt-0.5">B.Tech in Computer Science</div>
            <p className="text-xs text-zinc-400 mt-2 font-normal">
              Echelon Institute of Technology, focusing on core CS &amp; software architecture.
            </p>
          </div>

          <div className="p-6 rounded-2xl liquid-glass-interactive">
            <div className="w-10 h-10 rounded-xl bg-[#0c0818] border border-purple-300/25 flex items-center justify-center text-purple-200 mb-3 shadow-[inset_0_1px_1px_rgba(243,232,255,0.14)]">
              <Layers className="w-5 h-5 text-purple-200" />
            </div>
            <div className="text-2xl font-extrabold text-white text-gradient">SevaSetu</div>
            <div className="text-xs font-medium text-zinc-200 font-mono mt-0.5">Live Production MERN App</div>
            <p className="text-xs text-zinc-400 mt-2 font-normal">
              Real-time socket chat, donation bridge, and full-stack cloud deployment.
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative pl-6 sm:pl-10 border-l border-purple-300/25 space-y-12">
          {experienceData.map((exp, idx) => {
            const IconComp = getTimelineIcon(exp.role);

            return (
              <div key={idx} className="relative group">
                {/* Timeline Marker - Frost Glass Node */}
                <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-8 h-8 rounded-full bg-[#0c0818] border-2 border-purple-400 flex items-center justify-center text-purple-200 shadow-[0_0_18px_rgba(168,85,247,0.45)] group-hover:scale-110 group-hover:border-purple-300 transition-all">
                  <IconComp className="w-4 h-4 text-purple-200" />
                </div>

                {/* Card Container - Frost Glass */}
                <div className="p-6 sm:p-8 rounded-3xl liquid-glass-interactive">

                  {/* Top Bar: Period & Type */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-purple-100 liquid-pill px-3 py-1 rounded-full">
                      <Calendar className="w-3.5 h-3.5 text-purple-400" />
                      {exp.period}
                    </span>
                    {exp.type && (
                      <span className="text-[11px] font-mono font-medium px-2.5 py-1 rounded-full liquid-pill text-purple-200">
                        {exp.type}
                      </span>
                    )}
                  </div>

                  {/* Role & Company */}
                  <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-purple-200 transition-colors">
                    {exp.role}
                  </h3>

                  <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-zinc-300">
                    <Building2 className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span>{exp.company}</span>
                  </div>

                  {/* Description */}
                  <p className="mt-3.5 text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
                    {exp.description}
                  </p>

                  {/* Key Highlights */}
                  {exp.highlights && exp.highlights.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-purple-300/15 space-y-2.5">
                      <span className="text-xs font-mono uppercase tracking-wider text-purple-400 font-semibold block mb-1">
                        Key Responsibilities &amp; Milestones:
                      </span>
                      {exp.highlights.map((highlight, hIdx) => (
                        <div key={hIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300 leading-normal">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Skills tags */}
                  {exp.skills && exp.skills.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-purple-300/15 flex flex-wrap gap-2 items-center">
                      <span className="text-xs font-mono text-zinc-400 mr-1">Skills:</span>
                      {exp.skills.map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-purple-500/10 text-purple-100 border border-purple-300/20"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Link (if applicable) */}
                  {exp.link && (
                    <div className="mt-5 pt-4 border-t border-purple-300/15 flex justify-end">
                      {exp.link.startsWith('http') ? (
                        <a
                          href={exp.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-violet-500 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 text-white font-semibold text-xs shadow-md shadow-purple-950/50 transition-colors"
                        >
                          <span>{exp.linkText || 'View Details'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link
                          to={exp.link}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl liquid-pill hover:bg-purple-500/15 text-zinc-200 text-xs font-semibold transition-colors"
                        >
                          <span>{exp.linkText || 'View Details'}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
                        </Link>
                      )}
                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Card - Frost Glass */}
        <div className="p-8 sm:p-10 rounded-3xl liquid-glass flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              Interested in collaborating or discussing an opportunity?
            </h3>
            <p className="text-sm text-zinc-300 mt-1 font-normal">
              I am open to discussions regarding full-stack projects, software engineering roles, and team collaborations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/projects"
              className="px-5 py-2.5 rounded-xl liquid-pill text-zinc-200 hover:text-white text-xs font-semibold hover:bg-purple-500/15 transition-all"
            >
              Explore Projects
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-violet-500 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 text-white text-xs font-semibold shadow-lg shadow-purple-950/50 transition-all flex items-center gap-1.5"
            >
              <span>Get in Touch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
