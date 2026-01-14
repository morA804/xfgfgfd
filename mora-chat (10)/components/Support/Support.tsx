import React, { useState, useRef } from 'react';
import { X, Facebook, Instagram, Send, Mail, MessageCircle, Loader2 } from 'lucide-react';

interface SupportProps {
    onClose?: () => void;
}

// Simple beep sound for timer
const TIMER_BEEP = "data:audio/mp3;base64,SUQzBAAAAAABAFRYWFgAAAASAAADbWFqb3JfYnJhbmQAZGFzaABUWFhYAAAAEQAAA21pbm9yX3ZlcnNpb24AMABUWFhYAAAAHAAAA2NvbXBhdGlibGVfYnJhbmRzAGlzbzZtcDQxAFRTU0UAAAAPAAADTGF2ZjU5LjI3LjEwMAAAAAAAAAAAAAAA//uQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWgAAAA0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYaW5nAAAAHgAAAAQACAEFAKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiwLWrAAAAC2gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLXMAAAAC5gWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABjALXMAAAAC4gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLW8AAAAC5AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiwLW8AAAAC5gWtsAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC5AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC5AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABigLWsAAAAC4AWt8AAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//uQZAAABiALW8AAAAK6Ba3wAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq";

const Support: React.FC<SupportProps> = ({ onClose }) => {
  const [redirecting, setRedirecting] = useState<{ url: string; label: string } | null>(null);
  const [countdown, setCountdown] = useState(3);
  const beepRef = useRef(new Audio(TIMER_BEEP));

  const links = [
      { icon: Facebook, label: 'Facebook', url: 'https://www.facebook.com/share/1CDtFCSPVD/', color: 'text-blue-500' },
      { icon: Instagram, label: 'Instagram', url: 'https://www.instagram.com/eltopamr55?igsh=MWJ2MzJqaXBlZzRlaQ==', color: 'text-pink-500' },
      { icon: Send, label: 'Telegram', url: 'https://t.me/elto47', color: 'text-blue-400' },
      { icon: MessageCircle, label: 'WhatsApp', url: 'https://wa.me/201067941806', color: 'text-green-500' },
      { icon: Mail, label: 'Email', url: 'mailto:amrloutfy2006@gmail.com', color: 'text-red-400' },
  ];

  const handleLinkClick = (e: React.MouseEvent, url: string, label: string) => {
      e.preventDefault();
      setRedirecting({ url, label });
      setCountdown(3);
      
      beepRef.current.play().catch(() => {});

      const timer = setInterval(() => {
          setCountdown((prev) => {
              if (prev <= 1) {
                  clearInterval(timer);
                  window.open(url, '_blank');
                  setRedirecting(null);
                  return 0;
              }
              beepRef.current.play().catch(() => {});
              return prev - 1;
          });
      }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn font-cairo" dir="rtl">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-sm w-full relative shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
            
            {/* Redirect Overlay */}
            {redirecting && (
                <div className="absolute inset-0 bg-slate-900/95 z-20 flex flex-col items-center justify-center animate-fadeIn text-center p-6">
                    <Loader2 size={48} className="text-amber-500 animate-spin mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">جاري التحويل...</h3>
                    <p className="text-slate-400 mb-6">سيتم فتح {redirecting.label} خلال</p>
                    <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-400 to-yellow-600 animate-pulse">
                        {countdown}
                    </div>
                </div>
            )}

            <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
                <X size={20} className="text-slate-300" />
            </button>

            <h2 className="text-2xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 to-blue-400">تواصل معنا</h2>
            
            <div className="space-y-4">
                {links.map((link, idx) => (
                    <button 
                        key={idx}
                        onClick={(e) => handleLinkClick(e, link.url, link.label)}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-black/20 hover:bg-black/40 border border-white/5 hover:border-white/10 transition-all group"
                    >
                        <div className={`p-3 rounded-full bg-white/5 ${link.color} group-hover:scale-110 transition-transform`}>
                            <link.icon size={24} />
                        </div>
                        <span className="text-lg font-medium text-slate-200 group-hover:text-white">{link.label}</span>
                    </button>
                ))}
            </div>
        </div>
    </div>
  );
};

export default Support;