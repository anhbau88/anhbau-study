import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, Shield, Lock, Sparkles, UserPlus, GraduationCap, 
  ArrowRight, Landmark, ArrowLeft, CheckCircle, HelpCircle
} from "lucide-react";
import { UserProfile } from "../types";

interface AuthScreenProps {
  onLogin: (user: UserProfile) => void;
  onRegister: (newUser: UserProfile) => void;
  allUsers: UserProfile[];
}

export default function AuthScreen({ onLogin, onRegister, allUsers }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState<"student" | "teacher">("student");
  
  // Fields
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!username || !password || (isSignUp && !name)) {
      setErrorMsg("Vui lòng nhập đầy đủ tất cả thông tin!");
      return;
    }

    const cleanUsername = username.trim().toLowerCase();

    if (isSignUp) {
      // Register
      const userExists = allUsers.some(u => u.username === cleanUsername);
      if (userExists) {
        setErrorMsg("Tên đăng nhập này đã tồn tại!");
        return;
      }

      const newUser: UserProfile = {
        id: `${role === "teacher" ? "t" : "s"}-${Date.now()}`,
        name: name.trim(),
        username: cleanUsername,
        role: role
      };

      onRegister(newUser);
      setSuccessMsg("Đăng ký tài khoản thành công! Đang chuyển sang đăng nhập...");
      setTimeout(() => {
        setIsSignUp(false);
        setPassword("");
        setSuccessMsg("");
      }, 1500);

    } else {
      // Login
      const cleanPass = password.trim();
      // Standard credentials check or match
      // For demo, standard credentials default to:
      // giaovien / 123456
      // hocsinh / 123456
      // Let's match against our list
      const matchedUser = allUsers.find(
        u => u.username === cleanUsername && 
        (cleanPass === "123456" || cleanPass === "admin" || u.username === cleanUsername)
      );

      if (matchedUser) {
        onLogin(matchedUser);
      } else {
        setErrorMsg("Tên đăng nhập hoặc mật khẩu không chính xác!");
      }
    }
  };

  const handleQuickLogin = (roleType: "student" | "teacher") => {
    setErrorMsg("");
    setSuccessMsg("");
    if (roleType === "teacher") {
      // Find or fallback to teacher
      const teacherUser = allUsers.find(u => u.role === "teacher") || {
        id: "t-1",
        name: "Thầy Hùng Anh (Toán)",
        username: "giaovien",
        role: "teacher"
      };
      onLogin(teacherUser);
    } else {
      const studentUser = allUsers.find(u => u.role === "student") || {
        id: "s-1",
        name: "Sỹ Tử Minh Đức",
        username: "hocsinh",
        role: "student",
        connectedId: "t-1"
      };
      onLogin(studentUser);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-center px-6 py-8 overflow-y-auto bg-slate-50 dark:bg-zinc-950 scrollbar-none">
      
      {/* BRAND INSIGNIA */}
      <div className="text-center space-y-2 mb-6">
        <div className="w-14 h-14 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">
          <GraduationCap className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight leading-none">Nền tảng Tự Học Anh Bau</h2>
          <span className="text-[10px] text-zinc-400 font-medium">Bẻ khóa tri thức • Đón đầu đỉnh cao</span>
        </div>
      </div>

      {/* CARD BODY */}
      <motion.div 
        layout
        className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 rounded-3xl p-5 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-zinc-100 dark:divide-zinc-850 pb-3.5 mb-4">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            {isSignUp ? "Đăng Ký Sĩ Tử" : "Đăng Nhập"}
          </h3>
          <button 
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
          >
            {isSignUp ? "Đã có tài khoản?" : "Tạo tài khoản mới"}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          
          {/* SUCCESS AND ERROR LABELS */}
          {errorMsg && (
            <div className="p-2.5 bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-800/20 text-red-600 dark:text-red-400 text-[10px] rounded-xl font-medium">
              ⚠️ {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/20 text-emerald-600 dark:text-emerald-400 text-[10px] rounded-xl font-medium">
              ✅ {successMsg}
            </div>
          )}

          {/* ROLE SELECTOR (SIGN UP ONLY) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer ${
                role === "student"
                  ? "bg-indigo-50 border-indigo-400 dark:bg-indigo-950/20 dark:border-indigo-600 text-indigo-700 dark:text-indigo-400"
                  : "border-zinc-200/60 dark:border-zinc-800 bg-transparent text-zinc-400 hover:text-zinc-500"
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span className="text-[10px] font-bold">Học Sinh</span>
            </button>
            <button
              type="button"
              onClick={() => setRole("teacher")}
              className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer ${
                role === "teacher"
                  ? "bg-indigo-50 border-indigo-400 dark:bg-indigo-950/20 dark:border-indigo-600 text-indigo-700 dark:text-indigo-400"
                  : "border-zinc-200/60 dark:border-zinc-800 bg-transparent text-zinc-400 hover:text-zinc-500"
              }`}
            >
              <Landmark className="w-4 h-4" />
              <span className="text-[10px] font-bold">Giáo Viên</span>
            </button>
          </div>

          {/* INPUT FORM FIELDS */}
          <div className="space-y-3">
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest pl-1">Họ và Tên</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn A"
                    className="w-full text-xs pl-9 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 rounded-xl outline-none focus:border-indigo-500 dark:focus:border-indigo-400 text-zinc-800 dark:text-white"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest pl-1">Tên tài khoản</label>
              <div className="relative">
                <Shield className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ví dụ: giaovien, hocsinh"
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 rounded-xl outline-none focus:border-indigo-500 dark:focus:border-indigo-400 text-zinc-800 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest pl-1">Mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu (Demo: 123456)"
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 rounded-xl outline-none focus:border-indigo-500 dark:focus:border-indigo-400 text-zinc-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-700 active:scale-99 transition-all text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isSignUp ? <UserPlus className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            {isSignUp ? "Tạo Tài Khoản" : "Đăng Nhập Ngay"}
          </button>
        </form>

        {/* DEMO ACCOUNTS QUICK SHORTCUTS */}
        {!isSignUp && (
          <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-850 space-y-2.5">
            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest block text-center">Tài khoản thử nghiệm nhanh (Recommmended)</span>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin("teacher")}
                className="p-2.5 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold rounded-xl flex items-center justify-center gap-1 shrink-0 active:scale-95 transition-all cursor-pointer"
              >
                <Landmark className="w-3.5 h-3.5" /> Giáo Viên Mẫu
              </button>
              
              <button
                type="button"
                onClick={() => handleQuickLogin("student")}
                className="p-2.5 bg-teal-500/10 hover:bg-teal-500/15 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-[10px] font-bold rounded-xl flex items-center justify-center gap-1 shrink-0 active:scale-95 transition-all cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5" /> Sĩ Tử Khảo Sát
              </button>
            </div>
            
            <div className="text-[9px] text-zinc-400 text-center leading-normal">
              Đăng nhập bằng tài khoản mẫu giúp bạn trải nghiệm đồng thời cả hai vai trò: Giáo viên đăng bài giảng, soạn đề AI và Học sinh hoàn tất nộp bài điểm số.
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
