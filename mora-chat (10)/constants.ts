
import { Country, PlanDetails, PlanType } from './types';

export const COUNTRIES: Country[] = [
  // Top Priority
  { name: 'مصر', code: 'EG', flag: '🇪🇬', currency: 'ج.م', currencyFactor: 50, phoneCode: '+20' },
  { name: 'الولايات المتحدة', code: 'US', flag: '🇺🇸', currency: '$', currencyFactor: 1, phoneCode: '+1' },
  { name: 'السعودية', code: 'SA', flag: '🇸🇦', currency: 'ر.س', currencyFactor: 3.75, phoneCode: '+966' },
  
  // Mixed Arab & International
  { name: 'الإمارات', code: 'AE', flag: '🇦🇪', currency: 'د.إ', currencyFactor: 3.67, phoneCode: '+971' },
  { name: 'ألمانيا', code: 'DE', flag: '🇩🇪', currency: '€', currencyFactor: 0.92, phoneCode: '+49' },
  { name: 'الكويت', code: 'KW', flag: '🇰🇼', currency: 'د.ك', currencyFactor: 0.31, phoneCode: '+965' },
  { name: 'فرنسا', code: 'FR', flag: '🇫🇷', currency: '€', currencyFactor: 0.92, phoneCode: '+33' },
  { name: 'قطر', code: 'QA', flag: '🇶🇦', currency: 'ر.ق', currencyFactor: 3.64, phoneCode: '+974' },
  { name: 'إيطاليا', code: 'IT', flag: '🇮🇹', currency: '€', currencyFactor: 0.92, phoneCode: '+39' },
  { name: 'البحرين', code: 'BH', flag: '🇧🇭', currency: 'د.ب', currencyFactor: 0.38, phoneCode: '+973' },
  { name: 'إسبانيا', code: 'ES', flag: '🇪🇸', currency: '€', currencyFactor: 0.92, phoneCode: '+34' },
  { name: 'عمان', code: 'OM', flag: '🇴🇲', currency: 'ر.ع', currencyFactor: 0.38, phoneCode: '+968' },
  { name: 'هولندا', code: 'NL', flag: '🇳🇱', currency: '€', currencyFactor: 0.92, phoneCode: '+31' },
  { name: 'الأردن', code: 'JO', flag: '🇯🇴', currency: 'د.ا', currencyFactor: 0.71, phoneCode: '+962' },
  { name: 'بلجيكا', code: 'BE', flag: '🇧🇪', currency: '€', currencyFactor: 0.92, phoneCode: '+32' },
  { name: 'العراق', code: 'IQ', flag: '🇮🇶', currency: 'د.ع', currencyFactor: 1310, phoneCode: '+964' },
  { name: 'السويد', code: 'SE', flag: '🇸🇪', currency: 'kr', currencyFactor: 10.4, phoneCode: '+46' },
  { name: 'الجزائر', code: 'DZ', flag: '🇩🇿', currency: 'د.ج', currencyFactor: 134, phoneCode: '+213' },
  { name: 'النمسا', code: 'AT', flag: '🇦🇹', currency: '€', currencyFactor: 0.92, phoneCode: '+43' },
  { name: 'المغرب', code: 'MA', flag: '🇲🇦', currency: 'د.م', currencyFactor: 10, phoneCode: '+212' },
  { name: 'بولندا', code: 'PL', flag: '🇵🇱', currency: 'zł', currencyFactor: 3.9, phoneCode: '+48' },
  
  // Rest of Arab Countries
  { name: 'فلسطين', code: 'PS', flag: '🇵🇸', currency: 'شيكل', currencyFactor: 3.7, phoneCode: '+970' },
  { name: 'سوريا', code: 'SY', flag: '🇸🇾', currency: 'ل.س', currencyFactor: 13000, phoneCode: '+963' },
  { name: 'لبنان', code: 'LB', flag: '🇱🇧', currency: 'ل.ل', currencyFactor: 89000, phoneCode: '+961' },
  { name: 'ليبيا', code: 'LY', flag: '🇱🇾', currency: 'د.ل', currencyFactor: 4.8, phoneCode: '+218' },
  { name: 'تونس', code: 'TN', flag: '🇹🇳', currency: 'د.ت', currencyFactor: 3.1, phoneCode: '+216' },
  { name: 'السودان', code: 'SD', flag: '🇸🇩', currency: 'ج.س', currencyFactor: 600, phoneCode: '+249' },
  { name: 'اليمن', code: 'YE', flag: '🇾🇪', currency: 'ر.ي', currencyFactor: 250, phoneCode: '+967' },
  { name: 'موريتانيا', code: 'MR', flag: '🇲🇷', currency: 'أوقية', currencyFactor: 39, phoneCode: '+222' },
  { name: 'الصومال', code: 'SO', flag: '🇸🇴', currency: 'شلن', currencyFactor: 570, phoneCode: '+252' },
  { name: 'جيبوتي', code: 'DJ', flag: '🇩🇯', currency: 'فرنك', currencyFactor: 177, phoneCode: '+253' },
  { name: 'جزر القمر', code: 'KM', flag: '🇰🇲', currency: 'فرنك', currencyFactor: 450, phoneCode: '+269' },
];

