import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, Heart, Trash2, Calendar, Clock, MessageSquare } from 'lucide-react';

interface FavoritesProps {
    onClose?: () => void;
}

const Favorites: React.FC<FavoritesProps> = ({ onClose }) => {
  const { user, toggleLikeMessage } = useApp();

  if (!user) return null;

  const likes = user.likedMessages || [];

  return (
    <div className="min-h-screen bg-[#0f172a] p-6 overflow-y-auto relative font-cairo" dir="rtl">
        {/* Background */}
        <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-red-900/10 to-transparent pointer-events-none"></div>

        {/* Header */}
        <div className="flex justify-between items-center mb-8 relative z-10">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-red-500/10 rounded-full border border-red-500/20">
                    <Heart size={24} className="text-red-500 fill-red-500" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-l from-red-400 to-amber-200">الرسائل المفضلة</h1>
                    <p className="text-slate-400 text-xs">عدد الرسائل: {likes.length}</p>
                </div>
            </div>
            {onClose && (
                <button onClick={onClose} className="p-2 bg-slate-800/50 backdrop-blur rounded-full hover:bg-slate-700 text-slate-300 transition-colors">
                    <X size={24} />
                </button>
            )}
        </div>

        {/* Intro Banner */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-amber-500/20 p-6 rounded-2xl mb-8 relative overflow-hidden shadow-lg">
             <div className="absolute -left-10 -top-10 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl"></div>
             <div className="relative z-10">
                 <h2 className="text-lg font-bold text-amber-400 mb-2">قسم الإعجاب والمفضلة</h2>
                 <p className="text-slate-300 text-sm leading-relaxed">
                     هنا يتم حفظ جميع الرسائل التي نالت إعجابك للرجوع إليها لاحقاً بسهولة. يمكنك إدارة هذه القائمة وحذف ما لا تحتاجه في أي وقت.
                     يتم ترتيب الرسائل حسب تاريخ الإعجاب.
                 </p>
             </div>
        </div>

        {/* List */}
        <div className="grid gap-4 max-w-4xl mx-auto pb-20">
            {likes.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                    <Heart size={48} className="mx-auto mb-4 opacity-20" />
                    <p>لا توجد رسائل مفضلة حتى الآن</p>
                </div>
            ) : (
                likes.map((msg) => (
                    <div key={msg.id} className="bg-slate-900/60 backdrop-blur border border-white/5 p-5 rounded-2xl hover:border-amber-500/30 transition-all group relative">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2 text-xs text-amber-500/70 bg-amber-500/5 px-2 py-1 rounded">
                                {msg.role === 'user' ? '👤 أنت' : '🤖 Mora AI'}
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] text-slate-500 flex items-center gap-1" dir="ltr">
                                    {new Date(msg.timestamp).toLocaleString('ar-EG')}
                                    <Clock size={10} />
                                </span>
                                <button 
                                    onClick={() => toggleLikeMessage(msg)}
                                    className="text-slate-500 hover:text-red-400 transition-colors p-1" 
                                    title="إزالة من المفضلة"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap pl-8">
                            {msg.content}
                        </div>
                    </div>
                ))
            )}
        </div>
    </div>
  );
};

export default Favorites;