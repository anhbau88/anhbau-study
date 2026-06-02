import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  BookOpen, Compass, GraduationCap, Clock, Award, 
  MessageSquare, Sparkles, Sliders, ChevronRight, BookmarkCheck, 
  Heart, Target, Link, UserCheck, Landmark, ClipboardList, TrendingUp, Users
} from "lucide-react";
import { ActiveTab, UserProfile, Submission, Exam, Lecture } from "../../types";

interface DashboardTabProps {
  onNavigate: (tab: ActiveTab) => void;
  gpa: number;
  pomodoroCycleCount: number;
  flashcardCount: number;
  studyMinutes: number;
  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  allSubmissions: Submission[];
  allExams: Exam[];
  allLectures: Lecture[];
  onConnectTeacher: (teacherId: string) => void;
}

export default function DashboardTab({ 
  onNavigate, 
  gpa, 
  pomodoroCycleCount, 
  flashcardCount, 
  studyMinutes,
  currentUser,
  allUsers,
  allSubmissions,
  allExams,
  allLectures,
  onConnectTeacher
}: DashboardTabProps) {
  
  const [selectedTeacherId, setSelectedTeacherId] = useState("");

  const handleLinkTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTeacherId) {
      onConnectTeacher(selectedTeacherId);
    }
  };

  // Filter teachers & students
  const teachers = allUsers.filter(u => u.role === "teacher");
  const connectedTeacher = currentUser?.connectedId 
    ? allUsers.find(u => u.id === currentUser.connectedId && u.role === "teacher")
    : null;

  // Study statistics
  const assignedExamsCount = allExams.length;
  const studentSubmissions = allSubmissions.filter(s => s.studentId === currentUser?.id);
  const quizDoneCount = studentSubmissions.length;

  const getMyGradesAverage = () => {
    if (studentSubmissions.length === 0) return 0;
    const sum = studentSubmissions.reduce((acc, curr) => acc + curr.score, 0);
    return sum / studentSubmissions.length;
  };

  // Teacher statistics
  const teachersExams = allExams.filter(e => e.teacherId === currentUser?.id);
  const teachersLectures = allLectures.filter(l => l.teacherId === currentUser?.id);
  
  // Find connected students (whose teacher matches current user or connectedID)
  const connectedStudents = allUsers.filter(u => u.role === "student" && u.connectedId === currentUser?.id);
  const teachersSubmissions = allSubmissions.filter(s => 
    teachersExams.some(e => e.id === s.examId)
  );

  const getTeacherStudentAverage = () => {
    if (teachersSubmissions.length === 0) return 0;
    const sum = teachersSubmissions.reduce((acc, curr) => acc + curr.score, 0);
    return sum / teachersSubmissions.length;
  };

  const quotes = [
    { text: "Bản thân cốt lõi của việc tự học là không ngừng bẻ khóa tri thức.", author: "anhbau.id.vn" },
    { text: "Người thầy giỏi nhất là người dạy bằng cả trái tim chứ không chỉ từ sách vở.", author: "Khuyết danh" },
    { text: "Đầu tư vào tri thức luôn mang lại lợi suất cao nhất.", author: "Benjamin Franklin" },
    { text: "Học tập là hạt giống của kiến thức, kiến thức là hạt giống của hạnh phúc.", author: "Ngạn ngữ" }
  ];

  const quote = quotes[Math.floor((new Date().getDate() + new Date().getMonth()) % quotes.length)];

  // 1. TEACHER PERSPECTIVE RENDER
  if (currentUser?.role === "teacher") {
    return (
      <div id="teacher-dashboard" className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-16 scrollbar-none scroll-smooth">
        
        {/* WELCOME PORTAL */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-indigo-700 via-indigo-850 to-slate-900 text-white shadow-lg shadow-indigo-950/10"
        >
          <div className="relative z-10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full font-mono font-bold">
                Cổng Sư Phạm
              </span>
              <div className="flex items-center gap-1.5 text-xs text-yellow-300">
                <Landmark className="w-4 h-4" />
                <span className="font-semibold text-[10px]">Giáo Viên Đồng Hành</span>
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold font-sans tracking-tight">Thầy Cô giáo:</h1>
              <p className="text-sm font-semibold text-emerald-300 mt-1">{currentUser.name}</p>
              <p className="text-[11px] text-zinc-300 mt-0.5">Sử dụng trí tuệ nhân tạo Gemini biên soạn bài tập, kết nối trực tiếp sĩ tử.</p>
            </div>
          </div>
        </motion.div>

        {/* STATS BENTO TILES */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-zinc-900/5 dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-zinc-800/80 shadow-xs">
            <span className="text-[11px] text-zinc-400 font-medium block">Sĩ tử kết nối</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono text-indigo-500">{connectedStudents.length}</span>
              <span className="text-[9px] text-zinc-400">học sinh</span>
            </div>
            <p className="text-[8px] text-zinc-500 mt-1">Truyền khóa bẻ tư duy tự học</p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/5 dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-zinc-800/80 shadow-xs">
            <span className="text-[11px] text-zinc-400 font-medium block">Điểm trung bình (ĐTB)</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono text-emerald-500">
                {getTeacherStudentAverage() > 0 ? getTeacherStudentAverage().toFixed(1) : "0.0"}
              </span>
              <span className="text-[9px] text-zinc-400">_ hệ 10</span>
            </div>
            <p className="text-[8px] text-zinc-500 mt-1">Dựa trên {teachersSubmissions.length} bài nộp</p>
          </div>
        </div>

        {/* TEACHER WORKSPACE HOTFLOW CARDS */}
        <div className="space-y-3">
          <h2 className="text-[11px] font-bold tracking-tight uppercase text-zinc-400 px-1">Công việc sư phạm</h2>
          
          {/* Lecture Editor */}
          <div 
            onClick={() => onNavigate("tools")}
            className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-all shadow-xs group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Soạn Thảo Bài Giảng</h3>
                <p className="text-[10px] text-zinc-400 leading-none mt-1">Tạo giáo án, chuyên đề bẻ khóa tư duy</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </div>

          {/* AI Exam Maker */}
          <div 
            onClick={() => onNavigate("tools")}
            className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-all shadow-xs group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                <Sparkles className="w-5 h-5 fill-current text-indigo-500" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                  Đề Khảo Thí AI <span className="text-[8px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full uppercase scale-90">Gemini</span>
                </h3>
                <p className="text-[10px] text-zinc-400 leading-none mt-1">Tự động tạo trắc nghiệm qua mô hình AI</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </div>

          {/* Student Grade Tracker */}
          <div 
            onClick={() => onNavigate("tools")}
            className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-all shadow-xs group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Theo Dõi Điểm Luyện</h3>
                <p className="text-[10px] text-zinc-400 leading-none mt-1">Xem quá trình làm bài và nhận xét điểm số</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-400" />
          </div>
        </div>

        {/* CONNECT QUICK CHEATSHEET */}
        <div className="p-4 bg-zinc-900/[0.02] dark:bg-zinc-900/50 border border-zinc-250 dark:border-zinc-800 rounded-2xl space-y-2">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Mã định danh liên kết</span>
          <p className="text-xs text-zinc-650 dark:text-zinc-300 font-medium">Cung cấp ID của bạn cho học sinh để kết nối:</p>
          <div className="flex items-center justify-between bg-zinc-100 dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-200/50 dark:border-zinc-850">
            <code className="text-indigo-600 dark:text-indigo-400 font-mono font-bold text-xs">{currentUser.id}</code>
            <span className="text-[8px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-450 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              Khả dụng
            </span>
          </div>
        </div>

      </div>
    );
  }

  // 2. STUDENT PERSPECTIVE RENDER
  return (
    <div id="student-dashboard" className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-16 scrollbar-none scroll-smooth">
      
      {/* MOTIVATION CARD */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-850 text-white shadow-lg shadow-indigo-900/10"
      >
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full font-mono font-black text-emerald-300 shadow-sm shadow-emerald-500/10">
              Anh Bau Study
            </span>
            <div className="flex items-center gap-1.5 text-xs text-yellow-300">
              <Sparkles className="w-4.5 h-4.5 fill-current animate-pulse" />
              <span className="font-semibold text-[10px]">Cổng Học Sinh</span>
            </div>
          </div>
          <div>
            <h1 className="text-lg font-bold font-sans tracking-tight">Chào sĩ tử 👋</h1>
            <p className="text-sm font-semibold text-indigo-200">{currentUser?.name || "Tự Học"}</p>
            <p className="text-[11px] text-slate-200 mt-1">Chủ động ôn thi Đại học cùng công cụ luyện đề thông minh.</p>
          </div>
          
          <div className="pt-3 border-t border-white/10 text-[11px] italic text-slate-100/90 leading-relaxed">
            "{quote.text}"
            <div className="text-[9px] not-italic font-semibold text-indigo-200 mt-1 text-right">— {quote.author}</div>
          </div>
        </div>

        <div className="absolute top-[-20%] right-[-10%] w-44 h-44 bg-pink-400 rounded-full blur-2xl opacity-10 pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[20%] w-32 h-32 bg-cyan-400 rounded-full blur-2xl opacity-20 pointer-events-none" />
      </motion.div>

      {/* CORE STATS TILES */}
      <div className="grid grid-cols-2 gap-3">
        <div 
          onClick={() => onNavigate("tools")}
          className="p-4 rounded-2xl bg-zinc-900/5 dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-zinc-800/80 cursor-pointer hover:bg-zinc-900/10 dark:hover:bg-zinc-800/60 duration-200 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">GPA Học kỳ</span>
            <GraduationCap className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight">{gpa > 0 ? gpa.toFixed(2) : "0.0"}</span>
            <span className="text-[10px] text-zinc-500">_ hệ 10</span>
          </div>
          <div className="text-[9px] text-emerald-600 mt-1 font-semibold flex items-center gap-0.5">
            <Award className="w-3.5 h-3.5" /> Xếp loại: {gpa >= 8.0 ? 'Giỏi' : gpa >= 6.5 ? 'Khá' : gpa > 0 ? 'Đạt' : 'Chưa nhập'}
          </div>
        </div>

        <div 
          onClick={() => onNavigate("tools")}
          className="p-4 rounded-2xl bg-zinc-900/5 dark:bg-zinc-900/80 border border-zinc-200/50 dark:border-zinc-800/80 cursor-pointer hover:bg-zinc-900/10 dark:hover:bg-zinc-800/60 duration-200 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">Luyện Đề Nộp Bài</span>
            <ClipboardList className="w-4 h-4 text-orange-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight">{quizDoneCount}</span>
            <span className="text-[10px] text-zinc-500">đề đã nộp</span>
          </div>
          <div className="text-[9px] text-orange-600 mt-1 font-mono font-semibold flex items-center gap-0.5">
            <TrendingUp className="w-3.5 h-3.5" /> ĐTB: {getMyGradesAverage() > 0 ? getMyGradesAverage().toFixed(1) : "0.0"}
          </div>
        </div>
      </div>

      {/* COMPANION TEACHER PANEL */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 rounded-3xl p-4 shadow-xs">
        {connectedTeacher ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                <UserCheck className="w-4 h-4 text-indigo-500" /> Giáo viên đồng hành
              </span>
              <span className="text-[9px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 px-2 py-0.5 rounded-md font-bold uppercase leading-none">
                Đã liên kết
              </span>
            </div>
            
            <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-950 p-3 rounded-2xl border border-zinc-150 dark:border-zinc-850">
              <div>
                <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{connectedTeacher.name}</h4>
                <p className="text-[9px] text-zinc-450 mt-1">Giáo viên hướng dẫn chính</p>
              </div>
              <Landmark className="w-5 h-5 text-indigo-500" />
            </div>

            <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 rounded-2xl text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-300">
              <strong>Thầy Cô dặn dò:</strong> Hãy vào mục <strong>Bộ Công Cụ &gt; Đề Kiểm Tra</strong> để xem đề thi trắc nghiệm được giao riêng biệt bằng AI, làm bài và nhấn Nộp để nhận điểm số tức thì.
            </div>

          </div>
        ) : (
          <form onSubmit={handleLinkTeacher} className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                <Link className="w-4 h-4 text-emerald-500" /> Liên kết thầy cô
              </span>
              <span className="text-[9px] bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 px-2 py-0.5 rounded-md font-bold uppercase leading-none">
                Chưa có
              </span>
            </div>
            
            <p className="text-[11px] text-zinc-500 leading-snug">
              Nhập mã ID Giáo viên mẫu hoặc lựa chọn thầy cô bên dưới để kích hoạt tính năng đồng bộ giao bài tập, theo dõi điểm số thời gian thực.
            </p>

            <div className="flex gap-2">
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="flex-1 text-xs px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none text-zinc-800 dark:text-zinc-200"
              >
                <option value="">-- Chọn Giáo Viên Mẫu --</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>

              <button
                type="submit"
                disabled={!selectedTeacherId}
                className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold font-sans tracking-tight disabled:opacity-40 active:scale-95 duration-100 cursor-pointer"
              >
                Kết Nối
              </button>
            </div>
          </form>
        )}
      </div>

      {/* CORE FEATURES SHORTCUTLAUNCHERS */}
      <div className="space-y-3">
        <h2 className="text-[11px] font-bold tracking-tight uppercase text-zinc-400 px-1">Chức năng ứng dụng</h2>
        
        {/* Lớp học */}
        <div
          onClick={() => onNavigate("classes")}
          className="p-3 bg-zinc-900/[0.02] hover:bg-zinc-900/[0.06] dark:bg-zinc-900/50 dark:hover:bg-zinc-850/60 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between cursor-pointer transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 ml-1 rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Lớp Học & Mạng Xã Hội</h3>
              <p className="text-[10px] text-zinc-400 truncate w-52 mt-0.5">Tham gia lớp học của mọi lứa tuổi và kết nối giáo viên</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-450" />
        </div>

        {/* Gemini */}
        <div
          onClick={() => onNavigate("chat")}
          className="p-3 bg-zinc-900/[0.02] hover:bg-zinc-900/[0.06] dark:bg-zinc-900/50 dark:hover:bg-zinc-850/60 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between cursor-pointer transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 ml-1 rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950/80 dark:text-violet-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Trợ Lý Học Tập AI</h3>
              <p className="text-[10px] text-zinc-400 truncate w-52 mt-0.5">Hỏi bài tập, tóm tắt bài giảng bằng AI</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-450" />
        </div>

        {/* Assigned Exams & study notes */}
        <div
          onClick={() => onNavigate("tools")}
          className="p-3 bg-zinc-900/[0.02] hover:bg-zinc-900/[0.06] dark:bg-zinc-900/50 dark:hover:bg-zinc-850/60 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between cursor-pointer transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 ml-1 rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Bộ Công Cụ Sỹ Tử</h3>
              <p className="text-[10px] text-zinc-400 truncate w-52 mt-0.5">Luyện đề thi thầy cô, học Thẻ nhớ & tính GPA</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-450" />
        </div>
      </div>

      {/* FOOTER */}
      <div className="text-center pt-2 leading-none">
        <p className="text-[9px] text-zinc-400 flex items-center justify-center gap-1">
          Đóng góp phát biểu và hỗ trợ tự học bởi <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> anhbau.id.vn
        </p>
      </div>

    </div>
  );
}
