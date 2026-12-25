import React from 'react';

const variantStyles = {
  horizon: {
    topGlow: 'from-purple-500/18 via-indigo-500/8 to-transparent',
    sideGlow: 'bg-violet-500/10',
  },
  aurora: {
    topGlow: 'from-violet-500/18 via-fuchsia-500/6 to-transparent',
    sideGlow: 'bg-indigo-500/12',
  },
  glacier: {
    topGlow: 'from-indigo-400/18 via-purple-500/8 to-transparent',
    sideGlow: 'bg-purple-400/12',
  },
  frost: {
    topGlow: 'from-purple-400/16 via-indigo-400/8 to-transparent',
    sideGlow: 'bg-slate-200/8',
  },
};

/**
 * Reusable Midnight Violet & Ice Frost Atmospheric Backdrop
 * Renders violet/indigo aurora glows, frost mist vignette, and subtle snow-draped alpine silhouette.
 */
export default function PageBackground({
  variant = 'horizon',
  gradient = true,
}) {
  const palette = variantStyles[variant] || variantStyles.horizon;

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      {gradient && (
        <>
          {/* Vertical Midnight Obsidian Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#05030a]/75 via-[#090514]/65 to-[#05030a]/95" />

          {/* Upper Midnight Violet Aurora Radial Glow */}
          <div
            className={`absolute -top-24 inset-x-0 h-[55vh] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] ${palette.topGlow}`}
          />

          {/* Subtle Side Frost Mist */}
          <div
            className={`absolute bottom-16 -right-24 w-[28rem] h-[28rem] rounded-full blur-[120px] ${palette.sideGlow}`}
          />

          {/* Snow-Draped Alpine Horizon Silhouette */}
          <svg
            viewBox="0 0 1440 240"
            preserveAspectRatio="none"
            className="absolute bottom-0 inset-x-0 w-full h-36 sm:h-48 opacity-30 text-[#110a24]"
          >
            <path
              fill="currentColor"
              d="M0,192L80,170.7C160,149,320,107,480,112C640,117,800,171,960,176C1120,181,1280,139,1360,117.3L1440,96L1440,240L1360,240C1280,240,1120,240,960,240C800,240,640,240,480,240C320,240,160,240,80,240L0,240Z"
            />
            <path
              fill="rgba(233, 213, 255, 0.1)"
              d="M0,210L120,186C240,162,360,148,480,158C600,168,720,204,860,198C1000,192,1160,148,1300,152C1380,154,1420,166,1440,172L1440,240L0,240Z"
            />
          </svg>

          {/* Vignette Border Fade */}
          <div className="absolute inset-0 shadow-[inset_0_0_110px_rgba(5,3,10,0.92)]" />
        </>
      )}
    </div>
  );
}
