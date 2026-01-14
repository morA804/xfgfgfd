
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, Message, ChatSession, PlanType, UserStatus, Country, PlanDetails, AppSettings, Log, Coupon, SubscriptionRequest, Transaction, NotificationReply, UserNotification, MessageAttachment } from '../types';
import { db } from '../services/database';
import { COUNTRIES } from '../constants';
import { sendMessageToGemini } from '../services/geminiService';

interface AppContextType {
  user: User | null;
  register: (username: string, phone: string, pass: string, country: Country, gender: 'male' | 'female', profilePic?: string, referralCode?: string) => Promise<boolean>;
  login: (loginInput: string, pass: string) => Promise<boolean>;
  logout: () => void;
  updateUserPlan: (plan: PlanType, status: UserStatus) => void;
  updateUserProfile: (data: Partial<User>) => void;
  deductCredits: (amount: number) => boolean;
  addCredits: (userId: string, amount: number) => void;
  toggleLikeMessage: (message: Message) => void;
  
  // Notification System
  userNotifications: UserNotification[];
  sendNotificationToUser: (target: 'all' | 'free' | 'paid' | 'specific', title: string, message: string, specificCode?: string) => void;
  deleteUserNotification: (notifId: string) => void;
  replyToNotification: (notifId: string, content: string) => void;
  notificationReplies: NotificationReply[];
  deleteNotificationReply: (id: string) => void;

  // Chat
  currentSession: ChatSession | null;
  sessions: ChatSession[];
  createNewSession: () => string; // Returns string ID now
  loadSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;
  addMessageToSession: (msg: Message) => void; // Sync add
  checkAndResetCooldown: () => boolean; 
  
  // Background Chat Logic
  typingSessions: Set<string>; // IDs of sessions currently generating
  handleSendMessage: (sessionId: string, text: string, attachments: MessageAttachment[], modelName: string) => Promise<void>;
  markSessionAsRead: (sessionId: string) => void;

  // Admin Data
  allUsers: User[]; 
  plans: PlanDetails[];
  appSettings: AppSettings;
  logs: Log[];
  coupons: Coupon[];
  subscriptionRequests: SubscriptionRequest[];
  transactions: Transaction[]; 
  totalVisits: number;
  
  // Admin Actions
  adminUpdateUser: (userId: string, data: Partial<User>) => void;
  deleteUser: (userId: string) => void;
  updateAppSettings: (settings: AppSettings) => void;
  addPlan: (plan: PlanDetails) => void;
  updatePlan: (id: string, plan: Partial<PlanDetails>) => void;
  deletePlan: (id: string) => void;
  addLog: (action: string, details: string) => void;
  deleteLog: (logId: string) => void;
  handleSubscription: (reqId: string, approve: boolean) => void;
  resetSubscription: (reqId: string) => void;
  deleteSubscription: (reqId: string) => void;
  clearPlanNotification: () => void;
  createCoupon: (coupon: Coupon) => void;
  updateCoupon: (id: string, data: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  validateCoupon: (code: string) => Coupon | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [typingSessions, setTypingSessions] = useState<Set<string>>(new Set());

  const [plans, setPlans] = useState<PlanDetails[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [subscriptionRequests, setSubscriptionRequests] = useState<SubscriptionRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]); 
  const [notificationReplies, setNotificationReplies] = useState<NotificationReply[]>([]); 
  const [totalVisits, setTotalVisits] = useState(0);
  const [appSettings, setAppSettings] = useState<AppSettings>(db.settings);

  // Ref to track current session ID even inside async callbacks
  const currentSessionIdRef = useRef<string | null>(null);
  const currentSessionRef = useRef<ChatSession | null>(null);

  const refreshData = async () => {
      const dbUsers = await db.loadUsers(); 
      setAllUsers(dbUsers);
      await db.refreshAdminData();
      
      setPlans(db.plans);
      setLogs(db.logs);
      setCoupons(db.coupons);
      setSubscriptionRequests(db.subscriptionRequests);
      setTransactions(db.transactions);
      setNotificationReplies(db.notificationReplies);
      setAppSettings(db.settings);
      setTotalVisits(db.visits);
  };

