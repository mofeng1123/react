import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface ControlButtonProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  delay?: number;
  active?: boolean;
  direction?: 'left' | 'right';
}

export const ControlButton: React.FC<ControlButtonProps> = ({ label, icon: Icon, onClick, delay = 0, active = false, direction = 'left' }) => {
  const isRight = direction === 'right';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className={`group relative flex items-center ${isRight ? 'flex-row' : 'flex-row-reverse'} cursor-pointer`}
      onClick={onClick}
    >
      <div className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 transform group-hover:scale-110 group-hover:z-10
        ${active ? 'border-[#00f0ff] bg-[radial-gradient(circle_at_50%_35%,rgba(0,240,255,0.34),rgba(8,26,52,0.92))] shadow-[0_0_20px_rgba(0,240,255,0.4)]' : 'border-[#00f0ff]/35 bg-[radial-gradient(circle_at_50%_35%,rgba(18,70,110,0.55),rgba(8,18,36,0.92))] shadow-[0_0_14px_rgba(0,240,255,0.12)] group-hover:border-[#00f0ff] group-hover:shadow-[0_0_18px_rgba(0,240,255,0.28)]'}
        border-2
      `}>
        <div className="absolute inset-1 rounded-full border border-[#00f0ff]/20 border-dashed animate-[spin_10s_linear_infinite]" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(120,240,255,0.18)_0%,transparent_62%)] opacity-80" />
        <Icon className={`relative z-10 h-5 w-5 transition-colors duration-300 ${active ? 'text-white' : 'text-[#00f0ff] group-hover:text-white'}`} />
      </div>

      <div className={`overflow-hidden transition-all duration-300 ease-out flex items-center
        ${active ? `max-w-[100px] opacity-100 ${isRight ? 'ml-3' : 'mr-3'}` : `max-w-0 opacity-0 group-hover:max-w-[100px] group-hover:opacity-100 ${isRight ? 'group-hover:ml-3' : 'group-hover:mr-3'}`}
      `}>
        <span className={`whitespace-nowrap text-[11px] font-medium tracking-[0.22em] transition-colors duration-300 ${active ? 'text-[#00f0ff] glow-text' : 'text-[#88b8e6] group-hover:text-[#00f0ff]'}`}>
          {label}
        </span>
      </div>
    </motion.div>
  );
};
