
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Attachment } from '../../services/geminiService';
import { Send, Copy, Download, MonitorPlay, X, CheckCheck, Smartphone, Tablet, Monitor, FileText, AlertTriangle, Paperclip, Menu, Zap, Sparkles, Code, Lock, Share2, Loader2, Play, Hourglass, ThumbsUp, ThumbsDown, Bell, ChevronRight, CornerDownLeft, Image as ImageIcon, Calculator, Lightbulb, ArrowUp, Layers, Edit3, CheckCircle2 } from 'lucide-react';
import { PlanType, Message, UserNotification, UserStatus } from '../../types';

// Calm Professional Sounds
const CALM_POP = "data:audio/mp3;base64,SUQzBAAAAAABAFRYWFgAAAASAAADbWFqb3JfYnJhbmQAZGFzaABUWFhYAAAAEQAAA21pbm9yX3ZlcnNpb24AMABUWFhYAAAAHAAAA2NvbXBhdGlibGVfYnJhbmRzAGlzbzZtcDQxAFRTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//uQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWgAAAA0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYaW5nAAAAHgAAAAQACAEFAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiwLWrAAAAC2gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLXMAAAAC5gWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABjALXMAAAAC4gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLW8AAAAC5AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZABABiwLW8AAAAC5gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC5AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq"; 

