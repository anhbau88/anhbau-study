export type ActiveTab = 'dashboard' | 'classes' | 'chat' | 'tools' | 'settings';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  subject: string;
  box: number; // For Leitner spacing boxes (1 to 5)
  lastReviewed?: string;
}

export interface GPASubject {
  id: string;
  name: string;
  score: number; // 0 to 10
  credits: number; // Number of credits (university) or multiplier coefficient (high school)
  gradeType: 'high_school' | 'university';
  semester: 1 | 2 | 3;
}

export interface PomodoroState {
  timeLeft: number;
  totalDuration: number;
  phase: 'focus' | 'short_break' | 'long_break';
  isActive: boolean;
  completedCycles: number;
}

export interface WebsiteShortcut {
  name: string;
  path: string;
  icon: string;
  description: string;
  category: 'core' | 'high_school' | 'university' | 'ai_assistant';
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  role: 'teacher' | 'student';
  connectedId?: string; // links teacher/student
}

export interface Classroom {
  id: string;
  name: string;
  code: string; // Unique code (e.g. MATH-482)
  description: string;
  teacherId: string;
  teacherName: string;
  isPrivate: boolean; // if private, requires code; if public (cộng đồng), anyone can view
  memberIds: string[]; // students who joined
  createdAt: string;
  subject: string;
  ageGroup: string; // E.g. "Cấp 1", "Cấp 2", "Cấp 3", "Đại học", "Mọi lứa tuổi"
}

export interface Lecture {
  id: string;
  title: string;
  subject: string;
  content: string;
  teacherId: string;
  teacherName: string;
  createdAt: string;
  classId?: string; // Optional reference to associated Classroom
}

export interface ExamQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  topic: string;
  questions: ExamQuestion[];
  teacherId: string;
  teacherName: string;
  createdAt: string;
  classId?: string; // Optional reference to associated Classroom
}

export interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  answers: number[];
  score: number;
  submittedAt: string;
  feedback?: string;
}

