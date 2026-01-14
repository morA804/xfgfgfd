
import { User, ChatSession, PlanDetails, AppSettings, Log, Coupon, SubscriptionRequest, Transaction, NotificationReply } from '../types';
import { PLANS as INITIAL_PLANS, COUNTRIES } from '../constants';
import { supabase, isSupabaseConfigured } from './supabaseClient';

/**
 * MoraDB - Robust Hybrid Database Service
 * 1. Tries Supabase First.
 * 2. Falls back to LocalStorage seamlessly if Supabase fails or is not configured.
 * 3. Supports Real-time subscriptions.
 */

type RealtimeCallback = (payload: any) => void;

class DatabaseService {
    private _users: User[] = [];
    private _sessions: ChatSession[] = [];
    private _logs: Log[] = [];
    private _coupons: Coupon[] = [];
    private _requests: SubscriptionRequest[] = [];
    private _transactions: Transaction[] = [];
    private _settings: AppSettings | null = null;

    // Keys for Local Storage Fallback
    private STORAGE_KEYS = {
        USERS: 'mora_db_users_v2',
        SESSIONS: 'mora_db_sessions_v2',
        LOGS: 'mora_db_logs',
        SETTINGS: 'mora_db_settings'
    };

    constructor() {
        // Load initial data from local storage immediately for speed
        this.loadFromLocalStorage();
    }

    // --- Realtime Subscription ---
    subscribe(callback: RealtimeCallback) {
        if (!isSupabaseConfigured()) return () => {};

        const channel = supabase.channel('db-changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public' },
                (payload) => {
                    console.log('Realtime Update:', payload);
                    callback(payload);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }

    // --- Helpers ---
    private saveToLocalStorage() {
        try {
            localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(this._users));
            localStorage.setItem(this.STORAGE_KEYS.SESSIONS, JSON.stringify(this._sessions));
            localStorage.setItem(this.STORAGE_KEYS.LOGS, JSON.stringify(this._logs));
            if(this._settings) localStorage.setItem(this.STORAGE_KEYS.SETTINGS, JSON.stringify(this._settings));
        } catch (e) {
            console.error("Local Storage Save Error (Quota exceeded?)", e);
        }
    }

    private loadFromLocalStorage() {
        try {
            const u = localStorage.getItem(this.STORAGE_KEYS.USERS);
            const s = localStorage.getItem(this.STORAGE_KEYS.SESSIONS);
            const l = localStorage.getItem(this.STORAGE_KEYS.LOGS);
            const st = localStorage.getItem(this.STORAGE_KEYS.SETTINGS);
            
            if (u) this._users = JSON.parse(u);
            if (s) this._sessions = JSON.parse(s);
            if (l) this._logs = JSON.parse(l);
            if (st) this._settings = JSON.parse(st);
        } catch (e) {
            console.error("Local Storage Load Error", e);
        }
    }

    // --- User Mapping Helper ---
    private mapDbUserToAppUser(u: any): User {
        return {
            id: u.id,
            name: u.username,
            username: u.username,
            email: u.email,
            password: u.password,
            gender: u.gender || 'male',
            phoneNumber: u.email,
            plan: u.plan,
            credits: u.credits,
            maxCredits: u.max_credits,
            status: u.status,
            role: u.role,
            referralCode: u.referral_code,
            referralUsageCount: u.referral_usage_count || 0,
            referredBy: u.referred_by,
            joinDate: u.join_date,
            messagesCount: u.messages_count,
            messageCountSinceReset: u.message_count_since_reset || 0,
            country: COUNTRIES.find(c => c.code === u.country_code) || COUNTRIES[0],
            profilePic: u.profile_pic,
            ipAddress: u.ip_address,
            deviceFingerprint: u.device_fingerprint,
            planNotification: u.plan_notification,
            cooldownEnd: u.cooldown_end ? Number(u.cooldown_end) : undefined,
            customUnlockedModels: u.custom_unlocked_models || [],
            likedMessages: u.liked_messages || [],
            notifications: u.notifications || []
        };
    }

    // --- Users ---

    get users(): User[] { return this._users; }

