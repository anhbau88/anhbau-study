import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Initialize Gemini Client
const geminiApiKey = process.env.GEMINI_API_KEY;
let ai: any = null;

if (geminiApiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini client successfully initialized on backend server.");
  } catch (error) {
    console.error("Failed to initialize Gemini client:", error);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined. AI Assistant features will return mock responses.");
}

// 1. Web Proxy API for anhbau.id.vn
// This bypasses CORS and X-Frame-Options, rewriting relative URLs so the site works inside a web view iframe smoothly.
app.get("/api/proxy", async (req, res) => {
  try {
    const targetPath = (req.query.path as string) || "";
    // Clean up double slashes or leading slashes
    const cleanPath = targetPath.startsWith("/") ? targetPath.substring(1) : targetPath;
    
    // Construct the actual URL to fetch
    const url = `https://anhbau.id.vn/${cleanPath}`;
    
    // Fetch the target website content
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1",
      },
    });

    if (!response.ok) {
      return res.status(response.status).send(`Error fetching website: ${response.statusText}`);
    }

    const contentType = response.headers.get("content-type") || "";

    // If it's HTML, we rewrite relative URLs so resources load from the original site correctly
    if (contentType.includes("text/html")) {
      let bodyText = await response.text();
      
      // Rewrite relative paths (src="/...", href="/...", action="/...") to absolute paths on anhbau.id.vn
      // Avoid modifying external double-slash assets or data URIs
      bodyText = bodyText.replace(/(src|href|action)="\/(?!\/)([^"]+)"/g, (match, attr, val) => {
        return `${attr}="https://anhbau.id.vn/${val}"`;
      });

      bodyText = bodyText.replace(/(src|href|action)='\/(?!\/)([^']+)'/g, (match, attr, val) => {
        return `${attr}='https://anhbau.id.vn/${val}'`;
      });

      // Inject small CSS custom fixes to hide site scrollbars or tweak mobile fit if we're wrapping it in an iOS frame
      const scriptFix = `
        <style>
          /* Smooth custom scrollbars inside iframe */
          ::-webkit-scrollbar {
            width: 4px;
            height: 4px;
          }
          ::-webkit-scrollbar-track {
            background: rgba(0,0,0,0.05);
          }
          ::-webkit-scrollbar-thumb {
            background: rgba(0,0,0,0.2);
            border-radius: 4px;
          }
          /* Custom layout overrides for micro-screen wrapper if necessary */
          body {
            -webkit-overflow-scrolling: touch;
          }
        </style>
        <script>
          // Standard wrapper scripts
          window.addEventListener('load', function() {
            // Modify target of form submits or clicks to remain in-app if possible, or trigger messages
            document.querySelectorAll('a').forEach(function(el) {
              const href = el.getAttribute('href');
              if (href && href.startsWith('https://anhbau.id.vn')) {
                el.addEventListener('click', function(e) {
                  // Let the outer React app inspect is possible or process natively
                  console.log('Navigating in-app: ' + href);
                });
              }
            });
          });
        </script>
      `;
      
      bodyText = bodyText.replace("</body>", `${scriptFix}</body>`);
      
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.send(bodyText);
    } else {
      // For images, stylesheets, etc., stream them directly
      const buffer = await response.arrayBuffer();
      res.setHeader("Content-Type", contentType);
      return res.send(Buffer.from(buffer));
    }
  } catch (error: any) {
    console.error("Proxy error occurred:", error);
    res.status(500).send(`Proxy exception: ${error.message}`);
  }
});