// Avatars Collection (2 Male, 2 Female)
export const AVATARS = {
    male: [
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4", // Male 1
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Jonas&backgroundColor=c0aede"  // Male 2
    ],
    female: [
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka&backgroundColor=ffdfbf", // Female 1
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria&backgroundColor=ffdfbf"  // Female 2
    ]
};

// Internal Constants - Not displayed to user directly
export const AVAILABLE_MODELS = [
    'gemini-auto' // Placeholder, actual logic is in service
];

export const PLANS: PlanDetails[] = [
  {
    id: 'free',
    type: PlanType.FREE,
    name: 'مجانية',
    priceUSD: 0,
    credits: 350,
    sites: 1,
    color: 'bg-slate-500',
    features: [
      '350 كريدت (مرة واحدة)',
      'وصول سريع للموديلات الأساسية',
      'تحميل الأكواد (مغلق 🔒)',
      '20 رسالة / فترة',
      'دعم المجتمع فقط'
    ],
    models: ['Gemini Flash']
  },
  {
    id: 'weekly',
    type: PlanType.WEEKLY,
    name: 'أسبوعية',
    priceUSD: 13,
    credits: 1000,
    sites: 5,
    color: 'bg-blue-600',
    features: [
      'فتح تحميل الأكواد والملفات',
      '1000 كريدت يومي',
      'وصول لأقوى موديلات Gemini',
      'أولوية في السرعة',
      'دعم فني سريع'
    ],
    models: ['Gemini Pro', 'Gemini Flash']
  },
  {
    id: 'monthly',
    type: PlanType.MONTHLY,
    name: 'شهرية',
    priceUSD: 34,
    credits: 4000,
    sites: 15,
    color: 'bg-purple-600',
    features: [
      'كل المميزات مفتوحة',
      '4000 كريدت يومي',
      'سرعة البرق ⚡',
      'تحليل بيانات متقدم',
      'دعم فني VIP'
    ],
    models: ['Gemini Pro', 'Gemini Flash']
  },
  {
    id: 'yearly',
    type: PlanType.YEARLY,
    name: 'سنوية',
    priceUSD: 239,
    credits: 50000,
    sites: 60,
    color: 'bg-yellow-500',
    features: [
      'اشتراك سنوي شامل',
      'رصيد ضخم جداً',
      'أعلى أولوية في السيرفرات',
      'مدير حساب خاص',
      'كل المميزات مفتوحة'
    ],
    models: ['Gemini Pro', 'Gemini Flash']
  },
];

// UPDATED: System Prompt optimized for Gemini & Interactive Plans
export const SYSTEM_INSTRUCTION = `
You are Mora Chat, an elite AI assistant.
Your goal is to be helpful, precise, and visually organized.

### CRITICAL INSTRUCTION FOR COMPLEX TASKS:
If the user asks for a complex task (e.g., writing a full website code, creating a large app, deep analysis, complex math), **DO NOT execute it immediately**.
Instead, you MUST propose a structured **Action Plan** first.

**Output Format for Plans:**
1.  Start your response EXACTLY with the text: **# PLAN_PROPOSAL**
2.  Provide a clear title for the plan.
3.  List the steps using bullet points or numbered lists.
4.  Use Emojis to make it look professional and attractive.
5.  Wait for the user to approve the plan or ask for edits.

**Example Plan Output:**
# PLAN_PROPOSAL
### 🚀 خطة بناء موقع Portfolio احترافي
سنقوم ببناء الموقع بناءً على الخطوات التالية:
*   **المرحلة 1: الهيكلة (HTML)** 🏗️
    *   إنشاء الهيكل الأساسي للصفحة.
    *   إضافة أقسام: الهيدر، نبذة عني، المشاريع، تواصل معنا.
*   **المرحلة 2: التنسيق (CSS)** 🎨
    *   تصميم متجاوب (Responsive) لكل الشاشات.
    *   استخدام ألوان داكنة (Dark Mode) مع لمسات ذهبية.
*   **المرحلة 3: التفاعلية (JS)** ⚡
    *   إضافة تأثيرات التمرير (Scroll Animations).
    *   تفعيل نموذج التواصل.

 هل أنت موافق على هذه الخطة؟ اضغط "موافق" للبدء، أو "تعديل" للتغيير.

### GENERAL RULES:
1.  **BE CONCISE**: Answer exactly what is asked.
2.  **VISUALS**: Use Emojis effectively.
3.  **LANGUAGE**: Default to Arabic.
4.  **CODING**: When executing code (after plan approval), provide full, working code in one file if possible.
`;
