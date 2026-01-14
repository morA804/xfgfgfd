import React from 'react';
import { X, Code, Cpu, Sparkles, Globe, Smartphone, Database, Layout, Server, Briefcase } from 'lucide-react';

interface DeveloperProps {
    onClose?: () => void;
}

const Developer: React.FC<DeveloperProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn overflow-y-auto">
        <div className="bg-gradient-to-b from-[#1a1205] to-[#0f172a] rounded-[2.5rem] p-1 border border-amber-500/30 max-w-md w-full shadow-[0_0_60px_rgba(245,158,11,0.15)] relative overflow-hidden my-auto">
             
             {/* Radiant Glows */}
             <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/20 rounded-full blur-[60px]"></div>
             <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/10 rounded-full blur-[60px]"></div>

            <div className="bg-slate-900/80 backdrop-blur-xl rounded-[2.3rem] p-8 flex flex-col items-center text-center relative z-10 max-h-[85vh] overflow-y-auto scrollbar-thin scrollbar-thumb-amber-900/50">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-20">
                    <X size={20} className="text-slate-300" />
                </button>

                {/* Image Container with Glow */}
                <div className="relative mb-6 group cursor-pointer mt-4">
                    <div className="absolute inset-0 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-full blur-md opacity-60 group-hover:opacity-100 transition-opacity duration-700 animate-pulse"></div>
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-amber-500/50 relative z-10 shadow-2xl">
                        <img 
                            src="https://i.postimg.cc/6qkf0ynb/20260104203339612.jpg" 
                            alt="Amr Lotfy" 
                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                        />
                    </div>
                    <div className="absolute bottom-1 right-2 bg-black/80 text-amber-400 p-1.5 rounded-full border border-amber-500/50 z-20">
                        <Code size={16} />
                    </div>
                </div>

                <h2 className="text-3xl font-bold text-white mb-1 tracking-wide">Amr Lotfy</h2>
                <p className="text-amber-400/80 text-sm font-bold uppercase tracking-widest mb-4">Senior Full Stack Developer</p>

                {/* Experience Badge */}
                <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-6">
                    <Briefcase size={14} className="text-cyan-400" />
                    <span className="text-xs text-slate-300 font-medium">+2 Years Experience</span>
                </div>

                <p className="text-slate-400 text-sm leading-relaxed mb-6 font-light px-2">
                    متخصص في بناء وتطوير تطبيقات الويب والموبايل المتكاملة بأحدث التقنيات. 
                    أحول الأفكار إلى واقع رقمي بتصميم عصري وأداء فائق.
                </p>

                {/* Services Grid */}
                <div className="w-full space-y-3 mb-6">
                    <div className="text-right text-xs font-bold text-slate-500 mb-2 mr-2">الخدمات والمهارات</div>
                    
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-gradient-to-br from-white/5 to-transparent p-3 rounded-xl border border-white/5 flex flex-col items-center gap-2 hover:bg-white/10 transition">
                            <Globe size={24} className="text-blue-400" />
                            <span className="text-xs text-slate-300 font-bold">Web Development</span>
                        </div>
                         <div className="bg-gradient-to-br from-white/5 to-transparent p-3 rounded-xl border border-white/5 flex flex-col items-center gap-2 hover:bg-white/10 transition">
                            <Layout size={24} className="text-pink-400" />
                            <span className="text-xs text-slate-300 font-bold">UI/UX Design</span>
                        </div>
                        <div className="bg-gradient-to-br from-white/5 to-transparent p-3 rounded-xl border border-white/5 flex flex-col items-center gap-2 hover:bg-white/10 transition">
                            <Database size={24} className="text-green-400" />
                            <span className="text-xs text-slate-300 font-bold">Backend & API</span>
                        </div>
                        <div className="bg-gradient-to-br from-white/5 to-transparent p-3 rounded-xl border border-white/5 flex flex-col items-center gap-2 hover:bg-white/10 transition">
                            <Sparkles size={24} className="text-amber-400" />
                            <span className="text-xs text-slate-300 font-bold">AI Integration</span>
                        </div>
                    </div>
                </div>

                {/* Tech Stack Horizontal Scroll (Visual only) */}
                <div className="flex gap-4 justify-center items-center opacity-50 mb-4">
                    <Code size={16} />
                    <Server size={16} />
                    <Smartphone size={16} />
                    <Database size={16} />
                    <Cpu size={16} />
                </div>
                
                <div className="w-12 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent rounded-full opacity-50"></div>
            </div>
        </div>
    </div>
  );
};

export default Developer;