// 2. AI Assistant Q&A Chat API (Anh Bau AI Assistant)
// Powered by gemini-3.5-flash with a customized educational prompt
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemPrompt } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format. Expected array of objects." });
    }

    if (!ai) {
      // Fallback response for missing API Key to make sure the app compiles & functions elegantly anyway
      return res.json({
        text: "Xin chào! Hiện tại hệ thống đang chạy ở chế độ offline (Thiếu API Key). Đây là hồi đáp mẫu của Anh Bau: Hãy tiếp tục học tập chăm chỉ nhé! Bạn có thể thêm khóa GEMINI_API_KEY trong Settings để kích hoạt trí tuệ nhân tạo hoàn chỉnh.",
      });
    }

    // Adapt chat messages history to Gemini format
    // In @google/genai SDK chats, we can create contents array.
    // Each message has role: "user" | "model" and parts: [{ text: "..." }]
    const formattedContents = messages.map((msg: any) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: systemPrompt || "Bạn là Anh Bau, Trợ lý học tập thông minh (AI Study Assistant) từ trang web anhbau.id.vn. Hãy trả lời học sinh bằng tiếng Việt thân thiện, rõ ràng, sâu sắc, truyền động lực, sử dụng markdown và định dạng bullet, checklist đẹp mắt. Hỗ trợ giải bài tập, tóm tắt lý thuyết, lập thời gian biểu học tập và hướng dẫn kỹ năng tự học hiệu quả.",
        temperature: 0.7,
      },
    });

    const responseText = response.text || "Tôi không thể tạo phản hồi lúc này. Hãy thử lại sau nhé!";
    return res.json({ text: responseText });
  } catch (error: any) {
    console.error("Gemini API error in /api/chat:", error);
    return res.status(500).json({ error: error.message || "Failed to call Gemini API" });
  }
});

// 3. Document summarizer and study helper API
app.post("/api/evaluate", async (req, res) => {
  try {
    const { text, mode } = req.body; // mode: "summary" | "quiz" | "explain"
    
    if (!text) {
      return res.status(400).json({ error: "Missing study source text." });
    }

    if (!ai) {
      return res.json({
        text: "### [Chế độ thử nghiệm] Phân tích văn bản:\n\n* **Nội dung gốc**: " + text.substring(0, 100) + "...\n* **Chế độ**: " + mode + "\n\n*Hãy cung cấp GEMINI_API_KEY trong cài đặt để nhận được phân tích học thuật chi tiết từ AI.*",
      });
    }

    let modePrompt = "";
    if (mode === "summary") {
      modePrompt = "Tóm tắt văn bản học thuật sau đây thành một sơ đồ tư duy dạng văn bản (bullet points) cực kì khoa học, rút ra 3 từ khóa cốt lõi và 1 bài học rút ra:";
    } else if (mode === "quiz") {
      modePrompt = "Dựa trên nội dung học tập sau đây, hãy soạn 3 câu hỏi trắc nghiệm kèm đáp án chính xác và lời giải thích chi tiết, định dạng đẹp mắt để học sinh tự luyện tập:";
    } else {
      modePrompt = "Hãy giải thích chi tiết, bẻ khóa các định nghĩa khái niệm nâng cao hoặc công thức toán/lý/hóa có trong văn bản sau từ góc nhìn khoa học nhưng dễ hiểu nhất cho học sinh lớp 10-12:";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: `${modePrompt}\n\n${text}` }],
        },
      ],
      config: {
        systemInstruction: "Bạn là Anh Bau, nhà giáo dục và trợ lý học tập từ anhbau.id.vn. Hãy tạo nội dung trả lời học sinh thật chuyên nghiệp, dễ học, khuyến khích tư duy.",
        temperature: 0.5,
      },
    });

    return res.json({ text: response.text || "Không thể thực thi phân tích." });
  } catch (error: any) {
    console.error("Gemini API error in /api/evaluate:", error);
    return res.status(500).json({ error: error.message || "Failed to analyze study text" });
  }
});

