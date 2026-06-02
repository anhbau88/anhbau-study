import React from "react";
import { motion } from "motion/react";
import { 
  User, ShieldCheck, HelpCircle, Globe, ExternalLink, 
  Lightbulb, ToggleLeft, Heart, Sparkles, BookOpen, MessageSquare, LogOut
} from "lucide-react";
import { UserProfile } from "../../types";

interface SettingsTabProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  gpa: number;
  pomodoroCycles: number;
  currentUser: UserProfile | null;
  onLogout: () => void;
}

export default function SettingsTab({ 
  isDarkMode, 
  setIsDarkMode, 
  gpa, 
  pomodoroCycles,
  currentUser,
  onLogout
}: SettingsTabProps) {

  const handleOpenMainSite = () => {
    window.open("https://anhbau.id.vn", "_blank");
  };

  // Extract initials of name
  const getInitials = (fullName: string) => {
    if (!fullName) return "AB";
    const parts = fullName.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  return (
    <div id="ios-settings-page" className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-12 bg-slate-50 dark:bg-zinc-950 scrollbar-none">
      
      {/* 1. iOS SYSTEM STYLE PROFILE HEADER */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 flex items-center gap-3 shadow-xs border border-zinc-200/50 dark:border-zinc-800">
        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-indigo-500/10 shrink-0 select-none">
          {currentUser ? getInitials(currentUser.name) : "AB"}
        </div>
        <div>
          <h4 className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight leading-snug">
            {currentUser?.name || "Người dùng ẩn danh"}
          </h4>
          <p className="text-[10px] text-zinc-450 mt-1 font-medium leading-none">
            Vai trò: <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{currentUser?.role === "teacher" ? "Giáo Viên 🏫" : "Học Sinh 🎓"}</strong> • @{currentUser?.username}
          </p>
        </div>
      </div>

      {/* 2. LOGOUT TABLE SECTION */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">Tài khoản và Bảo mật</span>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-850 overflow-hidden shadow-xs">
          
          <button
            type="button"
            onClick={onLogout}
            className="w-full p-3 flex items-center justify-between text-xs font-medium font-sans text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer text-left"
          >
            <div className="flex items-center gap-2">
              <LogOut className="w-4 h-4 text-rose-500" />
              <span>Đăng xuất tài khoản</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-rose-450 opacity-40" />
          </button>
        </div>
      </div>

      {/* 3. iOS SIMULATOR CORE PREFERENCES */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">Cài đặt thiết bị</span>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-850 overflow-hidden shadow-xs">
          
          {/* Light/Dark Toggle */}
          <div className="p-3 flex items-center justify-between text-xs font-medium font-sans">
            <span className="text-zinc-800 dark:text-zinc-200">Giao diện tối (Dark Mode)</span>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`w-10 h-5 rounded-full p-[2px] transition-colors duration-200 ${
                isDarkMode ? "bg-indigo-600" : "bg-zinc-200"
              } cursor-pointer flex items-center`}
            >
              <div 
                className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
                  isDarkMode ? "translate-x-5" : ""
                }`} 
              />
            </button>
          </div>

          <div className="p-3 flex items-center justify-between text-xs font-medium font-sans text-zinc-500">
            <span>Rung & Hồi đáp xúc giác</span>
            <span className="text-[10px] bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 px-2 py-0.5 rounded-md font-mono leading-none font-bold">
              KÍCH HOẠT (Haptics)
            </span>
          </div>
        </div>
      </div>

      {/* 4. ORIGINAL PLATFORM SECTION */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">Nền tảng anhbau.id.vn</span>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-850 overflow-hidden shadow-xs">
          
          <div 
            onClick={handleOpenMainSite}
            className="p-3 flex items-center justify-between text-xs font-medium font-sans cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-850 group active:scale-99 transition-all"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span className="text-zinc-800 dark:text-zinc-200">Truy cập Website Gốc</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-zinc-450 group-hover:text-cyan-400 duration-150" />
          </div>

          <div className="p-3.5 text-[11px] leading-relaxed text-zinc-500 font-sans space-y-2">
            <span className="font-semibold block text-zinc-800 dark:text-zinc-200">Giới thiệu Tự Học:</span>
            <p>
              Học sinh cần chủ động định hướng lộ trình học tập để đón đầu các kỳ kiểm tra. Trang web <strong>anhbau.id.vn</strong> được xây dựng nhằm san phẳng khoảng cách kiến thức và bẻ khóa tư duy tự học thông minh.
            </p>
          </div>
        </div>
      </div>

      {/* 5. AI STUDIO SECRETS USER ADVICE */}
      <div className="p-4 bg-gradient-to-br from-indigo-50 to-indigo-100/40 dark:from-zinc-900/60 dark:to-zinc-900/80 border border-indigo-150 dark:border-zinc-800 rounded-3xl space-y-2 text-xs text-zinc-650 dark:text-zinc-300">
        <span className="font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 font-sans leading-none">
          <Sparkles className="w-4 h-4 fill-current text-indigo-500" /> Kích hoạt Trí tuệ Nhân tạo 100%
        </span>
        <p className="leading-relaxed font-sans text-[11px]">
          Ứng dụng sử dụng trí tuệ nhân tạo của Google Gemini để phân tích học tập.
        </p>
        <div className="p-2.5 bg-white dark:bg-zinc-950 rounded-2xl border border-indigo-100 dark:border-zinc-850 text-[10px] font-mono leading-relaxed space-y-1">
          <span className="text-indigo-600 dark:text-indigo-400 font-bold block mb-1">Cách thiết lập khóa học:</span>
          1. Mở Cài đặt (Settings) ở góc dưới bên trái menu AI Studio.<br />
          2. Chọn dòng <strong className="text-zinc-800 dark:text-white">Secrets</strong>.<br />
          3. Thêm tham biến: <code className="text-emerald-500 bg-emerald-50 dark:bg-zinc-900 px-1 py-0.5 rounded leading-none">GEMINI_API_KEY</code> với mã khóa API của bạn.<br />
          Hệ thống sẽ lập tức bẻ khóa tư duy phân tích hoàn chỉnh.
        </div>
      </div>

    </div>
  );
}