  // Initial Load & Realtime Subscription
  useEffect(() => {
    refreshData();

    const activeUserId = localStorage.getItem('mora_active_user_id');
    if (activeUserId) {
        const fetchUserData = async () => {
             const found = await db.getUser(activeUserId);
             if (found) {
                 setUser(found);
                 const userSessions = await db.getSessionsByUser(found.id);
                 setSessions(userSessions);
             }
        };
        fetchUserData();
    }

    // --- REALTIME LISTENER ---
    const unsubscribe = db.subscribe((payload) => {
        // Trigger a full refresh when critical tables change
        // In a more complex app, we would update specific state items
        if (['users', 'subscription_requests', 'logs', 'coupons', 'app_settings'].includes(payload.table)) {
            refreshData();
            
            // If the currently logged in user was updated (e.g. credits added), refresh them specifically
            if (payload.table === 'users' && user && payload.new && payload.new.id === user.id) {
                db.getUser(user.id).then(u => { if (u) setUser(u); });
            }
        }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
      currentSessionIdRef.current = currentSession?.id || null;
      currentSessionRef.current = currentSession;
  }, [currentSession]);

  // --- Background Chat Logic ---

  const handleSendMessage = async (sessionId: string, text: string, attachments: MessageAttachment[], modelName: string) => {
      // 1. Add User Message Locally & DB - IMMEDIATE VISIBILITY
      const userMsg: Message = {
          id: Date.now().toString(),
          role: 'user',
          content: text, 
          timestamp: Date.now(),
          attachments: attachments
      };

      // Helper to update specific session in state IMMEDIATEY
      const updateSessionState = (sid: string, newMsg: Message, isUnread: boolean) => {
          setSessions(prevSessions => {
              const newSessions = prevSessions.map(s => {
                  if (s.id === sid) {
                      const updatedS = { ...s, messages: [...s.messages, newMsg], hasUnread: isUnread };
                      // IMPORTANT: Update Current Session State if it matches
                      if (currentSessionIdRef.current === sid) {
                          setCurrentSession(updatedS); 
                      }
                      return updatedS;
                  }
                  return s;
              });
              return newSessions;
          });
          
          // Update DB
          const session = db.getSession(sid);
          if (session) {
              const updatedMsgs = [...session.messages, newMsg];
              // Fire and forget update
              db.updateSession(sid, { messages: updatedMsgs, hasUnread: isUnread });
          }
      };

      // IMMEDIATE UI UPDATE
      updateSessionState(sessionId, userMsg, false);
      setTypingSessions(prev => new Set(prev).add(sessionId));

      const session = sessions.find(s => s.id === sessionId); 
      // Safe guard if session isn't found in state yet (e.g. freshly created), build from msg
      const currentMessages = session ? [...session.messages, userMsg] : [userMsg];
      const history = [...currentMessages.map(m => ({ role: m.role, parts: [{ text: m.content }] }))];

      let promptToSend = text;
      
      // Logic to detect Plan Approval (Hidden Prompt)
      const lastMsg = currentMessages[currentMessages.length - 2]; 
      // This is now handled more explicitly in the UI via specific function calls, but kept as fallback for typed text
      if (lastMsg && lastMsg.isPlanProposal && (text.includes('موافق') || text.includes('ok') || text.includes('ابدا'))) {
          promptToSend += "\n\n(SYSTEM: The user APPROVED the plan. Execute the plan immediately and write the full code/response now.)";
      }

      try {
          const responseText = await sendMessageToGemini(promptToSend, history, 'auto', attachments);

          // Detect if response is a Plan Proposal
          const isPlan = responseText.includes('# PLAN_PROPOSAL');

          const botMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            content: responseText.replace('# PLAN_PROPOSAL', '').trim(), // Remove marker for display
            timestamp: Date.now(),
            isPlanProposal: isPlan,
            planStatus: isPlan ? 'pending' : undefined
          };

          const isUserOnSameSession = currentSessionIdRef.current === sessionId;
          const shouldMarkUnread = !isUserOnSameSession;

          updateSessionState(sessionId, botMsg, shouldMarkUnread);
          
      } catch (error) {
          console.error("BG Chat Error:", error);
          const errorMsg: Message = {
             id: Date.now().toString(), role: 'model', content: "عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.", timestamp: Date.now()
          };
          updateSessionState(sessionId, errorMsg, false);
      } finally {
          setTypingSessions(prev => {
              const next = new Set(prev);
              next.delete(sessionId);
              return next;
          });
      }
  };

  const markSessionAsRead = (sessionId: string) => {
      setSessions(prev => prev.map(s => {
          if (s.id === sessionId && s.hasUnread) {
              return { ...s, hasUnread: false };
          }
          return s;
      }));
      db.updateSession(sessionId, { hasUnread: false });
  };

  const checkAndResetCooldown = () => {
      if (!user) return false;
      if (user.plan !== PlanType.FREE) return true;
      const now = Date.now();
      if (user.cooldownEnd) {
          if (user.cooldownEnd > now) return false; 
          else {
              db.updateUser(user.id, { cooldownEnd: undefined, messageCountSinceReset: 0 }).then(u => { if(u) setUser(u); });
              return true;
          }
      }
      if (user.messageCountSinceReset >= 20) return false;
      return true;
  };

  const deductCredits = (amount: number) => {
      if (!user) return false;
      if (user.plan === PlanType.FREE) {
          if (user.messageCountSinceReset >= 20) return false;
          if (user.credits < amount) return false;
          const newCredits = user.credits - amount;
          const newCount = (user.messageCountSinceReset || 0) + 1;
          const updates: Partial<User> = { credits: newCredits, messageCountSinceReset: newCount };
          if (newCount >= 20) {
              const minTime = 1 * 60 * 60 * 1000;
              const maxTime = 3 * 60 * 60 * 1000;
              updates.cooldownEnd = Date.now() + Math.floor(Math.random() * (maxTime - minTime + 1) + minTime);
          }
          db.updateUser(user.id, updates).then(updated => { if(updated) setUser(updated); });
          setUser({ ...user, ...updates }); 
          return true;
      }
      if (user.credits >= amount) {
          const newCredits = user.credits - amount;
          db.updateUser(user.id, { credits: newCredits }).then(updated => { if(updated) setUser(updated); });
          setUser({ ...user, credits: newCredits });
          return true;
      }
      return false;
  };

  const generateReferralCode = (username: string) => {
    const cleanName = username.replace(/\s+/g, '').substring(0, 6);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000).toString();
    return `${cleanName}${randomSuffix}`;
  };

