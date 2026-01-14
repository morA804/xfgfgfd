import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Zap, Star, PenTool } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface WelcomeProps {
    onStart: () => void;
    onLogin: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ onStart, onLogin }) => {
  const { appSettings } = useApp();
  const [isVisible, setIsVisible] = useState(false);
  
  // Typewriter State
  const fullText = "اكتشف أفقاً جديداً مع ذكاء اصطناعي يفهمك. نقدم لك تجربة محادثة استثنائية، قدرات برمجية فائقة، وتحليلاً دقيقاً للبيانات.";
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    setIsVisible(true);
    
    // Start typing after a slight delay
    setTimeout(() => setIsTyping(true), 500); // Faster start
  }, []);

  useEffect(() => {
      if (isTyping) {
          if (displayedText.length < fullText.length) {
              const timeout = setTimeout(() => {
                  setDisplayedText(fullText.slice(0, displayedText.length + 1));
              }, 15); // Fast typing speed (Professional)
              return () => clearTimeout(timeout);
          } else {
              setIsTyping(false);
          }
      }
  }, [displayedText, isTyping, fullText]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050b14] relative overflow-hidden text-center p-6 font-cairo perspective-1000">
       
       {/* --- Professional Background Layers --- */}
      <div className="absolute inset-0 z-0 pointer-events-none">
          {/* Deep Nebula Gradient */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-slate-900 via-[#0f172a] to-black opacity-90"></div>
          
          {/* Animated Orbs */}
          <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-amber-600/10 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>
          
          {/* Grid Pattern Overlay */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
      </div>

      {/* --- Main Content --- */}
      <div className="z-10 flex flex-col items-center max-w-lg w-full">
          
          {/* 1. Interactive Logo Section */}
          <div 
            className={`relative mb-10 transition-all duration-1000 ease-out transform ${isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-10'}`}
          >
                {/* Rotating Rings */}
                <div className="absolute inset-[-20px] border border-amber-500/20 rounded-full animate-spin-slow pointer-events-none"></div>
                <div className="absolute inset-[-10px] border border-dashed border-white/10 rounded-full animate-reverse-spin pointer-events-none"></div>
                
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-2xl animate-pulse"></div>

                {/* Logo Container */}
                <div className="w-40 h-40 rounded-full bg-slate-900 border-2 border-amber-500/30 flex items-center justify-center overflow-hidden relative shadow-[0_0_50px_rgba(245,158,11,0.3)] group cursor-pointer transition-transform hover:scale-105">
                    <img 
                        src={appSettings.appLogo} 
                        alt="Mora Logo" 
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500"
                    />
                    {/* Shine Effect over Logo */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                </div>

                {/* Floating Badge */}
                <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-black text-[10px] font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1 animate-bounce-slow border border-amber-400/50">
                    <Zap size={10} fill="currentColor" />
                    <span>AI POWERED</span>
                </div>
          </div>

          {/* 2. Title & Typewriter Description */}
          <div className={`transition-all duration-1000 delay-300 ease-out transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">Mora</span>
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-600 ml-2">Chat</span>
              </h1>
              
              {/* Typewriter Container */}
              <div className="max-w-xl mx-auto mb-10 border-t border-white/5 pt-6 relative px-2 min-h-[100px]">
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[1px] w-20 h-[1px] bg-gradient-to-r from-transparent via-amber-500 to-transparent"></span>
                  
                  <div className="relative inline-block text-right">
                      <p className="text-slate-300 text-lg leading-relaxed font-light inline">
                          {displayedText}
                      </p>
                      {/* Interactive Pen Cursor */}
                      <span className={`inline-block align-middle mr-1 ${isTyping ? 'opacity-100' : 'opacity-0'}`}>
                           <PenTool size={20} className="text-amber-400 fill-amber-400 animate-bounce" style={{ transform: 'rotate(270deg)' }} />
                      </span>
                  </div>
              </div>
          </div>

          {/* 3. Action Buttons */}
          <div className={`w-full flex flex-col gap-4 transition-all duration-1000 delay-500 ease-out transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              
              {/* Start Button - Transparent, Professional, Smaller & Interactive */}
              <button 
                onClick={onStart}
                className="group relative w-full max-w-xs mx-auto py-3 bg-white/5 hover:bg-amber-500/10 backdrop-blur-md border border-amber-500/30 hover:border-amber-500/60 rounded-full font-bold text-amber-300 text-base shadow-[0_0_15px_rgba(245,158,11,0.1)] hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 active:scale-95 overflow-hidden"
              >
                  {/* Sheen Animation */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
                  
                  <div className="relative flex items-center justify-center gap-2">
                      <Sparkles size={18} className="text-amber-400 animate-pulse" />
                      <span className="tracking-wide">ابـدأ رحلتـك الآن</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform text-amber-400" />
                  </div>
              </button>

              {/* Login Link - Clean & Minimal */}
              <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="text-slate-500 text-sm">لديك حساب بالفعل؟</span>
                  <button 
                    onClick={onLogin}
                    className="text-amber-400 hover:text-amber-300 text-sm font-bold border-b border-amber-400/30 hover:border-amber-400 transition-all pb-0.5"
                  >
                      تسجيل الدخول
                  </button>
              </div>
          </div>

          {/* 4. Footer Info */}
          <div className={`mt-16 flex items-center justify-center gap-6 text-slate-600 text-xs transition-all duration-1000 delay-700 transform ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
              <div className="flex items-center gap-1">
                  <Star size={10} className="text-amber-500" />
                  <span>Version 7.0 Pro</span>
              </div>
              <div className="w-1 h-1 bg-slate-700 rounded-full"></div>
              <span>Secure & Encrypted</span>
          </div>

      </div>
    </div>
  );
};

export default Welcome;