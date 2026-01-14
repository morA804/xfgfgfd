
import { createClient } from '@supabase/supabase-js';

// 🔴 هام جداً: استبدل القيم التالية ببيانات مشروعك من Supabase
// تجدها في: Project Settings -> API

const SUPABASE_URL: string = 'https://bavsvhbsqhbvnbbisljx.supabase.co'; 
const SUPABASE_ANON_KEY: string = 'sb_publishable_lZI9Y2pcx3v34Mo9KzP4gQ_nEEpaVIc'; 

// التحقق مما إذا كانت البيانات حقيقية أم لا تزال افتراضية
export const isSupabaseConfigured = () => {
    return SUPABASE_URL !== 'https://YOUR_PROJECT_ID.supabase.co' && 
           !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
           SUPABASE_ANON_KEY !== 'YOUR_ANON_PUBLIC_KEY';
};

if (!isSupabaseConfigured()) {
    console.warn("⚠️ تنبيه: التطبيق يعمل في وضع 'Local Mode' (بيانات وهمية) لأن مفاتيح Supabase لم يتم إعدادها بعد في ملف services/supabaseClient.ts");
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
    },
    // إعدادات لتقليل وقت الانتظار وتحسين الأداء
    global: {
        fetch: (url, options) => {
            return fetch(url, { ...options, signal: AbortSignal.timeout(10000) }); // 10s timeout
        }
    }
});