  const getDeviceFingerprint = () => {
      const { userAgent, language } = navigator;
      const { width, height, colorDepth } = screen;
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return btoa(`${userAgent}-${language}-${width}x${height}-${colorDepth}-${timezone}`);
  };

  const addLog = (action: string, details: string) => {
      const newLog: Log = {
          id: Date.now().toString(),
          action,
          details,
          admin: user?.username || 'System',
          timestamp: new Date().toLocaleString()
      };
      db.addLog(newLog);
      setLogs(db.logs);
  };

  const register = async (username: string, phone: string, pass: string, country: Country, gender: 'male' | 'female', profilePic?: string, referralCode?: string) => {
    let isAdmin = false;
    let finalStatus = UserStatus.ACTIVE;
    let finalPlan = PlanType.FREE;

    if (username === 'admen' && pass === 'Amr1221@gmail.com') {
      isAdmin = true;
      finalPlan = PlanType.YEARLY;
    }

    const alreadyExists = await db.checkUserExists(username, phone);
    if (alreadyExists) {
        alert("اسم المستخدم أو رقم الهاتف مستخدم بالفعل.");
        return false;
    }

    const fingerprint = getDeviceFingerprint();
    let initialCredits = 350; 
    let usedReferral = false;

    let ipAddress = 'Unknown';
    try {
        const res = await fetch('https://api.ipify.org?format=json');
        if (res.ok) { const data = await res.json(); ipAddress = data.ip; }
    } catch (e) {}

    const adminCredits = 50000; 

    const newUser: User = {
        id: crypto.randomUUID(), 
        name: username,
        username,
        email: phone,
        phoneNumber: phone,
        password: pass,
        gender,
        profilePic,
        country,
        plan: finalPlan,
        credits: isAdmin ? adminCredits : initialCredits,
        maxCredits: isAdmin ? adminCredits : initialCredits,
        status: finalStatus,
        role: isAdmin ? 'admin' : 'user',
        referralCode: isAdmin ? 'ADMIN' : generateReferralCode(username),
        referralUsageCount: 0,
        referredBy: usedReferral ? referralCode : undefined,
        joinDate: new Date().toLocaleString('ar-EG'),
        messagesCount: 0,
        messageCountSinceReset: 0, 
        likedMessages: [],
        ipAddress: ipAddress,
        deviceFingerprint: isAdmin ? undefined : fingerprint,
        notifications: [],
        cooldownEnd: undefined
    };

    const success = await db.addUser(newUser);
    if(success) {
        setUser(newUser);
        localStorage.setItem('mora_active_user_id', newUser.id);
        localStorage.setItem('mora_saved_creds', JSON.stringify({ username: phone, password: pass })); 
        await refreshData();
        addLog('تسجيل جديد', `مستخدم جديد: ${username} (${phone}) - IP: ${ipAddress}`);
        return true;
    }
    return false;
  };

