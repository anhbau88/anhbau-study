import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, Plus, Search, Shield, Globe, Lock, ArrowLeft, 
  Send, Sparkles, BookOpen, ClipboardList, ThumbsUp, MessageSquare, 
  Copy, Check, UserPlus, LogOut, Trash2, Calendar, HelpCircle, GraduationCap, AlertCircle, RefreshCw
} from "lucide-react";
import { Classroom, UserProfile, Lecture, Exam, Submission, ExamQuestion } from "../../types";

interface ClassPost {
  id: string;
  classId: string;
  authorId: string;
  authorName: string;
  authorRole: "teacher" | "student";
  content: string;
  createdAt: string;
  likes: number;
  likedBy?: string[]; // IDs of users who liked
}

interface ClassesTabProps {
  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  classes: Classroom[];
  setClasses: React.Dispatch<React.SetStateAction<Classroom[]>>;
  lectures: Lecture[];
  setLectures: React.Dispatch<React.SetStateAction<Lecture[]>>;
  exams: Exam[];
  setExams: React.Dispatch<React.SetStateAction<Exam[]>>;
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
  isDarkMode: boolean;
}

export default function ClassesTab({
  currentUser,
  allUsers,
  classes,
  setClasses,
  lectures,
  setLectures,
  exams,
  setExams,
  submissions,
  setSubmissions,
  isDarkMode
}: ClassesTabProps) {
  
  const isTeacher = currentUser?.role === "teacher";

  // Active sub-views inside the tab
  // "list" | "create" | "detail"
  const [viewState, setViewState] = useState<"list" | "create" | "detail">("list");
  const [selectedClass, setSelectedClass] = useState<Classroom | null>(null);
  const [classTab, setClassTab] = useState<"feed" | "lectures" | "exams" | "members">("feed");

  // Filter state for overall listing
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("all");
  const [selectedAgeFilter, setSelectedAgeFilter] = useState("all");

  // Create class form state
  const [className, setClassName] = useState("");
  const [classDesc, setClassDesc] = useState("");
  const [classSubject, setClassSubject] = useState("Toán Học");
  const [classAgeGroup, setClassAgeGroup] = useState("Mọi lứa tuổi");
  const [classIsPrivate, setClassIsPrivate] = useState(false);
  const [formErrorMsg, setFormErrorMsg] = useState("");

  // Join class form state
  const [joinCode, setJoinCode] = useState("");
  const [joinStatusMsg, setJoinStatusMsg] = useState("");

  // Discussion state
  const [allPosts, setAllPosts] = useState<ClassPost[]>(() => {
    const saved = localStorage.getItem("anhbau_class_posts");
    return saved ? JSON.parse(saved) : [];
  });
  const [newPostText, setNewPostText] = useState("");

  // Classroom lectures inside details view
  const [lectureTitle, setLectureTitle] = useState("");
  const [lectureContent, setLectureContent] = useState("");
  const [lectureStatus, setLectureStatus] = useState("");

  // Classroom AI exams builder state inside details view
  const [examTopic, setExamTopic] = useState("");
  const [examDifficulty, setExamDifficulty] = useState("Trung bình");
  const [examCount, setExamCount] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewExam, setPreviewExam] = useState<Exam | null>(null);
  const [examBuilderMsg, setExamBuilderMsg] = useState("");

  // Taking active quiz state
  const [activeQuiz, setActiveQuiz] = useState<Exam | null>(null);
  const [chosenAnswers, setChosenAnswers] = useState<Record<number, number>>({});
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);

  // Copy state helper
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Autosave posts
  useEffect(() => {
    localStorage.setItem("anhbau_class_posts", JSON.stringify(allPosts));
  }, [allPosts]);

  // Copy code utility
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Helper arrays
  const subjectList = [
    "Toán Học",
    "Ngữ Văn",
    "Tiếng Anh",
    "Vật Lý",
    "Hóa Học",
    "Sinh Học",
    "Lịch Sử",
    "Địa Lý",
    "Tin Học",
    "Công Nghệ",
    "Khoa Học Tự Nhiên",
    "Lịch Sử và Địa Lý",
    "Giáo Dục Kinh Tế và Pháp Luật",
    "Giáo Dục Công Dân",
    "Giáo Dục Quốc Phòng và An Ninh",
    "Hoạt Động Trải Nghiệm",
    "Âm Nhạc",
    "Mỹ Thuật"
  ];
  const ageGroupList = [
    "Mầm non - Tiểu học",
    "Trung học cơ sở (THCS)",
    "Trung học phổ thông (THPT) - Ôn thi Đại học",
    "Đại học",
    "Mọi lứa tuổi"
  ];

  // Create unique classroom code
  const generateClassroomCode = (subj: string) => {
    const prefix = subj.substring(0, 3).toUpperCase();
    const rNum = Math.floor(100 + Math.random() * 900); // 3 random digits
    return `${prefix}-${rNum}`;
  };

  // Handle Class Creation (Limit to max 5 classes matching current teacherID)
  const handleCreateClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrorMsg("");

    if (!currentUser) return;

    // Filter classes owned by this teacher
    const myClasses = classes.filter(c => c.teacherId === currentUser.id);
    if (myClasses.length >= 5) {
      setFormErrorMsg("❌ Bạn đã đạt giới hạn tối đa 5 lớp học theo quy định của giáo viên!");
      return;
    }

    if (!className.trim() || !classDesc.trim()) {
      setFormErrorMsg("❌ Vui lòng điền đầy đủ tên lớp và nội dung mô tả giới thiệu.");
      return;
    }

    const newClass: Classroom = {
      id: `class-${Date.now()}`,
      name: className.trim(),
      description: classDesc.trim(),
      code: generateClassroomCode(classSubject),
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      isPrivate: classIsPrivate,
      memberIds: [],
      createdAt: new Date().toLocaleDateString("vi-VN"),
      subject: classSubject,
      ageGroup: classAgeGroup
    };

    const updated = [newClass, ...classes];
    setClasses(updated);
    localStorage.setItem("anhbau_classes", JSON.stringify(updated));

    // Reset Form
    setClassName("");
    setClassDesc("");
    setClassIsPrivate(false);
    setSelectedClass(newClass);
    setViewState("detail");
    setClassTab("feed");
  };

  // Student join class logic
  const handleJoinClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinStatusMsg("");

    if (!currentUser || currentUser.role !== "student") return;
    const cleanCode = joinCode.trim().toUpperCase();
    if (!cleanCode) {
      setJoinStatusMsg("❌ Vui lòng nhập mã lớp học gồm 7 ký tự.");
      return;
    }

    // Find class with matching code
    const targetClassIndex = classes.findIndex(c => c.code.toUpperCase() === cleanCode);
    if (targetClassIndex === -1) {
      setJoinStatusMsg("❌ Không tìm thấy lớp học ứng với mã được cung cấp.");
      return;
    }

    const targetClass = classes[targetClassIndex];

    // Check if student joined already
    if (targetClass.memberIds.includes(currentUser.id)) {
      setJoinStatusMsg("🤔 Bạn đã là sỹ tử tham gia lớp học này rồi.");
      return;
    }

    // Join class
    const updatedClasses = [...classes];
    updatedClasses[targetClassIndex] = {
      ...targetClass,
      memberIds: [...targetClass.memberIds, currentUser.id]
    };

    setClasses(updatedClasses);
    localStorage.setItem("anhbau_classes", JSON.stringify(updatedClasses));

    setJoinCode("");
    setJoinStatusMsg(`🎉 Tuyệt vời! Bạn đã bẻ khóa gia nhập thành công vào: "${targetClass.name}"`);
    setTimeout(() => setJoinStatusMsg(""), 3500);
  };

  // Leave Class (for Student) or Delete Class (for Teacher)
  const handleLeaveOrDeleteClass = (room: Classroom) => {
    if (!currentUser) return;

    if (isTeacher) {
      if (confirm(`⚠️ Bạn có chắc chắn muốn xóa vĩnh viễn lớp "${room.name}"? Thao tác này không thể hoàn tác.`)) {
        // Remove class
        const remaining = classes.filter(c => c.id !== room.id);
        setClasses(remaining);
        localStorage.setItem("anhbau_classes", JSON.stringify(remaining));

        // Clean lectures and exams linked to it
        setLectures(prev => prev.filter(l => l.classId !== room.id));
        setExams(prev => prev.filter(e => e.classId !== room.id));

        setViewState("list");
        setSelectedClass(null);
      }
    } else {
      if (confirm(`Bạn muốn rời khỏi lớp học "${room.name}"?`)) {
        const updated = classes.map(c => {
          if (c.id === room.id) {
            return {
              ...c,
              memberIds: c.memberIds.filter(id => id !== currentUser.id)
            };
          }
          return c;
        });
        setClasses(updated);
        localStorage.setItem("anhbau_classes", JSON.stringify(updated));
        setViewState("list");
        setSelectedClass(null);
      }
    }
  };

  // Add Discussion Feed Post
  const handlePostDiscussionMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() || !selectedClass || !currentUser) return;

    const newPost: ClassPost = {
      id: `post-${Date.now()}`,
      classId: selectedClass.id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      content: newPostText.trim(),
      createdAt: new Date().toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }),
      likes: 0,
      likedBy: []
    };

    setAllPosts([newPost, ...allPosts]);
    setNewPostText("");
  };

  // Like discussion post
  const handleLikePost = (postId: string) => {
    if (!currentUser) return;
    setAllPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const likedList = p.likedBy || [];
        const hasLiked = likedList.includes(currentUser.id);
        const nextLikedBy = hasLiked 
          ? likedList.filter(id => id !== currentUser.id) 
          : [...likedList, currentUser.id];
        return {
          ...p,
          likedBy: nextLikedBy,
          likes: nextLikedBy.length
        };
      }
      return p;
    }));
  };

  // Delete message post
  const handleDeletePost = (postId: string) => {
    if (confirm("Xóa thảo luận này?")) {
      setAllPosts(prev => prev.filter(p => p.id !== postId));
    }
  };

  // Add Classroom Lecture directly
  const handleCreateLecture = (e: React.FormEvent) => {
    e.preventDefault();
    setLectureStatus("");
    if (!selectedClass || !currentUser) return;

    if (!lectureTitle.trim() || !lectureContent.trim()) {
      setLectureStatus("❌ Vui lòng điền đủ tiêu đề và văn bản bài giảng.");
      return;
    }

    const newLecture: Lecture = {
      id: `lec-${Date.now()}`,
      title: lectureTitle.trim(),
      content: lectureContent.trim(),
      subject: selectedClass.subject,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      createdAt: new Date().toLocaleDateString("vi-VN"),
      classId: selectedClass.id
    };

    const updatedL = [newLecture, ...lectures];
    setLectures(updatedL);
    localStorage.setItem("anhbau_lectures", JSON.stringify(updatedL));

    setLectureTitle("");
    setLectureContent("");
    setLectureStatus("✅ Xuất bản bài học thành công lên bảng vàng!");
    setTimeout(() => setLectureStatus(""), 2500);
  };

  // Generate Exam by AI specifically inside the classroom
  const handleGenerateExamAI = async () => {
    if (!examTopic.trim() || !selectedClass || !currentUser) {
      setExamBuilderMsg("❌ Vui lòng điền chủ đề để kích hoạt trí tuệ Gemini.");
      return;
    }

    setIsGenerating(true);
    setExamBuilderMsg("");
    setPreviewExam(null);

    try {
      const res = await fetch("/api/generate-exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: examTopic.trim(),
          subject: selectedClass.subject,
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
        title: data.title || `Khảo sát trắc nghiệm ${selectedClass.subject}`,
        subject: selectedClass.subject,
        topic: examTopic.trim(),
        questions: data.questions || [],
        teacherId: currentUser.id,
        teacherName: currentUser.name,
        createdAt: new Date().toLocaleDateString("vi-VN"),
        classId: selectedClass.id
      };

      setPreviewExam(loadedExam);
      setExamBuilderMsg("✨ Đã đúc kết đề thi trắc nghiệm thành công từ AI!");
    } catch (err: any) {
      console.error(err);
      setExamBuilderMsg("❌ Gọi dịch vụ AI lỗi. Bạn vui lòng tạo lại đề sau.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublishClassroomExam = () => {
    if (!previewExam) return;
    const updated = [previewExam, ...exams];
    setExams(updated);
    localStorage.setItem("anhbau_exams", JSON.stringify(updated));

    setPreviewExam(null);
    setExamTopic("");
    setExamBuilderMsg("🚀 Đã chính thức giao đề trắc nghiệm thành công lên phòng học!");
    setTimeout(() => setExamBuilderMsg(""), 3000);
  };

  // Active quiz submission inside class
  const handleOptionSelect = (qIdx: number, optIdx: number) => {
    setChosenAnswers({
      ...chosenAnswers,
      [qIdx]: optIdx
    });
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz || !currentUser) return;

    const totalQuestions = activeQuiz.questions.length;
    let correctCount = 0;
    const answersArray: number[] = [];

    for (let i = 0; i < totalQuestions; i++) {
      const selected = chosenAnswers[i];
      answersArray.push(typeof selected === "number" ? selected : -1);
      if (selected === activeQuiz.questions[i].correctIndex) {
        correctCount++;
      }
    }

    const calculatedScore = (correctCount / totalQuestions) * 10;

    const newSubmission: Submission = {
      id: `sub-${Date.now()}`,
      examId: activeQuiz.id,
      examTitle: activeQuiz.title,
      studentId: currentUser.id,
      studentName: currentUser.name,
      answers: answersArray,
      score: calculatedScore,
      submittedAt: new Date().toLocaleDateString("vi-VN")
    };

    const updated = [newSubmission, ...submissions];
    setSubmissions(updated);
    localStorage.setItem("anhbau_submissions", JSON.stringify(updated));

    setActiveQuiz(null);
    alert(`🎉 Chúc mừng bạn đã nộp bài thành công! Số câu đúng: ${correctCount}/${totalQuestions}. Điểm thi quy đổi: ${calculatedScore.toFixed(1)}/10.0`);
  };

  // Filtering calculations
  const filteredClasses = classes.filter(room => {
    // Check search query matching name or code or teacher
    const matchesSearch = 
      room.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      room.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.teacherName.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Filters
    const matchesSubject = selectedSubjectFilter === "all" || room.subject === selectedSubjectFilter;
    const matchesAge = selectedAgeFilter === "all" || room.ageGroup === selectedAgeFilter;

    return matchesSearch && matchesSubject && matchesAge;
  });

  // Segregate student lists
  const myJoinedClasses = filteredClasses.filter(c => currentUser && c.memberIds.includes(currentUser.id));
  const otherPublicClasses = filteredClasses.filter(c => currentUser && c.teacherId !== currentUser.id && !c.memberIds.includes(currentUser.id) && !c.isPrivate);
  const myTeacherClasses = filteredClasses.filter(c => currentUser && c.teacherId === currentUser.id);

  // Check if current user has joined or can view the details of a classroom
  const canAccessClass = (room: Classroom) => {
    if (!currentUser) return false;
    if (room.teacherId === currentUser.id) return true; // Teacher owner
    if (!room.isPrivate) return true; // Public access allowed!
    return room.memberIds.includes(currentUser.id); // Check if joined private room
  };

  return (
    <div id="classes-tab-root" className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-zinc-950 overflow-hidden select-none relative">
      
      {/* HEADER BAR */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200/50 dark:border-zinc-850 p-3.5 shrink-0 flex items-center justify-between shadow-xs">
        {viewState !== "list" ? (
          <button 
            onClick={() => {
              setViewState("list");
              setSelectedClass(null);
              setActiveQuiz(null);
              setPreviewExam(null);
            }}
            className="flex items-center gap-1 text-[10px] font-bold text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Quay Lại
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <Users className="w-5 h-5 text-indigo-500 font-extrabold" />
            <h2 className="text-xs font-black text-zinc-900 dark:text-white tracking-tight">MẠNG LỚP HỌC 100%</h2>
          </div>
        )}

        {viewState === "list" && isTeacher && (
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full">
              {classes.filter(c => c.teacherId === currentUser?.id).length} / 5 lớp
            </span>
            <button
              onClick={() => {
                setFormErrorMsg("");
                setViewState("create");
              }}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold flex items-center gap-1 active:scale-95 duration-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tạo Lớp
            </button>
          </div>
        )}
      </div>

      {/* VIEWPORT AREA */}
      <div className="flex-1 overflow-y-auto px-4 py-3 pb-20 scrollbar-none">
        <AnimatePresence mode="wait">
          
          {/* ==================== VIEW 1. CLASSROOM LISTS ==================== */}
          {viewState === "list" && (
            <motion.div 
              key="list-view"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
            >
              {/* STUDENT JOIN COMPONENT */}
              {!isTeacher && (
                <div className="bg-white dark:bg-zinc-900 border border-indigo-150 dark:border-zinc-850 p-4 rounded-2xl shadow-xs space-y-3">
                  <h3 className="text-xs font-extrabold text-zinc-850 dark:text-white flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-indigo-500" /> Gia nhập lớp sỹ tử mới
                  </h3>

                  {joinStatusMsg && (
                    <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[10px] rounded-xl font-medium leading-relaxed">
                      {joinStatusMsg}
                    </div>
                  )}

                  <form onSubmit={handleJoinClassroom} className="flex gap-2">
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      placeholder="Mã số lớp học... VD: Toá-302"
                      className="flex-1 text-xs px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none uppercase font-mono tracking-widest text-center"
                    />
                    <button
                      type="submit"
                      className="px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-xl active:scale-95 duration-100 shrink-0 cursor-pointer"
                    >
                      Bắt Đầu Học
                    </button>
                  </form>
                </div>
              )}

              {/* SEARCH & FILTERS CONTROLS */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 rounded-2xl p-3.5 space-y-3 shadow-xs">
                {/* Search text input */}
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên lớp, mã lớp hoặc Giáo viên..."
                    className="w-full text-xs pl-8.5 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                  />
                  <Search className="w-4 h-4 text-zinc-400 absolute left-2.5 top-2.5" />
                </div>

                {/* Dropdowns */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[8px] font-bold text-zinc-400 uppercase pl-0.5 block mb-1">Môn Học</span>
                    <select
                      value={selectedSubjectFilter}
                      onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                      className="w-full text-xs px-2 py-1.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl text-zinc-700 dark:text-zinc-300"
                    >
                      <option value="all">Tất cả môn học</option>
                      {subjectList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div>
                    <span className="text-[8px] font-bold text-zinc-400 uppercase pl-0.5 block mb-1">Cấp học / Lứa tuổi</span>
                    <select
                      value={selectedAgeFilter}
                      onChange={(e) => setSelectedAgeFilter(e.target.value)}
                      className="w-full text-xs px-2 py-1.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl text-zinc-700 dark:text-zinc-300"
                    >
                      <option value="all">Mọi lứa tuổi</option>
                      {ageGroupList.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>
              </div>


              {/* -------------------- RENDERING FOR TEACHER -------------------- */}
              {isTeacher && (
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Lớp học do tôi giảng dạy ({myTeacherClasses.length})</span>
                  
                  {myTeacherClasses.length === 0 ? (
                    <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center text-xs text-zinc-400">
                      Hãy tạo lớp học đầu tiên ngay để chia sẻ bài giảng, khảo sát trắc nghiệm với sỹ tử của mình. <br />
                      <strong className="text-zinc-550 block mt-2 text-[10px]">Tối đa được phép bẻ khóa tối đa 5 lớp riêng biệt!</strong>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {myTeacherClasses.map(room => (
                        <div
                          key={room.id}
                          onClick={() => {
                            setSelectedClass(room);
                            setViewState("detail");
                            setClassTab("feed");
                          }}
                          className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 rounded-2xl p-4 shadow-xs hover:border-indigo-400 duration-150 cursor-pointer space-y-2 relative"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-bold uppercase tracking-wider font-mono text-cyan-500 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                              {room.subject}
                            </span>
                            
                            <div className="flex items-center gap-1">
                              {room.isPrivate ? (
                                <span className="text-[8px] bg-amber-500/10 text-amber-650 px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold">
                                  <Lock className="w-2.5 h-2.5" /> Riêng tư
                                </span>
                              ) : (
                                <span className="text-[8px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold">
                                  <Globe className="w-2.5 h-2.5" /> Cộng đồng
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <h4 className="text-xs font-extrabold text-zinc-900 dark:text-white">{room.name}</h4>
                            <p className="text-[10px] text-zinc-500 mt-1 line-clamp-2 leading-relaxed">{room.description}</p>
                          </div>

                          <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-850 pt-2 text-[10px] font-medium text-zinc-400">
                            <span>Sĩ tử: <strong>{room.memberIds.length} học sinh</strong></span>
                            <span className="font-mono text-xs text-indigo-600 font-bold bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-0.5 rounded-lg">
                              MÃ: {room.code}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* -------------------- RENDERING FOR STUDENT -------------------- */}
              {!isTeacher && (
                <div className="space-y-5">
                  
                  {/* Lớp của tôi */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Lớp học tôi tham gia ({myJoinedClasses.length})</span>
                    
                    {myJoinedClasses.length === 0 ? (
                      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                        Chưa gia nhập lớp học nào. Nhập mã lớp phía trên hoặc khám phá các danh sách lớp học cộng đồng bên dưới!
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {myJoinedClasses.map(room => (
                          <div
                            key={room.id}
                            onClick={() => {
                              setSelectedClass(room);
                              setViewState("detail");
                              setClassTab("feed");
                            }}
                            className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 rounded-2xl p-4 shadow-xs hover:border-indigo-400 duration-150 cursor-pointer space-y-2 relative"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-bold uppercase tracking-wider font-mono text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                                {room.subject}
                              </span>
                              
                              <span className="text-[8px] bg-indigo-500/10 text-indigo-650 px-1.5 py-0.5 rounded font-bold">
                                Đã gia nhập
                              </span>
                            </div>

                            <div>
                              <h4 className="text-xs font-extrabold text-zinc-900 dark:text-white">{room.name}</h4>
                              <p className="text-[10px] text-zinc-500 mt-1 mr-4">GV: <strong>{room.teacherName}</strong> • {room.ageGroup}</p>
                            </div>

                            <p className="text-[10.5px] text-zinc-650 dark:text-zinc-350 line-clamp-1 italic">{room.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Lớp cộng đồng */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1 block">Khám phá Cộng đồng lớp học mở ({otherPublicClasses.length})</span>
                    
                    {otherPublicClasses.length === 0 ? (
                      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl text-center text-xs text-zinc-400">
                        Không còn lớp học cộng đồng chưa gia nhập đáp ứng bộ lọc.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {otherPublicClasses.map(room => (
                          <div
                            key={room.id}
                            onClick={() => {
                              setSelectedClass(room);
                              setViewState("detail");
                              setClassTab("feed");
                            }}
                            className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 rounded-2xl p-4 shadow-xs hover:border-cyan-400 duration-150 cursor-pointer space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-bold uppercase tracking-wider font-mono text-cyan-500 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                                {room.subject}
                              </span>
                              
                              <span className="text-[8px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold">
                                <Globe className="w-2.5 h-2.5" /> Miễn phí xem
                              </span>
                            </div>

                            <div>
                              <h4 className="text-xs font-bold text-zinc-850 dark:text-white">{room.name}</h4>
                              <p className="text-[10px] text-zinc-450 mt-0.5">Giáo viên: {room.teacherName} • Dành cho: {room.ageGroup}</p>
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-zinc-100 dark:border-zinc-850">
                              <span className="text-[9.5px] text-zinc-400">Thành viên: {room.memberIds.length} sỹ tử</span>
                              <span className="text-[9px] text-indigo-600 font-bold flex items-center gap-0.5">Chạm ghé học &rarr;</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

            </motion.div>
          )}

          {/* ==================== VIEW 2. CREATE CLASSROOM FORM ==================== */}
          {viewState === "create" && isTeacher && (
            <motion.div 
              key="create-view"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 rounded-3xl p-5 space-y-4 shadow-lg"
            >
              <h3 className="text-xs font-extrabold text-zinc-900 dark:text-white pb-2 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
                <Plus className="w-4.5 h-4.5 text-indigo-600" /> Bắt Đầu Khóa Học / Lớp Học Mới
              </h3>

              {formErrorMsg && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 text-rose-700 dark:text-rose-450 text-[10.5px] rounded-xl font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formErrorMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreateClassroom} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase pl-0.5 block">Tên lớp học đầy đủ</span>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="VD: Lớp ôn mục tiêu 9+ con lắc lò xo"
                    className="w-full text-xs px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase pl-0.5 block">Môn Học</span>
                    <select
                      value={classSubject}
                      onChange={(e) => setClassSubject(e.target.value)}
                      className="w-full text-xs px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl"
                    >
                      {subjectList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase pl-0.5 block">Cấp học ôn luyện</span>
                    <select
                      value={classAgeGroup}
                      onChange={(e) => setClassAgeGroup(e.target.value)}
                      className="w-full text-xs px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl"
                    >
                      {ageGroupList.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase pl-0.5 block">Giới thiệu tổng quát</span>
                  <textarea
                    required
                    rows={3}
                    maxLength={150}
                    value={classDesc}
                    onChange={(e) => setClassDesc(e.target.value)}
                    placeholder="Tóm lược mục tiêu học, giáo trình, bài kiểm tra của lớp này."
                    className="w-full text-xs px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                  />
                </div>

                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-150 dark:border-zinc-850 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-200 block">Quyền riêng tư (Private mode)</span>
                    <span className="text-[9px] text-zinc-400">Yêu cầu sỹ tử phải nhập mã phòng học mới được xem giảng bài</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setClassIsPrivate(!classIsPrivate)}
                    className={`w-11 h-6 rounded-full p-[3px] transition-all duration-200 shrink-0 ${
                      classIsPrivate ? "bg-indigo-600" : "bg-zinc-200 dark:bg-zinc-800"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-all duration-200 transform ${
                      classIsPrivate ? "translate-x-5" : ""
                    }`} />
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black transition-all active:scale-95 duration-100 cursor-pointer"
                >
                  Phát hành & Khởi tạo lớp học
                </button>
              </form>
            </motion.div>
          )}

          {/* ==================== VIEW 3. CLASSROOM DETAILED WORKSPACE (MẠNG XÃ HỘI CHUYÊN) ==================== */}
          {viewState === "detail" && selectedClass && (
            <motion.div 
              key="detail-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              
              {/* QUIZ ACTIVE OVER ROOM MODAL */}
              {activeQuiz && (
                <div className="fixed inset-0 bg-white dark:bg-zinc-950 z-50 p-4 flex flex-col justify-between select-none">
                  <div>
                    <div className="flex items-center justify-between border-b pb-3 mb-4">
                      <div>
                        <span className="text-[8px] bg-indigo-600 text-white font-extrabold px-2 py-0.5 rounded-full">{activeQuiz.subject}</span>
                        <h4 className="text-xs font-black text-zinc-900 dark:text-white mt-1">{activeQuiz.title}</h4>
                      </div>
                      <button 
                        onClick={() => { if(confirm("Hủy phòng thi? Sỹ tử bị loại bỏ điểm.")) setActiveQuiz(null); }}
                        className="text-xs text-rose-500 font-bold hover:underline"
                      >
                        Hủy bỏ
                      </button>
                    </div>

                    <div className="text-[10px] font-mono text-zinc-400 mb-2">CÂU {currentQuizIndex + 1} / {activeQuiz.questions.length}</div>
                    
                    <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border rounded-2xl select-text">
                      <p className="text-xs font-medium leading-relaxed">{activeQuiz.questions[currentQuizIndex].text}</p>
                    </div>

                    <div className="mt-4 space-y-2">
                      {activeQuiz.questions[currentQuizIndex].options.map((opt, oIdx) => {
                        const isSelect = chosenAnswers[currentQuizIndex] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            onClick={() => handleOptionSelect(currentQuizIndex, oIdx)}
                            className={`w-full p-3 border rounded-xl text-left text-xs font-medium transition-all flex items-center gap-3 cursor-pointer ${
                              isSelect ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-650 border-indigo-500 font-bold" : "bg-white dark:bg-zinc-900"
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                              isSelect ? "bg-indigo-600 text-white" : "bg-zinc-100 text-zinc-500"
                            }`}>
                              {["A", "B", "C", "D"][oIdx]}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t pt-3 flex justify-between">
                    <button
                      disabled={currentQuizIndex === 0}
                      onClick={() => setCurrentQuizIndex(currentQuizIndex - 1)}
                      className="px-3 py-2 bg-zinc-150 text-zinc-700 font-bold text-[10px] rounded-xl disabled:opacity-20"
                    >
                      Trước
                    </button>
                    
                    {currentQuizIndex < activeQuiz.questions.length - 1 ? (
                      <button
                        onClick={() => setCurrentQuizIndex(currentQuizIndex + 1)}
                        className="px-4 py-2 bg-indigo-600 text-white font-bold text-[10px] rounded-xl"
                      >
                        Tiếp theo
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmitQuiz}
                        className="px-5 py-2 bg-emerald-600 text-white font-black text-[10px] rounded-xl animate-bounce"
                      >
                        Nộp Đề Lên Bảng
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* CLASSBANNER INSIGNIA */}
              <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-3xl p-4 space-y-3 shadow-md relative overflow-hidden">
                <div className="absolute right-[-20px] bottom-[-20px] opacity-10 pointer-events-none">
                  <Users className="w-36 h-36" />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[8px] bg-indigo-600 text-[10px] font-bold uppercase tracking-widest bg-white/20 px-2.5 py-1 rounded-full">
                    {selectedClass.subject} • {selectedClass.ageGroup}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    {selectedClass.isPrivate ? (
                      <span className="text-[10px] text-amber-300 font-extrabold flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> Lớp Riêng Tư
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-300 font-extrabold flex items-center gap-0.5">
                        <Globe className="w-3 h-3" /> Lớp Cộng Đồng
                      </span>
                    )}

                    {/* Leave icon btn if student OR delete if teacher */}
                    <button
                      onClick={() => handleLeaveOrDeleteClass(selectedClass)}
                      className="p-1 px-2.5 bg-red-650 hover:bg-rose-600 bg-white/10 text-white font-bold text-[9px] rounded-lg active:scale-95 transition-all text-[8px] flex items-center gap-0.5 cursor-pointer"
                      title={isTeacher ? "Hủy lớp học" : "Rời lớp học"}
                    >
                      <LogOut className="w-3 h-3" /> {isTeacher ? "Xóa lớp" : "Rơi"}
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-black tracking-tight leading-snug">{selectedClass.name}</h3>
                  <p className="text-[10px] text-indigo-200 mt-1">Giảng viên phụ trách: <strong>{selectedClass.teacherName}</strong> • {selectedClass.createdAt}</p>
                </div>

                {/* COPY LINK/CODE TOOL */}
                <div className="p-2.5 bg-black/40 border border-white/10 rounded-2xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[9px] font-extrabold text-indigo-300 uppercase tracking-wide">Mã gia nhập:</span>
                    <code className="text-emerald-400 font-mono font-bold tracking-widest truncate">{selectedClass.code}</code>
                  </div>
                  <button
                    onClick={() => handleCopyCode(selectedClass.code)}
                    className="p-1.5 bg-white/10 hover:bg-white/20 active:scale-90 text-white rounded-lg transition-all cursor-pointer"
                    title="Sao chép mã phòng tuyển sỹ"
                  >
                    {copiedCode === selectedClass.code ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* DYNAMIC FEED/LEARNINGS SEGMENT TABS */}
              <div className="flex bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 p-1 rounded-2xl shadow-xs gap-1">
                {[
                  { id: "feed", label: "Tường Thảo Luận", icon: MessageSquare },
                  { id: "lectures", label: "Bài Học", icon: BookOpen },
                  { id: "exams", label: "Đề Khảo Sát", icon: ClipboardList },
                  { id: "members", label: "Sĩ Tử", icon: Users }
                ].map((item) => {
                  const Icon = item.icon;
                  const isMatch = classTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setClassTab(item.id as any)}
                      className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl text-[9px] font-bold transition-all cursor-pointer ${
                        isMatch 
                          ? "bg-indigo-6 text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40" 
                          : "text-zinc-500"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* CHECK IF USER HAS ACCESS PRIVILEGES */}
              {!canAccessClass(selectedClass) ? (
                <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center shadow-xs text-xs space-y-3">
                  <Lock className="w-8 h-8 text-amber-500 mx-auto animate-pulse" />
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-zinc-800 dark:text-zinc-150">ĐÂY LÀ PHÒNG HỌC RIÊNG TƯ</h4>
                    <p className="text-[10px] text-zinc-450 leading-relaxed max-w-[240px] mx-auto">Sỹ tử bắt buộc phải có mã mời đặc cách gia nhập từ thầy cô mới xem được dữ liệu.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  
                  {/* TAB CONTENT: SOCIAL FEED */}
                  {classTab === "feed" && (
                    <div className="space-y-3">
                      
                      {/* Create Post Form */}
                      <form onSubmit={handlePostDiscussionMessage} className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 p-3 rounded-2xl shadow-xs space-y-2">
                        <textarea
                          rows={2}
                          value={newPostText}
                          onChange={(e) => setNewPostText(e.target.value)}
                          placeholder="Đặt câu hỏi thảo luận, bài tập tự ngẫm..."
                          className="w-full text-xs px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                        />
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] text-zinc-400">Đăng với vai trò: {currentUser.role === "teacher" ? "Thầy cô giáo" : "Sĩ tử học tập"}</span>
                          <button
                            type="submit"
                            disabled={!newPostText.trim()}
                            className="px-4 py-1.5 bg-indigo-650 hover:bg-indigo-600 disabled:opacity-30 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 active:scale-95 duration-100 cursor-pointer"
                          >
                            <Send className="w-3 h-3" /> Đăng
                          </button>
                        </div>
                      </form>

                      {/* Posts Feed list */}
                      <div className="space-y-3">
                        {allPosts.filter(p => p.classId === selectedClass.id).length === 0 ? (
                          <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center text-xs text-zinc-400">
                            Chưa có thảo luận nào trên tường xã hội. Hãy viết đôi lời khai màn lớp học!
                          </div>
                        ) : (
                          allPosts
                            .filter(p => p.classId === selectedClass.id)
                            .map(post => {
                              const alreadyLiked = post.likedBy?.includes(currentUser.id);
                              return (
                                <div key={post.id} className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 p-4 rounded-2xl shadow-xs space-y-3">
                                  <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                        post.authorRole === "teacher" ? "bg-orange-500/10 text-orange-600" : "bg-indigo-500/10 text-indigo-600"
                                      }`}>
                                        {post.authorName.substring(0, 1)}
                                      </div>
                                      <div>
                                        <h5 className="text-xs font-black text-zinc-850 dark:text-zinc-200 leading-none">
                                          {post.authorName}
                                        </h5>
                                        <span className="text-[8px] font-semibold text-zinc-400 mt-1 pl-0.5 block">
                                          {post.authorRole === "teacher" ? "Giảng viên" : "Sĩ tử"} • {post.createdAt}
                                        </span>
                                      </div>
                                    </div>

                                    {(isTeacher || post.authorId === currentUser.id) && (
                                      <button
                                        onClick={() => handleDeletePost(post.id)}
                                        className="text-zinc-400 hover:text-rose-500 transition-colors p-1"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="text-xs text-zinc-700 dark:text-zinc-200 select-text whitespace-pre-wrap leading-relaxed">
                                    {post.content}
                                  </div>

                                  <div className="flex border-t pt-2 border-zinc-100 dark:border-zinc-850 justify-between items-center text-[10px]">
                                    <button
                                      onClick={() => handleLikePost(post.id)}
                                      className={`flex items-center gap-1 py-1 px-2 rounded-lg transition-all ${
                                        alreadyLiked 
                                          ? "text-indigo-650 bg-indigo-50 dark:bg-indigo-950 font-bold" 
                                          : "text-zinc-450 hover:text-zinc-750"
                                      }`}
                                    >
                                      <ThumbsUp className="w-3.5 h-3.5" />
                                      <span>Nể phục ({post.likes})</span>
                                    </button>

                                    <span className="text-[9px] text-zinc-400">• Tương tác tự học</span>
                                  </div>
                                </div>
                              );
                            })
                        )}
                      </div>

                    </div>
                  )}

                  {/* TAB CONTENT: LECTURES */}
                  {classTab === "lectures" && (
                    <div className="space-y-4">
                      
                      {/* Teacher Publish Form inside details */}
                      {isTeacher && (
                        <form onSubmit={handleCreateLecture} className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 p-4 rounded-2xl space-y-3 shadow-xs">
                          <h4 className="text-xs font-bold text-zinc-850 dark:text-white flex items-center gap-1">
                            <BookOpen className="w-4 h-4 text-orange-500" /> Đăng chuyên mục bài học giáo án
                          </h4>

                          {lectureStatus && (
                            <div className="p-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 text-[10px] rounded-xl font-bold">
                              {lectureStatus}
                            </div>
                          )}

                          <input
                            type="text"
                            required
                            value={lectureTitle}
                            onChange={(e) => setLectureTitle(e.target.value)}
                            placeholder="Tiêu đề: VD: Công thức thâu tóm bẻ khóa lý thuyết..."
                            className="w-full text-xs px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                          />

                          <textarea
                            rows={4}
                            required
                            value={lectureContent}
                            onChange={(e) => setLectureContent(e.target.value)}
                            placeholder="Nội dung bài học biên soạn chi tiết..."
                            className="w-full text-xs px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                          />

                          <button
                            type="submit"
                            className="w-full py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold transition-all active:scale-95 duration-100 cursor-pointer"
                          >
                            Đăng Bài Giảng Lên Lớp
                          </button>
                        </form>
                      )}

                      {/* Lectures list linked specifically to class */}
                      <div className="space-y-3">
                        {lectures.filter(l => l.classId === selectedClass.id).length === 0 ? (
                          <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center text-xs text-zinc-400">
                            Lớp học hiện tại chưa có bài giảng nào được ghi chép. Thầy cô vui lòng đăng giáo án học trình tại đây!
                          </div>
                        ) : (
                          lectures
                            .filter(l => l.classId === selectedClass.id)
                            .map(lecture => (
                              <div key={lecture.id} className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 p-4 rounded-2xl shadow-xs space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-[8px] bg-orange-500/10 text-orange-600 px-2 py-0.5 rounded-full font-mono font-bold uppercase">GIÁO ÁN</span>
                                  <span className="text-[9px] text-zinc-400">{lecture.createdAt}</span>
                                </div>
                                <h4 className="text-xs font-black text-zinc-850 dark:text-white leading-snug">{lecture.title}</h4>
                                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-xl text-[10.5px] leading-relaxed text-zinc-700 dark:text-zinc-300 max-h-48 overflow-y-auto scrollbar-none whitespace-pre-wrap select-text">
                                  {lecture.content}
                                </div>
                              </div>
                            ))
                        )}
                      </div>

                    </div>
                  )}

                  {/* TAB CONTENT: EXAMS / TEST PREPARATION */}
                  {classTab === "exams" && (
                    <div className="space-y-4">
                      
                      {/* Teacher AI-Powered exam builder specific to class */}
                      {isTeacher && (
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 p-4 rounded-2xl space-y-3 shadow-xs">
                          <h4 className="text-xs font-black text-zinc-850 dark:text-white flex items-center gap-1">
                            <Sparkles className="w-4 h-4 fill-current text-indigo-500 animate-pulse" /> Tự soạn đề trắc nghiệm AI {selectedClass.subject}
                          </h4>

                          {examBuilderMsg && (
                            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border text-[10px] rounded-xl font-bold">
                              {examBuilderMsg}
                            </div>
                          )}

                          <input
                            type="text"
                            value={examTopic}
                            onChange={(e) => setExamTopic(e.target.value)}
                            placeholder="Chủ đề: Ví dụ: Liên kết hóa học lớp 10, Từ vựng..."
                            className="w-full text-xs px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl outline-none"
                          />

                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={examDifficulty}
                              onChange={(e) => setExamDifficulty(e.target.value)}
                              className="text-xs px-2 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl"
                            >
                              <option value="Dễ">Dễ</option>
                              <option value="Trung bình">Trung bình</option>
                              <option value="Khó">Khó</option>
                            </select>

                            <select
                              value={examCount}
                              onChange={(e) => setExamCount(Number(e.target.value))}
                              className="text-xs px-2 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200"
                            >
                              <option value={3}>3 câu</option>
                              <option value={5}>5 câu</option>
                              <option value={8}>8 câu</option>
                            </select>
                          </div>

                          <button
                            type="button"
                            disabled={isGenerating || !examTopic.trim()}
                            onClick={handleGenerateExamAI}
                            className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                          >
                            {isGenerating ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : "Mô phỏng đề thi bằng AI"}
                          </button>

                          {/* Quick AI Preview */}
                          {previewExam && (
                            <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-2xl space-y-2 text-[10.5px]">
                              <p className="font-bold text-amber-700 dark:text-amber-400">Xem Đề AI sinh ({previewExam.questions.length} câu)</p>
                              <p className="italic text-zinc-500">Tiêu đề: {previewExam.title}</p>
                              <button
                                onClick={handlePublishClassroomExam}
                                className="w-full py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-extrabold cursor-pointer"
                              >
                                Lưu & Phát đề trực tiếp lên lớp
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Exams list specifically linked to class */}
                      <div className="space-y-3">
                        {exams.filter(e => e.classId === selectedClass.id).length === 0 ? (
                          <div className="p-8 bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center text-xs text-zinc-400">
                            Chưa có đề thi sát hạch trắc nghiệm. Thầy cô vui lòng soạn đề để khảo sát sỹ tử.
                          </div>
                        ) : (
                          exams
                            .filter(e => e.classId === selectedClass.id)
                            .map(exam => {
                              const examSub = submissions.find(s => s.examId === exam.id && s.studentId === currentUser.id);
                              return (
                                <div key={exam.id} className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 p-4 rounded-2xl shadow-xs space-y-3">
                                  <div className="flex justify-between items-center text-[9px] font-mono">
                                    <span className="text-[8px] bg-pink-500/10 text-pink-600 px-2 py-0.5 rounded-full font-bold">BÀI THI</span>
                                    {examSub ? (
                                      <span className="text-[8px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded-lg">
                                        ĐÃ NỘP: {examSub.score.toFixed(1)}/10
                                      </span>
                                    ) : (
                                      <span className="text-[8px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 font-extrabold px-1.5 py-0.5 rounded-lg">
                                        CHƯA LÀM
                                      </span>
                                    )}
                                  </div>

                                  <div>
                                    <h4 className="text-xs font-black text-zinc-850 dark:text-white leading-normal">{exam.title}</h4>
                                    <p className="text-[9px] text-zinc-400 mt-1 font-mono">Giao bởi: {exam.teacherName} • Quy mô: {exam.questions.length} câu trắc nghiệm</p>
                                  </div>

                                  {examSub ? (
                                    <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-xl text-[10px] space-y-1">
                                      <span className="font-bold text-zinc-700 dark:text-zinc-300">Phản hồi của Thầy Cô:</span>
                                      <p className="italic text-zinc-500">{examSub.feedback || "Chưa có nhận xét sư phạm nào."}</p>
                                    </div>
                                  ) : (
                                    !isTeacher && (
                                      <button
                                        onClick={() => {
                                          setActiveQuiz(exam);
                                          setChosenAnswers({});
                                          setCurrentQuizIndex(0);
                                        }}
                                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                                      >
                                        Bắt Đầu Làm Đề Thi Khảo Sát
                                      </button>
                                    )
                                  )}
                                </div>
                              );
                            })
                        )}
                      </div>

                    </div>
                  )}

                  {/* TAB CONTENT: MEMBERSHIP DIRECTORY */}
                  {classTab === "members" && (
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 p-4 rounded-3xl shadow-xs space-y-4">
                      <div>
                        <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-0.5">Giảng Viên Phụ Trách</h4>
                        <div className="flex items-center gap-2.5 mt-2 p-1">
                          <div className="w-8 h-8 rounded-full bg-orange-500/10 text-orange-600 flex items-center justify-center text-xs font-black">
                            {selectedClass.teacherName.substring(0, 1)}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-zinc-800 dark:text-white block">{selectedClass.teacherName}</span>
                            <span className="text-[8px] bg-orange-500/10 text-orange-600 font-extrabold px-1.5 py-0.5 rounded uppercase mt-0.5 inline-block">Sáng lập</span>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-zinc-100 dark:border-zinc-850 pt-2">
                        <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest pl-0.5">Sĩ Tử Đang Ghi Danh ({selectedClass.memberIds.length} học viên)</h4>
                        
                        {selectedClass.memberIds.length === 0 ? (
                          <p className="p-4 text-center text-xs text-zinc-400">Không có học sinh nào khác ghi danh vào lớp hiện tại.</p>
                        ) : (
                          <div className="space-y-2 mt-2 max-h-56 overflow-y-auto pr-1">
                            {selectedClass.memberIds.map(memberId => {
                              const foundUser = allUsers.find(u => u.id === memberId);
                              const displayName = foundUser ? foundUser.name : "Sỹ tử ẩn danh";
                              return (
                                <div key={memberId} className="flex items-center gap-2.5 p-1">
                                  <div className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 flex items-center justify-center text-xs font-extrabold">
                                    {displayName.substring(0, 1)}
                                  </div>
                                  <div>
                                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">{displayName}</span>
                                    <span className="text-[8px] text-zinc-400">ID: ...{memberId.substring(memberId.length - 4)}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}
