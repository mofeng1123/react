import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Battery, 
  Zap, 
  Flame, 
  Droplets, 
  Gauge, 
  Settings2,
  Box,
  RotateCcw,
  ArrowLeft,
  Menu,
  X,
  ZoomIn,
  ZoomOut,
  Maximize,
  LayoutDashboard,
  Activity,
  Cpu
} from 'lucide-react';
import { StatCard } from './components/StatCard';
import { TopStatCard } from './components/TopStatCard';
import { ControlButton } from './components/ControlButton';

function App() {
  const [isExploded, setIsExploded] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isLeftNavOpen, setIsLeftNavOpen] = useState(false);
  const [imageScale, setImageScale] = useState(1);
  const [imageOffset, setImageOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const viewerRef = useRef<HTMLDivElement | null>(null);
  const imageScaleRef = useRef(imageScale);
  const imageOffsetRef = useRef(imageOffset);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const pinchRef = useRef<{
    startDistance: number;
    startScale: number;
    startMid: { x: number; y: number };
    startOffset: { x: number; y: number };
  } | null>(null);

  const getContainerRelativePoint = (clientX: number, clientY: number) => {
    const container = viewerRef.current;
    if (!container) {
      return { x: 0, y: 0 };
    }
    const rect = container.getBoundingClientRect();
    return {
      x: clientX - rect.left - rect.width / 2,
      y: clientY - rect.top - rect.height / 2,
    };
  };

  const clampScale = (value: number) => Math.min(Math.max(value, 0.5), 2.5);
  const getDistance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);

  const handleZoomIn = () => setImageScale(prev => {
    const nextScale = clampScale(prev + 0.2);
    imageScaleRef.current = nextScale;
    return nextScale;
  });
  const handleZoomOut = () => setImageScale(prev => {
    const nextScale = clampScale(prev - 0.2);
    imageScaleRef.current = nextScale;
    return nextScale;
  });
  const handleResetZoom = () => {
    imageScaleRef.current = 1;
    imageOffsetRef.current = { x: 0, y: 0 };
    setImageScale(1);
    setImageOffset({ x: 0, y: 0 });
  };

  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    imageScaleRef.current = imageScale;
  }, [imageScale]);

  useEffect(() => {
    imageOffsetRef.current = imageOffset;
  }, [imageOffset]);

  useEffect(() => {
    const container = viewerRef.current;
    if (!container) {
      return;
    }

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      const currentScale = imageScaleRef.current;
      const delta = event.deltaY < 0 ? 0.12 : -0.12;
      const nextScale = clampScale(currentScale + delta);

      if (nextScale === currentScale) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const relativeX = event.clientX - rect.left - rect.width / 2;
      const relativeY = event.clientY - rect.top - rect.height / 2;
      const scaleRatio = nextScale / currentScale;

      const nextOffset = {
        x: imageOffsetRef.current.x - relativeX * (scaleRatio - 1),
        y: imageOffsetRef.current.y - relativeY * (scaleRatio - 1),
      };

      imageScaleRef.current = nextScale;
      imageOffsetRef.current = nextOffset;
      setImageScale(nextScale);
      setImageOffset(nextOffset);
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, []);

  const handleViewerPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 1) {
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: imageOffsetRef.current.x,
        originY: imageOffsetRef.current.y,
      };
      setIsDragging(true);
    }

    if (pointersRef.current.size === 2) {
      const [firstPoint, secondPoint] = Array.from(pointersRef.current.values());
      const midClient = {
        x: (firstPoint.x + secondPoint.x) / 2,
        y: (firstPoint.y + secondPoint.y) / 2,
      };
      pinchRef.current = {
        startDistance: getDistance(firstPoint, secondPoint),
        startScale: imageScaleRef.current,
        startMid: getContainerRelativePoint(midClient.x, midClient.y),
        startOffset: { ...imageOffsetRef.current },
      };
      dragRef.current = null;
      setIsDragging(false);
    }
  };

  const handleViewerPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) {
      return;
    }

    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const [firstPoint, secondPoint] = Array.from(pointersRef.current.values());
      const nextDistance = getDistance(firstPoint, secondPoint);
      const nextScale = clampScale(
        pinchRef.current.startScale * (nextDistance / pinchRef.current.startDistance),
      );

      const currentMid = getContainerRelativePoint(
        (firstPoint.x + secondPoint.x) / 2,
        (firstPoint.y + secondPoint.y) / 2,
      );
      const ratio = nextScale / pinchRef.current.startScale;
      const { startMid, startOffset } = pinchRef.current;
      const nextOffset = {
        x: startOffset.x - (startMid.x - startOffset.x) * (ratio - 1) + (currentMid.x - startMid.x),
        y: startOffset.y - (startMid.y - startOffset.y) * (ratio - 1) + (currentMid.y - startMid.y),
      };

      imageScaleRef.current = nextScale;
      imageOffsetRef.current = nextOffset;
      setImageScale(nextScale);
      setImageOffset(nextOffset);
      return;
    }

    if (pointersRef.current.size === 1 && dragRef.current?.pointerId === event.pointerId) {
      const nextOffset = {
        x: dragRef.current.originX + (event.clientX - dragRef.current.startX),
        y: dragRef.current.originY + (event.clientY - dragRef.current.startY),
      };

      imageOffsetRef.current = nextOffset;
      setImageOffset(nextOffset);
    }
  };

  const handleViewerPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }

    if (pointersRef.current.size === 1) {
      const [[pointerId, point]] = Array.from(pointersRef.current.entries());
      dragRef.current = {
        pointerId,
        startX: point.x,
        startY: point.y,
        originX: imageOffsetRef.current.x,
        originY: imageOffsetRef.current.y,
      };
      setIsDragging(true);
      return;
    }

    dragRef.current = null;
    setIsDragging(false);
  };

  const viewerScale = imageScale * (isExploded ? 1.1 : 1);

  // You can replace this image URL with the actual car chassis rendering or a 3D model canvas
  const carImageUrl = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=A%20high-quality%203D%20render%20of%20an%20electric%20vehicle%20chassis%20showing%20battery%20pack%20and%20suspension%2C%20dark%20background%2C%20neon%20blue%20accents%2C%20sci-fi%20HUD%20style%2C%20technological%2C%20highly%20detailed&image_size=landscape_16_9";

  return (
    <div className="min-h-screen w-full relative flex flex-col items-center justify-between py-8 px-12 overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#00f0ff]/10 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-48 bg-gradient-to-t from-[#00f0ff]/10 to-transparent pointer-events-none" />
      <div className="pointer-events-none absolute left-[-12%] top-[24%] h-[420px] w-[420px] rounded-full bg-[#00d9ff]/[0.06] blur-[120px]" />
      <div className="pointer-events-none absolute right-[-10%] top-[18%] h-[360px] w-[360px] rounded-full bg-[#0d7dff]/[0.08] blur-[110px]" />
      <div className="pointer-events-none absolute bottom-[-18%] left-1/2 h-[360px] w-[860px] -translate-x-1/2 rounded-full bg-[#00d0ff]/[0.08] blur-[120px]" />
      <div className="pointer-events-none absolute inset-y-0 left-8 w-px bg-gradient-to-b from-transparent via-[#00f0ff]/20 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-8 w-px bg-gradient-to-b from-transparent via-[#00f0ff]/20 to-transparent" />
      
      {/* ═══ TOP HEADER — three-column ═══ */}
      <div className="absolute top-0 left-0 w-full z-20">
        {/* Background */}
        <div className="absolute inset-x-0 top-0 h-[88px] bg-[linear-gradient(180deg,rgba(4,9,22,0.99)_0%,rgba(6,12,26,0.97)_62%,rgba(6,10,20,0.06)_100%)]" />
        {/* Top edge highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent_0%,rgba(0,230,255,0.4)_25%,rgba(140,245,255,0.7)_50%,rgba(0,230,255,0.4)_75%,transparent_100%)]" />

        {/* SVG decorative layer */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[88px] overflow-hidden">
          <svg width="100%" height="88" viewBox="0 0 1440 88" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="hdrGlow">
                <feGaussianBlur stdDeviation="4" result="blur" />
              </filter>
              <linearGradient id="hdrLine" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0"    stopColor="rgba(0,210,255,0)" />
                <stop offset="0.05" stopColor="#14aef0" />
                <stop offset="0.35" stopColor="#60dcff" />
                <stop offset="0.5"  stopColor="#aaeeff" />
                <stop offset="0.65" stopColor="#60dcff" />
                <stop offset="0.95" stopColor="#14aef0" />
                <stop offset="1"    stopColor="rgba(0,210,255,0)" />
              </linearGradient>
              <linearGradient id="hdrEcho" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0"    stopColor="rgba(0,210,255,0)" />
                <stop offset="0.06" stopColor="rgba(60,200,255,0.28)" />
                <stop offset="0.42" stopColor="rgba(100,225,255,0.4)" />
                <stop offset="0.5"  stopColor="rgba(160,245,255,0.46)" />
                <stop offset="0.58" stopColor="rgba(100,225,255,0.4)" />
                <stop offset="0.94" stopColor="rgba(60,200,255,0.28)" />
                <stop offset="1"    stopColor="rgba(0,210,255,0)" />
              </linearGradient>
            </defs>

            {/* Glow blur copy */}
            <path d="M0 8 H150 C220 8 270 56 350 56 H540 C575 56 588 86 612 86 H828 C852 86 865 56 900 56 H1090 C1170 56 1220 8 1290 8 H1440"
              stroke="#44deff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"
              filter="url(#hdrGlow)" opacity="0.25" />
            {/* Main bottom border */}
            <path d="M0 8 H150 C220 8 270 56 350 56 H540 C575 56 588 86 612 86 H828 C852 86 865 56 900 56 H1090 C1170 56 1220 8 1290 8 H1440"
              stroke="url(#hdrLine)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Echo inner line */}
            <path d="M0 3 H152 C220 3 270 51 350 51 H540 C572 51 586 81 612 81 H828 C854 81 868 51 900 51 H1090 C1170 51 1220 3 1288 3 H1440"
              stroke="url(#hdrEcho)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />

            {/* Junction dots — bracket corners (deepest) */}
            <circle cx="612" cy="86" r="2.6" fill="#aaf6ff" opacity="1" />
            <circle cx="828" cy="86" r="2.6" fill="#aaf6ff" opacity="1" />
            {/* Junction dots — shoulder transitions */}
            <circle cx="350" cy="56" r="1.8" fill="#7ff0ff" opacity="0.85" />
            <circle cx="540" cy="56" r="1.8" fill="#7ff0ff" opacity="0.85" />
            <circle cx="900" cy="56" r="1.8" fill="#7ff0ff" opacity="0.85" />
            <circle cx="1090" cy="56" r="1.8" fill="#7ff0ff" opacity="0.85" />
            {/* Junction dots — top edges */}
            <circle cx="150" cy="8"  r="1.4" fill="#40d4ff" opacity="0.55" />
            <circle cx="1290" cy="8" r="1.4" fill="#40d4ff" opacity="0.55" />
          </svg>
        </div>

        {/* Content — three columns */}
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative h-[88px] flex items-center justify-between px-5 sm:px-8 lg:px-14"
        >
          {/* ── LEFT: Brand identity ── */}
          <div className="flex items-center gap-3 w-[25%] min-w-0 flex-shrink-0">
            <div className="relative flex h-[42px] w-[42px] flex-shrink-0 items-center justify-center">
              <div className="absolute h-7 w-7 rotate-45 border border-[rgba(0,230,255,0.55)] bg-[rgba(0,180,255,0.1)] shadow-[0_0_14px_rgba(0,210,255,0.3)]" />
              <Cpu className="relative z-10 h-[17px] w-[17px] text-[#00d8ff]" />
            </div>
            <div className="hidden md:flex flex-col justify-center leading-none gap-[3px]">
              <span className="text-[8px] font-medium tracking-[0.36em] text-[#2e5570] uppercase">Advanced Tech</span>
              <span className="text-[16px] font-bold tracking-[0.12em] text-white" style={{ textShadow: '0 0 10px rgba(0,190,255,0.55)' }}>
                ATPEMS
              </span>
              <span className="text-[7.5px] tracking-[0.24em] text-[#264660]">新能源汽车平台</span>
            </div>
          </div>

          {/* ── CENTER: Main title (absolute) ── */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-[5px]">
            {/* Top decorative row */}
            <div className="flex items-center gap-2.5">
              <div className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#00deff]/65" />
              <div className="h-[5px] w-[5px] rotate-45 bg-[#00deff] shadow-[0_0_8px_rgba(0,222,255,0.9)]" />
              <div className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#00deff]/65" />
            </div>
            {/* Headline */}
            <h1
              className="text-[18px] sm:text-[22px] lg:text-[26px] font-bold tracking-[0.22em] text-[#e2f6ff] whitespace-nowrap select-none"
              style={{ textShadow: '0 0 8px rgba(80,225,255,1), 0 0 20px rgba(0,175,255,0.55), 0 0 50px rgba(0,130,255,0.2)' }}
            >
              新概念汽车介绍
            </h1>
            {/* Sub-label */}
            <div className="flex items-center gap-2">
              <div className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#00c8ff]/30" />
              <span className="text-[7.5px] sm:text-[8px] font-medium tracking-[0.45em] text-[#22587a] uppercase">
                New Concept Vehicle
              </span>
              <div className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#00c8ff]/30" />
            </div>
          </div>

          {/* ── RIGHT: System status + live clock ── */}
          <div className="flex items-center gap-3 lg:gap-5 w-[25%] justify-end flex-shrink-0">
            {/* Status indicators */}
            <div className="hidden lg:flex flex-col items-end gap-[3px]">
              <div className="flex items-center gap-[5px]">
                <div className="h-[7px] w-[7px] rounded-full bg-[#00f0ff] shadow-[0_0_8px_rgba(0,240,255,0.95)] animate-pulse" />
                <div className="h-[7px] w-[7px] rounded-full bg-[#00f0ff]/40" />
                <div className="h-[7px] w-[7px] rounded-full bg-[#00f0ff]/18" />
              </div>
              <span className="text-[8px] tracking-[0.3em] text-[#1e4a62] uppercase font-medium">ONLINE</span>
            </div>
            <div className="hidden lg:block h-7 w-px bg-[rgba(0,230,255,0.14)]" />
            {/* Live clock */}
            <div className="flex flex-col items-end">
              <span
                className="font-mono text-[14px] sm:text-[16px] font-bold text-[#bde8ff] tracking-[0.06em]"
                style={{ textShadow: '0 0 8px rgba(0,190,255,0.55)' }}
              >
                {currentTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
              </span>
              <span className="font-mono text-[8.5px] text-[#1e4a60] tracking-[0.16em]">
                {currentTime.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Top Stats */}
      <div className="relative z-10 mt-[100px] flex w-full justify-center gap-20">
        <TopStatCard title="总电量" value="50kWh" icon={Battery} delay={0.2} />
        <TopStatCard title="CLTC纯电池续航里程" value="300km" icon={Zap} delay={0.4} />
        <TopStatCard title="WLTC纯电池续航里程" value="50kWh" icon={Zap} delay={0.6} />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 my-8 flex w-full max-w-[1600px] flex-1 items-center justify-between">
        
        {/* Left Stats */}
        <div className="flex flex-col gap-12">
          <StatCard title="热效率最高可达" value="41kWh" icon={Flame} delay={0.8} />
          <StatCard title="热机油耗低至" value="5.5L/100km" icon={Droplets} delay={1.0} />
        </div>

        {/* Center 3D Car Image area */}
        <div
          ref={viewerRef}
          className={`relative flex aspect-[16/9] w-full max-w-3xl items-center justify-center touch-none select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onPointerDown={handleViewerPointerDown}
          onPointerMove={handleViewerPointerMove}
          onPointerUp={handleViewerPointerUp}
          onPointerCancel={handleViewerPointerUp}
          style={{ touchAction: 'none' }}
        >
          <div className="pointer-events-none absolute left-1/2 top-[78%] h-24 w-[72%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,238,255,0.22)_0%,rgba(0,238,255,0.06)_42%,transparent_72%)] blur-2xl" />

          <div
            className="absolute inset-0"
            style={{
              transform: `translate(${imageOffset.x}px, ${imageOffset.y}px) scale(${viewerScale})`,
              transformOrigin: 'center center',
              willChange: 'transform',
            }}
          >
            {/* Animated rings behind the car */}
            <div className="absolute left-1/2 top-1/2 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00f0ff]/10 animate-[spin_20s_linear_infinite]" style={{ transformStyle: 'preserve-3d', transform: 'translate(-50%, -50%) rotateX(70deg)' }} />
            <div className="absolute left-1/2 top-1/2 aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00f0ff]/20 animate-[spin_15s_linear_infinite_reverse]" style={{ transformStyle: 'preserve-3d', transform: 'translate(-50%, -50%) rotateX(70deg)' }} />
            {/* Car Image */}
            <motion.img
              src={carImageUrl}
              alt="Car Chassis"
              className="relative z-10 h-full w-full object-contain filter drop-shadow-[0_0_34px_rgba(0,240,255,0.22)] select-none"
              draggable={false}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.5, delay: 0.5 }}
              style={{
                clipPath: 'polygon(10% 0, 90% 0, 100% 10%, 100% 90%, 90% 100%, 10% 100%, 0 90%, 0 10%)',
                WebkitUserDrag: 'none',
                userSelect: 'none',
                pointerEvents: 'none',
              } as React.CSSProperties}
            />

            {/* Explosion overlay effect if active */}
            <AnimatePresence>
              {isExploded && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1.2 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 1 }}
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,240,255,0.2)_0%,transparent_70%)] mix-blend-screen"
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Stats */}
        <div className="flex flex-col gap-12">
          <StatCard title="最大功率输出" value="73kW/rpm" icon={Settings2} delay={1.2} reverse />
          <StatCard title="最大扭矩" value="300N·m" icon={Gauge} delay={1.4} reverse />
        </div>
      </div>

      {/* Left Navigation Dock */}
      <div className="absolute bottom-8 left-8 z-50 h-14 w-[168px]">
        <div
          className={`absolute bottom-0 left-0 z-20 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 bg-[#0a1930] transition-all duration-300 hover:bg-[#00f0ff]/20 shadow-[0_0_15px_rgba(0,240,255,0.3)]
            ${isLeftNavOpen ? 'border-[#00f0ff] shadow-[0_0_20px_rgba(0,240,255,0.6)] rotate-180' : 'border-[#00f0ff]/40'}
          `}
          onClick={() => setIsLeftNavOpen(!isLeftNavOpen)}
        >
          <div className="absolute inset-2 rounded-full border border-[#00f0ff]/20 border-dashed animate-[spin_10s_linear_infinite]" />
          {isLeftNavOpen ? <X className="relative z-10 h-6 w-6 text-white" /> : <Menu className="relative z-10 h-6 w-6 text-[#00f0ff]" />}
        </div>

        <AnimatePresence>
          {isLeftNavOpen && (
            <motion.div
              initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="absolute bottom-[72px] left-0 flex flex-col items-start gap-4 rounded-[2rem] border border-[#00f0ff]/30 bg-[#0a1128]/90 py-4 px-2 shadow-[0_0_20px_rgba(0,240,255,0.2)] backdrop-blur-xl"
            >
              <ControlButton direction="right" label="系统" icon={Cpu} delay={0.1} onClick={() => {}} />
              <ControlButton direction="right" label="性能" icon={Activity} delay={0.2} onClick={() => {}} />
              <ControlButton direction="right" label="总览" icon={LayoutDashboard} delay={0.3} active={true} onClick={() => {}} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Center Zoom Controls */}
      <div className="absolute bottom-8 left-1/2 z-50 flex -translate-x-1/2 items-center gap-6 rounded-full border border-[#00f0ff]/30 bg-[linear-gradient(180deg,rgba(10,18,40,0.82),rgba(7,14,28,0.62))] py-3 px-8 shadow-[0_0_24px_rgba(0,240,255,0.12)] backdrop-blur-md">
        <ControlButton direction="right" label="缩小" icon={ZoomOut} onClick={handleZoomOut} />
        <ControlButton direction="right" label="复位" icon={Maximize} onClick={handleResetZoom} active={imageScale === 1} />
        <ControlButton direction="right" label="放大" icon={ZoomIn} onClick={handleZoomIn} />
      </div>

      {/* Bottom Right Floating Navigation */}
      <div className="absolute bottom-8 right-8 z-50 h-14 w-[320px]">
        <div
          className={`absolute bottom-0 right-0 z-20 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 bg-[#0a1930] transition-all duration-300 hover:bg-[#00f0ff]/20 shadow-[0_0_15px_rgba(0,240,255,0.3)]
            ${isNavOpen ? 'border-[#00f0ff] shadow-[0_0_20px_rgba(0,240,255,0.6)] rotate-180' : 'border-[#00f0ff]/40'}
          `}
          onClick={() => setIsNavOpen(!isNavOpen)}
        >
          <div className="absolute inset-2 rounded-full border border-[#00f0ff]/20 border-dashed animate-[spin_10s_linear_infinite]" />
          {isNavOpen ? <X className="relative z-10 h-6 w-6 text-white" /> : <Menu className="relative z-10 h-6 w-6 text-[#00f0ff]" />}
        </div>

        <AnimatePresence>
          {isNavOpen && (
            <motion.div
              initial={{ opacity: 0, x: 50, filter: 'blur(10px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 50, filter: 'blur(10px)' }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="absolute right-[72px] top-1/2 flex -translate-y-1/2 flex-row-reverse items-center gap-4 rounded-full border border-[#00f0ff]/30 bg-[#0a1128]/90 py-2 px-4 shadow-[0_0_20px_rgba(0,240,255,0.2)] backdrop-blur-xl"
            >
              <ControlButton
                label="返回"
                icon={ArrowLeft}
                delay={0.1}
                onClick={() => console.log('Go back')}
              />
              <ControlButton
                label="回位"
                icon={RotateCcw}
                delay={0.2}
                active={!isExploded}
                onClick={() => setIsExploded(false)}
              />
              <ControlButton
                label="爆炸"
                icon={Box}
                delay={0.3}
                active={isExploded}
                onClick={() => setIsExploded(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom left small text */}
      <div className="absolute bottom-4 left-6 z-10 text-[10px] uppercase tracking-[0.28em] text-[#4b7ea6]">
        北京中科普智科技有限公司
      </div>
    </div>
  );
}

export default App;
