import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, Sparkles, Trash2, Bot, GraduationCap, ChevronDown, 
  Lightbulb, BookOpen, BrainCircuit, RefreshCw, Volume2 
} from "lucide-react";
import { ChatMessage } from "../../types";

interface ChatTabProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export default function ChatTab({ chatHistory, setChatHistory }: ChatTabProps) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll to latest message when log changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isLoading]);

  // Quick study helpers standard prompts
  const studyPresets = [
    {
      title: "Lập lịch ôn thi A01",
      prompt: "Tôi muốn thi đại học khối A01 (Toán, Lý, Anh). Hãy thiết lập cho tôi một lộ trình học tập khoa học trong 3 tháng tới với thời gian rảnh rỗi buổi tối.",
      icon: GraduationCap,
      color: "from-cyan-500 to-blue-600"
    },
    {
      title: "Giải thích sóng dừng",
      prompt: "Hãy bẻ khóa định nghĩa Bản chất của hiện tượng Sóng Dừng (Vật lý 12). Tìm mẹo ghi nhớ nhanh và cách ghi điểm dễ dàng nhất trong kì thi tốt nghiệp.",
      icon: BrainCircuit,
      color: "from-violet-500 to-indigo-600"
    },
    {
      title: "Mẹo viết mở bài văn",
      prompt: "Bày cho tôi 3 công thức viết mở bài văn nghị luận văn học gián tiếp cực kỳ lôi cuốn, ăn trọn điểm sáng tạo cho học sinh trung học.",
      icon: BookOpen,
      color: "from-amber-500 to-orange-600"
    },
    {
      title: "Giải bài tập Fe + HNO3",
      prompt: "Giúp tôi cân bằng phương trình phản ứng hóa học: Fe + HNO3 (loãng) -> Fe(NO3)3 + NO + H2O theo phương pháp thăng bằng electron từng bước cực kỳ dễ hiểu.",
      icon: Lightbulb,
      color: "from-red-500 to-pink-600"
    }
  ];

  const handleSend = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text || isLoading) return;

    // Create user message
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    // Append to message list
    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedHistory,
        }),
      });

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        role: "assistant",
        content: data.text || "Anh Bau đang gặp rắc rối kết nối. Hãy thử lại sau nhé!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setChatHistory((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error("Chat fetch exception:", err);
      // Fallback
      setChatHistory((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substr(2, 9),
          role: "assistant",
          content: "Oops! Không thể tải dữ liệu tự động. Hãy đảm bảo bạn đã cấu hình GEMINI_API_KEY hoàn chỉnh.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setChatHistory([]);
  };

  // Custom parser to translate markdown to styled react tags (bolding, lists, codeblocks, spaces)
  const renderMessageContent = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      // Check for code blocks
      if (line.startsWith("```")) {
        return (
          <pre key={i} className="my-2 p-2.5 bg-zinc-950 text-emerald-400 font-mono text-[10px] rounded-lg overflow-x-auto border border-zinc-850">
            {line.replace("```", "")}
          </pre>
        );
      }

      // Check for list bullets
      let element = line;
      let isBullet = false;
      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        element = line.trim().substring(2);
        isBullet = true;
      }

      // Parse bold **text**
      const parts = [];
      let lastIdx = 0;
      const regex = /\*\*(.*?)\*\*/g;
      let match;

      while ((match = regex.exec(element)) !== null) {
        if (match.index > lastIdx) {
          parts.push(element.substring(lastIdx, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-bold text-gray-900 dark:text-white underline decoration-cyan-500/45">
            {match[1]}
          </strong>
        );
        lastIdx = regex.lastIndex;
      }

      if (lastIdx < element.length) {
        parts.push(element.substring(lastIdx));
      }

      const lineContent = parts.length > 0 ? parts : element;

      if (isBullet) {
        return (
          <div key={i} className="flex gap-2 items-start pl-2 text-zinc-700 dark:text-zinc-200 text-xs my-0.5 leading-relaxed">
            <span className="text-cyan-500 mt-1 shrink-0">•</span>
            <span>{lineContent}</span>
          </div>
        );
      }

      return (
        <p key={i} className="text-zinc-700 dark:text-zinc-200 text-xs my-1 leading-relaxed selection:bg-cyan-500/20">
          {lineContent}
        </p>
      );
    });
  };

  return (
    <div id="ai-study-chat-tab" className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-zinc-950 overflow-hidden">
      
      {/* 1. TOP HEADER BRAND PANEL */}
      <div className="bg-white dark:bg-zinc-900 px-4 py-2.5 border-b border-zinc-200/50 dark:border-zinc-800/80 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-indigo-500 rounded-2xl text-white shadow-md shadow-indigo-500/20">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-bold font-sans text-zinc-900 dark:text-white tracking-tight flex items-center gap-1">
              Anh Bau AI Coach <Sparkles className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
            </h3>
            <p className="text-[9px] text-zinc-400 font-medium">Trợ lý học tập thông minh 24/7</p>
          </div>
        </div>

        {/* Clear History Button */}
        {chatHistory.length > 0 && (
          <button 
            onClick={clearChat}
            className="p-1.5 text-zinc-400 hover:text-rose-500 dark:hover:text-rose-400 rounded-lg active:scale-95 transition-all cursor-pointer"
            title="Wipe conversation logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 2. CONVERSATION VIEWPORT */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5 scrollbar-none"
      >
        <AnimatePresence initial={false}>
          {chatHistory.length === 0 ? (
            // Landing state if no messages
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-6 space-y-5"
            >
              {/* Introduction Box */}
              <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-2 max-w-sm mx-auto shadow-sm">
                <p className="text-xs text-zinc-700 dark:text-zinc-200 leading-normal font-sans">
                  Chào sỹ tử! Tôi là <strong>Anh Bau AI Assistant</strong>. Tôi đồng hành cùng bạn bẻ khóa bài tập và giải đáp mọi thắc mắc học tập khoa học.
                </p>
                <div className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 p-2 rounded-xl flex items-center gap-2 font-medium">
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  Hỗ trợ Toán, Lý, Hóa, Sử, Anh & lập kế hoạch ôn tập kì thi.
                </div>
              </div>

              {/* Presets Grid */}
              <div className="space-y-2.5 max-w-sm mx-auto">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">
                  Chạm câu hỏi gợi ý để bắt đầu
                </span>
                
                <div className="grid grid-cols-1 gap-2">
                  {studyPresets.map((preset, idx) => {
                    const PresetIcon = preset.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSend(preset.prompt)}
                        className="text-left p-2.5 bg-white dark:bg-zinc-900 hover:bg-indigo-500 hover:text-white dark:hover:bg-indigo-700 rounded-xl border border-zinc-250 dark:border-zinc-850 flex items-center gap-3 shadow-xs duration-200 group active:scale-95 cursor-pointer"
                      >
                        <div className={`p-2 bg-gradient-to-br ${preset.color} text-white rounded-lg group-hover:bg-none group-hover:bg-white/20 transition-all`}>
                          <PresetIcon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[11px] font-sans font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-white">
                          {preset.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            // Render actual log
            chatHistory.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {/* Assistant avatar */}
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 bg-indigo-100 dark:bg-zinc-850 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-zinc-200/40">
                    <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                )}

                {/* Bubble content */}
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                  msg.role === 'user'
                    ? "bg-indigo-600 text-white rounded-tr-none shadow-indigo-100"
                    : "bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 rounded-tl-none border border-zinc-200/50 dark:border-zinc-850/60"
                }`}>
                  <div className="space-y-1">
                    {msg.role === 'user' ? (
                      <p className="leading-relaxed whitespace-pre-line tracking-tight">{msg.content}</p>
                    ) : (
                      renderMessageContent(msg.content)
                    )}
                  </div>
                  <span className={`block text-[8px] font-mono mt-1.5 ${
                    msg.role === 'user' ? "text-indigo-200 text-right" : "text-zinc-400"
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>

        {/* Dynamic Typing Indicator */}
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-850 rounded-full w-40 items-center justify-center text-[10px] text-zinc-400 font-mono shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span>Anh Bau đang giải...</span>
          </motion.div>
        )}
      </div>

      {/* 3. CONTROLLING CHAT INPUT INPUT BAR */}
      <div className="p-3 bg-white dark:bg-zinc-900 border-t border-zinc-200/55 dark:border-zinc-850/80 shrink-0">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Đặt câu hỏi học tập cho Anh Bau..."
            className="flex-1 bg-zinc-100 dark:bg-zinc-950 px-4 py-2.5 rounded-full text-xs font-sans border border-transparent dark:border-zinc-800 focus:outline-none focus:border-indigo-500 focus:bg-white text-zinc-900 dark:text-white transition-all disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-3 rounded-full bg-indigo-600 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-white disabled:text-zinc-400 dark:disabled:text-zinc-600 active:scale-90 hover:opacity-90 duration-200 shadow-md shadow-indigo-600/10 cursor-pointer flex items-center justify-center h-10 w-10"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>
      </div>

    </div>
  );
}
