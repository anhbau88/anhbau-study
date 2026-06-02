import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  GraduationCap, Clock, Award, Sliders, ChevronRight, Plus, 
  Trash2, BrainCircuit, RefreshCw, Zap, Play, Pause, ChevronLeft, 
  RotateCcw, Sparkles, BookOpen, Send, CheckCircle2, ClipboardList,
  Edit, HelpCircle, ArrowRight, CornerDownRight, AlignLeft, BarChart3
} from "lucide-react";
import { GPASubject, Flashcard, PomodoroState, UserProfile, Lecture, Exam, Submission } from "../../types";

interface ToolsTabProps {
  gpaSubjects: GPASubject[];
  setGpaSubjects: React.Dispatch<React.SetStateAction<GPASubject[]>>;
  flashcards: Flashcard[];
  setFlashcards: React.Dispatch<React.SetStateAction<Flashcard[]>>;
  pomodoro: PomodoroState;
  setPomodoro: React.Dispatch<React.SetStateAction<PomodoroState>>;
  isDarkMode: boolean;

  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  lectures: Lecture[];
  setLectures: React.Dispatch<React.SetStateAction<Lecture[]>>;
  exams: Exam[];
  setExams: React.Dispatch<React.SetStateAction<Exam[]>>;
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
}

export default function ToolsTab({
  gpaSubjects,
  setGpaSubjects,
  flashcards,
  setFlashcards,
  pomodoro,
  setPomodoro,
  isDarkMode,
  currentUser,
  allUsers,
  lectures,
  setLectures,
  exams,
  setExams,
  submissions,
  setSubmissions
}: ToolsTabProps) {

  const isTeacher = currentUser?.role === "teacher";
  const [activeSubTool, setActiveSubTool] = useState<string>(isTeacher ? "draft-lecture" : "gpa");

  // ==================== TEACHER CORE FLOWS ====================

  // A. SOẠN GIÁO ÁN / BÀI GIẢNG STATE
  const [lectureTitle, setLectureTitle] = useState("");
  const [lectureSubject, setLectureSubject] = useState("Toán Học");
  const [lectureContent, setLectureContent] = useState("");
  const [lectureStatusMsg, setLectureStatusMsg] = useState("");

  const handlePublishLecture = (e: React.FormEvent) => {
    e.preventDefault();
    setLectureStatusMsg("");
    if (!lectureTitle.trim() || !lectureContent.trim()) {
      setLectureStatusMsg("❌ Vui lòng nhập đầy đủ tiêu đề và nội dung.");
      return;
    }

    const newLecture: Lecture = {
      id: `lec-${Date.now()}`,
      title: lectureTitle.trim(),
      subject: lectureSubject,
      content: lectureContent.trim(),
      teacherId: currentUser?.id || "t-temp",
      teacherName: currentUser?.name || "Giáo Viên",
      createdAt: new Date().toLocaleDateString("vi-VN")
    };

    const updated = [newLecture, ...lectures];
    setLectures(updated);
    localStorage.setItem("anhbau_lectures", JSON.stringify(updated));

    setLectureTitle("");
    setLectureContent("");
    setLectureStatusMsg("✅ Đăng bài giảng bẻ khóa tri thức thành công!");
    setTimeout(() => setLectureStatusMsg(""), 2500);
  };

  const handleDeleteLecture = (id: string) => {
    const filtered = lectures.filter(l => l.id !== id);
    setLectures(filtered);
    localStorage.setItem("anhbau_lectures", JSON.stringify(filtered));
  };


  // B. AI-POWERED EXAM BUILDER STATE
  const [examTopic, setExamTopic] = useState("");
  const [examSubject, setExamSubject] = useState("Toán Học");
  const [examDifficulty, setExamDifficulty] = useState("Trung bình");
  const [examCount, setExamCount] = useState(5);
  const [isGeneratingExam, setIsGeneratingExam] = useState(false);
  const [aiGeneratedExam, setAiGeneratedExam] = useState<Exam | null>(null);
  const [aiStatusMsg, setAiStatusMsg] = useState("");

  const handleGenerateExamAI = async () => {
    if (!examTopic.trim()) {
      setAiStatusMsg("❌ Vui lòng điền chủ đề để Gemini AI soạn đề.");
      return;
    }
    setIsGeneratingExam(true);
    setAiStatusMsg("");
    setAiGeneratedExam(null);

    try {
      const res = await fetch("/api/generate-exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: examTopic.trim(),
          subject: examSubject,
          difficulty: examDifficulty,
          count: examCount
        })
      });

      if (!res.ok) {
        throw new Error("Không thể liên kết đến máy chủ.");
      }

      const data = await res.json();
      const loadedExam: Exam = {
        id: `exam-${Date.now()}`,
        title: data.title || `Khảo sát trắc nghiệm ${examSubject}`,
        subject: examSubject,
        topic: examTopic,
        questions: data.questions || [],
        teacherId: currentUser?.id || "t-temp",
        teacherName: currentUser?.name || "Giáo Viên",
        createdAt: new Date().toLocaleDateString("vi-VN")
      };

      setAiGeneratedExam(loadedExam);
      setAiStatusMsg("✨ Thần tốc! Đón nhận đề trắc nghiệm thành phẩm biên soạn từ AI.");
    } catch (err: any) {
      console.error(err);
      setAiStatusMsg("❌ Có lỗi xảy ra trong quá trình gọi mô hình sinh. Vui lòng kiểm tra lại môi trường.");
    } finally {
      setIsGeneratingExam(false);
    }
  };

  const handlePublishExam = () => {
    if (!aiGeneratedExam) return;
    const updated = [aiGeneratedExam, ...exams];
    setExams(updated);
    localStorage.setItem("anhbau_exams", JSON.stringify(updated));
    setAiGeneratedExam(null);
    setExamTopic("");
    setAiStatusMsg("🚀 Đã phát động đề trắc nghiệm lên bảng tin sĩ tử thành công!");
    setTimeout(() => setAiStatusMsg(""), 3000);
  };

  const handleDeleteExam = (id: string) => {
    const filtered = exams.filter(e => e.id !== id);
    setExams(filtered);
    localStorage.setItem("anhbau_exams", JSON.stringify(filtered));
  };


  // C. THEO DÕI HỌC TRÌNH / GRADE TRACKER STATE
  const [viewingSubmission, setViewingSubmission] = useState<Submission | null>(null);
  const [feedbackText, setFeedbackText] = useState("");

  const handleSaveFeedback = (subId: string) => {
    const updated = submissions.map(sub => {
      if (sub.id === subId) {
        return { ...sub, feedback: feedbackText };
      }
      return sub;
    });
    setSubmissions(updated);
    localStorage.setItem("anhbau_submissions", JSON.stringify(updated));
    setViewingSubmission(null);
    setFeedbackText("");
  };


  // ==================== STUDENT CORE FLOWS ====================

  // D. ACTIVE ONLINE EXAM ROOM VIEW STATE
  const [activeTakingExam, setActiveTakingExam] = useState<Exam | null>(null);
  const [chosenAnswers, setChosenAnswers] = useState<Record<number, number>>({});
  const [currentTakingIndex, setCurrentTakingIndex] = useState(0);

  const handleStartExam = (exam: Exam) => {
    setActiveTakingExam(exam);
    setChosenAnswers({});
    setCurrentTakingIndex(0);
  };

  const handleOptionSelect = (qIdx: number, optIdx: number) => {
    setChosenAnswers({
      ...chosenAnswers,
      [qIdx]: optIdx
    });
  };

  const handleSubmitExam = () => {
    if (!activeTakingExam) return;

    // Check if fully answered, verify
    const totalQuestions = activeTakingExam.questions.length;
    let correctCount = 0;
    const answersArray: number[] = [];

    for (let i = 0; i < totalQuestions; i++) {
      const selected = chosenAnswers[i];
      answersArray.push(typeof selected === "number" ? selected : -1);
      
      if (selected === activeTakingExam.questions[i].correctIndex) {
        correctCount++;
      }
    }

    const calculatedScore = (correctCount / totalQuestions) * 10;

    const newSubmission: Submission = {
      id: `sub-${Date.now()}`,
      examId: activeTakingExam.id,
      examTitle: activeTakingExam.title,
      studentId: currentUser?.id || "s-temp",
      studentName: currentUser?.name || "Học sinh khuyết danh",
      answers: answersArray,
      score: calculatedScore,
      submittedAt: new Date().toLocaleDateString("vi-VN")
    };

    const updated = [newSubmission, ...submissions];
    setSubmissions(updated);
    localStorage.setItem("anhbau_submissions", JSON.stringify(updated));

    setActiveTakingExam(null);
    // Display submission toast summary
    alert(`🎉 Đã nộp bài hành trình bẻ khóa tri thức! Bạn trả lời chính xác ${correctCount}/${totalQuestions} câu hỏi. Đạt số điểm quy đổi: ${calculatedScore.toFixed(1)}/10.0`);
  };


  // E. ORIGINAL STUDENT ACADEMIC TOOLS STATE (Tính GPA, Thẻ Leitner, Pomodoro)

  // 1. GPA CALCS CONTROL
  // Find submissions for this student (fallback to s-1 so visitors see data)
  const studentIdToUse = currentUser?.id || "s-1";
  const studentSubmissions = submissions.filter(
    (sub) => sub.studentId === studentIdToUse
  );

  const autoGpaSubjects = studentSubmissions.map((sub) => {
    const foundExam = exams.find((e) => e.id === sub.examId);
    return {
      id: sub.id,
      name: sub.examTitle || "Khảo sát trắc nghiệm",
      score: sub.score,
      credits: foundExam?.subject === "Toán Học" || foundExam?.subject === "Vật Lý" ? 3 : 2,
      gradeType: "high_school",
      semester: 1,
      isAutoSynced: true,
      subjectName: foundExam?.subject || "Chuyên Đề"
    };
  });

  const calculatedGPA = () => {
    if (autoGpaSubjects.length === 0) return 0;
    let totalPoints = 0;
    let totalCredits = 0;
    autoGpaSubjects.forEach((sub) => {
      totalPoints += sub.score * sub.credits;
      totalCredits += sub.credits;
    });
    return totalCredits > 0 ? totalPoints / totalCredits : 0;
  };

  // 2. LEITNER FLASHCARDS DECK CONTROL
  const [showAddCard, setShowAddCard] = useState(false);
  const [cardFront, setCardFront] = useState("");
  const [cardBack, setCardBack] = useState("");
  const [cardSubject, setCardSubject] = useState("Vật Lý");
  const [studyCardIndex, setStudyCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const addNewCard = () => {
    if (!cardFront.trim() || !cardBack.trim()) return;
    const newCard: Flashcard = {
      id: `card-${Date.now()}`,
      front: cardFront.trim(),
      back: cardBack.trim(),
      subject: cardSubject,
      box: 1,
    };
    setFlashcards([...flashcards, newCard]);
    setCardFront("");
    setCardBack("");
    setShowAddCard(false);
  };

  const deleteCard = (id: string) => {
    setFlashcards(flashcards.filter((c) => c.id !== id));
    if (studyCardIndex >= flashcards.length - 1 && studyCardIndex > 0) {
      setStudyCardIndex(studyCardIndex - 1);
    }
  };

  const reviewCard = (correct: boolean) => {
    if (flashcards.length === 0) return;
    const currentCard = flashcards[studyCardIndex];
    let nextBox = currentCard.box;
    if (correct) {
      nextBox = Math.min(5, currentCard.box + 1); // Promote up Leitner box
    } else {
      nextBox = 1; // Reset back to Box 1
    }
    
    const updatedCards = [...flashcards];
    updatedCards[studyCardIndex] = {
      ...currentCard,
      box: nextBox,
      lastReviewed: new Date().toLocaleTimeString("vi-VN"),
    };
    setFlashcards(updatedCards);
    setIsFlipped(false);
    
    if (studyCardIndex < flashcards.length - 1) {
      setTimeout(() => setStudyCardIndex(studyCardIndex + 1), 300);
    } else {
      setTimeout(() => setStudyCardIndex(0), 300);
    }
  };

  // 3. POMODORO TIMER CONTROL
  useEffect(() => {
    let intervalId: any = null;
    if (pomodoro.isActive && pomodoro.timeLeft > 0) {
      intervalId = setInterval(() => {
        setPomodoro((prev) => ({
          ...prev,
          timeLeft: prev.timeLeft - 1,
        }));
      }, 1000);
    } else if (pomodoro.isActive && pomodoro.timeLeft === 0) {
      let nextPhase = pomodoro.phase;
      let nextDuration = pomodoro.totalDuration;
      let cycles = pomodoro.completedCycles;

      if (pomodoro.phase === "focus") {
        cycles += 1;
        if (cycles % 4 === 0) {
          nextPhase = "long_break";
          nextDuration = 15 * 60;
        } else {
          nextPhase = "short_break";
          nextDuration = 5 * 60;
        }
      } else {
        nextPhase = "focus";
        nextDuration = 25 * 60;
      }

      setPomodoro({
        phase: nextPhase,
        totalDuration: nextDuration,
        timeLeft: nextDuration,
        isActive: true,
        completedCycles: cycles,
      });

      alert(`Hoàn thành chu kỳ! Bắt đầu: ${nextPhase === 'focus' ? 'Thời gian học' : 'Thời gian nghỉ'}`);
    }

    return () => clearInterval(intervalId);
  }, [pomodoro.isActive, pomodoro.timeLeft]);

  const toggleTimer = () => {
    setPomodoro((prev) => ({ ...prev, isActive: !prev.isActive }));
  };

  const resetTimer = () => {
    setPomodoro((prev) => ({
      ...prev,
      isActive: false,
      timeLeft: prev.totalDuration,
    }));
  };

  const changeTimerMode = (mode: 'focus' | 'short_break' | 'long_break') => {
    let dur = 25 * 60;
    if (mode === 'short_break') dur = 5 * 60;
    if (mode === 'long_break') dur = 15 * 60;

    setPomodoro({
      phase: mode,
      totalDuration: dur,
      timeLeft: dur,
      isActive: false,
      completedCycles: pomodoro.completedCycles,
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div id="school-interactive-toolkit-panel" className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-zinc-950 overflow-hidden select-none">
      
      {/* ==================== SCREEN SWITCHER NAVIGATION CAPSULES ==================== */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200/50 dark:border-zinc-805 p-2 shrink-0 flex gap-1 relative z-20 shadow-xs overflow-x-auto scrollbar-none">
        {isTeacher ? (
          // TEACHER NAV ITEMS
          <>
            {[
              { id: "draft-lecture", label: "Soạn Bài Giảng", icon: BookOpen, color: "text-orange-500 bg-orange-500/10" },
              { id: "draft-exam-ai", label: "Soạn Đề AI", icon: Sparkles, color: "text-indigo-500 bg-indigo-500/10" },
              { id: "review-scores", label: "Điểm Sĩ Tử", icon: BarChart3, color: "text-emerald-500 bg-emerald-500/10" }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isSelect = activeSubTool === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveSubTool(tab.id);
                    setViewingSubmission(null);
                  }}
                  className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-xl text-[10px] whitespace-nowrap font-semibold transition-all active:scale-95 cursor-pointer ${
                    isSelect 
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm"
                      : `${tab.color} text-zinc-700 dark:text-zinc-300`
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </>
        ) : (
          // STUDENT NAV ITEMS
          <>
            {[
              { id: "gpa", label: "Tính GPA", icon: GraduationCap, color: "text-emerald-500 bg-emerald-500/10" },
              { id: "student-lectures", label: "Bài Giảng", icon: BookOpen, color: "text-orange-500 bg-orange-500/10" },
              { id: "student-exams", label: "Đề Khảo Sát", icon: ClipboardList, color: "text-pink-500 bg-pink-500/10" },
              { id: "flashcards", label: "Thẻ Leitner", icon: BrainCircuit, color: "text-indigo-500 bg-indigo-500/10" },
              { id: "pomodoro", label: "Timer", icon: Clock, color: "text-rose-500 bg-rose-500/10" }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isSelect = activeSubTool === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveSubTool(tab.id);
                    setActiveTakingExam(null);
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-[10px] whitespace-nowrap font-bold transition-all active:scale-95 cursor-pointer ${
                    isSelect 
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm"
                      : `${tab.color} text-zinc-700 dark:text-zinc-300`
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* ==================== VIEW CONTENT SCROLLER AREA ==================== */}
      <div className="flex-1 overflow-y-auto px-4 py-3 pb-8 scrollbar-none relative">
        
        {/* INTERACTIVE QUIZ ACTIVE ROOM OVERLAY FOR STUDENTS */}
        {activeTakingExam && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-slate-50 dark:bg-zinc-950 z-30 p-4 flex flex-col justify-between scrollbar-none"
          >
            <div>
              {/* Exam head indicators */}
              <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800 pb-3 mb-4">
                <div>
                  <span className="text-[8px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 font-bold uppercase py-0.5 px-2 rounded-full font-mono">
                    {activeTakingExam.subject}
                  </span>
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white mt-1 max-w-[210px] line-clamp-1">
                    {activeTakingExam.title}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    if(confirm("Bạn có chắc muốn thoát phòng thi? Toàn bộ đáp án lựa chọn hiện tại sẽ bị xóa hoàn toàn.")) {
                      setActiveTakingExam(null);
                    }
                  }}
                  className="px-2.5 py-1 text-[10px] font-bold text-zinc-400 hover:text-rose-500 hover:bg-rose-500/5 rounded-lg active:scale-95 transition-all"
                >
                  Thoát
                </button>
              </div>

              {/* Progress counter pill */}
              <div className="flex items-center justify-between text-[10px] font-medium text-zinc-500 mb-3 font-mono">
                <span>CÂU HỎI {currentTakingIndex + 1} / {activeTakingExam.questions.length}</span>
                <span className="text-emerald-600 font-bold font-sans">Đang diễn ra</span>
              </div>

              {/* Central question layout */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-4 shadow-xs select-text">
                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100 leading-relaxed font-sans">
                  {activeTakingExam.questions[currentTakingIndex].text}
                </p>
              </div>

              {/* 4 multiple choice options buttons */}
              <div className="mt-4 space-y-2.5">
                {activeTakingExam.questions[currentTakingIndex].options.map((opt, oIdx) => {
                  const checkLabel = ["A", "B", "C", "D"][oIdx];
                  const isChecked = chosenAnswers[currentTakingIndex] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleOptionSelect(currentTakingIndex, oIdx)}
                      className={`w-full p-3.5 rounded-xl border text-left text-xs font-medium leading-relaxed transition-all flex items-start gap-3 active:scale-[0.99] cursor-pointer ${
                        isChecked
                          ? "bg-indigo-50 border-indigo-400 dark:bg-indigo-950/20 dark:border-indigo-600 text-indigo-750 dark:text-indigo-400 shadow-xs"
                          : "bg-white dark:bg-zinc-900 border-zinc-200/60 dark:border-zinc-850 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                        isChecked 
                          ? "bg-indigo-600 text-white" 
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
                      }`}>
                        {checkLabel}
                      </span>
                      <span className="flex-1 font-sans">{opt}</span>
                    </button>
                  );
                })}
              </div>

            </div>

            {/* Bottom quiz navigation bar */}
            <div className="border-t border-zinc-200/60 dark:border-zinc-800 pt-3 flex items-center justify-between shrink-0">
              <button
                disabled={currentTakingIndex === 0}
                onClick={() => setCurrentTakingIndex(currentTakingIndex - 1)}
                className="px-3 py-2 bg-zinc-200 hover:bg-zinc-250 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-[10px] font-bold rounded-xl disabled:opacity-30 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Trước
              </button>

              {currentTakingIndex < activeTakingExam.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentTakingIndex(currentTakingIndex + 1)}
                  className="px-3.5 py-2 bg-indigo-600 text-white text-[10px] font-bold rounded-xl active:scale-95 cursor-pointer flex items-center gap-1"
                >
                  Tiếp theo <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitExam}
                  className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-bold rounded-xl hover:bg-emerald-500 duration-150 active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 animate-bounce" /> Nộp Bài Thảo Khảo
                </button>
              )}
            </div>
          </motion.div>
        )}


        {/* ==================== SCREEN RENDERS BY PERSONA & TAB ID ==================== */}

        {/* I. TEACHER WORKSPACE MODULES */}

        {/* 1. SOẠN GIÁO ÁN / BÀI GIẢNG */}
        {activeSubTool === "draft-lecture" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            
            {/* Publish Form */}
            <form onSubmit={handlePublishLecture} className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 rounded-2xl p-4 space-y-3.5 shadow-xs">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-white pb-1.5 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1">
                <BookOpen className="w-4.5 h-4.5 text-orange-500 font-bold" /> Thêm Bài Giảng Chuyên Đề
              </h3>

              {lectureStatusMsg && (
                <div className="p-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] rounded-xl font-medium">
                  {lectureStatusMsg}
                </div>
              )}

              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2 space-y-1">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase pl-1 pl-0.5 block">Tiêu đề bài giảng</span>
                  <input
                    type="text"
                    value={lectureTitle}
                    onChange={(e) => setLectureTitle(e.target.value)}
                    placeholder="Ví dụ: Công thức lượng giác đại cương"
                    className="w-full text-xs px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase pl-1 block">Môn học</span>
                  <select
                    value={lectureSubject}
                    onChange={(e) => setLectureSubject(e.target.value)}
                    className="w-full text-xs px-2 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl text-zinc-850 dark:text-zinc-200"
                  >
                    <option value="Toán Học">Toán Học</option>
                    <option value="Vật Lý">Vật Lý</option>
                    <option value="Hóa Học">Hóa Học</option>
                    <option value="Tiếng Anh">Tiếng Anh</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-bold text-zinc-400 pl-0.5 uppercase block">Nội dung bài viết giảng dạy</span>
                <textarea
                  value={lectureContent}
                  onChange={(e) => setLectureContent(e.target.value)}
                  placeholder="Viết nội dung kiến thức, công thức toán lý hóa thâu tóm bẻ khóa tự học."
                  rows={4}
                  className="w-full text-xs px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 duration-150 cursor-pointer"
              >
                Đăng Giáo Án Lên Bảng Tin
              </button>
            </form>

            {/* List entry */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Bài giảng đã đăng ({lectures.length})</span>
              
              {lectures.length === 0 ? (
                <div className="p-6 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                  Chưa soạn bài giảng nào. Đăng tải bài giảng đầu tiên giúp sĩ tử tự ôn tập!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {lectures.map(l => (
                    <div key={l.id} className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 rounded-2xl space-y-2 relative shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-bold uppercase tracking-wider font-mono text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full">
                          {l.subject}
                        </span>
                        <button
                          onClick={() => handleDeleteLecture(l.id)}
                          className="text-zinc-400 hover:text-rose-500 active:scale-90 transition-all p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-850 dark:text-white">{l.title}</h4>
                        <p className="text-[9px] text-zinc-400 font-mono mt-0.5">Ngày đăng: {l.createdAt}</p>
                      </div>
                      <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-xl text-[10.5px] leading-relaxed text-zinc-650 dark:text-zinc-350 max-h-24 overflow-y-auto border border-zinc-100 dark:border-zinc-850 whitespace-pre-wrap select-text">
                        {l.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </motion.div>
        )}

        {/* 2. SOẠN ĐỀ KIỂM TRA BẰNG AI */}
        {activeSubTool === "draft-exam-ai" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            
            {/* Form Request AI builder */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 rounded-2xl p-4 space-y-3.5 shadow-xs">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-white pb-1.5 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 fill-current text-indigo-500" /> Tự Động Soạn Đề Luyện Bằng AI
              </h3>

              {aiStatusMsg && (
                <div className="p-3 bg-zinc-50 dark:bg-zinc-100/5 dark:bg-zinc-950 border border-indigo-200/30 dark:border-indigo-900/30 text-indigo-750 dark:text-indigo-400 text-[10px] rounded-xl font-medium leading-relaxed">
                  {aiStatusMsg}
                </div>
              )}

              <div className="space-y-1">
                <span className="text-[9px] font-bold text-zinc-400 pl-0.5 uppercase block">Chủ đề kiểm tra chi tiết</span>
                <input
                  type="text"
                  value={examTopic}
                  onChange={(e) => setExamTopic(e.target.value)}
                  placeholder="Ví dụ: Đạo hàm con lắc lò xo, Thì quá khứ đơn, Vô cơ..."
                  className="w-full text-xs px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-400 pl-0.5 block">Môn học</span>
                  <select
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    className="w-full text-xs px-2  py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl"
                  >
                    <option value="Toán Học">Toán Học</option>
                    <option value="Vật Lý">Vật Lý</option>
                    <option value="Hóa Học">Hóa Học</option>
                    <option value="Tiếng Anh">Tiếng Anh</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-400 pl-0.5 block">Độ khó</span>
                  <select
                    value={examDifficulty}
                    onChange={(e) => setExamDifficulty(e.target.value)}
                    className="w-full text-xs px-2 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl"
                  >
                    <option value="Dễ">Dễ</option>
                    <option value="Trung bình">Trung bình</option>
                    <option value="Khó">Khó</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-400 pl-0.5 block">Số câu hỏi</span>
                  <select
                    value={examCount}
                    onChange={(e) => setExamCount(Number(e.target.value))}
                    className="w-full text-xs px-2 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl"
                  >
                    <option value={3}>3 câu</option>
                    <option value={5}>5 câu</option>
                    <option value={8}>8 câu</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isGeneratingExam || !examTopic.trim()}
                onClick={handleGenerateExamAI}
                className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isGeneratingExam ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    Đang mài giũa đề thi câu hỏi...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-yellow-300" />
                    Biên Soạn Đề Trắc Nghiệm AI
                  </>
                )}
              </button>
            </div>

            {/* Preview Generated AI Exam panel */}
            {aiGeneratedExam && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl space-y-3.5"
              >
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Xem trước đề AI soạn</span>
                  <button
                    onClick={handlePublishExam}
                    className="px-3.5 py-1.5 bg-emerald-600 text-white leading-none rounded-lg text-[10px] font-bold active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Lưu & Phát Đề
                  </button>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-150">{aiGeneratedExam.title}</h4>
                  <p className="text-[9px] text-zinc-400 mt-1">Gồm có {aiGeneratedExam.questions.length} câu hỏi trắc nghiệm chất lượng.</p>
                </div>

                {/* Exam questions showcase */}
                <div className="space-y-2.5 max-h-56 overflow-y-auto scrollbar-none pr-1">
                  {aiGeneratedExam.questions.map((q, idx) => (
                    <div key={q.id} className="p-2.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-xl text-[10.5px] leading-relaxed">
                      <strong className="text-zinc-700 dark:text-zinc-300">Câu {idx + 1}: {q.text}</strong>
                      <div className="grid grid-cols-2 gap-1.5 mt-2 pl-2">
                        {q.options.map((opt, oIdx) => (
                          <span key={oIdx} className={`px-2 py-1 rounded bg-zinc-50 dark:bg-zinc-950 font-sans border border-zinc-100 dark:border-zinc-850 ${
                            oIdx === q.correctIndex ? "text-emerald-600 dark:text-emerald-400 font-bold border-emerald-550/30" : "text-zinc-450"
                          }`}>
                            {["A", "B", "C", "D"][oIdx]}. {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Exams list */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Kho đề trắc nghiệm hiện tại ({exams.length})</span>
              
              {exams.length === 0 ? (
                <div className="p-6 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                  Chưa có đề nào trên hệ thống. Sử dụng trình soạn thảo AI phía trên bẻ khóa phát hành bộ đề đầu tiên cho học sinh mẫu.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {exams.map(e => (
                    <div key={e.id} className="p-3.5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 rounded-2xl space-y-1 relative shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-bold uppercase tracking-wider font-mono text-indigo-500 bg-indigo-500/10 px-2.5 py-0.5 rounded-full">
                          {e.subject}
                        </span>
                        <button
                          onClick={() => handleDeleteExam(e.id)}
                          className="text-zinc-400 hover:text-rose-500 active:scale-90 transition-all p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="text-xs font-bold text-zinc-800 dark:text-white mt-1">{e.title}</h4>
                      <p className="text-[9px] text-zinc-400 font-mono">Đã giao • Ngày tạo: {e.createdAt} • {e.questions.length} câu</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </motion.div>
        )}

        {/* 3. THEO DÕI HỌC TRÌNH / ĐIỂM SĨ TỬ */}
        {activeSubTool === "review-scores" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            
            {/* If checking individual submission detail */}
            <AnimatePresence>
              {viewingSubmission && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-zinc-950 text-slate-100 border border-zinc-800 rounded-2xl p-4 space-y-4 shadow-xl z-20 sticky top-0"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span className="text-[9px] text-zinc-450 uppercase tracking-widest font-bold">Phiếu bài nộp đạt điểm</span>
                    <button
                      onClick={() => {
                        setViewingSubmission(null);
                        setFeedbackText("");
                      }}
                      className="px-2 py-0.5 hover:bg-zinc-800 rounded text-xs text-zinc-400 font-bold"
                    >
                      Đóng
                    </button>
                  </div>

                  <div className="text-xs">
                    <h4 className="font-bold text-indigo-400">{viewingSubmission.examTitle}</h4>
                    <p className="text-[10px] text-zinc-400 mt-0.5">Sĩ tử nộp bài: <strong className="text-white">{viewingSubmission.studentName}</strong> • {viewingSubmission.submittedAt}</p>
                  </div>

                  <div className="flex px-4 py-3 bg-zinc-900 rounded-xl items-center justify-between border border-zinc-800">
                    <span className="text-xs text-zinc-400 font-semibold font-sans">Điểm số thu được:</span>
                    <span className="text-xl font-black font-mono text-emerald-450">{viewingSubmission.score.toFixed(1)} / 10.0</span>
                  </div>

                  {/* Feedback Input field */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-zinc-400 pl-1 uppercase block flex items-center gap-1">
                      <Edit className="w-3 h-3 text-indigo-400" /> Nhập nhận xét / Đánh giá sư phạm
                    </label>
                    <textarea
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Em làm ổn nhưng cần chú trọng thêm lý giải sai số công thức..."
                      rows={2.5}
                      className="w-full text-xs px-3 py-2.5 bg-black border border-zinc-800 rounded-xl outline-none"
                    />
                  </div>

                  <button
                    onClick={() => handleSaveFeedback(viewingSubmission.id)}
                    className="w-full py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-500 duration-150 active:scale-95"
                  >
                    Gửi nhận xét phản hồi sĩ tử
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* List student actions */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Bài nộp từ Sỹ tử</span>
              
              {submissions.length === 0 ? (
                <div className="p-6 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                  Chưa có bài làm nào nộp lên. Hãy đăng nhập tài khoản học sinh mẫu để luyện đề bẻ khóa tri thức và nộp thử nghiệm!
                </div>
              ) : (
                <div className="space-y-2">
                  {submissions.map(sub => (
                    <div 
                      key={sub.id}
                      onClick={() => {
                        setViewingSubmission(sub);
                        setFeedbackText(sub.feedback || "");
                      }}
                      className="p-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 rounded-xl flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-850 duration-150 shadow-xs"
                    >
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-zinc-800 dark:text-white line-clamp-1 max-w-[190px]">{sub.examTitle}</h4>
                        <p className="text-[9.5px] text-zinc-500 mt-1">Sĩ tử: <strong>{sub.studentName}</strong> • {sub.submittedAt}</p>
                        {sub.feedback ? (
                          <span className="text-[8.5px] bg-indigo-50 text-indigo-650 dark:bg-indigo-950 dark:text-indigo-400 font-semibold px-2 py-0.5 rounded mt-1.5 inline-block">
                            Có nhận xét
                          </span>
                        ) : (
                          <span className="text-[8.5px] bg-amber-50 text-amber-650 dark:bg-amber-950 dark:text-amber-400 font-semibold px-2 py-0.5 rounded mt-1.5 inline-block animate-pulse">
                            Chưa nhận xét
                          </span>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <span className="block text-sm font-bold font-mono text-emerald-500">{sub.score.toFixed(1)}/10</span>
                        <span className="text-[8px] text-indigo-600 block underline mt-1">Sửa phiếu</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </motion.div>
        )}


        {/* II. STUDENT WORKSPACE MODULES */}

        {/* 4. STUDENT LECTURES BOARD */}
        {activeSubTool === "student-lectures" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Bài giảng của giáo viên ({lectures.length})</span>
            
            {lectures.length === 0 ? (
              <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center text-xs text-zinc-400 select-none">
                <BookOpen className="w-8 h-8 text-zinc-300 mx-auto animate-bounce mb-2" />
                Chưa nhận được bài giảng nào từ thầy cô liên kết!
              </div>
            ) : (
              <div className="space-y-3.5">
                {lectures.map(l => (
                  <div key={l.id} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-bold uppercase tracking-wider font-mono text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full">
                        {l.subject}
                      </span>
                      <span className="text-[9px] text-zinc-400 font-semibold">Tác giả: {l.teacherName}</span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-normal capitalize">{l.title}</h4>
                      <p className="text-[8.5px] text-zinc-450 mt-0.5 font-mono">Bản thảo bẻ khóa tri thức đăng tải lúc: {l.createdAt}</p>
                    </div>

                    <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-xl text-[10.5px] leading-relaxed text-zinc-650 dark:text-zinc-350 whitespace-pre-wrap select-text max-h-48 overflow-y-auto scrollbar-none">
                      {l.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* 5. STUDENT ASSIGNED EXAMS LIST */}
        {activeSubTool === "student-exams" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Bảng đề thi giao từ thầy cô ({exams.length})</span>
            
            {exams.length === 0 ? (
              <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center text-xs text-zinc-400 select-none">
                <ClipboardList className="w-8 h-8 text-zinc-300 mx-auto animate-bounce mb-2" />
                Chưa có đề thi trắc nghiệm nào phục vụ khảo sát!
              </div>
            ) : (
              <div className="space-y-3.5">
                {exams.map(e => {
                  // Find if there is a submission by currently logged student
                  const doneSub = submissions.find(s => s.examId === e.id && s.studentId === currentUser?.id);
                  return (
                    <div key={e.id} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-bold uppercase tracking-wider font-mono text-pink-500 bg-pink-500/10 px-2 py-0.5 rounded-full">
                          {e.subject}
                        </span>
                        
                        {doneSub ? (
                          <span className="text-[8.5px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-md">
                            Đã nộp bài
                          </span>
                        ) : (
                          <span className="text-[8.5px] bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400 font-bold px-2 py-0.5 rounded-md">
                            Chưa làm bài
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-normal">{e.title}</h4>
                        <p className="text-[8.5px] text-zinc-400 mt-1 font-mono">Bởi: {e.teacherName} • Quy mô: {e.questions.length} câu trắc nghiệm</p>
                      </div>

                      {doneSub ? (
                        <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-xl space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-650 dark:text-zinc-350">
                            <span>Điểm số giành được:</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono text-xs">{doneSub.score.toFixed(1)} / 10.0</span>
                          </div>
                          
                          {doneSub.feedback && (
                            <div className="border-t border-dashed border-zinc-200/40 pt-1.5 text-[9.5px] leading-relaxed text-indigo-600 dark:text-indigo-400 font-medium">
                              <strong>Dặn dò của Thầy:</strong> "{doneSub.feedback}"
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          onClick={() => handleStartExam(e)}
                          className="w-full py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 duration-100 cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" /> Vào Phòng Luyện Đề
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}


        {/* III. STANDARD ORIGINAL STUDENT ACADEMIC TOOLS VIEWS */}

        {/* 6. TÍNH GPA */}
        {activeSubTool === "gpa" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {/* GPA score banner card */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-650 rounded-3xl p-5 text-white shadow-md shadow-emerald-500/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-white/80 tracking-widest font-mono uppercase">Hồ sơ học tập</span>
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-white/25 text-white font-mono font-bold uppercase tracking-wider scale-90">
                    Tự động đồng bộ ⚡
                  </span>
                </div>
                <h4 className="text-2xl font-black font-mono mt-0.5 tracking-tight">{calculatedGPA().toFixed(2)}</h4>
                <p className="text-[10px] text-white/95 font-medium mt-1">Trợ Lý Điểm Trung Bình Tích Lũy</p>
              </div>
              <div className="p-3 bg-white/20 rounded-2xl border border-white/20 text-center min-w-[95px]">
                <span className="text-[9px] uppercase tracking-wider block font-bold text-emerald-100">Xếp Loại</span>
                <span className="text-sm font-bold block">
                  {calculatedGPA() >= 8.0 
                    ? 'Xuất Sắc (A)' 
                    : calculatedGPA() >= 6.5 
                      ? 'Khá (B)' 
                      : calculatedGPA() > 0 
                        ? 'Trung bình (C)' 
                        : 'Chưa nhận'}
                </span>
              </div>
            </div>

            {/* Automatic explanation */}
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-150/50 dark:border-emerald-900/30 rounded-2xl p-3.5 space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400">
                <Sparkles className="w-4 h-4 fill-current text-amber-500 animate-pulse" />
                <span className="text-xs font-bold font-sans">Điểm số tự động cập nhật từ các bài thi</span>
              </div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                Hệ thống đang tự động thu giữ điểm số đạt được từ các đề luyện do GV giao hoặc tự luyện trong tab <strong>Đề Khảo Sát</strong> để tổng hợp điểm GPA tức thời.
              </p>
            </div>

            {/* List entries */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-405 uppercase tracking-widest pl-1 block">Bảng điểm tự động</span>
              
              {autoGpaSubjects.length === 0 ? (
                <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center">
                  <p className="text-[11px] text-zinc-400 font-medium font-sans">Bạn chưa tham gia hay hoàn thành đề thi nào.</p>
                  <p className="text-[10px] text-zinc-450 mt-1 leading-relaxed font-sans">
                    Hãy chuyển dịch sang mục <strong>Đề Khảo Sát</strong> kế bên để tiến hành bẻ khóa luyện đề. Điểm kiểm tra thật sẽ ngay lập tức được thu nhập và lưu giữ cộng dồn tại đây!
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {autoGpaSubjects.map((sub) => (
                    <div 
                      key={sub.id}
                      className="p-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between shadow-xs transition-colors hover:bg-zinc-90/[0.01] dark:hover:bg-zinc-850"
                    >
                      <div className="text-left flex items-start gap-2.5">
                        <div className="p-1 px-1.5 mt-0.5 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 text-[8px] font-bold font-sans tracking-wide uppercase">
                          {sub.subjectName}
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-zinc-850 dark:text-white line-clamp-1 max-w-[170px] leading-snug">{sub.name}</h5>
                          <p className="text-[9px] font-mono text-zinc-400 flex items-center gap-1 mt-0.5">
                            <span>Hệ số học: {sub.credits}</span>
                            <span>•</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-sans">Đã đồng bộ</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-xs font-bold font-mono px-2.5 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/10 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-900/40 font-bold">
                          {sub.score.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* 7. LEITNER THẺ NHỚ */}
        {activeSubTool === "flashcards" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none">
                Thẻ nhớ học tập: {flashcards.length} thẻ
              </span>
              <button
                onClick={() => setShowAddCard(!showAddCard)}
                className="px-2.5 py-1.5 bg-indigo-600 text-white leading-none rounded-xl text-[10px] font-sans font-bold active:scale-95 transition-all flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Tạo thẻ mới
              </button>
            </div>

            <AnimatePresence>
              {showAddCard && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3 overflow-hidden shadow-xs"
                >
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1 border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
                    <BrainCircuit className="w-4.5 h-4.5 text-indigo-500" /> Tạo Thẻ Leitner Mới
                  </h4>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-1">Chủ đề</span>
                    <select 
                      value={cardSubject}
                      onChange={(e) => setCardSubject(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-850 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-850 rounded-xl px-2 py-1 text-xs"
                    >
                      <option value="Toán Học">Toán Học</option>
                      <option value="Vật Lý">Vật Lý</option>
                      <option value="Hóa Học">Hóa Học</option>
                      <option value="Tiếng Anh">Tiếng Anh</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-1">Mặt trước (Câu hỏi)</span>
                    <input
                      type="text"
                      value={cardFront}
                      onChange={(e) => setCardFront(e.target.value)}
                      placeholder="Công thức Định luật Ohm?"
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase font-bold block mb-1">Mặt sau (Cách nhớ)</span>
                    <textarea
                      value={cardBack}
                      onChange={(e) => setCardBack(e.target.value)}
                      placeholder="I = U / R."
                      rows={2}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-white"
                    />
                  </div>
                  <button
                    onClick={addNewCard}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold duration-150 cursor-pointer"
                  >
                    Ghi Nhận Thẻ Nhớ
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {flashcards.length === 0 ? (
              <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-250 dark:border-zinc-850 rounded-3xl text-center select-none shadow-xs">
                <BrainCircuit className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mx-auto animate-bounce mb-3" />
                <p className="text-xs text-zinc-700 dark:text-zinc-300 font-bold">Chưa Có Thẻ Ghi Nhớ Nào</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="cursor-pointer relative h-[190px] w-full rounded-2xl text-center flex flex-col justify-between p-5 overflow-hidden border border-zinc-200 dark:border-zinc-850 shadow-md transform active:scale-101 hover:shadow-lg transition-all"
                  style={{
                    background: isFlipped 
                      ? "linear-gradient(135deg, #4f46e5, #3730a3)" 
                      : isDarkMode 
                        ? "rgb(24, 24, 27)" 
                        : "white"
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] uppercase tracking-wider px-2.5 py-1 rounded-full font-bold font-sans ${
                      isFlipped ? "bg-white/10 text-white" : "bg-indigo-50 text-indigo-650 dark:bg-indigo-100/10 dark:text-indigo-400"
                    }`}>
                      {flashcards[studyCardIndex].subject}
                    </span>
                    <span className={`text-[9px] uppercase tracking-wider flex items-center gap-1 font-bold font-mono ${
                      isFlipped ? "text-slate-200" : "text-zinc-400"
                    }`}>
                      <Zap className="w-3.5 h-3.5 text-yellow-500 animate-bounce" /> Leitner Hộp: {flashcards[studyCardIndex].box}/5
                    </span>
                  </div>

                  <div className="my-auto px-4 select-text">
                    <h3 className={`text-base font-bold font-sans tracking-tight leading-snug break-words ${
                      isFlipped ? "text-white" : "text-zinc-900 dark:text-white"
                    }`}>
                      {isFlipped ? flashcards[studyCardIndex].back : flashcards[studyCardIndex].front}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between border-t border-dashed border-zinc-200/20 pt-2 text-[9px] text-zinc-400">
                    <span>Thẻ {studyCardIndex + 1} của {flashcards.length}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCard(flashcards[studyCardIndex].id);
                      }}
                      className="text-zinc-400 hover:text-rose-500 active:scale-90"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isFlipped && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => reviewCard(false)}
                      className="py-2 px-4 rounded-xl text-xs font-semibold leading-none border border-rose-500 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-center cursor-pointer active:scale-95 duration-150"
                    >
                      Sai : Hộp 1
                    </button>
                    <button
                      onClick={() => reviewCard(true)}
                      className="py-2 px-4 rounded-xl text-xs font-semibold leading-none bg-indigo-600 text-white text-center cursor-pointer active:scale-95 duration-150 shadow-sm"
                    >
                      Đúng : Lên Hộp
                    </button>
                  </div>
                )}

                <div className="flex justify-between items-center px-1">
                  <button
                    disabled={studyCardIndex === 0}
                    onClick={() => {
                      setStudyCardIndex(studyCardIndex - 1);
                      setIsFlipped(false);
                    }}
                    className="px-3.5 py-1.5 bg-zinc-250 dark:bg-zinc-800 text-zinc-750 dark:text-zinc-300 rounded-xl text-[10px] font-bold active:scale-95 disabled:opacity-50 duration-150 cursor-pointer"
                  >
                    Trước
                  </button>
                  <button
                    disabled={studyCardIndex >= flashcards.length - 1}
                    onClick={() => {
                      setStudyCardIndex(studyCardIndex + 1);
                      setIsFlipped(false);
                    }}
                    className="px-3.5 py-1.5 bg-zinc-250 dark:bg-zinc-800 text-zinc-750 dark:text-zinc-300 rounded-xl text-[10px] font-bold active:scale-95 disabled:opacity-50 duration-150 cursor-pointer"
                  >
                    Sau
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* 8. POMODORO */}
        {activeSubTool === "pomodoro" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5 text-center flex flex-col items-center">
            <div className="flex gap-2.5 bg-zinc-200/50 dark:bg-zinc-900/60 p-1 rounded-2xl max-w-xs mx-auto">
              {[
                { id: "focus", label: "Tập trung" },
                { id: "short_break", label: "Nghỉ ngắn" },
                { id: "long_break", label: "Nghỉ dài" }
              ].map((phaseItem) => {
                const isMatch = pomodoro.phase === phaseItem.id;
                return (
                  <button
                    key={phaseItem.id}
                    onClick={() => changeTimerMode(phaseItem.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-[9px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                      isMatch 
                        ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm" 
                        : "text-zinc-500"
                    }`}
                  >
                    {phaseItem.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-48 h-48 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-850 flex items-center justify-center shadow-md select-none mt-2">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle cx="96" cy="96" r="85" className="fill-none stroke-zinc-150 dark:stroke-zinc-850" strokeWidth="6" />
                <circle
                  cx="96" cy="96" r="85" className="fill-none stroke-rose-500" strokeWidth="6" strokeDasharray="534"
                  strokeDashoffset={534 - (534 * pomodoro.timeLeft) / pomodoro.totalDuration}
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                  strokeLinecap="round"
                />
              </svg>

              <div className="space-y-1 relative z-10">
                <span className="text-3xl font-black font-mono tracking-tighter text-zinc-850 dark:text-white">
                  {formatTime(pomodoro.timeLeft)}
                </span>
                <span className={`block text-[8px] uppercase tracking-widest font-bold ${
                  pomodoro.phase === "focus" 
                    ? "text-rose-500" 
                    : "text-yellow-500"
                }`}>
                  {pomodoro.phase === "focus" ? "HỌC TẬP" : "NGHỈ XẢ HƠI"}
                </span>
              </div>
            </div>

            <div className="flex gap-4 items-center justify-center select-none pt-2">
              <button
                onClick={resetTimer}
                className="p-3 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-300 hover:bg-zinc-300 active:scale-90 transition-all font-sans cursor-pointer h-11 w-11 flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              
              <button
                onClick={toggleTimer}
                className={`p-4 rounded-full text-white active:scale-95 transition-all shadow-md cursor-pointer ${
                  pomodoro.isActive 
                    ? "bg-zinc-800 dark:bg-white dark:text-zinc-950" 
                    : "bg-rose-600"
                }`}
              >
                {pomodoro.isActive ? (
                  <Pause className="w-5.5 h-5.5" />
                ) : (
                  <Play className="w-5.5 h-5.5 fill-current" />
                )}
              </button>
            </div>

            <div className="p-3 bg-white/40 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850/60 rounded-2xl max-w-xs text-xs font-medium font-sans flex items-center gap-2 mt-4 text-zinc-500 shadow-xs">
              <Award className="w-4.5 h-4.5 text-yellow-500 shrink-0" />
              <span>Chu kỳ hôm nay: <strong>{pomodoro.completedCycles}</strong> hoàn tất.</span>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
