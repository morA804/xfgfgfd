
export enum PlanType {
  FREE = 'مجانية',
  WEEKLY = 'أسبوعية',
  MONTHLY = 'شهرية',
  YEARLY = 'سنوية'
}

export enum UserStatus {
  ACTIVE = 'نشط',
  PENDING_PAYMENT = 'قيد المراجعة',
  BANNED = 'محظور',
  NEEDS_PLAN = 'بانتظار اختيار باقة'
}

export interface Country {
  name: string;
  code: string;
  flag: string;
  currency: string;      // e.g. 'EGP'
  currencyFactor: number; // e.g. 50 (1 USD = 50 EGP)
  phoneCode: string;     // e.g. +20
}

export interface UserNotification {
    id: string;
    title: string;
    message: string;
    date: string;
    read: boolean;
}

export interface User {
  id: string;
  name: string; 
  username: string;
  email: string; // Used for Internal ID, but conceptually it's the Phone/ID
  phoneNumber?: string; // New: Actual Phone Number
  password?: string;
  gender: 'male' | 'female';
  profilePic?: string;
  country: Country;
  plan: PlanType;
  credits: number;
  maxCredits: number;
  status: UserStatus;
  role: 'user' | 'admin'; // Added Role for DB Security
  referralCode: string;
  referralUsageCount: number; 
  referredBy?: string;
  joinDate: string;
  messagesCount: number;
  messageCountSinceReset: number; // New: Tracks messages for the 20-msg limit
  likedMessages: Message[]; 
  ipAddress?: string; 
  deviceFingerprint?: string; 
  planNotification?: 'approved' | 'rejected' | null; 
  customUnlockedModels?: string[]; 
  notifications?: UserNotification[];
  cooldownEnd?: number; // New: Timestamp for random cooldown logic
}

export interface MessageAttachment {
    type: 'image' | 'file';
    content: string; // Base64
    mimeType: string;
    name: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  isCodePlan?: boolean; // Legacy flag, kept for compatibility
  isPlanProposal?: boolean; // New: Identifies if this message is an interactive plan
  planStatus?: 'pending' | 'approved' | 'edited'; // Track status of the plan
  attachments?: MessageAttachment[]; // Added for persisting images in UI
}

export interface ChatSession {
  id: string;
  userId: string; // Foreign Key
  title: string;
  messages: Message[];
  createdAt: number;
  hasUnread?: boolean; // New: Indicates if bot replied while user was away
}

export interface PlanDetails {
  id: string;
  type: PlanType | string;
  name: string;
  priceUSD: number;
  credits: number;
  sites: number;
  features: string[];
  models: string[];
  isPopular?: boolean;
  color: string;
}

// --- Admin & DB Types ---

export interface AppSettings {
  appName: string;
  appLogo: string; // URL/Base64
  appDescription: string;
  themeColor: string;
  features: {
    fileUpload: boolean;
    voiceInput: boolean;
    codeCopy: boolean;
    codePreview: boolean;
    likes: boolean;
    registration: boolean;
  };
  defaultCredits: number;
}

export interface Log {
  id: string;
  action: string;
  admin: string;
  details: string;
  timestamp: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number; // Percentage or fixed
  type: 'percent' | 'fixed';
  durationDays: number;
  expiry: string;
  createdAt: string;
  usageLimit: number;
  used: number;
}

export interface SubscriptionRequest {
  id: string;
  userId: string;
  userName: string;
  plan: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Transaction {
    id: string;
    userId: string;
    amount: number;
    type: 'credit' | 'debit';
    description: string;
    date: string;
}

export interface NotificationReply {
    id: string;
    userId: string;
    username: string;
    notificationId: string;
    content: string;
    date: string;
}