  const login = async (loginInput: string, pass: string) => {
    // 🔴 AUTO-ADMIN PROVISIONING LOGIC
    // If the special Admin credentials are used, we ensure the account exists.
    if (loginInput === 'admen' && pass === 'Amr1221@gmail.com') {
         let adminUser = await db.findUserByLogin('admen');

         if (!adminUser) {
             // If Admin doesn't exist in DB, create it on the fly!
             const newAdmin: User = {
                 id: crypto.randomUUID(),
                 name: 'admen',
                 username: 'admen',
                 email: '01067941806', // Dedicated Admin Phone
                 phoneNumber: '01067941806',
                 password: pass,
                 gender: 'male',
                 country: COUNTRIES[0],
                 plan: PlanType.YEARLY,
                 credits: 50000,
                 maxCredits: 50000,
                 status: UserStatus.ACTIVE,
                 role: 'admin',
                 referralCode: 'ADMIN',
                 referralUsageCount: 0,
                 joinDate: new Date().toLocaleString('ar-EG'),
                 messagesCount: 0,
                 messageCountSinceReset: 0,
                 likedMessages: [],
                 notifications: []
             };
             await db.addUser(newAdmin);
             adminUser = newAdmin;
         } else {
             // Ensure Admin Rights are enforced even if DB had older data
             if (adminUser.role !== 'admin' || adminUser.plan !== PlanType.YEARLY) {
                 const updates: Partial<User> = { role: 'admin', plan: PlanType.YEARLY, credits: 50000, maxCredits: 50000 };
                 await db.updateUser(adminUser.id, updates);
                 adminUser = { ...adminUser, ...updates };
             }
         }

         // Perform Login
         setUser(adminUser);
         localStorage.setItem('mora_active_user_id', adminUser.id);
         localStorage.setItem('mora_saved_creds', JSON.stringify({ username: loginInput, password: pass }));
         
         const s = await db.getSessionsByUser(adminUser.id);
         setSessions(s);
         await refreshData();
         return true;
    }

    // Normal User Login
    const found = await db.findUserByLogin(loginInput);
    
    if (found && found.password === pass) {
        if (found.status === UserStatus.BANNED) {
            alert("تم حظر حسابك. يرجى التواصل مع الدعم.");
            return false;
        }
        setUser(found);
        localStorage.setItem('mora_active_user_id', found.id);
        localStorage.setItem('mora_saved_creds', JSON.stringify({ username: found.email, password: pass }));
        
        const s = await db.getSessionsByUser(found.id);
        setSessions(s);
        
        await refreshData();
        addLog('تسجيل دخول', `المستخدم ${found.username} (${found.email}) سجل دخول`);
        return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setCurrentSession(null);
    setSessions([]);
    localStorage.removeItem('mora_active_user_id');
  };

  const updateUserPlan = (plan: PlanType, status: UserStatus) => {
      if (!user) return;
      let newCredits = user.credits;
      let newMaxCredits = user.maxCredits;
      const planDetails = plans.find(p => p.type === plan);
      if (status === UserStatus.ACTIVE && planDetails) {
          if (plan === PlanType.FREE) { newCredits = 350; newMaxCredits = 350; } 
          else { newCredits = planDetails.credits; newMaxCredits = planDetails.credits; }
      }
      db.updateUser(user.id, { plan, status, credits: newCredits, maxCredits: newMaxCredits }).then(updated => {
          if (updated) {
              setUser(updated);
              if (status === UserStatus.PENDING_PAYMENT) {
                  const req: SubscriptionRequest = {
                      id: Date.now().toString(), userId: user.id, userName: user.username, plan: plan, date: new Date().toLocaleString('ar-EG'), status: 'pending'
                  };
                  db.addSubscriptionRequest(req);
                  refreshData();
              }
          }
      });
  };

  const updateUserProfile = (data: Partial<User>) => {
      if (!user) return;
      db.updateUser(user.id, data).then(updated => { if (updated) setUser(updated); });
  };

  const addCredits = (userId: string, amount: number) => {
      // Simplified for demo brevity
      const u = allUsers.find(x => x.id === userId);
      if(u) {
          db.updateUser(userId, { credits: u.credits + amount });
          refreshData();
      }
  };

  const toggleLikeMessage = (message: Message) => {
      if (!user) return;
      let newLikes = [...(user.likedMessages || [])];
      const exists = newLikes.find(m => m.id === message.id);
      if (exists) newLikes = newLikes.filter(m => m.id !== message.id);
      else newLikes.push(message);
      db.updateUser(user.id, { likedMessages: newLikes }).then(updated => { if (updated) setUser(updated); });
  };

  // Keep admin/other actions simplified or direct DB calls
  const sendNotificationToUser = (target: any, title: string, message: string, code?: string) => {
      // In real backend this logic should be server-side.
      // For Client-Side Supabase, we iterate and update (Slow for many users, but fine for demo)
      let targets: User[] = [];
      if (target === 'all') targets = allUsers;
      else if (target === 'free') targets = allUsers.filter(u => u.plan === PlanType.FREE);
      else if (target === 'paid') targets = allUsers.filter(u => u.plan !== PlanType.FREE);
      else if (target === 'specific' && code) targets = allUsers.filter(u => u.referralCode === code);

      const newNotif: UserNotification = { id: Date.now().toString(), title, message, date: new Date().toLocaleString(), read: false };
      targets.forEach(u => {
          const n = [...(u.notifications || []), newNotif];
          db.updateUser(u.id, { notifications: n });
      });
  };

  const deleteUserNotification = (id: string) => {
      if(!user) return;
      const n = (user.notifications || []).filter(x => x.id !== id);
      db.updateUser(user.id, { notifications: n }).then(u => { if(u) setUser(u); });
  }

  const replyToNotification = (id: string, content: string) => {}
  const getMyNotifications = () => user?.notifications || [];
  
  // Updated to return ID
  const createNewSession = () => {
      if(!user) return "";
      const id = Date.now().toString();
      const s: ChatSession = { id, userId: user.id, title: 'New Chat', messages: [], createdAt: Date.now(), hasUnread: false };
      db.addSession(s);
      setSessions([s, ...sessions]);
      setCurrentSession(s);
      return id;
  }
  const loadSession = (id: string) => {
      const s = sessions.find(x => x.id === id);
      if(s) { setCurrentSession(s); if(s.hasUnread) markSessionAsRead(id); }
  }
  const deleteSession = (id: string) => { db.deleteSession(id); setSessions(prev => prev.filter(x => x.id !== id)); if(currentSession?.id === id) setCurrentSession(null); }
  const addMessageToSession = (msg: Message) => {}

  // Admin Wrappers
  const adminUpdateUser = (id: string, d: any) => { db.updateUser(id, d); refreshData(); }
  const deleteUser = (id: string) => { db.deleteUser(id); refreshData(); }
  const updateAppSettings = (s: any) => { db.saveSettings(s); setAppSettings(s); }
  const addPlan = () => {}
  const updatePlan = () => {}
  const deletePlan = () => {}
  const deleteLog = (id: string) => { db.deleteLog(id); refreshData(); }
  const handleSubscription = (id: string, app: boolean) => {
      // Logic from previous context, just calling DB
      const r = subscriptionRequests.find(x => x.id === id);
      if(r) {
          db.updateSubscriptionRequest(id, { status: app ? 'approved' : 'rejected' });
          if(app) {
             // Grant plan logic...
             const p = plans.find(x => x.type === r.plan);
             if(p) db.updateUser(r.userId, { plan: r.plan as any, status: UserStatus.ACTIVE, credits: p.credits, maxCredits: p.credits, planNotification: 'approved' });
          } else {
             db.updateUser(r.userId, { status: UserStatus.NEEDS_PLAN, planNotification: 'rejected' });
          }
          refreshData();
      }
  }
  const resetSubscription = (id: string) => { db.updateSubscriptionRequest(id, { status: 'pending' }); refreshData(); }
  const deleteSubscription = (id: string) => { db.deleteSubscriptionRequest(id); refreshData(); }
  const clearPlanNotification = () => { if(user) db.updateUser(user.id, { planNotification: null }).then(u => { if(u) setUser(u); }); }
  const createCoupon = (c: Coupon) => { db.addCoupon(c); refreshData(); }
  const updateCoupon = () => {}
  const deleteCoupon = (id: string) => { db.deleteCoupon(id); refreshData(); }
  const validateCoupon = (code: string) => coupons.find(c => c.code === code) || null;

  return (
    <AppContext.Provider value={{
      user, allUsers, plans, appSettings, logs, coupons, subscriptionRequests, transactions,
      register, login, logout, updateUserPlan, updateUserProfile, deductCredits, addCredits, toggleLikeMessage,
      userNotifications: getMyNotifications(), sendNotificationToUser, deleteUserNotification, replyToNotification,
      notificationReplies, deleteNotificationReply: db.deleteReply.bind(db),
      currentSession, sessions, createNewSession, loadSession, deleteSession, addMessageToSession,
      checkAndResetCooldown, typingSessions, handleSendMessage, markSessionAsRead,
      adminUpdateUser, deleteUser, updateAppSettings, addPlan, updatePlan, deletePlan,
      addLog, deleteLog, handleSubscription, resetSubscription, deleteSubscription,
      clearPlanNotification, createCoupon, updateCoupon, deleteCoupon, validateCoupon, totalVisits
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
