
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { SYSTEM_INSTRUCTION as BASE_INSTRUCTION } from "../constants";

export interface Attachment {
    type: 'image' | 'file';
    content: string; // Base64 or Text content
    mimeType: string;
    name: string;
}

// 🔴 هام: هذا الحل الجذري للاستضافة
// إذا لم يعمل الـ Env Var على Netlify، ضع المفتاح هنا مباشرة بين علامات التنصيص وسيعمل فوراً
// مثال: const MANUAL_API_KEY = "sk-..."
const MANUAL_API_KEY = ""; 

// Helper to safely get API Key from ANY environment
const getApiKey = () => {
    // 1. Check Manual Hardcoded Key (Highest Priority for hosting fix)
    if (MANUAL_API_KEY) return MANUAL_API_KEY;

    // 2. Check Local Storage (The Magic Command Fix)
    // This allows you to set the key via chat interface on the deployed site
    try {
        if (typeof window !== "undefined") {
            const savedKey = localStorage.getItem('mora_custom_api_key');
            if (savedKey) return savedKey;
        }
    } catch (e) {}

    // 3. Try Vite (import.meta.env) - Best for Netlify/Vercel
    try {
        // @ts-ignore
        if (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_KEY) {
            // @ts-ignore
            return import.meta.env.VITE_API_KEY;
        }
    } catch (e) {}

    // 4. Try Standard Process Env
    try {
        // @ts-ignore
        if (typeof process !== "undefined" && process.env?.API_KEY) {
            // @ts-ignore
            return process.env.API_KEY;
        }
        // @ts-ignore
        if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_KEY) {
            // @ts-ignore
            return process.env.NEXT_PUBLIC_API_KEY;
        }
    } catch (e) {}

    return "";
};

// Lazy Initialization Helper
const getClient = () => {
    const key = getApiKey();
    if (!key) {
        console.warn("Mora Chat: API Key is missing.");
        return null;
    }
    return new GoogleGenAI({ apiKey: key });
};

// Helper to detect heavy tasks
const isHeavyTask = (text: string): boolean => {
    const heavyKeywords = [
        'code', 'program', 'function', 'app', 'website', 'html', 'css', 'javascript', 'react', 'python', // Coding
        'analyze', 'summary', 'summarize', 'compare', 'difference', 'complex', // Analysis
        'solve', 'math', 'logic', 'reasoning', 'debug', 'fix' // Problem solving
    ];
    const lowerText = text.toLowerCase();
    return heavyKeywords.some(keyword => lowerText.includes(keyword)) || text.length > 500;
};

// Clean Base64 for Gemini
const cleanBase64 = (b64: string) => {
    return b64.replace(/^data:.*?;base64,/, '');
};

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[],
  _modelHint: string = 'auto', 
  attachments: Attachment[] = []
): Promise<string> => {
  
    try {
        const ai = getClient();
        
        if (!ai) {
             // رسالة خطأ ذكية توجهك للحل فوراً على الموقع الحي
             return `⚠️ **تنبيه هام للمطور (API Key Missing)**
             
لم يتم العثور على مفتاح API في إعدادات الاستضافة.

💡 **الحل السريع (Magic Fix):**
بما أنك المطور، يمكنك تفعيل الشات فوراً الآن بكتابة الأمر التالي هنا في الشات:

\`\`\`bash
/apikey YOUR_GEMINI_KEY_HERE
\`\`\`

*استبدل \`YOUR_GEMINI_KEY_HERE\` بمفتاحك الحقيقي، وسيتم حفظه وتشغيل الموقع فوراً.*`;
        }

        const modelName = isHeavyTask(message) ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
        const systemInstruction = BASE_INSTRUCTION;

        const parts: any[] = [];

        attachments.forEach(att => {
            if (att.type === 'image') {
                parts.push({
                    inlineData: {
                        mimeType: att.mimeType,
                        data: cleanBase64(att.content)
                    }
                });
            } else {
                parts.push({
                    text: `\n--- FILE: ${att.name} ---\n${att.content}\n--- END FILE ---\n`
                });
            }
        });

        parts.push({ text: message });

        const chatHistory = history.map(h => ({
            role: h.role,
            parts: h.parts
        }));

        const chat = ai.chats.create({
            model: modelName,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
                topP: 0.95,
                topK: 40,
                maxOutputTokens: 8192,
                safetySettings: [
                    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
                    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
                    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                ],
            },
            history: chatHistory
        });

        const result = await chat.sendMessage({
            message: { parts: parts }
        });

        const responseText = result.text;
        
        if (!responseText) {
            throw new Error("Empty response from Gemini.");
        }

        return responseText;

    } catch (error: any) {
        console.error("Gemini API Error:", error);
        
        if (error.message && (error.message.includes("API Key") || error.message.includes("key"))) {
            return `خطأ في مفتاح API. يرجى التأكد من صحته. \n\n💡 يمكنك تحديثه فوراً بكتابة:\n\`/apikey YOUR_NEW_KEY\``;
        }

        if (error.message?.includes('429') || error.message?.includes('quota')) {
             return "النظام يشهد ضغطاً عالياً حالياً. يرجى الانتظار قليلاً والمحاولة مجدداً.";
        }
        return "واجهت صعوبة بسيطة في معالجة هذا الطلب. هل يمكنك إعادة صياغته؟";
    }
};

export const translateText = async (text: string): Promise<string> => {
    try {
        const ai = getClient();
        if (!ai) return text;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: {
                parts: [{ 
                    text: `Translate the following text to Arabic (or English if already Arabic) accurately and professionally. Maintain tone.\n\nText: "${text}"` 
                }]
            }
        });
        return response.text || text;
    } catch (e) {
        return text;
    }
};