const highlightCode = (code: string) => {
    let safeCode = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const c = {
        keyword: 'color: #c678dd; font-weight: bold;',
        function: 'color: #61afef;', 
        string: 'color: #98c379;', 
        number: 'color: #d19a66;', 
        comment: 'color: #7f848e; font-style: italic;',
        class: 'color: #e5c07b;', 
        operator: 'color: #56b6c2;', 
        variable: 'color: #e06c75;',
        boolean: 'color: #d19a66; font-weight: bold;',
        tag: 'color: #e06c75;',
        attr: 'color: #d19a66;'
    };
    
    safeCode = safeCode.replace(/(\/\/.*)/g, `<span style="${c.comment}">$1</span>`);
    safeCode = safeCode.replace(/(".*?"|'.*?'|`.*?`)/g, `<span style="${c.string}">$1</span>`);
    const keywords = /\b(const|let|var|if|else|for|while|return|function|class|import|export|from|async|await|try|catch|new|this|extends|interface|type|public|private|protected|switch|case|break|default)\b/g;
    safeCode = safeCode.replace(keywords, `<span style="${c.keyword}">$1</span>`);
    safeCode = safeCode.replace(/(\w+)(?=\()/g, `<span style="${c.function}">$1</span>`);
    safeCode = safeCode.replace(/\b(\d+)\b/g, `<span style="${c.number}">$1</span>`);
    safeCode = safeCode.replace(/\b(true|false|null|undefined)\b/g, `<span style="${c.boolean}">$1</span>`);
    safeCode = safeCode.replace(/\b([A-Z][a-zA-Z0-9_]*)\b/g, `<span style="${c.class}">$1</span>`);
    safeCode = safeCode.replace(/(&lt;\/?)(\w+)/g, `$1<span style="${c.tag}">$2</span>`);
    
    return safeCode;
};

// Rich Text Processor
const processRichText = (text: string) => {
    // 1. Headers (Colored & Gradient)
    let processed = text.replace(/^#+\s+(.*$)/gm, '<div class="rich-header">$1</div>');
    
    // 2. Bold (Specific Colors)
    processed = processed.replace(/\*\*(.*?)\*\*/g, '<span class="rich-bold">$1</span>');
    
    return processed;
};

const ChatInterface: React.FC<{ onToggleSidebar: () => void }> = ({ onToggleSidebar }) => {
  const { user, currentSession, createNewSession, handleSendMessage, typingSessions, markSessionAsRead, deductCredits, appSettings, toggleLikeMessage, userNotifications, deleteUserNotification, replyToNotification, checkAndResetCooldown } = useApp();
  const [input, setInput] = useState('');
  
  const selectedModel = 'auto'; 
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewCode, setReviewCode] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [dislikedMessages, setDislikedMessages] = useState<Set<string>>(new Set());
  const [showNotifModal, setShowNotifModal] = useState(false);
  
  // -- New State for Plan Editing --
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planEditInput, setPlanEditInput] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const sendAudioRef = useRef(new Audio(CALM_POP));
  const receiveAudioRef = useRef(new Audio(CALM_POP));

  const placeholders = ["اسألني عن أي شيء...", "اكتب كود موقع...", "لخص لي هذا الملف...", "ساعدني في حل مشكلة..."];
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const [cooldownDisplay, setCooldownDisplay] = useState('');
  const [isBlocked, setIsBlocked] = useState(false);
  
  const isTyping = currentSession ? typingSessions.has(currentSession.id) : false;

  useEffect(() => {
    sendAudioRef.current.volume = 0.4;
    receiveAudioRef.current.volume = 0.4;

    const interval = setInterval(() => {
      setPlaceholderIdx(prev => (prev + 1) % placeholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
      if (currentSession && currentSession.hasUnread) {
          markSessionAsRead(currentSession.id);
          receiveAudioRef.current.currentTime = 0;
          receiveAudioRef.current.play().catch(() => {});
      }
  }, [currentSession]);

  useEffect(() => {
    checkAndResetCooldown();
    const checkStatus = () => {
        if (!user?.cooldownEnd) {
            setCooldownDisplay('');
            setIsBlocked(false);
            return;
        }
        const now = Date.now();
        const diff = user.cooldownEnd - now;
        if (diff > 0) {
            setIsBlocked(true);
            const h = Math.floor(diff / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            setCooldownDisplay(`${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
        } else {
            checkAndResetCooldown();
            setCooldownDisplay('');
            setIsBlocked(false);
        }
    };
    checkStatus(); 
    const interval = setInterval(checkStatus, 1000);
    return () => clearInterval(interval);
  }, [user?.cooldownEnd, checkAndResetCooldown]);

  useEffect(() => {
    if (scrollRef.current) {
        setTimeout(() => {
            if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
        }, 100);
    }
  }, [currentSession?.messages, isTyping, editingPlanId]);

  const showLimitAlert = () => {
      if (confirm("لقد وصلت للحد الأقصى للرسائل في الخطة المجانية. هل ترغب في الترقية لـ Pro لإزالة الحدود؟")) {
        window.location.hash = '#plans';
      }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isBlocked) return;
      const files = e.target.files;
      if (files && files[0]) {
          const file = files[0];
          const reader = new FileReader();
          reader.onloadend = () => {
              const textContent = reader.result as string;
              setAttachments(prev => [...prev, {
                  type: 'file',
                  content: textContent, 
                  mimeType: file.type,
                  name: file.name
              }]);
          };
          reader.readAsText(file);
      }
      e.target.value = ''; 
  };

  const removeAttachment = (idx: number) => {
      setAttachments(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSend = async (manualText?: string) => {
    const textToSend = manualText || input;

    // --- EMERGENCY API KEY SETTING COMMAND (THE MAGIC FIX) ---
    // This allows setting the key directly from the chat UI on hosted sites
    if (textToSend.trim().startsWith('/apikey ')) {
        const newKey = textToSend.replace('/apikey ', '').trim();
        if (newKey) {
            localStorage.setItem('mora_custom_api_key', newKey);
            alert(`✅ تم حفظ مفتاح API بنجاح!\n\nالمفتاح: ${newKey.substring(0, 8)}...\n\nسيتم إعادة تحميل الصفحة الآن لتفعيل الشات.`);
            window.location.reload();
        } else {
            alert("يرجى كتابة المفتاح بعد الأمر، مثال:\n/apikey sk-xxxxxx");
        }
        setInput('');
        return;
    }
    // --------------------------------------------------------

    // 1. Check if user needs a plan first
    if (user?.status === UserStatus.NEEDS_PLAN) {
        window.location.hash = '#plans';
        return;
    }

    // Immediate validation
    if ((!textToSend.trim() && attachments.length === 0)) return;
    
    // Cooldown check
    if (!checkAndResetCooldown()) {
        setIsBlocked(true);
        return; 
    }

    if (!user) return;
    if (!deductCredits(3)) {
        if (user.plan === PlanType.FREE) setIsBlocked(true); 
        else showLimitAlert();
        return;
    }

    // --- CRITICAL FIX FOR FIRST MESSAGE BUG ---
    let targetSessionId = currentSession?.id;
    if (!targetSessionId) {
        // createNewSession now returns the ID synchronously
        targetSessionId = createNewSession();
    }
    
    // Play Sound immediately
    sendAudioRef.current.currentTime = 0;
    sendAudioRef.current.play().catch(() => {});

    if (!manualText) setInput('');
    const currentAttachments = [...attachments];
    setAttachments([]);

    // Use the valid targetSessionId
    handleSendMessage(targetSessionId, textToSend, currentAttachments, selectedModel);
  };

  // --- Plan Logic Handlers ---
  const handleApprovePlan = (planMsgId: string) => {
      if (!currentSession) return;
      // Send hidden system prompt approving plan
      const hiddenPrompt = "(SYSTEM: The user APPROVED the plan. Execute the plan immediately and write the full code/response now.)";
      handleSend(hiddenPrompt);
  };

  const handleEditPlan = (planMsgId: string) => {
      setEditingPlanId(planMsgId);
      setPlanEditInput('');
  };

  const submitPlanEdit = () => {
      if (!planEditInput.trim()) return;
      
      const prompt = `(SYSTEM: The user wants to EDIT the proposed plan. New requirements: "${planEditInput}". Please REVISE the plan and propose a new # PLAN_PROPOSAL based on these changes.)`;
      handleSend(prompt);
      
      setEditingPlanId(null);
      setPlanEditInput('');
  };

  const openReview = (code: string) => { setReviewCode(code); setPreviewDevice('desktop'); setShowReviewModal(true); };
  
  const constructPreviewHTML = (code: string) => { 
      if (code.includes('<!DOCTYPE html>') || code.includes('<html')) return code; 
      if (code.includes('{') && code.includes('}') && !code.includes('function') && !code.includes('<')) return `<html><head><style>${code}</style></head><body><h1>CSS Preview</h1><div class="test">Test Element</div></body></html>`; 
      if (code.includes('function') || code.includes('console.log')) return `<html><body><h1>JS Output (Check Console)</h1><script>${code}</script></body></html>`; 
      return `<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><script src="https://cdn.tailwindcss.com"></script><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet"><style>body { font-family: 'Cairo', sans-serif; }</style></head><body>${code}</body></html>`; 
  };
  
  const getPreviewWidth = () => { switch(previewDevice) { case 'mobile': return '375px'; case 'tablet': return '768px'; default: return '100%'; } };
  const handleCopy = (text: string, id: string) => { navigator.clipboard.writeText(text); setCopiedMsgId(id); setTimeout(() => setCopiedMsgId(null), 2000); };
  
  const handleDownloadCode = (code: string, filename: string) => { 
      if (user?.plan === PlanType.FREE) {
          window.location.hash = '#plans'; 
          return;
      }
      const blob = new Blob([code], { type: 'text/plain' }); 
      const url = window.URL.createObjectURL(blob); 
      const a = document.createElement('a'); 
      a.href = url; 
      a.download = filename || 'code.txt'; 
      document.body.appendChild(a); 
      a.click(); 
      document.body.removeChild(a); 
      window.URL.revokeObjectURL(url); 
  };

  const handleShare = async (text: string) => { if (navigator.share) { try { await navigator.share({ title: 'Mora Chat Message', text: text, }); } catch (err) { console.log('Share canceled'); } } else { handleCopy(text, 'share-copy'); alert('تم نسخ النص للمشاركة.'); } };
  const handleDislike = (msgId: string) => { setDislikedMessages(prev => { const next = new Set(prev); if (next.has(msgId)) next.delete(msgId); else next.add(msgId); return next; }); };
  
  const renderMessageActions = (msg: Message) => { const isLiked = user?.likedMessages?.some(m => m.id === msg.id); const isDisliked = dislikedMessages.has(msg.id); return ( <div className={`flex items-center justify-end gap-3 mt-2 px-1 border-t border-white/5 pt-2 opacity-50 hover:opacity-100 transition-opacity`}> <button onClick={() => toggleLikeMessage(msg)} className={`p-1.5 rounded-lg ${isLiked ? 'text-green-400 bg-green-500/10' : 'text-slate-400 hover:text-green-300'}`}> <ThumbsUp size={14} className={isLiked ? "fill-current" : ""} /> </button> <button onClick={() => handleDislike(msg.id)} className={`p-1.5 rounded-lg ${isDisliked ? 'text-red-400 bg-red-500/10' : 'text-slate-400 hover:text-red-300'}`}> <ThumbsDown size={14} className={isDisliked ? "fill-current" : ""} /> </button> <button onClick={() => handleCopy(msg.content, msg.id)} className="text-slate-400 hover:text-amber-400 p-1.5"> {copiedMsgId === msg.id ? <CheckCheck size={14} className="text-green-400" /> : <Copy size={14} />} </button> <button onClick={() => handleShare(msg.content)} className="text-slate-400 hover:text-blue-400 p-1.5"> <Share2 size={14} /> </button> </div> )};
  
  const renderMessageContent = (msg: Message) => { 
      // --- INTERACTIVE PLAN RENDERER ---
      if (msg.isPlanProposal) {
          const richText = processRichText(msg.content);
          return (
              <div className="w-full">
                  <div className="bg-gradient-to-br from-slate-900 via-[#1e293b] to-slate-900 border-2 border-amber-500/30 rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.1)] relative group animate-scaleIn">
                        {/* Animated Border Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-transparent to-amber-500/10 opacity-50 animate-pulse pointer-events-none"></div>
                        <div className="absolute top-0 right-0 p-3">
                             <Layers size={24} className="text-amber-400 opacity-20" />
                        </div>

                        {/* Plan Header */}
                        <div className="bg-black/30 p-4 border-b border-white/5 flex items-center gap-3">
                            <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
                                <Sparkles size={18} />
                            </div>
                            <div>
                                <h3 className="text-amber-400 font-bold text-lg">خطة عمل مقترحة</h3>
                                <p className="text-slate-500 text-xs">يرجى مراجعة الخطوات قبل التنفيذ</p>
                            </div>
                        </div>

                        {/* Plan Body */}
                        <div className="p-5 prose-mora prose-bot" dangerouslySetInnerHTML={{ __html: richText }}></div>

                        {/* Action Buttons Area */}
                        {msg.planStatus !== 'approved' && (
                            <div className="p-4 bg-black/40 border-t border-white/5 flex flex-col gap-3">
                                {editingPlanId === msg.id ? (
                                    <div className="animate-fadeIn w-full">
                                        <textarea
                                            value={planEditInput}
                                            onChange={(e) => setPlanEditInput(e.target.value)}
                                            placeholder="اكتب تعديلاتك على الخطة هنا..."
                                            className="w-full bg-slate-800 border border-amber-500/50 rounded-xl p-3 text-white text-sm focus:outline-none focus:shadow-[0_0_10px_rgba(245,158,11,0.2)] mb-3"
                                            rows={3}
                                            autoFocus
                                        />
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={submitPlanEdit}
                                                className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                                            >
                                                <Send size={16} /> إرسال التعديلات
                                            </button>
                                            <button 
                                                onClick={() => setEditingPlanId(null)}
                                                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all"
                                            >
                                                إلغاء
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={() => handleApprovePlan(msg.id)}
                                            className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-green-500/20 flex items-center justify-center gap-2 transform hover:scale-[1.02]"
                                        >
                                            <CheckCircle2 size={18} /> موافقة - ابدأ التنفيذ
                                        </button>
                                        <button 
                                            onClick={() => handleEditPlan(msg.id)}
                                            className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold rounded-xl transition-all hover:border-amber-500/30 flex items-center justify-center gap-2"
                                        >
                                            <Edit3 size={18} /> تعديل الخطة
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                  </div>
              </div>
          );
      }

      // --- STANDARD MESSAGE RENDERER ---
      const parts = msg.content.split(/(```[\s\S]*?```)/g); 
      const isUser = msg.role === 'user'; 
      
      return ( <div className={isUser ? "text-right" : "text-left"} dir="auto"> {parts.map((part, idx) => { if (part.startsWith('```')) { const match = part.match(/```(\w*)\n([\s\S]*?)```/); const lang = match ? match[1] : ''; const rawCode = match ? match[2] : part.replace(/```/g, ''); const highlighted = highlightCode(rawCode); 
      return ( 
        <div key={idx} className="my-4 rounded-xl overflow-hidden border border-slate-700/50 bg-[#1e1e1e] shadow-2xl text-left w-full relative group/code transform transition-all hover:scale-[1.005]" dir="ltr"> 
            
            {/* Organized Header for Code Block */}
            <div className="flex justify-between items-center bg-[#252526] px-4 py-2 border-b border-black/50"> 
                <div className="flex items-center gap-3"> 
                    <div className="flex gap-1.5"> <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></div> <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div> <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></div> </div> 
                    <span className="text-[10px] text-slate-400 font-mono ml-2 font-bold uppercase tracking-wider bg-black/30 px-2 py-0.5 rounded border border-white/5">{lang || 'Code'}</span> 
                </div> 
                <div className="flex gap-2"> 
                    <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white transition border border-white/5" onClick={() => openReview(rawCode)}><Play size={10} /> معاينة</button> 
                    <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white transition border border-white/5" onClick={() => handleCopy(rawCode, 'code-'+idx)}>{copiedMsgId === 'code-'+idx ? <CheckCheck size={10} className="text-green-400"/> : <Copy size={10} />}</button> 
                    
                    {/* Organized Download Button with Lock Logic */}
                    <button 
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs transition border font-bold
                        ${user?.plan === PlanType.FREE 
                            ? 'bg-amber-900/20 text-amber-500 border-amber-500/30 hover:bg-amber-900/40' 
                            : 'bg-blue-600/10 text-blue-400 border-blue-500/20 hover:bg-blue-600/20'}`} 
                        onClick={() => handleDownloadCode(rawCode, `script.${lang || 'txt'}`)}
                        title={user?.plan === PlanType.FREE ? "متاح في الباقات المدفوعة" : "تحميل الملف"}
                    >
                        {user?.plan === PlanType.FREE ? <Lock size={10} /> : <Download size={10} />}
                        {user?.plan === PlanType.FREE ? 'فتح' : 'تحميل'}
                    </button> 
                </div> 
            </div> 
            
            {/* Organized Code Area */}
            <div className="relative overflow-x-auto custom-scrollbar bg-[#1e1e1e]">
                <pre className="p-4 text-xs md:text-sm font-mono leading-relaxed" style={{ color: '#abb2bf', fontFamily: "'Fira Code', 'Consolas', monospace" }} dangerouslySetInnerHTML={{ __html: highlighted }} />
            </div> 
        </div> ); 
      } 
      // TEXT RENDERING WITH TREE & COLORS
      const richText = processRichText(part);
      return ( 
        <div key={idx} className={`prose-mora ${isUser ? 'prose-user' : 'prose-bot'}`} dangerouslySetInnerHTML={{ __html: richText }}></div> 
      ); 
    })} {renderMessageActions(msg)} </div> ); };

  // Plan Color Helper
  const getPlanColor = (plan: PlanType) => {
      switch(plan) {
          case PlanType.FREE: return 'text-green-400';
          case PlanType.WEEKLY: return 'text-blue-400';
          case PlanType.MONTHLY: return 'text-purple-400';
          case PlanType.YEARLY: return 'text-yellow-400';
          default: return 'text-slate-400';
      }
  };

  const getPlanNameEnglish = (plan: PlanType) => {
      switch(plan) {
          case PlanType.FREE: return 'Free';
          case PlanType.WEEKLY: return 'Weekly';
          case PlanType.MONTHLY: return 'Monthly';
          case PlanType.YEARLY: return 'Yearly';
          default: return '';
      }
  };

  return (
    <div className="flex flex-col h-full bg-[#0f172a] relative overflow-hidden font-cairo">
      
      {/* --- LIVE ANIMATED BACKGROUND --- */}
      <div className="absolute inset-0 z-0 pointer-events-none">
          {/* Animated Gradient */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] bg-[length:400%_400%] animate-gradient-xy"></div>
          {/* Floating Orbs */}
          <div className="absolute top-[20%] left-[10%] w-72 h-72 bg-amber-600/10 rounded-full blur-[80px] animate-float"></div>
          <div className="absolute bottom-[20%] right-[10%] w-72 h-72 bg-blue-600/10 rounded-full blur-[80px] animate-float-delayed"></div>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]"></div>
      </div>

      <style>{`
        /* Custom Animations */
        @keyframes gradient-xy {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
        }
        @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-20px); }
        }
        @keyframes float-delayed {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(20px); }
        }
        @keyframes shine {
            to { background-position: 200% center; }
        }

        .prose-mora { font-size: 0.95rem; line-height: 1.8; white-space: pre-wrap; }
        
        /* HEADERS */
        .rich-header {
            font-weight: 800;
            background: linear-gradient(90deg, #fcd34d, #f59e0b);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-top: 1.5rem;
            margin-bottom: 0.5rem;
            font-size: 1.1rem;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        /* BOLD TEXT - COLORFUL */
        .rich-bold {
            color: #38bdf8; /* Cyan */
            font-weight: 700;
        }
        .prose-bot .rich-bold:nth-of-type(2n) { color: #a855f7; /* Purple */ }
        .prose-bot .rich-bold:nth-of-type(3n) { color: #34d399; /* Emerald */ }

        .prose-user { color: #f1f5f9; }
        .prose-bot { color: #e2e8f0; }

        /* --- ADVANCED TREE VIEW (Branching Logic) --- */
        
        /* Main Container for the tree - No padding on UL */
        .prose-bot ul {
            list-style: none;
            padding: 0;
            margin: 20px 0;
            position: relative;
            /* The main vertical trunk */
            border-right: 3px solid rgba(255, 255, 255, 0.1); 
            margin-right: 20px; 
        }

        /* Items (Branches) */
        .prose-bot li {
            position: relative;
            margin-bottom: 16px;
            padding: 12px 16px;
            background: linear-gradient(90deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.6));
            border-radius: 12px 0 0 12px; /* Rounded left only */
            border-left: 1px solid rgba(255, 255, 255, 0.05);
            border-top: 1px solid rgba(255, 255, 255, 0.05);
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            /* The connector from trunk to item */
            margin-right: 20px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            transition: transform 0.3s;
        }

        .prose-bot li:hover {
            transform: translateX(-5px);
            background: rgba(255, 255, 255, 0.05);
        }

        /* Connector Line (Horizontal Branch) */
        .prose-bot li::after {
            content: '';
            position: absolute;
            top: 50%;
            right: -23px; /* Connect to trunk */
            width: 23px;
            height: 3px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 0 2px 2px 0;
        }

        /* Branch Node Point (On the Trunk) */
        .prose-bot li::before {
            content: '';
            position: absolute;
            top: 50%;
            right: -29px; /* On Trunk center */
            width: 12px;
            height: 12px;
            background: #0f172a;
            border: 3px solid;
            border-radius: 50%;
            transform: translateY(-50%);
            z-index: 2;
        }

        /* Coloring the Branches (Cyclic Colors) */
        .prose-bot li:nth-child(4n+1) { border-right: 4px solid #06b6d4; }
        .prose-bot li:nth-child(4n+1)::before { border-color: #06b6d4; }
        .prose-bot li:nth-child(4n+1)::after { background: #06b6d4; }

        .prose-bot li:nth-child(4n+2) { border-right: 4px solid #a855f7; }
        .prose-bot li:nth-child(4n+2)::before { border-color: #a855f7; }
        .prose-bot li:nth-child(4n+2)::after { background: #a855f7; }

        .prose-bot li:nth-child(4n+3) { border-right: 4px solid #ec4899; }
        .prose-bot li:nth-child(4n+3)::before { border-color: #ec4899; }
        .prose-bot li:nth-child(4n+3)::after { background: #ec4899; }

        .prose-bot li:nth-child(4n+4) { border-right: 4px solid #f59e0b; }
        .prose-bot li:nth-child(4n+4)::before { border-color: #f59e0b; }
        .prose-bot li:nth-child(4n+4)::after { background: #f59e0b; }

        /* --- VERTICAL NUMBERED LIST (Ordered List - Simplified) --- */
        .prose-bot ol {
            counter-reset: mora-counter;
            list-style: none;
            padding: 0;
            margin: 10px 0;
        }
        .prose-bot ol > li {
            counter-increment: mora-counter;
            margin-bottom: 12px;
            position: relative;
            padding-right: 45px; /* Space for number */
            display: block;
            background: transparent; 
            border: none;
            box-shadow: none;
        }
        .prose-bot ol > li::before {
            content: counter(mora-counter);
            position: absolute;
            right: 0;
            top: 0px;
            width: 30px;
            height: 30px;
            background: linear-gradient(135deg, #8b5cf6, #3b82f6); /* Purple to Blue Gradient */
            color: #fff;
            font-weight: 800;
            font-size: 12px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);
            z-index: 10;
        }
        /* Connect vertical line for ordered list */
        .prose-bot ol > li:not(:last-child)::after {
            content: '';
            position: absolute;
            right: 14.5px;
            top: 30px;
            bottom: -15px;
            width: 1px;
            background: rgba(59, 130, 246, 0.3);
        }
      `}</style>

      {/* --- BLOCKING OVERLAY --- */}
      {isBlocked && cooldownDisplay && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-md animate-fadeIn">
              <div className="bg-slate-800 border border-amber-500/20 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative">
                  <div className="w-20 h-20 bg-slate-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/30">
                      <Hourglass size={40} className="text-amber-500 animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">انتهى الرصيد المجاني</h3>
                  <p className="text-slate-400 text-sm mb-6">يرجى الانتظار حتى إعادة الشحن أو الترقية للمتابعة.</p>
                  <div className="font-mono text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-600 mb-8 tracking-widest">{cooldownDisplay}</div>
                  <button onClick={() => window.location.hash = '#plans'} className="w-full py-4 bg-gradient-to-r from-amber-600 to-yellow-600 text-white font-bold rounded-2xl shadow-lg hover:scale-105 transition-transform">ترقية الحساب الآن (PRO) 🚀</button>
              </div>
          </div>
      )}

      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 z-20 bg-slate-900/40 backdrop-blur-xl border-b border-white/5 sticky top-0 shadow-sm">
        <div className="flex items-center gap-3">
            <button onClick={onToggleSidebar} className="text-amber-200 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors relative"><Menu />{userNotifications.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-slate-900"></span>}</button>
            <h2 className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 text-lg tracking-wide drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]">Mora Chat</h2>
        </div>
        <div className="flex items-center gap-3">
             <button onClick={() => setShowNotifModal(true)} className="relative p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"><Bell size={18} className="text-amber-400" />{userNotifications.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-lg animate-pulse">{userNotifications.length}</span>}</button>
            
            {/* Credits & Plan Badge - Only Visible if NOT NEEDS_PLAN */}
            {user?.status !== UserStatus.NEEDS_PLAN && (
                <div className={`text-xs font-bold flex flex-col items-end justify-center gap-0.5 bg-white/5 px-3 py-1 rounded-xl border ${user?.plan === PlanType.FREE ? 'border-amber-500/30 text-amber-400' : 'border-purple-500/30 text-purple-400'}`}>
                    <div className="flex items-center gap-1">
                        <Zap size={14} className="fill-current" />
                        <span>{user?.credits.toLocaleString()} CR</span>
                    </div>
                    {/* English Plan Name with Color */}
                    <span className={`text-[9px] uppercase tracking-wider ${getPlanColor(user?.plan as PlanType)}`}>
                        {getPlanNameEnglish(user?.plan as PlanType)}
                    </span>
                </div>
            )}
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 z-10 scroll-smooth pb-36">
        {!currentSession?.messages.length && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 animate-fadeIn space-y-8 mt-[-40px]">
                <div className="relative group cursor-pointer animate-float">
                    <div className="w-28 h-28 rounded-full bg-slate-800/80 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-[0_0_60px_rgba(0,0,0,0.5)] z-10 relative">
                        <img src={appSettings.appLogo} alt="Mora AI" className="w-full h-full object-cover rounded-full opacity-90 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-2xl group-hover:blur-3xl transition-all"></div>
                </div>
                
                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-amber-200 to-white bg-[length:200%_auto] animate-shine drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] text-center px-4">
                    مرحباً! أنا جاهز لمساعدتك
                </h2>
                
                <div className="grid grid-cols-2 gap-3 max-w-lg w-full px-4">
                    <button onClick={() => handleSend("اكتب لي كود صفحة هبوط احترافية...")} className="p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-amber-500/30 transition-all cursor-pointer flex flex-col items-center text-center gap-3 group backdrop-blur-sm">
                        <div className="p-2 bg-green-500/10 rounded-full text-green-400 group-hover:scale-110 transition-transform"><Code size={24} /></div>
                        <span className="text-slate-200 text-xs font-bold">بناء موقع كامل</span>
                    </button>
                    <button onClick={() => handleSend("لخص لي هذا الموضوع بشكل نقاط...")} className="p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-amber-500/30 transition-all cursor-pointer flex flex-col items-center text-center gap-3 group backdrop-blur-sm">
                        <div className="p-2 bg-blue-500/10 rounded-full text-blue-400 group-hover:scale-110 transition-transform"><FileText size={24} /></div>
                        <span className="text-slate-200 text-xs font-bold">تلخيص وتحليل</span>
                    </button>
                    {/* NEW FEATURES */}
                    <button onClick={() => handleSend("حلل هذه الصورة واستخرج النص منها...")} className="p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-amber-500/30 transition-all cursor-pointer flex flex-col items-center text-center gap-3 group backdrop-blur-sm">
                        <div className="p-2 bg-pink-500/10 rounded-full text-pink-400 group-hover:scale-110 transition-transform"><ImageIcon size={24} /></div>
                        <span className="text-slate-200 text-xs font-bold">تحليل الصور</span>
                    </button>
                    <button onClick={() => handleSend("ساعدني في حل هذه المسألة الرياضية...")} className="p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-amber-500/30 transition-all cursor-pointer flex flex-col items-center text-center gap-3 group backdrop-blur-sm">
                        <div className="p-2 bg-yellow-500/10 rounded-full text-yellow-400 group-hover:scale-110 transition-transform"><Lightbulb size={24} /></div>
                        <span className="text-slate-200 text-xs font-bold">حل مسائل ذكية</span>
                    </button>
                </div>
            </div>
        )}

        {/* Updated Messages Layout: RTL - User Right, Bot Left */}
        {currentSession?.messages.map((msg) => (
            <div key={msg.id} className={`group flex w-full mb-6 ${msg.role === 'user' ? 'justify-start' : 'justify-end'} animate-fadeIn`}>
                {msg.role === 'user' && (
                    <div className="flex items-end gap-3 max-w-[90%] md:max-w-[75%]">
                        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/10 shadow-lg flex-shrink-0 hidden md:block"><img src={user?.profilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} alt="Me" className="w-full h-full object-cover" /></div>
                        {/* USER BUBBLE: No Border, Glass Effect */}
                        <div className="bg-slate-800/60 text-white rounded-[20px] rounded-br-none px-5 py-3 shadow-[0_4px_30px_rgba(0,0,0,0.1)] backdrop-blur-md relative">
                            {renderMessageContent(msg)}
                        </div>
                    </div>
                )}
                {msg.role === 'model' && (
                    <div className="flex items-start gap-3 max-w-[95%] md:max-w-[85%] flex-row-reverse w-full">
                        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-amber-500/30 shadow-lg flex-shrink-0 hidden md:block"><img src={appSettings.appLogo} alt="AI" className="w-full h-full object-cover" /></div>
                        {/* BOT BUBBLE: No Border, Fit Content (w-fit), Transparent */}
                        <div className="bg-black/20 text-slate-200 rounded-[20px] rounded-bl-none px-5 py-3 shadow-[0_4px_30px_rgba(0,0,0,0.1)] backdrop-blur-sm relative w-full md:w-fit md:max-w-full">
                            {renderMessageContent(msg)}
                        </div>
                    </div>
                )}
            </div>
        ))}
        {/* Typing Indicator - Placed directly below the last message */}
        {isTyping && (
            <div className="flex justify-end w-full gap-2 items-center mb-6 animate-fadeIn">
                <div className="bg-black/40 backdrop-blur-sm p-3 rounded-2xl rounded-tl-none flex items-center gap-2 border border-amber-500/20 shadow-lg">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                    </span>
                    <span className="text-amber-200/70 text-xs animate-pulse font-bold">جاري الكتابة...</span>
                </div>
            </div>
        )}
      </div>

      {/* Input Area - ChatGPT Style (Rounded, Clean, Mobile Friendly) */}
      <div className="absolute bottom-0 left-0 right-0 z-30 p-3 bg-gradient-to-t from-[#0f172a] via-[#0f172a] to-transparent">
        <div className="w-full md:max-w-3xl mx-auto bg-[#2f2f2f] rounded-[26px] border border-white/10 flex flex-col relative transition-all shadow-lg">
            
            {/* Attachments Preview */}
            {attachments.length > 0 && (
                <div className="flex gap-2 overflow-x-auto p-2 border-b border-white/5 mx-2">
                    {attachments.map((att, idx) => (
                        <div key={idx} className="relative group flex-shrink-0 flex items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/10 animate-scaleIn">
                            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400"><FileText size={16} /></div>
                            <span className="text-[10px] text-white font-bold max-w-[80px] truncate">{att.name}</span>
                            <button onClick={() => removeAttachment(idx)} className="ml-1 text-red-400 hover:text-white"><X size={12} /></button>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex items-end p-2 gap-2">
                <button 
                    onClick={() => document.getElementById('file-upload-trigger')?.click()} 
                    className="p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-white/10 mb-1" 
                    disabled={isBlocked}
                >
                    <Paperclip size={20} />
                </button>
                <input type="file" id="file-upload-trigger" className="hidden" onChange={handleFileSelect} disabled={isBlocked} />

                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
                    placeholder={isBlocked ? "يرجى الانتظار..." : placeholders[placeholderIdx]}
                    className="flex-1 bg-transparent text-white text-base focus:outline-none py-3 max-h-[140px] resize-none overflow-y-auto placeholder-slate-500 leading-relaxed custom-scrollbar"
                    rows={1}
                    style={{ minHeight: '44px' }}
                    dir="auto"
                    disabled={isBlocked}
                />

                <button 
                    onClick={() => handleSend()}
                    disabled={!input.trim() && attachments.length === 0}
                    className={`p-2 rounded-full flex items-center justify-center transition-all mb-1
                    ${(!input.trim() && attachments.length === 0) 
                        ? 'bg-transparent text-slate-500 cursor-not-allowed' 
                        : 'bg-white text-black hover:bg-slate-200'}`}
                >
                   {isTyping ? <Loader2 size={18} className="animate-spin" /> : <ArrowUp size={20} strokeWidth={3} />}
                </button>
            </div>
        </div>
        <div className="text-center mt-2 select-none">
            <p className="text-[10px] text-slate-500 font-medium flex items-center justify-center gap-1">
                جميع الحقوق محفوظة © Mora Chat <span className="text-amber-500 font-bold font-mono">2026</span>
            </p>
        </div>
      </div>
      
      {/* Code Review Modal & Notification Modal (Same as before) */}
      {showReviewModal && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn"><div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl relative overflow-hidden"><div className="flex justify-between items-center p-4 border-b border-white/10 bg-black/40"><div className="flex items-center gap-4"><h3 className="text-amber-400 font-bold flex items-center gap-2"><Play size={18} /> معاينة حية</h3><div className="flex bg-white/5 rounded-lg p-1 border border-white/10"><button onClick={() => setPreviewDevice('mobile')} className={`p-1.5 rounded transition-all ${previewDevice === 'mobile' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white hover:bg-white/5'}`} title="موبايل"><Smartphone size={16} /></button><button onClick={() => setPreviewDevice('tablet')} className={`p-1.5 rounded transition-all ${previewDevice === 'tablet' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white hover:bg-white/5'}`} title="تابلت"><Tablet size={16} /></button><button onClick={() => setPreviewDevice('desktop')} className={`p-1.5 rounded transition-all ${previewDevice === 'desktop' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white hover:bg-white/5'}`} title="كمبيوتر"><Monitor size={16} /></button></div></div><button onClick={() => setShowReviewModal(false)} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors"><X size={20} /></button></div><div className="flex-1 bg-[#1e1e1e] relative overflow-hidden flex justify-center items-center p-8 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]"><div className="bg-white shadow-2xl overflow-hidden transition-all duration-500 ease-in-out relative border-4 border-slate-800" style={{ width: getPreviewWidth(), height: '100%', borderRadius: previewDevice === 'mobile' ? '30px' : (previewDevice === 'tablet' ? '20px' : '8px'), maxHeight: previewDevice === 'mobile' ? '800px' : '100%' }}>{previewDevice === 'mobile' && (<div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-xl z-20"></div>)}<iframe title="live-preview" className="w-full h-full bg-white" sandbox="allow-scripts allow-modals" srcDoc={constructPreviewHTML(reviewCode)} /></div></div></div></div>)}
      {showNotifModal && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn"><div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-md p-6 relative shadow-2xl flex flex-col max-h-[80vh]"><div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2"><h3 className="text-xl font-bold flex items-center gap-2 text-white"><Bell size={20} className="text-amber-400" /> الإشعارات</h3><button onClick={() => setShowNotifModal(false)} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition"><X size={20} /></button></div><div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar p-1">{userNotifications.length === 0 ? (<div className="text-center py-10 text-slate-500"><Bell size={32} className="mx-auto mb-2 opacity-20" /><p className="text-sm">لا توجد إشعارات جديدة</p></div>) : (userNotifications.map(notif => (<div key={notif.id} className="bg-white/5 border border-white/5 p-4 rounded-xl hover:border-amber-500/20 transition-all group"><div className="flex justify-between items-start mb-2"><h4 className="font-bold text-amber-100 text-sm">{notif.title}</h4><span className="text-[9px] text-slate-500 bg-black/20 px-2 py-0.5 rounded">{notif.date}</span></div><p className="text-xs text-slate-300 leading-relaxed mb-3">{notif.message}</p><div className="flex gap-2 justify-end border-t border-white/5 pt-2"><button onClick={() => deleteUserNotification(notif.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-[10px] hover:bg-red-500 hover:text-white transition font-bold"><X size={12} /> حذف</button></div></div>)))}</div></div></div>)}
    </div>
  );
};

export default ChatInterface;