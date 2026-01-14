
import React from 'react';
import { useApp } from '../../context/AppContext';
import { MessageSquarePlus, User, LayoutDashboard, LogOut, MessageSquare, Trash2, X, Sparkles, Heart, Headset, Code, Loader2 } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isOpen, onClose }) => {
  const { createNewSession, logout, user, sessions, loadSession, deleteSession, currentSession, typingSessions } = useApp();
  
  const isAdmin = user?.username === 'admen';

  return (
    <>
        {/* Mobile/Desktop Overlay */}
        {isOpen && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose}></div>
        )}

        {/* Sidebar */}
        <div className={`fixed inset-y-0 right-0 w-[320px] bg-gradient-to-br from-[#1a1205] via-[#0f172a] to-[#0a101f] border-l border-amber-500/20 flex flex-col z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'} shadow-[0_0_50px_rgba(0,0,0,0.8)] h-full`}>
            
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-amber-500/10 relative overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-amber-500/5 animate-pulse pointer-events-none"></div>
                
                <button 
                    onClick={() => { createNewSession(); setView('chat'); onClose(); }}
                    className="flex-1 flex items-center justify-start gap-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-100 py-3 px-4 rounded-xl border border-amber-500/20 transition-all text-sm group"
                >
                    <div className="p-1.5 bg-amber-500 rounded-full text-black group-hover:rotate-90 transition-transform shadow-[0_0_10px_rgba(245,158,11,0.5)]">
                        <MessageSquarePlus size={16} />
                    </div>
                    <span className="font-bold">محادثة جديدة</span>
                </button>
                
                <button onClick={onClose} className="mr-3 text-slate-400 hover:text-white p-2 hover:bg-white/5 rounded-full transition-colors">
                     <X size={20} />
                </button>
            </div>

            {/* Chat History - FULL HEIGHT SCROLL */}
            <div className="flex-1 overflow-y-auto px-2 scrollbar-thin scrollbar-thumb-amber-900/50 custom-scrollbar">
                <div className="text-[10px] font-bold text-amber-500/50 mb-2 px-3 mt-4 uppercase tracking-wider">سجل الدردشات</div>
                
                {sessions.length === 0 ? (
                    <div className="text-center text-slate-600 text-xs py-8 italic">لا توجد محادثات سابقة</div>
                ) : (
                    sessions.map(session => {
                        const isTyping = typingSessions.has(session.id);
                        return (
                        <div 
                            key={session.id}
                            className={`group relative flex items-center gap-3 px-3 py-3.5 rounded-xl cursor-pointer transition-all mb-1 ${currentSession?.id === session.id ? 'bg-amber-500/10 text-amber-100 border border-amber-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
                            onClick={() => { loadSession(session.id); setView('chat'); onClose(); }}
                        >
                            {/* Icon Logic */}
                            {isTyping ? (
                                <Loader2 size={16} className="text-amber-400 animate-spin" />
                            ) : (
                                <MessageSquare size={16} className={currentSession?.id === session.id ? 'text-amber-400' : 'text-slate-600'} />
                            )}
                            
                            <span className="truncate text-sm flex-1 text-right font-light relative">
                                {session.title}
                                {/* Red Dot for Unread */}
                                {session.hasUnread && currentSession?.id !== session.id && (
                                    <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_5px_rgba(239,68,68,0.8)] animate-pulse"></span>
                                )}
                            </span>
                            
                            <button 
                                onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }}
                                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-full transition-all"
                                title="حذف"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    )})
                )}
            </div>

            {/* Menu Items */}
            <div className="p-3 border-t border-amber-500/10 space-y-1 bg-black/20 backdrop-blur-sm shrink-0">
                <button 
                    onClick={() => { setView('profile'); onClose(); }}
                    className={`w-full text-right px-4 py-3.5 rounded-xl flex items-center gap-4 transition-colors ${currentView === 'profile' ? 'bg-amber-500/10 text-amber-400' : 'text-slate-300 hover:bg-white/5'}`}
                >
                    <User size={20} />
                    <div className="flex flex-col items-start">
                        <span className="text-sm font-bold">الملف الشخصي</span>
                        <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded mt-1 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                            {user?.plan}
                        </span>
                    </div>
                </button>

                <button 
                    onClick={() => { setView('favorites'); onClose(); }}
                    className={`w-full text-right px-4 py-3.5 rounded-xl flex items-center gap-4 transition-colors ${currentView === 'favorites' ? 'bg-amber-500/10 text-amber-400' : 'text-slate-300 hover:bg-white/5'}`}
                >
                    <Heart size={20} className={currentView === 'favorites' ? 'text-red-500 fill-red-500' : 'text-slate-400'} />
                    <span className="text-sm font-bold">الإعجاب (المفضلة)</span>
                </button>

                <button 
                    onClick={() => { setView('plans'); onClose(); }}
                    className={`relative w-full text-right px-4 py-3.5 rounded-xl flex items-center gap-4 transition-colors ${currentView === 'plans' ? 'bg-amber-500/10 text-amber-400' : 'text-slate-300 hover:bg-white/5'}`}
                >
                    <Sparkles size={20} className="text-amber-400 animate-pulse" />
                    <span className="text-sm font-bold">الترقية لـ Plus</span>
                    
                    {/* RED DOT NOTIFICATION */}
                    {user?.planNotification && (
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.6)]"></span>
                    )}
                </button>

                 <button 
                    onClick={() => { setView('support'); onClose(); }}
                    className={`w-full text-right px-4 py-3.5 rounded-xl flex items-center gap-4 transition-colors ${currentView === 'support' ? 'bg-amber-500/10 text-amber-400' : 'text-slate-300 hover:bg-white/5'}`}
                >
                    <Headset size={20} className="text-cyan-400" />
                    <span className="text-sm font-bold">الدعم الفني</span>
                </button>

                <button 
                    onClick={() => { setView('developer'); onClose(); }}
                    className={`w-full text-right px-4 py-3.5 rounded-xl flex items-center gap-4 transition-colors ${currentView === 'developer' ? 'bg-amber-500/10 text-amber-400' : 'text-slate-300 hover:bg-white/5'}`}
                >
                    <Code size={20} className="text-purple-400" />
                    <span className="text-sm font-bold">المطور</span>
                </button>

                {isAdmin && (
                    <button 
                        onClick={() => { setView('admin'); onClose(); }}
                        className={`w-full text-right px-4 py-3.5 rounded-xl flex items-center gap-4 transition-colors ${currentView === 'admin' ? 'bg-amber-500/10 text-amber-400' : 'text-slate-300 hover:bg-white/5'}`}
                    >
                        <LayoutDashboard size={20} />
                        <span className="text-sm font-bold">لوحة التحكم</span>
                    </button>
                )}

                <button 
                    onClick={logout}
                    className="w-full flex items-center gap-4 px-4 py-3.5 text-red-400 hover:bg-red-900/20 rounded-xl transition-colors mt-2 border border-transparent hover:border-red-900/30"
                >
                    <LogOut size={20} />
                    <span className="text-sm font-bold">تسجيل الخروج</span>
                </button>
            </div>
        </div>
    </>
  );
};

export default Sidebar;
