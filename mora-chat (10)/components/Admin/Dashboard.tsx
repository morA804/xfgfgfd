import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { PlanType, UserStatus, PlanDetails, User, Coupon, AppSettings } from '../../types';
import { AVAILABLE_MODELS } from '../../constants';
import { 
    Users, Settings, CreditCard, Bell, Tag, BarChart3, 
    FileText, LogOut, Search, Check, X, Plus, Trash2, Edit, Save,
    Shield, Activity, ArrowUpRight, Clock, Calendar, ShieldAlert, ShieldCheck, Coins, Crown, ArrowRight, UserPlus, Link2, List, Lock, Unlock, RotateCcw, Send, Megaphone, Home, Copy, AlertCircle, Bot, CheckCircle2, MessageSquare, Reply, User as UserIcon, ToggleLeft, Eye
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

type AdminView = 'users' | 'settings' | 'plans' | 'subscriptions' | 'notifications' | 'coupons' | 'analytics' | 'referrals' | 'logs';

// Interface for Notification Log
interface NotificationLog {
    id: string;
    title: string;
    message: string;
    target: string;
    targetCode?: string;
    date: string;
}

interface AdminDashboardProps {
    onClose?: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const { 
      allUsers, adminUpdateUser, deleteUser, addCredits, logout,
      plans, appSettings, updateAppSettings, addPlan, updatePlan, deletePlan,
      logs, deleteLog, coupons, createCoupon, updateCoupon, deleteCoupon, 
      subscriptionRequests, handleSubscription, resetSubscription, deleteSubscription,
      addLog, transactions,
      sendNotificationToUser, notificationReplies, deleteNotificationReply
  } = useApp();

  const [currentView, setCurrentView] = useState<AdminView>('analytics');
  const [searchTerm, setSearchTerm] = useState('');
  
  // -- Plan Modal State --
  const [changingPlanUser, setChangingPlanUser] = useState<User | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  
  // -- Credit Modal State --
  const [creditModal, setCreditModal] = useState<{show: boolean, user: User | null}>({show: false, user: null});
  const [customCreditAmount, setCustomCreditAmount] = useState('');

  // -- Model Management Modal State --
  const [modelManagementUser, setModelManagementUser] = useState<User | null>(null);

  // -- Notification State --
  const [notifMessage, setNotifMessage] = useState('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifTarget, setNotifTarget] = useState('all');
  const [targetUserCode, setTargetUserCode] = useState(''); // Specific User Code
  const [notificationHistory, setNotificationHistory] = useState<NotificationLog[]>([]); // Notification History State
  const [editingNotifId, setEditingNotifId] = useState<string | null>(null); // For Edit Mode
  const [notifTab, setNotifTab] = useState<'send' | 'replies'>('send');

  // -- Settings State --
  const [localSettings, setLocalSettings] = useState<AppSettings>(appSettings);

  // Sync settings when loaded
  useEffect(() => {
      setLocalSettings(appSettings);
  }, [appSettings]);

  const handleSaveSettings = () => {
      updateAppSettings(localSettings);
      alert('تم حفظ الإعدادات بنجاح');
  };

  // -- Plan Editor Modal --
  const [planEditor, setPlanEditor] = useState<{show: boolean, mode: 'add'|'edit', plan: Partial<PlanDetails>}>({
      show: false,
      mode: 'add',
      plan: {}
  });

  // -- Form States --
  const [newCoupon, setNewCoupon] = useState({ 
      code: '', 
      discount: 0, 
      type: 'percent' as const, 
      durationDays: 30, 
      limit: 100 
  });
  
  // -- REAL CALCULATIONS --
  
  // 1. Calculate Real Total Revenue
  const realTotalRevenue = useMemo(() => {
      return transactions.reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  // 2. Generate Real Chart Data (Group by Month)
  const realRevenueData = useMemo(() => {
      const data: Record<string, number> = {};
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      transactions.forEach(t => {
          const date = new Date(t.date);
          const monthName = months[date.getMonth()];
          if (!data[monthName]) data[monthName] = 0;
          data[monthName] += t.amount;
      });

      return Object.keys(data).map(key => ({ name: key, val: data[key] }));
  }, [transactions]);

  const displayRevenueData = realRevenueData.length > 0 
      ? realRevenueData 
      : [{ name: 'No Data', val: 0 }];

  // 3. User Stats
  const userStats = [
      { name: 'Active', value: allUsers.filter(u => u.status === UserStatus.ACTIVE).length },
      { name: 'Pending', value: allUsers.filter(u => u.status === UserStatus.PENDING_PAYMENT).length },
      { name: 'Free', value: allUsers.filter(u => u.plan === PlanType.FREE).length },
  ];
  const COLORS = ['#10b981', '#f59e0b', '#3b82f6'];

  // -- Handlers --
  const handleCreateCoupon = () => {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + newCoupon.durationDays);
      
      const c: Coupon = {
          id: Date.now().toString(),
          code: newCoupon.code,
          discount: newCoupon.discount,
          type: newCoupon.type,
          durationDays: newCoupon.durationDays,
          expiry: expiryDate.toISOString(),
          createdAt: new Date().toLocaleString('ar-EG'),
          usageLimit: newCoupon.limit,
          used: 0
      };
      createCoupon(c);
      setNewCoupon({ code: '', discount: 0, type: 'percent', durationDays: 30, limit: 100 });
  };

  const handleOpenCreditModal = (user: User) => {
      setCreditModal({ show: true, user });
      setCustomCreditAmount('');
  };

  const handleAddCredits = (amount: number) => {
      if (creditModal.user) {
          addCredits(creditModal.user.id, amount);
          setCreditModal({ show: false, user: null });
      }
  };

  const openPlanModal = (user: User) => {
      setChangingPlanUser(user);
      setSelectedPlanId(user.plan);
  };

  const openModelManagement = (user: User) => {
      setModelManagementUser(user);
  };

  const toggleModelForUser = (model: string) => {
      if (!modelManagementUser) return;

      const currentUnlocked = modelManagementUser.customUnlockedModels || [];
      let newUnlocked: string[] = [];

      if (currentUnlocked.includes(model)) {
          // Relock
          newUnlocked = currentUnlocked.filter(m => m !== model);
      } else {
          // Unlock
          newUnlocked = [...currentUnlocked, model];
      }

      // Update User locally for Modal UI immediate feedback
      setModelManagementUser({ ...modelManagementUser, customUnlockedModels: newUnlocked });
      
      // Persist to DB
      adminUpdateUser(modelManagementUser.id, { customUnlockedModels: newUnlocked });
  };

  const confirmPlanChange = () => {
      if (changingPlanUser && selectedPlanId) {
          const planDetails = plans.find(p => p.type === selectedPlanId);
          if (!planDetails) {
              alert("حدث خطأ: تفاصيل الباقة غير موجودة");
              return;
          }
          adminUpdateUser(changingPlanUser.id, {
              plan: selectedPlanId as PlanType,
              status: UserStatus.ACTIVE,
              credits: planDetails.credits,
              maxCredits: planDetails.credits
          });
          alert(`تم تغيير الباقة بنجاح إلى ${planDetails.name} وتم تطبيق ${planDetails.credits} كريدت`);
          setChangingPlanUser(null);
      }
  };

  const handleSendNotification = () => {
      if(!notifTitle || !notifMessage) {
          alert("يرجى ملء العنوان ونص الرسالة");
          return;
      }

      let detailsText = `إلى ${notifTarget}`;
      
      // ACTUAL SENDING LOGIC via AppContext
      sendNotificationToUser(notifTarget as any, notifTitle, notifMessage, targetUserCode);

      if (notifTarget === 'specific') {
          if (!targetUserCode.trim()) {
              alert("يرجى إدخال كود الدعوة للمستخدم المستهدف");
              return;
          }
          const targetUser = allUsers.find(u => u.referralCode === targetUserCode.trim());
          if (!targetUser) {
              alert("لم يتم العثور على مستخدم بهذا الكود");
              return;
          }
          detailsText = `إلى المستخدم ${targetUser.username} (${targetUser.referralCode})`;
      }

      if (editingNotifId) {
          setNotificationHistory(prev => prev.map(n => 
              n.id === editingNotifId 
              ? { ...n, title: notifTitle, message: notifMessage, target: notifTarget, targetCode: targetUserCode } 
              : n
          ));
          addLog('تعديل إشعار', `تم تعديل الإشعار: "${notifTitle}"`);
          alert("تم تعديل الإشعار بنجاح");
          setEditingNotifId(null);
      } else {
          const newNotif: NotificationLog = {
              id: Date.now().toString(),
              title: notifTitle,
              message: notifMessage,
              target: notifTarget,
              targetCode: targetUserCode,
              date: new Date().toLocaleString('ar-EG'),
          };
          setNotificationHistory([newNotif, ...notificationHistory]);
          addLog('إشعار', `تم إرسال إشعار بعنوان "${notifTitle}" ${detailsText}`);
          alert(`تم إرسال وحفظ الإشعار بنجاح: ${detailsText}`);
      }
      setNotifTitle('');
      setNotifMessage('');
      setTargetUserCode('');
      setNotifTarget('all');
  };

  const handleEditNotification = (id: string) => {
      const notif = notificationHistory.find(n => n.id === id);
      if (notif) {
          setNotifTitle(notif.title);
          setNotifMessage(notif.message);
          setNotifTarget(notif.target);
          setTargetUserCode(notif.targetCode || '');
          setEditingNotifId(id);
      }
  };

  const handleDeleteNotification = (id: string) => {
      if (confirm('هل أنت متأكد من حذف هذا الإشعار من السجل؟')) {
          setNotificationHistory(prev => prev.filter(n => n.id !== id));
      }
  };

  const handleCancelEdit = () => {
      setEditingNotifId(null);
      setNotifTitle('');
      setNotifMessage('');
      setTargetUserCode('');
      setNotifTarget('all');
  };

  // Plan Editor Handlers
  const openPlanEditor = (mode: 'add' | 'edit', plan?: PlanDetails) => {
      if (mode === 'edit' && plan) {
          setPlanEditor({ show: true, mode: 'edit', plan: { ...plan } });
      } else {
          setPlanEditor({ 
              show: true, 
              mode: 'add', 
              plan: { 
                  id: Date.now().toString(),
                  type: 'custom', 
                  name: '', 
                  priceUSD: 0, 
                  credits: 100, 
                  sites: 1, 
                  features: [], 
                  color: 'bg-slate-500',
                  models: [] 
              } 
          });
      }
  };

  const savePlan = () => {
      const p = planEditor.plan as PlanDetails;
      if (!p.name || !p.type) return;

      if (planEditor.mode === 'add') {
          addPlan(p);
      } else {
          updatePlan(p.id, p);
      }
      setPlanEditor({ show: false, mode: 'add', plan: {} });
  };

  const getReferrerName = (code?: string) => {
      if (!code) return null;
      const referrer = allUsers.find(u => u.referralCode === code);
      return referrer ? referrer.username : code;
  };

  const SidebarItem = ({ view, icon: Icon, label }: { view: AdminView, icon: any, label: string }) => (
      <button 
        onClick={() => setCurrentView(view)}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${currentView === view ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
      >
          <Icon size={18} />
          <span className="font-medium">{label}</span>
      </button>
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a] text-white font-cairo flex overflow-hidden" dir="rtl">
      {/* Radiant Background */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[150px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[150px]"></div>
      </div>

      {/* Sidebar */}
      <div className="w-72 bg-slate-900/80 backdrop-blur-xl border-l border-white/5 flex flex-col z-20 shadow-2xl h-full">
          <div className="p-6 flex items-center justify-between border-b border-white/5 shrink-0">
              <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/30">
                      <Shield className="text-amber-400" />
                  </div>
                  <div>
                      <h1 className="font-bold text-lg">لوحة الإدارة</h1>
                      <p className="text-xs text-slate-500">Mora Admin Panel</p>
                  </div>
              </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
              <SidebarItem view="analytics" icon={BarChart3} label="الإيرادات والتقارير" />
              <SidebarItem view="users" icon={Users} label="إدارة المستخدمين" />
              <SidebarItem view="plans" icon={CreditCard} label="إدارة الباقات" />
              <SidebarItem view="subscriptions" icon={Activity} label="الاشتراكات والمدفوعات" />
              <SidebarItem view="settings" icon={Settings} label="تعديل التطبيق" />
              <SidebarItem view="coupons" icon={Tag} label="الكوبونات والعروض" />
              <SidebarItem view="referrals" icon={UserPlus} label="الحالات / الإحالات" />
              <SidebarItem view="notifications" icon={Bell} label="الإشعارات" />
              <SidebarItem view="logs" icon={FileText} label="سجلات النظام" />
          </div>

          <div className="p-4 border-t border-white/5 shrink-0 space-y-2">
              {onClose && (
                  <button onClick={onClose} className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-white/5 rounded-xl transition-colors">
                      <Home size={18} />
                      <span>العودة للمحادثة</span>
                  </button>
              )}
              <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                  <LogOut size={18} />
                  <span>تسجيل الخروج</span>
              </button>
          </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8 z-10 relative">
          
          {/* Top Bar */}
          <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">
                  {currentView === 'analytics' && 'لوحة المعلومات والتحليلات'}
                  {currentView === 'users' && 'إدارة المستخدمين'}
                  {currentView === 'plans' && 'إدارة الباقات'}
                  {currentView === 'settings' && 'إعدادات التطبيق العامة'}
                  {currentView === 'subscriptions' && 'طلبات الاشتراك المعلقة'}
                  {currentView === 'coupons' && 'إدارة الكوبونات والخصومات'}
                  {currentView === 'referrals' && 'نظام الإحالات (Referrals)'}
                  {currentView === 'notifications' && 'نظام الإشعارات'}
                  {currentView === 'logs' && 'سجلات النظام (Logs)'}
              </h2>
              <div className="flex items-center gap-4">
                  <div className="relative">
                      <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
                      <input 
                        type="text" 
                        placeholder="بحث سريع..." 
                        className="bg-slate-800/50 border border-white/10 rounded-full py-2 px-10 text-sm focus:outline-none focus:border-amber-500/50 w-64"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                  </div>
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-white/10">
                      <Bell size={18} className="text-slate-400" />
                  </div>
              </div>
          </div>

          {/* VIEWS */}

          {/* 1. ANALYTICS */}
          {currentView === 'analytics' && (
              <div className="space-y-6 animate-fadeIn">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {[
                          { label: 'إجمالي الدخل', val: `$${realTotalRevenue.toLocaleString()}`, color: 'from-amber-500 to-yellow-600' },
                          { label: 'المستخدمين النشطين', val: userStats[0].value, color: 'from-cyan-500 to-blue-600' },
                          { label: 'طلبات معلقة', val: subscriptionRequests.filter(r => r.status === 'pending').length, color: 'from-purple-500 to-pink-600' },
                          { label: 'الكوبونات النشطة', val: coupons.length, color: 'from-green-500 to-emerald-600' },
                      ].map((stat, idx) => (
                          <div key={idx} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-2xl relative overflow-hidden group">
                              <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl ${stat.color} opacity-20 blur-xl group-hover:opacity-30 transition-opacity`}></div>
                              <p className="text-slate-400 text-sm mb-1">{stat.label}</p>
                              <h3 className="text-3xl font-bold">{stat.val}</h3>
                              <div className="mt-4 flex items-center gap-1 text-green-400 text-xs">
                                  <ArrowUpRight size={14} />
                                  <span>بيانات حقيقية مباشرة</span>
                              </div>
                          </div>
                      ))}
                  </div>

                  {/* Charts - Visits Card Removed */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-2xl">
                          <h3 className="text-lg font-bold mb-6">تحليل الإيرادات (الدفع الفعلي)</h3>
                          <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={displayRevenueData}>
                                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                      <XAxis dataKey="name" stroke="#94a3b8" />
                                      <YAxis stroke="#94a3b8" />
                                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} />
                                      <Bar dataKey="val" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                                  </BarChart>
                              </ResponsiveContainer>
                          </div>
                      </div>
                      <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-2xl">
                          <h3 className="text-lg font-bold mb-6">توزيع المستخدمين</h3>
                          <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                  <PieChart>
                                      <Pie data={userStats} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                          {userStats.map((entry, index) => (
                                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                          ))}
                                      </Pie>
                                      <Tooltip />
                                  </PieChart>
                              </ResponsiveContainer>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {/* 2. USERS MANAGEMENT */}
          {currentView === 'users' && (
              <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden animate-fadeIn pb-20">
                  <div className="overflow-x-auto w-full">
                      <table className="w-full text-right min-w-[1000px]">
                          <thead className="bg-white/5 text-slate-300">
                              <tr>
                                  <th className="p-4">المستخدم</th>
                                  <th className="p-4">IP Address</th>
                                  <th className="p-4">كود الدعوة</th>
                                  <th className="p-4">الباقة</th>
                                  <th className="p-4">الكريدت</th>
                                  <th className="p-4">الحالة</th>
                                  <th className="p-4 text-center">الإجراءات</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                              {allUsers.filter(u => u.username.includes(searchTerm)).map(u => {
                                  const referrerName = getReferrerName(u.referredBy);
                                  return (
                                  <tr key={u.id} className="hover:bg-white/5 transition">
                                      <td className="p-4">
                                          <div className="font-bold text-white flex items-center gap-2">
                                            {u.username}
                                            {u.referredBy && <span className="bg-green-500/20 text-green-400 text-[9px] px-1 rounded border border-green-500/30">Referral</span>}
                                          </div>
                                          <div className="text-xs text-slate-500">{u.email}</div>
                                          {referrerName && (
                                              <div className="text-[10px] text-green-400 mt-1 font-bold flex items-center gap-1">
                                                  <Link2 size={10} />
                                                  تمت الدعوة بواسطة: {referrerName}
                                              </div>
                                          )}
                                      </td>
                                      
                                      <td className="p-4">
                                          <div className="flex items-center gap-2">
                                              <span className="font-mono text-xs text-slate-300 bg-black/20 px-2 py-1 rounded">
                                                  {u.ipAddress || '---'}
                                              </span>
                                              {u.ipAddress && (
                                                  u.status === UserStatus.BANNED ? (
                                                      <button 
                                                        onClick={() => adminUpdateUser(u.id, { status: UserStatus.ACTIVE })} 
                                                        className="text-green-400 hover:text-green-300 p-1"
                                                        title="Unban IP"
                                                      >
                                                          <Unlock size={14} />
                                                      </button>
                                                  ) : (
                                                      <button 
                                                        onClick={() => adminUpdateUser(u.id, { status: UserStatus.BANNED })} 
                                                        className="text-red-400 hover:text-red-300 p-1"
                                                        title="Ban IP"
                                                      >
                                                          <Lock size={14} />
                                                      </button>
                                                  )
                                              )}
                                          </div>
                                      </td>

                                      <td className="p-4">
                                          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => { navigator.clipboard.writeText(u.referralCode); alert('تم نسخ الكود'); }}>
                                              <span className="font-mono bg-amber-500/10 text-amber-300 px-2 py-1 rounded text-xs border border-amber-500/20 select-all">
                                                  {u.referralCode}
                                              </span>
                                              <Copy size={12} className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                          </div>
                                      </td>

                                      <td className="p-4"><span className="bg-amber-500/10 text-amber-400 px-2 py-1 rounded text-xs">{u.plan}</span></td>
                                      <td className="p-4">{u.credits}</td>
                                      <td className="p-4">
                                          <span className={`px-2 py-1 rounded text-xs ${u.status === UserStatus.ACTIVE ? 'bg-green-500/10 text-green-400' : (u.status === UserStatus.BANNED ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400')}`}>
                                              {u.status}
                                          </span>
                                      </td>
                                      <td className="p-4">
                                          <div className="flex justify-center gap-2">
                                              
                                              <button 
                                                onClick={() => { if(confirm(`تحذير: هل أنت متأكد تماماً من حذف المستخدم ${u.username}؟ سيتم حذف جميع بياناته نهائياً.`)) deleteUser(u.id); }} 
                                                className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition tooltip-container" 
                                                title="حذف المستخدم نهائياً"
                                              >
                                                  <Trash2 size={18} />
                                              </button>

                                              {u.status === UserStatus.BANNED ? (
                                                  <button 
                                                    onClick={() => adminUpdateUser(u.id, { status: UserStatus.ACTIVE })} 
                                                    className="p-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500 hover:text-white transition" 
                                                    title="فك الحظر"
                                                  >
                                                      <ShieldCheck size={18} />
                                                  </button>
                                              ) : (
                                                  <button 
                                                    onClick={() => adminUpdateUser(u.id, { status: UserStatus.BANNED })} 
                                                    className="p-2 bg-slate-500/10 text-slate-400 rounded-lg hover:bg-slate-500 hover:text-white transition" 
                                                    title="حظر المستخدم"
                                                  >
                                                      <ShieldAlert size={18} />
                                                  </button>
                                              )}

                                              <button 
                                                onClick={() => handleOpenCreditModal(u)} 
                                                className="p-2 bg-amber-500/10 text-amber-400 rounded-lg hover:bg-amber-500 hover:text-white transition" 
                                                title="زيادة كريدت"
                                              >
                                                  <Coins size={18} />
                                              </button>

                                              <button 
                                                onClick={() => openPlanModal(u)} 
                                                className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition" 
                                                title="تغيير الباقة"
                                              >
                                                  <Crown size={18} />
                                              </button>

                                              <button 
                                                onClick={() => openModelManagement(u)} 
                                                className="p-2 bg-purple-500/10 text-purple-400 rounded-lg hover:bg-purple-500 hover:text-white transition" 
                                                title="إدارة الموديلات"
                                              >
                                                  <Bot size={18} />
                                              </button>

                                          </div>
                                      </td>
                                  </tr>
                              )})}
                          </tbody>
                      </table>
                  </div>
              </div>
          )}

          {/* ... Rest of the component (Plans, Subscriptions, Settings, Coupons, Referrals, Notifications, Logs) kept as is, they were not requested to change ... */}
          {/* 3. PLANS MANAGEMENT (Restored) */}
          {currentView === 'plans' && (
              <div className="animate-fadeIn space-y-6">
                  <div className="flex justify-end">
                      <button 
                        onClick={() => openPlanEditor('add')}
                        className="bg-green-600 hover:bg-green-500 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-green-500/20 transition-all"
                      >
                          <Plus size={18} /> إضافة باقة جديدة
                      </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {plans.map(plan => (
                          <div key={plan.id} className="bg-slate-900/40 border border-white/10 rounded-2xl overflow-hidden hover:border-amber-500/30 transition-all group">
                              <div className={`h-2 ${plan.color || 'bg-slate-500'}`}></div>
                              <div className="p-6">
                                  <div className="flex justify-between items-start mb-4">
                                      <div>
                                          <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                                          <p className="text-slate-400 text-xs mt-1">{plan.type}</p>
                                      </div>
                                      <span className="text-2xl font-bold text-amber-400">${plan.priceUSD}</span>
                                  </div>

                                  <div className="space-y-2 mb-6 text-sm text-slate-300">
                                      <div className="flex justify-between bg-black/20 p-2 rounded">
                                          <span>الكريدت:</span>
                                          <span className="text-white font-bold">{plan.credits}</span>
                                      </div>
                                      <div className="flex justify-between bg-black/20 p-2 rounded">
                                          <span>المواقع:</span>
                                          <span className="text-white font-bold">{plan.sites}</span>
                                      </div>
                                  </div>

                                  <ul className="text-xs text-slate-400 space-y-1 mb-6 list-disc list-inside h-24 overflow-y-auto custom-scrollbar">
                                      {plan.features.map((f, i) => (
                                          <li key={i}>{f}</li>
                                      ))}
                                  </ul>

                                  <div className="flex gap-2 pt-4 border-t border-white/5">
                                      <button 
                                        onClick={() => openPlanEditor('edit', plan)}
                                        className="flex-1 py-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition font-bold text-sm"
                                      >
                                          تعديل
                                      </button>
                                      <button 
                                        onClick={() => { if(confirm('حذف هذه الباقة؟')) deletePlan(plan.id); }}
                                        className="flex-1 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition font-bold text-sm"
                                      >
                                          حذف
                                      </button>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {/* 4. SUBSCRIPTIONS MANAGEMENT */}
          {currentView === 'subscriptions' && (
              <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden animate-fadeIn pb-20">
                  <div className="p-4 border-b border-white/5 flex justify-between items-center">
                      <h3 className="font-bold flex items-center gap-2">
                          <Activity size={20} className="text-purple-400" />
                          طلبات الاشتراك المعلقة
                      </h3>
                      <span className="bg-purple-500/20 text-purple-400 text-xs px-2 py-1 rounded-full border border-purple-500/30">
                          {subscriptionRequests.filter(r => r.status === 'pending').length} طلب
                      </span>
                  </div>
                  
                  {subscriptionRequests.length === 0 ? (
                      <div className="p-10 text-center text-slate-500 flex flex-col items-center">
                          <CheckCircle2 size={40} className="mb-2 opacity-20" />
                          <p>لا توجد طلبات اشتراك معلقة حالياً</p>
                      </div>
                  ) : (
                      <div className="overflow-x-auto">
                          <table className="w-full text-right min-w-[800px]">
                              <thead className="bg-white/5 text-slate-300">
                                  <tr>
                                      <th className="p-4">المستخدم</th>
                                      <th className="p-4">الباقة المطلوبة</th>
                                      <th className="p-4">التاريخ</th>
                                      <th className="p-4">الحالة</th>
                                      <th className="p-4 text-center">الإجراءات</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                  {subscriptionRequests.map(req => (
                                      <tr key={req.id} className="hover:bg-white/5 transition">
                                          <td className="p-4 font-bold text-white">{req.userName}</td>
                                          <td className="p-4">
                                              <span className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded text-xs border border-blue-500/20">
                                                  {req.plan}
                                              </span>
                                          </td>
                                          <td className="p-4 text-sm text-slate-400" dir="ltr">{req.date}</td>
                                          <td className="p-4">
                                              <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                  req.status === 'approved' ? 'bg-green-500/10 text-green-400' :
                                                  req.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                                                  'bg-yellow-500/10 text-yellow-400'
                                              }`}>
                                                  {req.status === 'pending' ? 'قيد الانتظار' : req.status}
                                              </span>
                                          </td>
                                          <td className="p-4">
                                              {req.status === 'pending' && (
                                                  <div className="flex justify-center gap-2">
                                                      <button 
                                                          onClick={() => handleSubscription(req.id, true)}
                                                          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-bold transition shadow-lg shadow-green-500/20"
                                                      >
                                                          <Check size={14} /> موافقة
                                                      </button>
                                                      <button 
                                                          onClick={() => handleSubscription(req.id, false)}
                                                          className="flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition shadow-lg shadow-red-500/20"
                                                      >
                                                          <X size={14} /> رفض
                                                      </button>
                                                  </div>
                                              )}
                                              {req.status !== 'pending' && (
                                                  <div className="flex justify-center gap-2">
                                                      <button onClick={() => resetSubscription(req.id)} className="text-slate-500 hover:text-white p-2" title="إعادة تعيين"><RotateCcw size={14}/></button>
                                                      <button onClick={() => deleteSubscription(req.id)} className="text-slate-500 hover:text-red-400 p-2" title="حذف"><Trash2 size={14}/></button>
                                                  </div>
                                              )}
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  )}
              </div>
          )}

          {/* 5. SETTINGS, 6. COUPONS, 7. REFERRALS, 8. NOTIFICATIONS, 9. LOGS - All kept same structure */}
          {/* ... (Including Settings, Coupons, Referrals, Notifications, Logs sections which are same as original but part of full file) ... */}
          {currentView === 'settings' && (
              <div className="animate-fadeIn max-w-4xl mx-auto space-y-6">
                  {/* General Info */}
                  <div className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl shadow-xl">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-amber-400">
                          <Settings size={20} /> الإعدادات العامة
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                              <label className="block text-xs text-slate-400 mb-1">اسم التطبيق</label>
                              <input 
                                type="text" 
                                className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm focus:border-amber-500/50 outline-none"
                                value={localSettings.appName}
                                onChange={e => setLocalSettings({...localSettings, appName: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-xs text-slate-400 mb-1">رابط الشعار (URL)</label>
                              <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm focus:border-amber-500/50 outline-none"
                                    value={localSettings.appLogo}
                                    onChange={e => setLocalSettings({...localSettings, appLogo: e.target.value})}
                                />
                                <div className="w-10 h-10 rounded-lg bg-black border border-white/10 overflow-hidden shrink-0">
                                    <img src={localSettings.appLogo} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                              </div>
                          </div>
                          <div className="md:col-span-2">
                              <label className="block text-xs text-slate-400 mb-1">وصف التطبيق</label>
                              <textarea 
                                className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm focus:border-amber-500/50 outline-none"
                                value={localSettings.appDescription}
                                onChange={e => setLocalSettings({...localSettings, appDescription: e.target.value})}
                                rows={2}
                              />
                          </div>
                      </div>
                      
                      <div className="flex items-center gap-4 bg-black/20 p-4 rounded-xl border border-white/5">
                          <label className="text-sm text-slate-300">الكريدت الافتراضي للمستخدم الجديد:</label>
                          <input 
                            type="number" 
                            className="w-24 bg-slate-800 border border-white/10 rounded-lg p-2 text-center font-bold text-amber-400"
                            value={localSettings.defaultCredits}
                            onChange={e => setLocalSettings({...localSettings, defaultCredits: Number(e.target.value)})}
                          />
                      </div>
                  </div>

                  {/* Feature Toggles */}
                  <div className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl shadow-xl">
                      <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-cyan-400">
                          <ToggleLeft size={20} /> تفعيل / تعطيل المميزات
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {[
                              { key: 'registration', label: 'تسجيل مستخدمين جدد', icon: UserPlus },
                              { key: 'fileUpload', label: 'رفع الملفات والصور', icon: FileText },
                              { key: 'voiceInput', label: 'الإدخال الصوتي', icon: MessageSquare },
                              { key: 'codeCopy', label: 'نسخ الأكواد', icon: Copy },
                              { key: 'codePreview', label: 'معاينة الأكواد الحية', icon: Eye },
                              { key: 'likes', label: 'نظام الإعجاب والمفضلة', icon: FileText }, // Reusing Icon for generic feature
                          ].map((feat) => (
                              <div key={feat.key} className="flex items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
                                  <div className="flex items-center gap-3">
                                      <div className={`p-2 rounded-lg ${localSettings.features[feat.key as keyof typeof localSettings.features] ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                          <feat.icon size={18} />
                                      </div>
                                      <span className="text-sm font-medium">{feat.label}</span>
                                  </div>
                                  <button 
                                    onClick={() => setLocalSettings({
                                        ...localSettings, 
                                        features: {
                                            ...localSettings.features,
                                            [feat.key]: !localSettings.features[feat.key as keyof typeof localSettings.features]
                                        }
                                    })}
                                    className={`relative w-12 h-6 rounded-full transition-colors ${localSettings.features[feat.key as keyof typeof localSettings.features] ? 'bg-green-600' : 'bg-slate-700'}`}
                                  >
                                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${localSettings.features[feat.key as keyof typeof localSettings.features] ? 'left-1' : 'right-1'}`}></div>
                                  </button>
                              </div>
                          ))}
                      </div>
                  </div>

                  <div className="flex justify-end">
                      <button 
                        onClick={handleSaveSettings}
                        className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-transform hover:scale-105"
                      >
                          <Save size={20} /> حفظ كافة الإعدادات
                      </button>
                  </div>
              </div>
          )}

          {currentView === 'coupons' && (
              <div className="animate-fadeIn">
                  <div className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl mb-6 shadow-xl">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                          <Plus size={20} className="text-amber-400" />
                          إضافة كوبون جديد
                      </h3>
                      <div className="flex flex-wrap gap-4 items-end">
                          <div className="flex-1 min-w-[200px]">
                              <label className="block text-xs text-slate-400 mb-2">رمز الكوبون</label>
                              <div className="relative">
                                  <Tag className="absolute right-3 top-2.5 text-slate-500" size={16} />
                                  <input 
                                    type="text" 
                                    value={newCoupon.code} 
                                    onChange={e => setNewCoupon({...newCoupon, code: e.target.value})} 
                                    className="w-full bg-slate-800 rounded-xl py-2 px-10 text-sm border border-white/10 focus:border-amber-500/50 outline-none" 
                                    placeholder="Ex: RAMADAN2024" 
                                  />
                              </div>
                          </div>
                          <div className="w-32">
                              <label className="block text-xs text-slate-400 mb-2">الخصم (%)</label>
                              <input 
                                type="number" 
                                value={newCoupon.discount} 
                                onChange={e => setNewCoupon({...newCoupon, discount: Number(e.target.value)})} 
                                className="w-full bg-slate-800 rounded-xl py-2 px-4 text-sm border border-white/10 focus:border-amber-500/50 outline-none text-center" 
                              />
                          </div>
                          <div className="w-32">
                              <label className="block text-xs text-slate-400 mb-2">المدة (أيام)</label>
                              <div className="relative">
                                  <Calendar className="absolute right-3 top-2.5 text-slate-500" size={16} />
                                  <input 
                                    type="number" 
                                    value={newCoupon.durationDays} 
                                    onChange={e => setNewCoupon({...newCoupon, durationDays: Number(e.target.value)})} 
                                    className="w-full bg-slate-800 rounded-xl py-2 px-4 text-sm border border-white/10 focus:border-amber-500/50 outline-none text-center" 
                                  />
                              </div>
                          </div>
                          <button 
                            onClick={handleCreateCoupon}
                            className="bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black font-bold py-2.5 px-8 rounded-xl text-sm transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_25px_rgba(245,158,11,0.5)] transform hover:scale-105"
                          >
                              إنشاء
                          </button>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {coupons.map(c => (
                          <div key={c.id} className="bg-slate-900/40 border border-white/10 p-5 rounded-2xl relative group hover:border-amber-500/30 transition-all duration-300">
                              <div className="flex justify-between items-start mb-4">
                                  <div className="flex flex-col">
                                      <h3 className="text-2xl font-mono font-bold text-white tracking-wider flex items-center gap-2">
                                          <Tag size={20} className="text-amber-400" />
                                          {c.code}
                                      </h3>
                                      <span className="text-xs text-slate-500 mt-1">{c.id}</span>
                                  </div>
                                  <div className="bg-green-500/10 text-green-400 px-3 py-1 rounded-lg font-bold text-lg">
                                      {c.discount}%
                                  </div>
                              </div>
                              
                              <div className="space-y-2 mb-4">
                                  <div className="flex justify-between text-sm text-slate-400 bg-black/20 p-2 rounded-lg">
                                      <div className="flex items-center gap-2">
                                          <Calendar size={14} className="text-slate-500" />
                                          <span>المدة:</span>
                                      </div>
                                      <span className="text-white">{c.durationDays} يوم</span>
                                  </div>
                                  <div className="flex justify-between text-sm text-slate-400 bg-black/20 p-2 rounded-lg">
                                      <div className="flex items-center gap-2">
                                          <Activity size={14} className="text-slate-500" />
                                          <span>الاستخدام:</span>
                                      </div>
                                      <span className="text-white">{c.used} / {c.usageLimit}</span>
                                  </div>
                              </div>

                              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                                      <Clock size={12} />
                                      <span dir="ltr">{c.createdAt}</span>
                                  </div>
                                  <div className="flex gap-2">
                                      <button onClick={() => alert("Edit")} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition" title="تعديل">
                                          <Edit size={16} />
                                      </button>
                                      <button onClick={() => deleteCoupon(c.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition" title="حذف">
                                          <Trash2 size={16} />
                                      </button>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {currentView === 'referrals' && (
              <div className="animate-fadeIn space-y-6">
                  {/* Top Referrers Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-gradient-to-r from-emerald-900/50 to-emerald-800/50 p-6 rounded-2xl border border-emerald-500/20">
                          <h3 className="text-emerald-400 font-bold mb-2">إجمالي الإحالات الناجحة</h3>
                          <div className="text-4xl font-bold text-white">
                              {allUsers.filter(u => u.referredBy).length}
                          </div>
                      </div>
                      <div className="bg-gradient-to-r from-amber-900/50 to-amber-800/50 p-6 rounded-2xl border border-amber-500/20">
                          <h3 className="text-amber-400 font-bold mb-2">كريدت ممنوح (مكافآت)</h3>
                          <div className="text-4xl font-bold text-white">
                              {(Number(allUsers.filter(u => u.referredBy).length) * 50).toLocaleString()}
                          </div>
                      </div>
                      <div className="bg-gradient-to-r from-blue-900/50 to-blue-800/50 p-6 rounded-2xl border border-blue-500/20">
                          <h3 className="text-blue-400 font-bold mb-2">أعلى مستخدم دعوة</h3>
                          <div className="text-xl font-bold text-white truncate">
                              {(() => {
                                  const counts = allUsers.reduce((acc: Record<string, number>, u) => {
                                      if(u.referredBy) acc[u.referredBy] = (acc[u.referredBy] || 0) + 1;
                                      return acc;
                                  }, {} as Record<string, number>);
                                  const top = Object.entries(counts).sort((a: [string, number], b: [string, number]) => b[1] - a[1])[0];
                                  if(!top) return '---';
                                  const user = allUsers.find(u => u.referralCode === top[0]);
                                  return user ? `${user.username} (${top[1]})` : `${top[0]} (${top[1]})`;
                              })()}
                          </div>
                      </div>
                  </div>

                  {/* Referrers Table */}
                  <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl overflow-hidden pb-10">
                       <div className="p-4 bg-white/5 border-b border-white/5">
                           <h4 className="font-bold flex items-center gap-2">
                               <UserPlus size={18} className="text-amber-400"/> قائمة المستخدمين الأكثر دعوة
                           </h4>
                       </div>
                       <table className="w-full text-right">
                           <thead className="text-slate-400 bg-black/20 text-xs">
                               <tr>
                                   <th className="p-4">اسم المستخدم</th>
                                   <th className="p-4">كود الدعوة</th>
                                   <th className="p-4">عدد الدعوات</th>
                                   <th className="p-4">المكافآت المكتسبة</th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-white/5">
                               {(() => {
                                  const counts = allUsers.reduce((acc: Record<string, number>, u) => {
                                      if(u.referredBy) acc[u.referredBy] = (acc[u.referredBy] || 0) + 1;
                                      return acc;
                                  }, {} as Record<string, number>);
                                  
                                  return Object.entries(counts)
                                      .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
                                      .map(([code, count]) => {
                                          const user = allUsers.find(u => u.referralCode === code);
                                          return (
                                              <tr key={code} className="hover:bg-white/5 transition">
                                                  <td className="p-4 font-bold text-white">{user ? user.username : 'Unknown'}</td>
                                                  <td className="p-4 font-mono text-amber-400">{code}</td>
                                                  <td className="p-4">
                                                      <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded font-bold">{count}</span>
                                                  </td>
                                                  <td className="p-4 text-green-400 font-bold">{(Number(count) * 50).toLocaleString()} CR</td>
                                              </tr>
                                          );
                                      });
                               })()}
                               {allUsers.filter(u => u.referredBy).length === 0 && (
                                   <tr>
                                       <td colSpan={4} className="p-8 text-center text-slate-500 italic">لا توجد إحالات مسجلة حتى الآن</td>
                                   </tr>
                               )}
                           </tbody>
                       </table>
                  </div>
              </div>
          )}

          {currentView === 'notifications' && (
              <div className="animate-fadeIn">
                  <div className="flex gap-4 mb-6 border-b border-white/5 pb-2">
                      <button 
                        onClick={() => setNotifTab('send')} 
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${notifTab === 'send' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:bg-white/5'}`}
                      >
                          إرسال إشعار
                      </button>
                      <button 
                        onClick={() => setNotifTab('replies')} 
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${notifTab === 'replies' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:bg-white/5'}`}
                      >
                          الردود المستلمة
                          {notificationReplies.length > 0 && <span className="bg-red-500 text-white text-[9px] px-1.5 rounded-full">{notificationReplies.length}</span>}
                      </button>
                  </div>

                  {notifTab === 'send' ? (
                      <>
                        <div className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl mb-6 shadow-xl">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-amber-400">
                                <Megaphone size={20} />
                                {editingNotifId ? 'تعديل الإشعار الحالي' : 'إرسال إشعار جديد'}
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">عنوان الإشعار</label>
                                    <input 
                                        type="text" 
                                        value={notifTitle}
                                        onChange={e => setNotifTitle(e.target.value)}
                                        className="w-full bg-slate-800 rounded-xl p-3 text-sm border border-white/10 focus:border-amber-500/50 outline-none"
                                        placeholder="مثال: خصم خاص، تحديث جديد..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">نص الرسالة</label>
                                    <textarea 
                                        rows={3}
                                        value={notifMessage}
                                        onChange={e => setNotifMessage(e.target.value)}
                                        className="w-full bg-slate-800 rounded-xl p-3 text-sm border border-white/10 focus:border-amber-500/50 outline-none"
                                        placeholder="اكتب رسالتك هنا..."
                                    />
                                </div>
                                <div className="flex gap-4 items-end flex-wrap">
                                    <div className="flex-1 min-w-[200px]">
                                        <label className="block text-xs text-slate-400 mb-1">الفئة المستهدفة</label>
                                        <select 
                                            value={notifTarget}
                                            onChange={e => setNotifTarget(e.target.value)}
                                            className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none"
                                        >
                                            <option value="all">كل المستخدمين</option>
                                            <option value="free">الباقات المجانية</option>
                                            <option value="paid">الباقات المدفوعة</option>
                                            <option value="specific">مستخدم محدد (عبر الكود)</option>
                                        </select>
                                    </div>
                                    
                                    {notifTarget === 'specific' && (
                                        <div className="flex-1 min-w-[200px] animate-fadeIn">
                                            <label className="block text-xs text-amber-400 mb-1 font-bold">كود دعوة المستخدم</label>
                                            <input 
                                                type="text"
                                                value={targetUserCode}
                                                onChange={e => setTargetUserCode(e.target.value)}
                                                className="w-full bg-slate-800 border border-amber-500/30 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-500 font-mono"
                                                placeholder="Ex: 12345678"
                                            />
                                        </div>
                                    )}

                                    <div className="flex gap-2">
                                        {editingNotifId && (
                                            <button 
                                                onClick={handleCancelEdit}
                                                className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all"
                                            >
                                                إلغاء
                                            </button>
                                        )}
                                        <button 
                                            onClick={handleSendNotification}
                                            className="bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold py-2.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all min-w-[120px]"
                                        >
                                            {editingNotifId ? <Save size={16} /> : <Send size={16} />}
                                            {editingNotifId ? 'حفظ التعديلات' : 'إرسال'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-black/20 rounded-2xl border border-white/5 overflow-hidden">
                            <div className="p-4 border-b border-white/5 bg-slate-800/30 flex items-center gap-2">
                                <List size={18} className="text-slate-400" />
                                <h4 className="text-sm font-bold text-slate-300">سجل الإشعارات المرسلة</h4>
                            </div>
                            
                            <div className="max-h-[400px] overflow-y-auto p-2 space-y-2">
                                {notificationHistory.length === 0 ? (
                                    <div className="text-center py-10 text-slate-500 flex flex-col items-center gap-2">
                                        <AlertCircle size={24} className="opacity-50" />
                                        <p className="text-xs">لا توجد إشعارات سابقة</p>
                                    </div>
                                ) : (
                                    notificationHistory.map(notif => (
                                        <div key={notif.id} className="bg-slate-900/50 border border-white/5 p-4 rounded-xl flex justify-between items-start group hover:border-amber-500/20 transition-all">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-amber-400 font-bold text-sm">{notif.title}</span>
                                                    <span className="text-[10px] text-slate-500 bg-black/30 px-2 py-0.5 rounded border border-white/5 flex items-center gap-1">
                                                        <Clock size={10} /> {notif.date}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-300 mb-2 line-clamp-2">{notif.message}</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-slate-500 bg-white/5 px-2 py-0.5 rounded">
                                                        Target: {notif.target === 'specific' ? `Specific (${notif.targetCode})` : notif.target}
                                                    </span>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => handleEditNotification(notif.id)}
                                                    className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition"
                                                    title="تعديل"
                                                >
                                                    <Edit size={14} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteNotification(notif.id)}
                                                    className="p-1.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition"
                                                    title="حذف"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                      </>
                  ) : (
                      // REPLIES TAB
                      <div className="bg-black/20 rounded-2xl border border-white/5 overflow-hidden animate-fadeIn">
                          {notificationReplies.length === 0 ? (
                              <div className="text-center py-20 text-slate-500 flex flex-col items-center">
                                  <MessageSquare size={32} className="opacity-20 mb-2" />
                                  <p>لا توجد ردود جديدة من المستخدمين</p>
                              </div>
                          ) : (
                              <div className="p-4 space-y-3">
                                  {notificationReplies.map(reply => (
                                      <div key={reply.id} className="bg-slate-900/60 border border-blue-500/20 p-4 rounded-xl relative group">
                                          <div className="flex justify-between items-start mb-2">
                                              <div className="flex items-center gap-2">
                                                  <UserIcon size={16} className="text-blue-400" />
                                                  <span className="font-bold text-white text-sm">{reply.username}</span>
                                              </div>
                                              <span className="text-[10px] text-slate-500">{reply.date}</span>
                                          </div>
                                          <div className="bg-black/30 p-3 rounded-lg text-sm text-slate-200 leading-relaxed mb-2 border border-white/5">
                                              {reply.content}
                                          </div>
                                          <div className="flex justify-end">
                                              <button 
                                                onClick={() => deleteNotificationReply(reply.id)}
                                                className="flex items-center gap-1 text-[10px] text-red-400 hover:text-red-300 transition"
                                              >
                                                  <Trash2 size={12} /> حذف الرد
                                              </button>
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  )}
              </div>
          )}

          {currentView === 'logs' && (
              <div className="bg-black/20 p-4 rounded-xl font-mono text-sm space-y-2 h-[500px] overflow-y-auto animate-fadeIn">
                  {logs.map(log => (
                      <div key={log.id} className="border-b border-white/5 pb-2 mb-2 last:border-0 flex justify-between items-center group">
                          <div>
                            <span className="text-slate-500">[{log.timestamp}]</span> 
                            <span className="text-amber-500 mx-2">[{log.admin}]</span>
                            <span className="text-cyan-400 mx-2">{log.action}:</span>
                            <span className="text-slate-300">{log.details}</span>
                          </div>
                          <button 
                            onClick={() => deleteLog(log.id)}
                            className="text-slate-600 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="حذف السجل"
                          >
                              <Trash2 size={14} />
                          </button>
                      </div>
                  ))}
              </div>
          )}

      </div>

      {/* --- MODALS (Model Management, Plan Editor, Change Plan, Credit Modal) are kept as is ... */}
      
      {/* MODEL MANAGEMENT MODAL */}
      {modelManagementUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-purple-500/30 rounded-2xl w-full max-w-lg p-6 relative shadow-2xl overflow-y-auto max-h-[80vh]">
                  <button onClick={() => setModelManagementUser(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={20} /></button>
                  
                  <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-purple-500/30">
                          <Bot size={32} className="text-purple-400" />
                      </div>
                      <h3 className="text-xl font-bold">إدارة الموديلات</h3>
                      <p className="text-slate-400 text-sm">للمستخدم: <span className="text-white font-bold">{modelManagementUser.username}</span></p>
                  </div>

                  <div className="space-y-3 mb-6">
                      {AVAILABLE_MODELS.map((model) => {
                          const isFree = modelManagementUser.plan === PlanType.FREE;
                          // Check if locked by plan logic (Using the same index logic as frontend)
                          const modelIndex = AVAILABLE_MODELS.indexOf(model);
                          let lockedByPlan = true;

                          if (modelManagementUser.plan === PlanType.FREE && modelIndex <= 1) lockedByPlan = false;
                          else if (modelManagementUser.plan === PlanType.WEEKLY && modelIndex <= 3) lockedByPlan = false;
                          else if (modelManagementUser.plan === PlanType.MONTHLY && modelIndex <= 5) lockedByPlan = false;
                          else if (modelManagementUser.plan === PlanType.YEARLY) lockedByPlan = false;
                          
                          const explicitlyUnlocked = modelManagementUser.customUnlockedModels?.includes(model);
                          const isActuallyAvailable = !lockedByPlan || explicitlyUnlocked;

                          return (
                              <div key={model} className="flex items-center justify-between bg-white/5 p-4 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                                  <div className="flex flex-col">
                                      <span className="font-bold text-sm text-white flex items-center gap-2">
                                          {model.split('/').pop()?.replace(/-/g, ' ').replace(':free', '')}
                                      </span>
                                      <span className="text-[10px] text-slate-500 mt-1">
                                          {lockedByPlan ? 'يتطلب باقة أعلى' : 'متاح في الباقة'}
                                      </span>
                                  </div>
                                  
                                  <div className="flex items-center gap-3">
                                      {/* Status Badge */}
                                      {isActuallyAvailable ? (
                                          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded bg-green-500/20 text-green-400">
                                              <CheckCircle2 size={12} /> متاح
                                          </span>
                                      ) : (
                                          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded bg-red-500/20 text-red-400">
                                              <Lock size={12} /> مقفل
                                          </span>
                                      )}

                                      {/* Interactive Lock Button */}
                                      {lockedByPlan ? (
                                          <button 
                                              onClick={() => toggleModelForUser(model)}
                                              className={`p-2 rounded-full transition-all duration-300 shadow-lg group ${explicitlyUnlocked ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'}`}
                                              title={explicitlyUnlocked ? "اضغط للقفل" : "اضغط للفتح"}
                                          >
                                              {explicitlyUnlocked ? (
                                                  <Unlock size={16} className="text-black fill-current animate-fadeIn" />
                                              ) : (
                                                  <Lock size={16} className="text-white fill-current animate-fadeIn" />
                                              )}
                                          </button>
                                      ) : (
                                          // If model is included in plan (free model), just show open lock icon (disabled)
                                          <div className="p-2 rounded-full bg-slate-700/50 opacity-50 cursor-not-allowed">
                                              <Unlock size={16} className="text-slate-400" />
                                          </div>
                                      )}
                                  </div>
                              </div>
                          );
                      })}
                  </div>

                  <button 
                      onClick={() => setModelManagementUser(null)}
                      className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors"
                  >
                      إغلاق
                  </button>
              </div>
          </div>
      )}

      {/* PLAN EDITOR MODAL */}
      {planEditor.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-lg p-6 relative shadow-2xl overflow-y-auto max-h-[90vh]">
                  <h3 className="text-xl font-bold mb-6 text-center text-amber-400">
                      {planEditor.mode === 'add' ? 'إضافة باقة جديدة' : 'تعديل الباقة'}
                  </h3>
                  
                  <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">اسم الباقة</label>
                            <input 
                                type="text" 
                                className="w-full bg-slate-800 rounded-lg p-2.5 border border-white/10 focus:border-amber-500/50 outline-none text-sm"
                                value={planEditor.plan.name || ''}
                                onChange={e => setPlanEditor({...planEditor, plan: {...planEditor.plan, name: e.target.value}})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">المعرف (Type ID)</label>
                            <input 
                                type="text" 
                                className="w-full bg-slate-800 rounded-lg p-2.5 border border-white/10 focus:border-amber-500/50 outline-none text-sm"
                                value={planEditor.plan.type || ''}
                                onChange={e => setPlanEditor({...planEditor, plan: {...planEditor.plan, type: e.target.value}})}
                                disabled={planEditor.mode === 'edit'} // Disable editing ID
                            />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">السعر ($)</label>
                            <input 
                                type="number" 
                                className="w-full bg-slate-800 rounded-lg p-2.5 border border-white/10 focus:border-amber-500/50 outline-none text-sm"
                                value={planEditor.plan.priceUSD || 0}
                                onChange={e => setPlanEditor({...planEditor, plan: {...planEditor.plan, priceUSD: Number(e.target.value)}})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">الكريدت</label>
                            <input 
                                type="number" 
                                className="w-full bg-slate-800 rounded-lg p-2.5 border border-white/10 focus:border-amber-500/50 outline-none text-sm"
                                value={planEditor.plan.credits || 0}
                                onChange={e => setPlanEditor({...planEditor, plan: {...planEditor.plan, credits: Number(e.target.value)}})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-1">المواقع</label>
                            <input 
                                type="number" 
                                className="w-full bg-slate-800 rounded-lg p-2.5 border border-white/10 focus:border-amber-500/50 outline-none text-sm"
                                value={planEditor.plan.sites || 0}
                                onChange={e => setPlanEditor({...planEditor, plan: {...planEditor.plan, sites: Number(e.target.value)}})}
                            />
                        </div>
                      </div>

                      <div>
                          <label className="block text-xs text-slate-400 mb-1">المميزات (كل ميزة في سطر)</label>
                          <textarea 
                            rows={4}
                            className="w-full bg-slate-800 rounded-lg p-2.5 border border-white/10 focus:border-amber-500/50 outline-none text-sm"
                            value={planEditor.plan.features?.join('\n') || ''}
                            onChange={e => setPlanEditor({...planEditor, plan: {...planEditor.plan, features: e.target.value.split('\n')}})}
                          />
                      </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                      <button onClick={savePlan} className="flex-1 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition">حفظ</button>
                      <button onClick={() => setPlanEditor({show: false, mode: 'add', plan: {}})} className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl transition">إلغاء</button>
                  </div>
              </div>
          </div>
      )}

      {/* CHANGE PLAN MODAL (For User) */}
      {changingPlanUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-lg p-6 relative shadow-2xl">
                  <h3 className="text-xl font-bold mb-4 text-center">تغيير الباقة للمستخدم: <span className="text-amber-400">{changingPlanUser.username}</span></h3>
                  
                  <div className="space-y-3 mb-6">
                      {plans.map(plan => (
                          <div 
                            key={plan.id}
                            onClick={() => setSelectedPlanId(plan.type)}
                            className={`p-4 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${selectedPlanId === plan.type ? 'bg-amber-500/20 border-amber-500' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                          >
                              <div>
                                  <div className="font-bold text-white">{plan.name}</div>
                                  <div className="flex items-center gap-2">
                                     <span className="text-xs text-slate-400 bg-black/20 px-1.5 py-0.5 rounded">{plan.credits} Credits</span>
                                     <span className="text-xs text-slate-500">${plan.priceUSD}</span>
                                  </div>
                              </div>
                              {selectedPlanId === plan.type && <Check size={20} className="text-amber-500" />}
                          </div>
                      ))}
                  </div>

                  <div className="flex gap-3">
                      <button onClick={confirmPlanChange} className="flex-1 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition">تأكيد التغيير</button>
                      <button onClick={() => setChangingPlanUser(null)} className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl transition">إلغاء</button>
                  </div>
              </div>
          </div>
      )}

      {/* ADD CREDIT MODAL */}
      {creditModal.show && creditModal.user && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
                   <button onClick={() => setCreditModal({show: false, user: null})} className="absolute top-4 right-4 text-slate-400 hover:text-white"><X size={20} /></button>
                   
                   <div className="text-center mb-6">
                       <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
                           <Coins size={32} className="text-amber-400" />
                       </div>
                       <h3 className="text-xl font-bold">إضافة كريدت</h3>
                       <p className="text-slate-400 text-sm">للمستخدم: <span className="text-white font-bold">{creditModal.user.username}</span></p>
                   </div>

                   <div className="grid grid-cols-3 gap-3 mb-6">
                       {[20, 40, 60, 100, 500, 1000].map(amount => (
                           <button 
                                key={amount}
                                onClick={() => handleAddCredits(amount)}
                                className="bg-slate-800 hover:bg-amber-500/20 hover:border-amber-500/50 border border-white/5 rounded-xl py-3 text-sm font-bold transition-all"
                           >
                               +{amount}
                           </button>
                       ))}
                   </div>

                   <div className="relative mb-6">
                       <input 
                           type="number" 
                           placeholder="أدخل كمية مخصصة..." 
                           className="w-full bg-slate-950/50 border border-white/10 rounded-xl py-3 px-4 focus:border-amber-500/50 outline-none text-center"
                           value={customCreditAmount}
                           onChange={(e) => setCustomCreditAmount(e.target.value)}
                       />
                   </div>

                   <button 
                        onClick={() => {
                            const val = parseInt(customCreditAmount);
                            if (val > 0) handleAddCredits(val);
                        }}
                        disabled={!customCreditAmount || parseInt(customCreditAmount) <= 0}
                        className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold rounded-xl hover:shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                       تأكيد الإضافة
                   </button>
              </div>
           </div>
      )}

    </div>
  );
};

export default AdminDashboard;