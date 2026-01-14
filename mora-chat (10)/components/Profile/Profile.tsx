
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { PlanType, UserStatus } from '../../types';
import { AVATARS } from '../../constants';
import { User, CreditCard, Activity, Copy, X, Edit2, ArrowRightLeft, Sparkles, Camera, Shield, Phone, Globe, Hash, CheckCheck, Fingerprint, Rocket, Coins, Crown, Leaf, Clock, MapPin, Calendar, Zap, LayoutGrid, BarChart2, Star, Hexagon, BrainCircuit, Cpu, Database, Code, Mic, Trophy, UserCircle } from 'lucide-react';

interface ProfileProps {
    onClose?: () => void;
    onSwitchToPlans?: () => void;
}

const Profile: React.FC<ProfileProps> = ({ onClose, onSwitchToPlans }) => {
    const { user, updateUserProfile, updateUserPlan } = useApp();
    const [editMode, setEditMode] = useState(false);
    const [newName, setNewName] = useState(user?.name || '');
    const [copiedId, setCopiedId] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Cooldown Logic
    const [cooldownDisplay, setCooldownDisplay] = useState('');

    useEffect(() => {
        if (!user?.cooldownEnd) {
            setCooldownDisplay('');
            return;
        }
        const interval = setInterval(() => {
            const diff = user.cooldownEnd! - Date.now();
            if (diff > 0) {
                const h = Math.floor(diff / 3600000);
                const m = Math.floor((diff % 3600000) / 60000);
                const s = Math.floor((diff % 60000) / 1000);
                setCooldownDisplay(`${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
            } else {
                setCooldownDisplay('');
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [user?.cooldownEnd]);

    if (!user) return null;

    const handleSaveProfile = () => {
        updateUserProfile({ name: newName });
        setEditMode(false);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            updateUserProfile({ profilePic: reader.result as string });
          };
          reader.readAsDataURL(file);
        }
    };

    const handleSelectAvatar = (url: string) => {
        updateUserProfile({ profilePic: url });
    };

    const handleCopyId = () => {
        navigator.clipboard.writeText(user.id);
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 2000);
    }

    const handleDowngradeToFree = () => {
        if (confirm("هل أنت متأكد من رغبتك في العودة للباقة المجانية؟")) {
            updateUserPlan(PlanType.FREE, UserStatus.ACTIVE);
            alert("تم التحويل للباقة المجانية بنجاح.");
        }
    };

    const usagePercent = user.plan === PlanType.FREE 
        ? Math.min(100, Math.round(((user.messageCountSinceReset || 0) / 20) * 100))
        : Math.min(100, Math.round(((user.maxCredits - user.credits) / user.maxCredits) * 100));

    const isPro = user.plan !== PlanType.FREE;

    // Combine avatars for selection
    const allAvatars = [...AVATARS.male, ...AVATARS.female];

    return (
        <div className="fixed inset-0 bg-[#0f172a] overflow-hidden font-cairo text-slate-100 flex items-center justify-center z-50 animate-fadeIn" dir="rtl">
            
            {/* --- Realistic Ambient Background --- */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-br from-[#050505] via-[#111827] to-[#000] opacity-90"></div>
                <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-amber-600/10 rounded-full blur-[120px] animate-pulse delay-700"></div>
            </div>

            {/* --- Main Modern Container (Scrollable Wrapper) --- */}
            <div className="relative z-10 w-full max-w-6xl h-[95vh] md:h-[90vh] bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.5)] flex flex-col md:flex-row overflow-hidden">
                
                {onClose && (
                    <button onClick={onClose} className="absolute top-6 left-6 z-50 p-2 bg-black/20 hover:bg-white/10 backdrop-blur-md rounded-full transition text-slate-300 hover:text-white border border-white/5">
                        <X size={24} />
                    </button>
                )}

                {/* --- Left Column: Identity --- */}
                <div className="w-full md:w-[350px] bg-black/20 border-l border-white/5 p-8 flex flex-col items-center relative overflow-y-auto scrollbar-hide md:h-full h-auto flex-shrink-0">
                    {/* Avatar Ring */}
                    <div className="relative group cursor-pointer mb-4 mt-2">
                         <div className="absolute inset-0 bg-gradient-to-tr from-amber-500 via-purple-500 to-cyan-500 rounded-full blur animate-spin-slow opacity-70 group-hover:opacity-100 transition-opacity"></div>
                         <div className="relative w-40 h-40 rounded-full p-[3px] bg-[#0f172a]">
                             <img src={user.profilePic} alt="User" className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-500" />
                             <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => fileInputRef.current?.click()}>
                                <Camera size={32} className="text-white" />
                             </div>
                         </div>
                         <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                         
                         {/* Plan Badge */}
                         <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold border shadow-lg flex items-center gap-1 whitespace-nowrap ${isPro ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-black border-yellow-400' : 'bg-slate-700 text-white border-slate-600'}`}>
                             {isPro ? <Crown size={12} fill="black" /> : <Leaf size={12} />}
                             {user.plan}
                         </div>
                    </div>

                    {/* Avatar Selection Grid */}
                    <div className="flex gap-2 mb-6 p-2 bg-black/20 rounded-2xl border border-white/5 justify-center">
                        {allAvatars.map((url, idx) => (
                            <img 
                                key={idx} 
                                src={url} 
                                alt={`Avatar ${idx}`} 
                                className={`w-10 h-10 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 ${user.profilePic === url ? 'border-amber-400 scale-110' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                onClick={() => handleSelectAvatar(url)}
                            />
                        ))}
                    </div>

                    {/* Name Editing */}
                    <div className="w-full text-center mb-6">
                        {editMode ? (
                            <div className="flex gap-2 justify-center mb-2">
                                <input value={newName} onChange={e => setNewName(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-center text-white w-32 focus:border-amber-500 outline-none" />
                                <button onClick={handleSaveProfile} className="text-green-400"><CheckCheck size={20}/></button>
                            </div>
                        ) : (
                            <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2 group">
                                {user.name}
                                <button onClick={() => setEditMode(true)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-white"><Edit2 size={14}/></button>
                            </h2>
                        )}
                        <p className="text-sm text-slate-400 font-mono">@{user.username}</p>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 w-full mb-8">
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/5 text-center hover:bg-white/10 transition-colors">
                            <Calendar size={18} className="mx-auto mb-1 text-blue-400" />
                            <p className="text-[10px] text-slate-400">تاريخ الانضمام</p>
                            <p className="text-xs font-bold text-white">{user.joinDate.split(',')[0]}</p>
                        </div>
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/5 text-center hover:bg-white/10 transition-colors">
                            <MapPin size={18} className="mx-auto mb-1 text-red-400" />
                            <p className="text-[10px] text-slate-400">الدولة</p>
                            <p className="text-xs font-bold text-white">{user.country.name}</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-auto w-full space-y-3 pb-8 md:pb-0">
                         {user.plan === PlanType.FREE ? (
                             <button onClick={onSwitchToPlans} className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2">
                                 <Sparkles size={18} /> ترقية الحساب
                             </button>
                         ) : (
                            <button onClick={handleDowngradeToFree} className="w-full py-3 bg-white/5 hover:bg-white/10 text-red-400 font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-white/5">
                                 إلغاء الاشتراك
                             </button>
                         )}
                         <button onClick={handleCopyId} className="w-full py-3 bg-black/40 hover:bg-black/60 text-slate-400 font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-white/5 text-xs">
                             {copiedId ? <CheckCheck size={14} className="text-green-400"/> : <Copy size={14}/>} ID: {user.id.substring(0,8)}...
                         </button>
                    </div>
                </div>

                {/* --- Right Column: Interactive Dashboard (Scrollable) --- */}
                <div className="flex-1 p-8 overflow-y-auto custom-scrollbar h-full">
                    
                    {/* Welcome Header - RENAMED & STYLED (Icon Removed) */}
                    <div className="flex justify-between items-end mb-8 relative">
                        <div className="relative z-10">
                            <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-white to-amber-500 drop-shadow-2xl tracking-tighter" style={{ fontFamily: 'sans-serif' }}>
                                البروفايل
                            </h1>
                            <div className="h-1 w-24 bg-gradient-to-r from-amber-500 to-transparent mt-2 rounded-full"></div>
                            <p className="text-slate-400 text-sm mt-3 font-light flex items-center gap-2">
                                <UserCircle size={16} className="text-amber-500" />
                                مساحتك الشخصية المتكاملة
                            </p>
                        </div>
                        {/* Transparent Icon REMOVED from here */}
                    </div>

                    {/* Main Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        
                        {/* 1. Credit Card (Holographic) */}
                        <div className="relative group overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 p-6 shadow-2xl transition-transform hover:scale-[1.01]">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-[50px]"></div>
                            
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400"><Zap size={24} /></div>
                                    <span className="text-xs font-mono text-slate-500 border border-white/5 px-2 py-1 rounded">CREDIT BALANCE</span>
                                </div>
                                <div className="text-5xl font-black text-white mb-2 tracking-tighter">
                                    {user.plan === PlanType.FREE ? `${20 - (user.messageCountSinceReset || 0)}` : user.credits.toLocaleString()}
                                    <span className="text-lg text-slate-500 font-medium ml-2">{user.plan === PlanType.FREE ? '/ 20' : 'CR'}</span>
                                </div>
                                <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-1000" style={{ width: `${usagePercent}%` }}></div>
                                </div>
                                {cooldownDisplay && (
                                    <div className="mt-4 flex items-center gap-2 text-red-400 bg-red-500/10 p-2 rounded-lg text-xs font-bold border border-red-500/20">
                                        <Clock size={14} className="animate-spin-slow" />
                                        Wait Time: {cooldownDisplay}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 2. Referral Stats */}
                        <div className="relative group overflow-hidden rounded-3xl bg-slate-900 border border-white/10 p-6 shadow-xl">
                            <div className="flex justify-between items-center mb-4">
                                <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400"><Rocket size={24} /></div>
                                <button onClick={() => navigator.clipboard.writeText(user.referralCode)} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-white/5 px-2 py-1 rounded"><Copy size={12}/> نسخ الكود</button>
                            </div>
                            <h3 className="text-slate-400 text-sm mb-1">كود الدعوة الخاص بك</h3>
                            <div className="text-2xl font-mono font-bold text-white tracking-widest bg-black/30 p-3 rounded-xl border border-white/5 text-center mb-4 border-dashed border-blue-500/30">
                                {user.referralCode}
                            </div>
                            <div className="flex justify-between items-center text-xs text-slate-400">
                                <span>عدد الدعوات: <b className="text-white">{user.referralUsageCount}</b></span>
                                <span>المكافأة: <b className="text-green-400">50 CR / مستخدم</b></span>
                            </div>
                        </div>
                    </div>

                    {/* Features Grid */}
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><LayoutGrid size={18} className="text-purple-400"/> القدرات المفعلة</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-10">
                        {[
                            { name: 'تحليل الصور', active: true, icon: Camera, color: 'text-pink-400' },
                            { name: 'كتابة الأكواد', active: true, icon: Code, color: 'text-blue-400' },
                            { name: 'توليد الخطط', active: true, icon: Database, color: 'text-emerald-400' },
                            { name: 'GPT-4 Access', active: isPro, icon: Star, color: 'text-yellow-400' },
                        ].map((feat, i) => (
                            <div key={i} className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-3 transition-all hover:scale-105 ${feat.active ? 'bg-slate-800/50 border-white/10 hover:bg-slate-800' : 'bg-black/20 border-white/5 opacity-50 grayscale'}`}>
                                <div className={`p-3 rounded-full bg-black/40 ${feat.active ? 'shadow-lg' : ''}`}>
                                    <feat.icon size={20} className={feat.color} />
                                </div>
                                <span className="text-xs font-bold text-slate-300">{feat.name}</span>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Profile;