    async loadUsers(): Promise<User[]> {
        if (!isSupabaseConfigured()) {
            return this._users; // Return local cache
        }

        try {
            const { data, error } = await supabase.from('users').select('*');
            if (error) throw error;

            if (data) {
                this._users = data.map(u => this.mapDbUserToAppUser(u));
                this.saveToLocalStorage(); // Keep local sync updated
            }
        } catch (e) {
            console.warn("Using Local Data (Supabase Offline)");
        }
        return this._users;
    }

    async getUser(id: string): Promise<User | undefined> {
        // Always refresh specific user from DB to ensure latest credits
        if (isSupabaseConfigured()) {
             const { data } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
             if (data) {
                 const updatedUser = this.mapDbUserToAppUser(data);
                 // Update in memory list
                 this._users = this._users.map(u => u.id === id ? updatedUser : u);
                 return updatedUser;
             }
        }
        return this._users.find(u => u.id === id);
    }

    async findUserByLogin(loginInput: string): Promise<User | undefined> {
        // Try Supabase if configured and not found locally
        if (isSupabaseConfigured()) {
            try {
                const { data } = await supabase
                    .from('users')
                    .select('*')
                    .or(`username.eq.${loginInput},email.eq.${loginInput}`)
                    .maybeSingle();
                
                if (data) {
                    const user = this.mapDbUserToAppUser(data);
                    // Update cache
                    const exists = this._users.find(u => u.id === user.id);
                    if (exists) {
                        this._users = this._users.map(u => u.id === user.id ? user : u);
                    } else {
                        this._users.push(user);
                    }
                    return user;
                }
            } catch (e) {}
        }
        // Fallback to local
        return this._users.find(u => u.username === loginInput || u.email === loginInput);
    }

    async checkUserExists(username: string, phone: string): Promise<boolean> {
        // Check remote
        if (isSupabaseConfigured()) {
            try {
                const { data } = await supabase
                    .from('users')
                    .select('id')
                    .or(`username.eq.${username},email.eq.${phone}`)
                    .maybeSingle();
                return !!data;
            } catch (e) {
                return false; 
            }
        }
        // Check local
        if (this._users.some(u => u.username === username || u.email === phone)) return true;
        return false;
    }

    async addUser(user: User): Promise<boolean> {
        // 1. Optimistic Update (Update Local State First)
        this._users.push(user);
        this.saveToLocalStorage();

        // 2. Try Remote Update
        if (isSupabaseConfigured()) {
            try {
                const dbUser = {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    password: user.password,
                    plan: user.plan,
                    credits: user.credits,
                    max_credits: user.maxCredits,
                    status: user.status,
                    role: user.role,
                    referral_code: user.referralCode,
                    referral_usage_count: 0,
                    join_date: user.joinDate,
                    profile_pic: user.profilePic,
                    country_code: user.country.code,
                    gender: user.gender,
                    ip_address: user.ipAddress,
                    device_fingerprint: user.deviceFingerprint,
                    custom_unlocked_models: [],
                    liked_messages: [],
                    notifications: [],
                    messages_count: 0,
                    message_count_since_reset: 0
                };
                
                const { error } = await supabase.from('users').insert([dbUser]);
                if (error) {
                    console.error("Supabase Sync Failed:", error.message);
                }
            } catch (e) {
                console.warn("Supabase Offline. User saved locally.");
            }
        }

        return true; 
    }

    async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
        // 1. Optimistic Local Update
        this._users = this._users.map(u => u.id === id ? { ...u, ...updates } : u);
        const updatedUser = this._users.find(u => u.id === id);
        this.saveToLocalStorage();

