import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
  reverse?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, delay = 0, reverse = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: reverse ? 50 : -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay, ease: "easeOut" }}
      className={`relative w-[280px] overflow-hidden px-5 py-4 hud-panel ${reverse ? 'clip-path-hexagon-reverse' : 'clip-path-hexagon'} group`}
    >
      <div className={`absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${reverse ? 'bg-gradient-to-l from-[#00f0ff]/12 via-[#1d7cff]/8 to-transparent' : 'bg-gradient-to-r from-[#00f0ff]/12 via-[#1d7cff]/8 to-transparent'}`} />
      <div className="absolute inset-0 hud-grid-overlay opacity-[0.08]" />
      <div className="absolute left-4 right-4 top-0 h-px bg-gradient-to-r from-transparent via-[#62edff]/80 to-transparent" />

      <div className="flex items-start justify-between relative z-10">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#7ea8d5]">{title}</span>
          <div className="flex items-end gap-1 mt-1">
            <span className="font-mono text-[30px] font-bold leading-none tracking-[0.08em] text-white glow-text">
              {value.replace(/[a-zA-Z·/]+$/, '')}
            </span>
            <span className="mb-0.5 font-mono text-xs font-bold tracking-[0.18em] text-[#6ff3ff]">
              {value.match(/[a-zA-Z·/]+$/)?.[0] || ''}
            </span>
          </div>
          <div className="mt-1 h-px w-20 bg-gradient-to-r from-[#62edff] to-transparent opacity-70" />
        </div>

        <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#00f0ff]/30 bg-[#081427]/90 shadow-[0_0_18px_rgba(0,240,255,0.18)]">
          <div className="absolute inset-1 rounded-full border border-[#58e9ff]/15" />
          <Icon className="h-5 w-5 text-[#00f0ff]" />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 h-[2px] w-10 bg-[#00f0ff]" />
      <div className="absolute right-0 top-0 h-[2px] w-10 bg-[#00f0ff]" />
    </motion.div>
  );
};
