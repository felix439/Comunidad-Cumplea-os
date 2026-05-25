import React from "react";

interface ChurchLogoProps {
  className?: string;
  variant?: "full" | "icon" | "inline";
  textColor?: "dark" | "light";
}

export function ChurchLogo({ className = "", variant = "full", textColor = "dark" }: ChurchLogoProps) {
  // Brand colors from the provided "Comunidad de Esperanza" logo image:
  // - Brand Sky Blue: #008cd3 (Vibrant and clean)
  // - Brand Dark Grey: #546473 (Slate-steel/charcoal grey)
  
  return (
    <div className={`flex items-center gap-3 select-none ${className}`} id="church-logo-wrapper">
      {/* Dynamic SVG Symbol mimicking the exact logo image */}
      <svg
        viewBox="0 0 400 200"
        className={`${variant === "icon" ? "w-16 h-16" : "w-28 h-20 sm:w-36 sm:h-24"} drop-shadow-xs`}
        xmlns="http://www.w3.org/2000/svg"
        id="church-brand-svg"
      >
        <defs>
          {/* Sky blue gradient for the cross and swoosh */}
          <linearGradient id="brandBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0099e5" />
            <stop offset="100%" stopColor="#007abc" />
          </linearGradient>
          {/* Slate gradient for the people */}
          <linearGradient id="brandSlateGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* 1. Large Circular Swoosh Curve on the bottom */}
        {/* Starts from left (x=100), loops down, and curls to the right (x=380) */}
        <path
          d="M 110 100 C 50 110, 80 145, 200 148 C 300 150, 360 135, 370 125 C 385 120, 280 138, 200 138 C 120 138, 125 110, 160 106 Z"
          fill="url(#brandBlueGrad)"
        />

        {/* 2. Central Bright Sky Blue Cross with high fidelity */}
        {/* Tall vertical pillar peaking at top */}
        <path
          d="M 197 32 L 203 32 L 207 140 L 193 140 Z"
          fill="url(#brandBlueGrad)"
        />
        {/* Horizontal crossbar extending outwards */}
        <path
          d="M 165 72 L 235 72 L 235 76 L 165 76 Z"
          fill="url(#brandBlueGrad)"
        />
        {/* Central diamond cross-intersection glow accent */}
        <polygon
          points="200,60 210,74 200,88 190,74"
          fill="#38bdf8"
          opacity="0.8"
        />

        {/* 3. Human figures standing left and right lifting arms */}
        {/* LEFT HUMAN FIGURE (Dark Steel-Slate Grey) */}
        {/* Head */}
        <circle cx="152" cy="85" r="13" fill="url(#brandSlateGrad)" />
        {/* Body & outstretched arm pointing towards the cross */}
        <path
          d="M 152 98 C 152 98, 137 106, 128 126 C 122 138, 123 142, 123 142 C 123 142, 138 126, 144 116 L 144 142 L 152 142 L 154 112 L 182 66 C 182 66, 172 82, 158 98 Z"
          fill="url(#brandSlateGrad)"
        />

        {/* RIGHT HUMAN FIGURE (Dark Steel-Slate Grey) */}
        {/* Head */}
        <circle cx="248" cy="85" r="13" fill="url(#brandSlateGrad)" />
        {/* Body & outstretched arm pointing towards the cross */}
        <path
          d="M 248 98 C 248 98, 263 106, 272 126 C 278 138, 277 142, 277 142 C 277 142, 262 126, 256 116 L 256 142 L 248 142 L 246 112 L 218 66 C 218 66, 228 82, 242 98 Z"
          fill="url(#brandSlateGrad)"
        />
      </svg>

      {/* 4. Text brand block matching the exact logo text & font combination */}
      {(variant === "full" || variant === "inline") && (
        <div className={`flex flex-col text-left leading-none ${variant === "inline" ? "hidden sm:flex" : ""}`} id="church-logo-text-block">
          <span className="text-gray-500 font-serif italic text-xs sm:text-sm font-medium">Iglesia</span>
          
          <span className={`font-extrabold text-lg sm:text-2xl font-sans tracking-tight ${
            textColor === "light" ? "text-white" : "text-[#008cd3]"
          }`}>
            COMUNIDAD DE ESPERANZA
          </span>
          
          <span className={`text-[10px] sm:text-xs font-semibold tracking-wide ${
            textColor === "light" ? "text-slate-300" : "text-slate-600"
          }`}>
            Asamblea de Dios Río de Vida
          </span>
        </div>
      )}
    </div>
  );
}
