import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home, Compass, MessageSquare, Sliders, Settings,
  Award, RefreshCw, Star, Info, Moon, Sun, Heart, Users
} from "lucide-react";

import IPhoneFrame from "./components/iphone/IPhoneFrame";
import DashboardTab from "./components/tabs/DashboardTab";
import ClassesTab from "./components/tabs/ClassesTab";
import ChatTab from "./components/tabs/ChatTab";
import ToolsTab from "./components/tabs/ToolsTab";
import SettingsTab from "./components/tabs/SettingsTab";
import AuthScreen from "./components/AuthScreen";

import { 
  ActiveTab, ChatMessage, Flashcard, GPASubject, 
  PomodoroState, UserProfile, Lecture, Exam, Submission, Classroom 
} from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // --- MULTI-USER ROLES SYSTEM STATE PERSISTENCE ---
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("anhbau_current_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem("anhbau_users");
    const initialUsers: UserProfile[] = [
      { id: "t-1", name: "Thầy Hùng Anh (Toán)", username: "giaovien", role: "teacher" },
      { id: "s-1", name: "Sỹ Tử Minh Đức", username: "hocsinh", role: "student", connectedId: "t-1" }
    ];
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [classes, setClasses] = useState<Classroom[]>(() => {
    const saved = localStorage.getItem("anhbau_classes");
    const initialClasses: Classroom[] = [
      {
        id: "c-1",
        name: "Lớp học toán 12 Thầy Hùng Anh - Ôn thi bẻ khóa mục tiêu 9+",
        code: "TOA-123",
        description: "Lớp cộng đồng tích hợp bọc lót lý thuyết, chữa đề thi đại học tích nhân, đạo hàm toàn vẹn.",
        teacherId: "t-1",
        teacherName: "Thầy Hùng Anh (Toán)",
        isPrivate: false,
        memberIds: ["s-1"],
        createdAt: "02/06/2026",
        subject: "Toán Học",
        ageGroup: "Trung học phổ thông (THPT) - Ôn thi Đại học"
      },
      {
        id: "c-2",
        name: "Lớp chuyên sâu Vật Lý Hạt Nhân thi bẻ khóa đề thi THPT",
        code: "LYS-486",
        description: "Học trình lý thuyết nâng cao, sóng hạt nhân và dòng điện xoay chiều cực thách thức tư duy.",
        teacherId: "t-1",
        teacherName: "Thầy Hùng Anh (Toán)",
        isPrivate: true,
        memberIds: [],
        createdAt: "02/06/2026",
        subject: "Vật Lý",
        ageGroup: "Trung học phổ thông (THPT) - Ôn thi Đại học"
      }
    ];
    return saved ? JSON.parse(saved) : initialClasses;
  });

  const [lectures, setLectures] = useState<Lecture[]>(() => {
    const saved = localStorage.getItem("anhbau_lectures");
    const initialLectures: Lecture[] = [
      {
        id: "l-1",
        title: "Chuyên đề: Công thức tính diện tích hình phẳng ứng dụng tích phân",
        subject: "Toán Học",
        content: "## Lý thuyết cốt lõi\n\nCho hai hàm số y=f(x) và y=g(x) liên tục trên đoạn [a; b]. Diện tích hình phẳng giới hạn bởi hai đồ thị hàm số đó được tính bằng công thức:\n\nS = ∫ [a to b] |f(x) - g(x)| dx\n\n## Các trường hợp hay gặp:\n1. Giới hạn bởi đồ thị và trục hoành Ox: y=f(x), trục Ox (y=0), đường thẳng x=a, x=b (a < b).\nCông thức: S = ∫ [a to b] |f(x)| dx\n\n2. Cắt nhau tại các nghiệm: Tìm tập nghiệm của phương trình f(x)=g(x) để phân đoạn tích phân bẻ khóa thích hợp.",
        teacherId: "t-1",
        teacherName: "Thầy Hùng Anh (Toán)",
        createdAt: "02/06/2026",
        classId: "c-1"
      }
    ];
    return saved ? JSON.parse(saved) : initialLectures;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const saved = localStorage.getItem("anhbau_exams");
    const initialExams: Exam[] = [
      {
        id: "e-1",
        title: "Khảo sát đầu năm: Trắc nghiệm Toán đại số & Giải tích",
        subject: "Toán Học",
        topic: "Khái niệm chung",
        teacherId: "t-1",
        teacherName: "Thầy Hùng Anh (Toán)",
        createdAt: "02/06/2026",
        classId: "c-1",
        questions: [
          {
            id: "q-1",
            text: "Trong các hàm số sau đây, hàm số nào đồng biến trên tập xác định R?",
            options: [
              "y = x^3 + 3x + 1",
              "y = -x^4 + 2x^2 + 2",
              "y = (x - 1) / (x + 2)",
              "y = cos(x)"
            ],
            correctIndex: 0
          },
          {
            id: "q-2",
            text: "Chi tiết: Sóng âm truyền nhanh nhất trong môi trường vật chất nào sau đây?",
            options: [
              "Chất khí",
              "Chất lỏng",
              "Chất rắn",
              "Chân không"
            ],
            correctIndex: 2
          }
        ]
      }
    ];
    return saved ? JSON.parse(saved) : initialExams;
  });

  const [submissions, setSubmissions] = useState<Submission[]>(() => {
    const saved = localStorage.getItem("anhbau_submissions");
    const initialSubmissions: Submission[] = [
      {
        id: "sub-1",
        examId: "e-1",
        examTitle: "Khảo sát đầu năm: Trắc nghiệm Toán đại số & Giải tích",
        studentId: "s-1",
        studentName: "Sỹ Tử Minh Đức",
        answers: [0, 2],
        score: 10.0,
        submittedAt: "02/06/2026",
        feedback: "Em làm bài rất tốt! Em tiếp tục phát huy khả năng bẻ khóa tri thức tự học nhé."
      }
    ];
    return saved ? JSON.parse(saved) : initialSubmissions;
  });

  // Core accumulated study states
  const [studyMinutes, setStudyMinutes] = useState<number>(50); // mock initial minutes

  // 1. Pre-populated subject grade list (Vietnamese High School standard coefficient scales)
  const [gpaSubjects, setGpaSubjects] = useState<GPASubject[]>([
    { id: "1", name: "Toán Đại Số", score: 8.8, credits: 2, gradeType: "high_school", semester: 1 },
    { id: "2", name: "Vật Lý Vĩ Mô", score: 8.2, credits: 2, gradeType: "high_school", semester: 1 },
    { id: "3", name: "Hóa Học Vô Cơ", score: 7.5, credits: 1, gradeType: "high_school", semester: 1 },
    { id: "4", name: "Ngữ Văn", score: 8.0, credits: 2, gradeType: "high_school", semester: 1 },
    { id: "5", name: "Tiếng Anh (IELTS)", score: 9.0, credits: 2, gradeType: "high_school", semester: 1 }
  ]);

  // Calculated GPA derived variables
  const getCalculatedGPA = () => {
    if (gpaSubjects.length === 0) return 0;
    let totalPoints = 0;
    let totalCredits = 0;
    gpaSubjects.forEach((sub) => {
      totalPoints += sub.score * sub.credits;
      totalCredits += sub.credits;
    });
    return totalCredits > 0 ? totalPoints / totalCredits : 0;
  };

  // 2. Pre-populated flashcards deck (Standard Leitner boxes)
  const [flashcards, setFlashcards] = useState<Flashcard[]>([
    { 
      id: "fc-1", 
      front: "Đạo hàm của sin(x) và cos(x) là gì?", 
      back: "sin'(x) = cos(x) \ncos'(x) = -sin(x)", 
      subject: "Toán Học", 
      box: 2 
    },
    { 
      id: "fc-2", 
      front: "Chu kỳ dao động điều hòa của con lắc lò xo?", 
      back: "T = 2 * pi * căn(m / k) \n(Mẹo nhớ: 'Thấy hai pi mua kẹo')", 
      subject: "Vật Lý", 
      box: 3 
    },
    { 
      id: "fc-3", 
      front: "Sắt (Fe) phản ứng với HNO3 đặc nguội?", 
      back: "Sắt (Fe) bị thụ động hóa trong HNO3 đặc nguội và H2SO4 đặc nguội, không xảy ra phản ứng giải phóng khí.", 
      subject: "Hóa Học", 
      box: 1 
    },
    { 
      id: "fc-4", 
      front: "Công thức thì Quá khứ hoàn thành (Past Perfect)?", 
      back: "S + had + V3/ed \nDùng để tả một hành động xảy ra trước một hành động khác trong quá khứ.", 
      subject: "Tiếng Anh", 
      box: 1 
    }
  ]);

  // 3. Pomodoro study timer block state
  const [pomodoro, setPomodoro] = useState<PomodoroState>({
    timeLeft: 25 * 60,
    totalDuration: 25 * 60,
    phase: "focus",
    isActive: false,
    completedCycles: 1,
  });

  // Track study minute accrual from pomodoro
  useEffect(() => {
    let prevSecs = pomodoro.timeLeft;
    const tracker = setInterval(() => {
      if (pomodoro.isActive && pomodoro.timeLeft < prevSecs) {
        if ((prevSecs - pomodoro.timeLeft) % 60 === 0) {
          setStudyMinutes((m) => m + 1);
        }
      }
      prevSecs = pomodoro.timeLeft;
    }, 1000);
    return () => clearInterval(tracker);
  }, [pomodoro.isActive, pomodoro.timeLeft]);

  // 4. Custom chat bot histories with custom starting prompt
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "initial-welcome",
      role: "assistant",
      content: "Xin chào sỹ tử! Tôi là **Anh Bau Coach**, trợ lý đồng hành bẻ khóa tri thức từ anhbau.id.vn. \n\nHôm nay bạn cần trợ giúp bẻ khóa công thức nào, hay muốn lập thời gian biểu học tập ôn luyện Đại Học? Hãy đặt câu hỏi trực tiếp cho tôi phía dưới nhé! 📚📝",
      timestamp: "Vừa xong",
    }
  ]);

  const activePomodoroMinutes = Math.floor(pomodoro.timeLeft / 60);
  const activePomodoroSeconds = (pomodoro.timeLeft % 60).toString().padStart(2, "0");
  const activeTimerDisplay = `${activePomodoroMinutes}:${activePomodoroSeconds}`;

  // --- RECONCILING USER OPERATIONS ACTIONS ---
  const handleLogin = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem("anhbau_current_user", JSON.stringify(user));
  };

  const handleRegister = (newUser: UserProfile) => {
    const updated = [...allUsers, newUser];
    setAllUsers(updated);
    localStorage.setItem("anhbau_users", JSON.stringify(updated));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("anhbau_current_user");
    setActiveTab("dashboard");
  };

  const handleConnectTeacher = (teacherId: string) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, connectedId: teacherId };
    setCurrentUser(updatedUser);
    localStorage.setItem("anhbau_current_user", JSON.stringify(updatedUser));

    // Update inside allUsers list matching username
    const updatedUsers = allUsers.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, connectedId: teacherId };
      }
      return u;
    });
    setAllUsers(updatedUsers);
    localStorage.setItem("anhbau_users", JSON.stringify(updatedUsers));
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-slate-950 text-white" : "bg-neutral-100 text-slate-800"} flex flex-col justify-between overflow-x-hidden relative`}>
      
      {/* PHONE WRAPPER LAYOUT CANVAS */}
      <IPhoneFrame
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pomodoroActive={pomodoro.isActive}
        pomodoroTime={activeTimerDisplay}
        pomodoroPhase={pomodoro.phase}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
      >
        {/* TAB WORKSPACE ROUTER */}
        <div className="flex-1 overflow-hidden relative flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentUser ? `${activeTab}-${currentUser.id}` : "auth-unlogged"}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18, ease: "easeInOut" }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              {!currentUser ? (
                // Authentication overlay takes control
                <AuthScreen 
                  onLogin={handleLogin}
                  onRegister={handleRegister}
                  allUsers={allUsers}
                />
              ) : (
                // Safe Application Main tabs rendering
                <>
                  {activeTab === "dashboard" && (
                    <DashboardTab
                      onNavigate={(tab) => setActiveTab(tab)}
                      gpa={getCalculatedGPA()}
                      pomodoroCycleCount={pomodoro.completedCycles}
                      flashcardCount={flashcards.length}
                      studyMinutes={studyMinutes}
                      currentUser={currentUser}
                      allUsers={allUsers}
                      allSubmissions={submissions}
                      allExams={exams}
                      allLectures={lectures}
                      onConnectTeacher={handleConnectTeacher}
                    />
                  )}

                  {activeTab === "classes" && (
                    <ClassesTab
                      currentUser={currentUser}
                      allUsers={allUsers}
                      classes={classes}
                      setClasses={setClasses}
                      lectures={lectures}
                      setLectures={setLectures}
                      exams={exams}
                      setExams={setExams}
                      submissions={submissions}
                      setSubmissions={setSubmissions}
                      isDarkMode={isDarkMode}
                    />
                  )}

                  {activeTab === "chat" && (
                    <ChatTab
                      chatHistory={chatHistory}
                      setChatHistory={setChatHistory}
                    />
                  )}

                  {activeTab === "tools" && (
                    <ToolsTab
                      gpaSubjects={gpaSubjects}
                      setGpaSubjects={setGpaSubjects}
                      flashcards={flashcards}
                      setFlashcards={setFlashcards}
                      pomodoro={pomodoro}
                      setPomodoro={setPomodoro}
                      isDarkMode={isDarkMode}
                      currentUser={currentUser}
                      allUsers={allUsers}
                      lectures={lectures}
                      setLectures={setLectures}
                      exams={exams}
                      setExams={setExams}
                      submissions={submissions}
                      setSubmissions={setSubmissions}
                    />
                  )}

                  {activeTab === "settings" && (
                    <SettingsTab
                      isDarkMode={isDarkMode}
                      setIsDarkMode={setIsDarkMode}
                      gpa={getCalculatedGPA()}
                      pomodoroCycles={pomodoro.completedCycles}
                      currentUser={currentUser}
                      onLogout={handleLogout}
                    />
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* PERSISTENT iOS APPLICATIONS FLOATING APP DOCK */}
        {currentUser && (
          <div className="px-5 py-3.5 bg-zinc-150/40 dark:bg-zinc-950/80 border-t border-zinc-200/40 dark:border-zinc-900 shadow-lg relative z-30 flex justify-between items-center selection:bg-transparent rounded-b-[45px]">
            {[
              { id: "dashboard", label: "Trang Chủ", icon: Home },
              { id: "classes", label: "Lớp Học", icon: Users },
              { id: "chat", label: "Hỏi AI", icon: MessageSquare },
              { id: "tools", label: "Bộ Công Cụ", icon: Sliders },
              { id: "settings", label: "Thiết Lập", icon: Settings }
            ].map((dockItem) => {
              const DockIcon = dockItem.icon;
              const isMatch = activeTab === dockItem.id;
              return (
                <button
                  key={dockItem.id}
                  onClick={() => setActiveTab(dockItem.id as ActiveTab)}
                  className="relative flex flex-col items-center gap-1 active:scale-90 transition-all duration-150 group shrink-0 cursor-pointer"
                  title={dockItem.label}
                >
                  <div className={`p-2.5 rounded-full transition-all duration-300 ${
                    isMatch 
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" 
                      : "text-zinc-450 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                  }`}>
                    <DockIcon className="w-5 h-5 group-hover:scale-105 duration-150" />
                  </div>
                  
                  <span className={`text-[8px] font-sans font-semibold tracking-tight ${
                    isMatch ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-450 dark:text-zinc-500"
                  }`}>
                    {dockItem.label}
                  </span>

                  {isMatch && (
                    <motion.div 
                      layoutId="dock-active-dot"
                      className="absolute bottom-[-6px] w-[3px] h-[3px] bg-indigo-600 dark:bg-indigo-400 rounded-full"
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

      </IPhoneFrame>
    </div>
  );
}
