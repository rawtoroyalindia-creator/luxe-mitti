"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";

const STARS = Array.from({ length: 45 }, (_, i) => ({
  id: i,
  top: `${(i * 37) % 100}%`,
  left: `${(i * 53) % 100}%`,
  size: (i % 3) + 1.5,
  delay: (i % 5) * 0.6,
}));

export default function ThemeSky() {
  const [isNight, setIsNight] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const hour = new Date().getHours();
    const nightNow = hour >= 18 || hour < 6;
    setIsNight(nightNow);
    document.documentElement.classList.toggle("night-sky", nightNow);
  }, []);

  const toggleTheme = () => {
    const next = !isNight;
    setIsNight(next);
    document.documentElement.classList.toggle("night-sky", next);
  };

  if (!mounted) return null;

  return (
    <>
      {/* Night Sky Starfield Overlay */}
      {isNight && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-gradient-to-b from-[#070b1a] via-[#0d1530] to-[#111c3d]">
          {STARS.map((star) => (
            <motion.span
              key={star.id}
              animate={{ opacity: [0.25, 1, 0.25], scale: [1, 1.3, 1] }}
              transition={{
                duration: 3 + star.delay,
                repeat: Infinity,
                ease: "easeInOut",
                delay: star.delay,
              }}
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
              }}
              className="absolute rounded-full bg-[#fff8e7] shadow-[0_0_8px_#fff8e7]"
            />
          ))}
        </div>
      )}

      {/* Floating Day / Night Toggle Button */}
      <button
        onClick={toggleTheme}
        aria-label="Toggle Day or Night Sky"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#c6a15b]/40 bg-[#fffdf9]/90 text-[#2c241d] text-xs font-medium shadow-lg backdrop-blur-md hover:scale-105 transition-transform"
      >
        {isNight ? (
          <>
            <Sun className="w-4 h-4 text-[#c6a15b]" />
            <span>Day View</span>
          </>
        ) : (
          <>
            <Moon className="w-4 h-4 text-[#a6823f]" />
            <span>Night Sky</span>
          </>
        )}
      </button>
    </>
  );
}