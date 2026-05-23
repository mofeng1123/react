import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface TopStatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
}

export const TopStatCard: React.FC<TopStatCardProps> = ({ title, value, icon: Icon, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: "easeOut" }}
      className="group relative flex items-center gap-4 rounded-[22px] border border-[#103455] bg-[linear-gradient(180deg,rgba(10,20,38,0.72)_0%,rgba(6,14,28,0.5)_100%)] px-4 py-3 shadow-[0_8px_28px_rgba(0,0,0,0.2)]"
    >
      <div className="absolute inset-0 rounded-[22px] bg-gradient-to-r from-[#00f0ff]/0 via-[#00f0ff]/6 to-[#00f0ff]/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 clip-path-hexagon border border-[#00f0ff]/40 bg-[#0a1930] shadow-[0_0_15px_rgba(0,240,255,0.22)] transition-colors duration-300 group-hover:bg-[#00f0ff]/10" />
        <Icon className="relative z-10 h-5 w-5 text-[#00f0ff] glow-text" />
      </div>

      <div className="relative z-10 flex flex-col">
        <span className="mb-1 text-[10px] font-medium tracking-[0.24em] text-[#86add7]">{title}</span>
        <div className="flex items-baseline gap-1">
          <span className="font-mono text-[24px] font-bold tracking-[0.08em] text-white glow-text">
            {value.replace(/[a-zA-Z]+$/, '')}
          </span>
          <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#67f1ff]">
            {value.match(/[a-zA-Z]+$/)?.[0] || ''}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
