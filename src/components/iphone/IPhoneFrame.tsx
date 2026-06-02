import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wifi, Battery, Volume2, ShieldCheck, Moon, RefreshCw, Zap, BellRing } from "lucide-react";

interface IPhoneFrameProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  pomodoroActive: boolean;
  pomodoroTime: string;
  pomodoroPhase: string;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
}

export default function IPhoneFrame({
  children,
  activeTab,
  setActiveTab,
  pomodoroActive,
  pomodoroTime,
  pomodoroPhase,
  isDarkMode,
  setIsDarkMode,
}: IPhoneFrameProps) {
  const [timeStr, setTimeStr] = useState("09:41");
  const [signalStrength, setSignalStrength] = useState(4);
  const [isLocked, setIsLocked] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [isCharging, setIsCharging] = useState(true);
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [iosVolume, setIosVolume] = useState(80);
  const [showVolumeToast, setShowVolumeToast] = useState(false);

  // Live Updating iOS clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours().toString().padStart(2, "0");
      let minutes = now.getMinutes().toString().padStart(2, "0");
      setTimeStr(`${hours}:${minutes}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simulating gradual battery drainage & low-power charging
  useEffect(() => {
    const interval = setInterval(() => {
      setBatteryLevel((prev) => {
        if (prev <= 10) return 100; // recharge loop
        return prev - 1;
      });
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  const adjustVolume = (amount: number) => {
    setIosVolume((prev) => {
      const next = Math.max(0, Math.min(100, prev + amount));
      return next;
    });
    setShowVolumeToast(true);
    const t = setTimeout(() => setShowVolumeToast(false), 1500);
    return () => clearTimeout(t);
  };

  return (
    <div id="iphone-simulation-wrapper" className="relative flex items-center justify-center py-6 px-4 md:py-12 bg-slate-900 select-none overflow-hidden min-h-screen">
      {/* Decorative Background Accents */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-108 h-108 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main iPhone Body Container */}
      <div className="relative w-[395px] h-[820px] bg-zinc-800 rounded-[55px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] p-4 border-[6px] border-zinc-700/60 ring-1 ring-zinc-700 outline-none flex flex-col justify-between shrink-0">
        
        {/* PHYSICAL HARDWARE BUTTONS */}
        {/* Left Side: Ring/Action button & Volume Buttons */}
        <div className="absolute left-[-10px] top-[140px] w-[4px] h-[35px] bg-zinc-600 rounded-l-md border-l border-zinc-500 cursor-pointer hover:bg-cyan-500 active:scale-95 transition-all"
             title="Action Button: Toggle Theme"
             onClick={() => setIsDarkMode(!isDarkMode)} />
        <div className="absolute left-[-10px] top-[195px] w-[4px] h-[55px] bg-zinc-600 rounded-l-md border-l border-zinc-500 cursor-pointer hover:bg-emerald-500 active:scale-95 transition-all"
             title="Volume Up"
             onClick={() => adjustVolume(10)} />
        <div className="absolute left-[-10px] top-[260px] w-[4px] h-[55px] bg-zinc-600 rounded-l-md border-l border-zinc-500 cursor-pointer hover:bg-rose-500 active:scale-95 transition-all"
             title="Volume Down"
             onClick={() => adjustVolume(-10)} />

        {/* Right Side: Power Button */}
        <div className="absolute right-[-10px] top-[220px] w-[4px] h-[75px] bg-zinc-600 rounded-r-md border-r border-zinc-500 cursor-pointer hover:bg-violet-400 active:scale-x-75 transition-all"
             title="Lock/Power Button"
             onClick={() => setIsLocked(!isLocked)} />

        {/* SCREEN INTERIOR CANVAS */}
        <div className={`relative w-full h-full rounded-[48px] overflow-hidden ${isDarkMode ? "bg-black text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col transition-colors duration-300 shadow-inner`}>
          
          {/* Lock Screen Standby Mode Overlay */}
          <AnimatePresence>
            {isLocked && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-neutral-950/95 z-50 flex flex-col items-center justify-center p-8 text-neutral-400"
              >
                <motion.div
                  initial={{ y: 20 }}
                  animate={{ y: 0 }}
                  className="flex flex-col items-center text-center space-y-6"
                >
                  <ShieldCheck className="w-16 h-16 text-emerald-500 filter drop-shadow-lg" />
                  <div>
                    <h2 className="text-2xl font-semibold text-white font-sans">{timeStr}</h2>
                    <p className="text-xs text-neutral-500 mt-1">Standby Mode Active</p>
                  </div>
                  <div className="p-4 bg-zinc-900/80 rounded-2xl border border-zinc-800 text-xs max-w-xs leading-relaxed text-zinc-400 font-mono">
                    <span className="text-cyan-400 font-bold">anhbau.id.vn</span> mobile application suite. Click Power key on right wall to resume.
                  </div>
                  <button 
                    id="standby-power-button"
                    onClick={() => setIsLocked(false)}
                    className="mt-6 px-6 py-2.5 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 border border-zinc-700/60 transition-all font-sans text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-yellow-500" /> Unlock Sim
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Volume Toast Overlay */}
          <AnimatePresence>
            {showVolumeToast && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute top-18 left-1/2 -translate-x-1/2 bg-zinc-900/90 text-white border border-zinc-800/80 px-4 py-2 rounded-2xl flex items-center gap-2.5 z-40 text-xs shadow-xl backdrop-blur-md"
              >
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <div className="w-24 bg-zinc-700 h-2 rounded-full overflow-hidden">
                  <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${iosVolume}%` }} />
                </div>
                <span className="font-mono text-[10px] text-zinc-400">{iosVolume}%</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* STATUS BAR CONTAINER (Time & Signals) */}
          <div className="z-40 h-[48px] px-6 select-none shrink-0 flex items-center justify-between font-sans text-xs tracking-tight relative">
            {/* Live Clock on left */}
            <div className={`font-semibold cursor-default text-[13px] ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
              {timeStr}
            </div>

            {/* DYNAMIC ISLAND CENTER CAPSULE */}
            <div className="absolute left-1/2 -translate-x-1/2 top-3">
              <motion.div
                layout
                onClick={() => setIslandExpanded(!islandExpanded)}
                className="bg-black text-white rounded-full flex items-center justify-center px-4 py-1.5 cursor-pointer shadow-lg relative min-h-[28px] overflow-hidden gap-2"
                animate={{
                  width: pomodoroActive ? 150 : islandExpanded ? 230 : 96,
                  borderRadius: 99,
                }}
                transition={{ type: "spring", stiffness: 150, damping: 20 }}
              >
                {/* Visual Camera Notch Circle */}
                <div className="w-2.5 h-2.5 bg-zinc-900 rounded-full shrink-0 border border-zinc-800/20" />
                
                {pomodoroActive ? (
                  // Active timer capsule
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-400 animate-pulse">
                    <Zap className="w-3 h-3 text-yellow-400" />
                    <span>{pomodoroPhase === "focus" ? "Study" : "Break"}</span>
                    <span className="font-mono text-white text-[11xp] bg-zinc-800 px-1.5 rounded">{pomodoroTime}</span>
                  </div>
                ) : islandExpanded ? (
                  // Expanded brand system
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-1.5 text-[10px] font-sans"
                  >
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                    <span className="font-semibold text-slate-300">anhbau.id.vn Active</span>
                  </motion.div>
                ) : (
                  // Resting Notch line
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] text-zinc-500 font-semibold"
                  >
                    Anh Bau AI
                  </motion.div>
                )}
              </motion.div>
            </div>

            {/* Right-aligned symbols */}
            <div className="flex items-center gap-1.5">
              {/* Cellular strength dots */}
              <div className="flex items-end gap-[2px] h-[10px]" title={`Signal strength: ${signalStrength}/4`}>
                {[1, 2, 3, 4].map((dotVal) => (
                  <div
                    key={dotVal}
                    className={`w-[3px] rounded-[1px] transition-all ${
                      dotVal <= signalStrength
                        ? isDarkMode
                          ? "bg-slate-200"
                          : "bg-slate-800"
                        : "bg-zinc-600/40"
                    }`}
                    style={{ height: `${dotVal * 2.5}px` }}
                  />
                ))}
              </div>

              {/* Wifi symbol */}
              <Wifi className={`w-3.5 h-3.5 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`} />

              {/* Battery percentage with Low power indicator */}
              <div className="flex items-center gap-1 cursor-pointer" onClick={() => setBatteryLevel(100)} title="Double click to recharge">
                <span className="text-[10px] font-mono text-zinc-500">{batteryLevel}%</span>
                <div className={`relative w-[22px] h-[11px] rounded-[3px] border p-[1px] ${isDarkMode ? "border-zinc-500" : "border-zinc-400"}`}>
                  <div
                    className={`h-full rounded-[1px] ${
                      batteryLevel <= 20
                        ? "bg-rose-500"
                        : batteryLevel <= 50
                        ? "bg-amber-400"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${batteryLevel}%` }}
                  />
                  <div className="absolute right-[-3px] top-[3px] w-[2px] h-[3px] bg-zinc-500 rounded-r-[1px]" />
                </div>
              </div>
            </div>
          </div>

          {/* APPLICATION MAIN SCREEN CONTENT AREA */}
          <div className="flex-1 overflow-hidden relative flex flex-col">
            {children}
          </div>

          {/* iOS BOTTOM HOME NAVIGATION PILL */}
          <div className="h-[22px] w-full flex items-center justify-center shrink-0 z-40 relative">
            <div
              id="ios-home-button"
              onClick={() => setActiveTab("dashboard")}
              className="w-[120px] h-[4px] bg-zinc-500/80 hover:bg-zinc-400/100 active:scale-95 transition-all rounded-full cursor-pointer"
              title="Home indicator - Click to return to Home dashboard"
            />
          </div>

        </div>
      </div>
    </div>
  );
}