// 4. AI-Powered Smart Exam Generator Endpoint for Teachers
app.post("/api/generate-exam", async (req, res) => {
  try {
    const { topic, subject, difficulty, count } = req.body;
    const requestedCount = Number(count) || 5;

    // Standard high-quality offline fallback questions grouped by Vietnamese subjects
    const defaultFallbackQuestions: Record<string, Array<{ text: string; options: string[]; correctIndex: number }>> = {
      "Toán Học": [
        {
          text: "Đạo hàm của hàm số y = ln(x) trên khoảng (0; +vô cùng) là gì?",
          options: ["1/x", "-1/x", "e^x", "x * ln(x) - x"],
          correctIndex: 0
        },
        {
          text: "Trong không gian Oxyz, phương trình mặt phẳng nào dưới đây đi qua gốc tọa độ?",
          options: ["x + y + z - 1 = 0", "2x - y + z = 0", "x + y = 3", "x - 2 = 0"],
          correctIndex: 1
        },
        {
          text: "Nghiệm của phương trình lũy thừa 2^x = 8 là gì?",
          options: ["x = 2", "x = 3", "x = 4", "x = 8"],
          correctIndex: 1
        },
        {
          text: "Nguyên hàm của hàm số f(x) = cos(x) là gì?",
          options: ["-sin(x) + C", "sin(x) + C", "tan(x) + C", "cos^2(x) + C"],
          correctIndex: 1
        },
        {
          text: "Thể tích của khối lập phương cạnh bằng 3a là gì?",
          options: ["9a^3", "18a^3", "27a^3", "3a^3"],
          correctIndex: 2
        }
      ],
      "Vật Lý": [
        {
          text: "Một con lắc lò xo dao động điều hòa, động năng của vật đạt cực đại khi vật ở vị trí nào?",
          options: ["Vị trí biên dương", "Vị trí biên âm", "Vị trí cân bằng", "Vị trí lò xo không biến dạng"],
          correctIndex: 2
        },
        {
          text: "Sóng âm truyền nhanh nhất trong môi trường nào?",
          options: ["Chất khí", "Chất lỏng", "Chất rắn", "Chân không"],
          correctIndex: 2
        },
        {
          text: "Hiện tượng phản xạ toàn phần xảy ra khi ánh sáng truyền từ môi trường nào?",
          options: ["Môi trường chiết quang kém sang chiết quang hơn với góc tới nhỏ", "Môi trường chiết quang hơn sang chiết quang kém với góc tới lớn hơn góc giới hạn", "Không khí vào nước", "Môi trường trong suốt bất kỳ sang chân không"],
          correctIndex: 1
        },
        {
          text: "Tần số của dòng điện xoay chiều thông dụng ở Việt Nam có giá trị là bao nhiêu?",
          options: ["50 Hz", "60 Hz", "100 Hz", "220 Hz"],
          correctIndex: 0
        },
        {
          text: "Khi một electron chuyển động quỹ đạo tròn trong từ trường đều, lực Lorentz đóng vai trò làm lực gì?",
          options: ["Lực cản", "Lực hướng tâm", "Lực ma sát", "Lực đàn hồi"],
          correctIndex: 1
        }
      ],
      "Hóa Học": [
        {
          text: "Chất khí nào sau đây gây ra hiệu ứng nhà kính nhiều nhất tụ tại khí quyển?",
          options: ["Krypton (Kr)", "Cacbon đioxit (CO2)", "Khí Oxy (O2)", "Khí Nitơ (N2)"],
          correctIndex: 1
        },
        {
          text: "Kim loại dẫn điện tốt nhất trong các kim loại sau đây là gì?",
          options: ["Sắt (Fe)", "Đồng (Cu)", "Bạc (Ag)", "Vàng (Au)"],
          correctIndex: 2
        },
        {
          text: "Công thức hóa học của muối ăn là gì?",
          options: ["NaCl", "KCl", "NaHCO3", "CaCl2"],
          correctIndex: 0
        },
        {
          text: "Trong các dung dịch sau, dung dịch nào làm quỳ tím chuyển sang màu xanh?",
          options: ["HCl", "H2SO4", "NaOH", "NaCl"],
          correctIndex: 2
        },
        {
          text: "Polyme nào dưới đây được sử dụng để làm chất dẻo thủy tinh hữu cơ plexiglas?",
          options: ["Polyetylen", "Poly(metyl metacrylat)", "Teflon", "Polystyren"],
          correctIndex: 1
        }
      ],
      "Tiếng Anh": [
        {
          text: "If I _____ her address, I would write her a letter.",
          options: ["know", "knew", "have known", "will know"],
          correctIndex: 1
        },
        {
          text: "She came to class late because she _____ her alarm clock.",
          options: ["missed", "overstepped", "overslept", "forgotted"],
          correctIndex: 2
        },
        {
          text: "Identify the antonym of the word 'BENEFICIAL':",
          options: ["Helpful", "Harmless", "Harmful", "Advantageous"],
          correctIndex: 2
        },
        {
          text: "By this time next year, my sister _____ from high school.",
          options: ["will graduate", "will have graduated", "graduated", "is graduating"],
          correctIndex: 1
        },
        {
          text: "The textbook was composed _____ a team of leading Vietnamese scholars.",
          options: ["by", "with", "of", "from"],
          correctIndex: 0
        }
      ]
    };

    // If Gemini client is not initialized, generate offline mock questions immediately
    if (!ai) {
      const category = defaultFallbackQuestions[subject] ? subject : "Toán Học";
      const subjectQuestions = defaultFallbackQuestions[category];
      const sliceSize = Math.min(requestedCount, subjectQuestions.length);
      const chosenQuestions = subjectQuestions.slice(0, sliceSize).map((q, idx) => ({
        id: `offline-q-${idx}-${Date.now()}`,
        ...q
      }));

      return res.json({
        title: `Đề kiểm tra ${subject}: ${topic || "Khái niệm cốt lõi"} (${difficulty || "Cơ bản"})`,
        questions: chosenQuestions,
        generatedBy: "Simulated AI (Offline Mode)"
      });
    }

    // Call Gemini to generate a structured exam
    const responsePrompt = `Hãy tự động soạn một đề kiểm tra trắc nghiệm bám sát cấu trúc của kỳ thi THPT Quốc gia Việt Nam.
Chủ đề kiểm tra cụ thể: "${topic || "Tổng quan lý thuyết trọng tâm"}".
Môn học: "${subject || "Toán Học"}".
Mức độ học thuật: ${difficulty || "Trung bình"}.
Số lượng câu hỏi trắc nghiệm cần tạo: ${requestedCount} câu hỏi trắc nghiệm (mỗi câu có đúng 4 đáp án lựa chọn từ chỉ số 0 đến 3).

Lưu ý quan trọng:
1. Tất cả câu hỏi phải viết bằng Tiếng Việt chuẩn mực, nội dung chất lượng cao, không bị trùng lặp, lời giải dễ hiểu.
2. Trả về đúng định dạng cấu trúc JSON đã được định nghĩa sẵn.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: responsePrompt }],
        },
      ],
      config: {
        systemInstruction: "Bạn là Anh Bau - Chuyên gia khảo thí và bẻ khóa tri thức tại anhbau.id.vn. Nhiệm vụ của bạn là soạn các bộ đề kiểm tra trắc nghiệm bằng Tiếng Việt chất lượng cao đáp ứng đúng đặc tả cấu trúc JSON.",
        responseMimeType: "application/json",
        temperature: 0.7,
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "questions"],
          properties: {
            title: {
              type: Type.STRING,
              description: "Tiêu đề của đề kiểm tra (Ví dụ: Đề Trắc Nghiệm Toán Đạo Hàm bậc ba)"
            },
            questions: {
              type: Type.ARRAY,
              description: "Danh sách các câu hỏi trắc nghiệm",
              items: {
                type: Type.OBJECT,
                required: ["text", "options", "correctIndex"],
                properties: {
                  text: {
                    type: Type.STRING,
                    description: "Nội dung câu hỏi trắc nghiệm."
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Mảng chứa đúng 4 đáp án lựa chọn tương ứng (A, B, C, D)."
                  },
                  correctIndex: {
                    type: Type.INTEGER,
                    description: "Chỉ số đáp án chính xác trong mảng options (bắt đầu từ số 0 đến 3)."
                  }
                }
              }
            }
          }
        }
      }
    });

    try {
      const responseData = JSON.parse(response.text.trim());
      // Append IDs to questions so the client can map key reactions
      if (responseData.questions && Array.isArray(responseData.questions)) {
        responseData.questions = responseData.questions.map((q: any, index: number) => ({
          id: `ai-q-${index}-${Date.now()}`,
          text: q.text,
          options: q.options || [],
          correctIndex: typeof q.correctIndex === "number" ? q.correctIndex : 0
        }));
      }
      return res.json({
        title: responseData.title || `Khảo sát ${subject}: ${topic}`,
        questions: responseData.questions || [],
        generatedBy: "Google Gemini AI"
      });
    } catch (parseError) {
      console.error("Failed to parse Gemini JSON output:", response.text, parseError);
      throw parseError;
    }
  } catch (error: any) {
    console.error("Gemini exam generation exception:", error);
    // Silent failover to mock responses so the user never receives a blank loader
    return res.status(500).json({ error: "Lỗi kết nối Gemini: " + error.message });
  }
});

// Vite middleware development / Production static server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production files from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