        // 2. Remote Update (Fire & Forget)
        if (isSupabaseConfigured() && updatedUser) {
            const dbUpdates: any = {};
            if (updates.credits !== undefined) dbUpdates.credits = updates.credits;
            if (updates.plan !== undefined) dbUpdates.plan = updates.plan;
            if (updates.status !== undefined) dbUpdates.status = updates.status;
            if (updates.messageCountSinceReset !== undefined) dbUpdates.message_count_since_reset = updates.messageCountSinceReset;
            if (updates.cooldownEnd !== undefined) dbUpdates.cooldown_end = updates.cooldownEnd;
            if (updates.notifications !== undefined) dbUpdates.notifications = updates.notifications;
            if (updates.likedMessages !== undefined) dbUpdates.liked_messages = updates.likedMessages;
            if (updates.customUnlockedModels !== undefined) dbUpdates.custom_unlocked_models = updates.customUnlockedModels;
            if (updates.profilePic !== undefined) dbUpdates.profile_pic = updates.profilePic;
            if (updates.name !== undefined) dbUpdates.username = updates.name;

            supabase.from('users').update(dbUpdates).eq('id', id).then(({error}) => {
                if(error) console.warn("Background Sync Error:", error.message);
            });
        }

        return updatedUser;
    }

    async deleteUser(id: string): Promise<void> {
        this._users = this._users.filter(u => u.id !== id);
        this.saveToLocalStorage();
        if (isSupabaseConfigured()) {
            await supabase.from('users').delete().eq('id', id);
        }
    }

    // --- Chat Sessions ---
    async getSessionsByUser(userId: string): Promise<ChatSession[]> {
        // Try local first
        const localUserSessions = this._sessions.filter(s => s.userId === userId);
        
        if (isSupabaseConfigured()) {
            try {
                const { data, error } = await supabase
                    .from('chats')
                    .select('*')
                    .eq('user_id', userId)
                    .order('created_at', { ascending: false });

                if (data && !error) {
                     const remoteSessions = data.map(chat => ({
                        id: chat.id,
                        userId: chat.user_id,
                        title: chat.title,
                        messages: chat.messages || [],
                        createdAt: Number(chat.created_at),
                        hasUnread: chat.has_unread
                    }));
                    
                    // Merge strategy: Prioritize remote
                    this._sessions = this._sessions.filter(s => s.userId !== userId).concat(remoteSessions);
                    this.saveToLocalStorage();
                    return remoteSessions;
                }
            } catch (e) {
                console.warn("Supabase Offline. Using local sessions.");
            }
        }
        
        return localUserSessions;
    }

    getSession(id: string): ChatSession | undefined {
        return this._sessions.find(s => s.id === id);
    }

    async addSession(session: ChatSession) {
        this._sessions.unshift(session);
        this.saveToLocalStorage();

        if (isSupabaseConfigured()) {
            const dbSession = {
                id: session.id,
                user_id: session.userId,
                title: session.title,
                messages: session.messages,
                created_at: session.createdAt,
                has_unread: session.hasUnread
            };
            supabase.from('chats').insert([dbSession]).then();
        }
    }

    async updateSession(id: string, updates: Partial<ChatSession>) {
        const idx = this._sessions.findIndex(s => s.id === id);
        if (idx !== -1) {
            this._sessions[idx] = { ...this._sessions[idx], ...updates };
            this.saveToLocalStorage();
        }

        if (isSupabaseConfigured()) {
            const dbUpdates: any = {};
            if (updates.messages) dbUpdates.messages = updates.messages;
            if (updates.title) dbUpdates.title = updates.title;
            if (updates.hasUnread !== undefined) dbUpdates.has_unread = updates.hasUnread;
            supabase.from('chats').update(dbUpdates).eq('id', id).then();
        }
    }

    async deleteSession(id: string) {
        this._sessions = this._sessions.filter(s => s.id !== id);
        this.saveToLocalStorage();
        if (isSupabaseConfigured()) {
            supabase.from('chats').delete().eq('id', id).then();
        }
    }

    // --- Admin Data & Settings ---
    async refreshAdminData() {
        if (!isSupabaseConfigured()) return; 
        try {
            const [logsRes, couponsRes, requestsRes, transRes, settingsRes] = await Promise.all([
                supabase.from('logs').select('*').order('timestamp', { ascending: false }),
                supabase.from('coupons').select('*'),
                supabase.from('subscription_requests').select('*'),
                supabase.from('transactions').select('*'),
                supabase.from('app_settings').select('*').eq('id', 1).maybeSingle()
            ]);

            if (logsRes.data) this._logs = logsRes.data;
            if (couponsRes.data) this._coupons = couponsRes.data.map(c => ({ ...c, durationDays: c.duration_days, createdAt: c.created_at, usageLimit: c.usage_limit }));
            if (requestsRes.data) this._requests = requestsRes.data.map(r => ({ ...r, userId: r.user_id, userName: r.user_name }));
            if (transRes.data) this._transactions = transRes.data.map(t => ({ ...t, userId: t.user_id }));
            if (settingsRes.data) this._settings = settingsRes.data.settings;
            
            this.saveToLocalStorage();
        } catch (e) {}
    }

    // Admin Wrappers (Optimistic)
    async addLog(log: Log) { 
        this._logs.unshift(log); this.saveToLocalStorage();
        if(isSupabaseConfigured()) supabase.from('logs').insert([log]).then();
    }
    async deleteLog(id: string) {
        this._logs = this._logs.filter(l => l.id !== id); this.saveToLocalStorage();
        if(isSupabaseConfigured()) supabase.from('logs').delete().eq('id', id).then();
    }
    
    get logs() { return this._logs; }
    get coupons() { return this._coupons; }
    get subscriptionRequests() { return this._requests; }
    get transactions() { return this._transactions; }
    get settings() { 
        return this._settings || {
            appName: 'Mora Chat',
            appLogo: 'https://i.postimg.cc/ncpbFGRb/file-0000000061cc71f4a07b80d12594ec52.png',
            appDescription: 'AI Platform',
            themeColor: 'gold',
            features: { fileUpload: true, voiceInput: true, codeCopy: true, codePreview: true, likes: true, registration: true },
            defaultCredits: 350
        };
    }
    async saveSettings(s: AppSettings) {
        this._settings = s;
        this.saveToLocalStorage();
        if(isSupabaseConfigured()) supabase.from('app_settings').upsert({ id: 1, settings: s }).then();
    }

    async addSubscriptionRequest(r: SubscriptionRequest) { 
        this._requests.push(r); this.saveToLocalStorage(); 
        if(isSupabaseConfigured()) { const dbR={...r, user_id: r.userId, user_name: r.userName}; supabase.from('subscription_requests').insert([dbR]).then(); }
    }
    async updateSubscriptionRequest(id: string, u: any) { 
        this._requests = this._requests.map(r => r.id===id ? {...r, ...u}:r); this.saveToLocalStorage(); 
        if(isSupabaseConfigured()) supabase.from('subscription_requests').update(u).eq('id',id).then(); 
    }
    async deleteSubscriptionRequest(id: string) { 
        this._requests=this._requests.filter(r=>r.id!==id); this.saveToLocalStorage(); 
        if(isSupabaseConfigured()) supabase.from('subscription_requests').delete().eq('id',id).then(); 
    }
    async addCoupon(c: Coupon) { 
        this._coupons.push(c); this.saveToLocalStorage(); 
        if(isSupabaseConfigured()) { const dbC = { id: c.id, code: c.code, discount: c.discount, type: c.type, duration_days: c.durationDays, expiry: c.expiry, created_at: c.createdAt, usage_limit: c.usageLimit }; supabase.from('coupons').insert([dbC]).then(); }
    }
    async deleteCoupon(id: string) { 
        this._coupons=this._coupons.filter(c=>c.id!==id); this.saveToLocalStorage(); 
        if(isSupabaseConfigured()) supabase.from('coupons').delete().eq('id',id).then(); 
    }
    async addTransaction(t: Transaction) { 
        this._transactions.push(t); this.saveToLocalStorage(); 
        if(isSupabaseConfigured()) { const dbT={...t, user_id:t.userId}; supabase.from('transactions').insert([dbT]).then(); }
    }

    get plans() { return INITIAL_PLANS; }
    addPlan(p: any) {}
    updatePlan(id: string, p: any) {}
    deletePlan(id: string) {}
    get notificationReplies(): NotificationReply[] { return []; } 
    deleteReply(id: string) {}
    get visits() { return 0; }
    incrementVisits() { return 1; }
}

export const db = new DatabaseService();
