
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { COUNTRIES, AVATARS } from '../../constants';
import { UserCheck, Lock, ChevronDown, UserCircle, ArrowDown, Tag, ArrowRight, Globe, Users, Loader2, Phone, CheckCircle2, Gift } from 'lucide-react';

interface RegisterProps {
    onBack?: () => void;
    initialMode?: boolean; // true for login, false for register
    onRegisterSuccess?: () => void; // New callback
}

const Register: React.FC<RegisterProps> = ({ onBack, initialMode = false, onRegisterSuccess }) => {
  const { register, login } = useApp();
  const [isLoginMode, setIsLoginMode] = useState(initialMode);
  
  useEffect(() => {
      setIsLoginMode(initialMode);
  }, [initialMode]);

  // Form State
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState(''); // Changed from email to phone
  const [password, setPassword] = useState('');
  const [countryCode, setCountryCode] = useState(''); 
  const [gender, setGender] = useState<'male' | 'female' | ''>(''); 
  const [referralCode, setReferralCode] = useState('');
  const [profilePic, setProfilePic] = useState<string | undefined>(undefined);
  
  // Logic State
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Autofill Logic for Login
  useEffect(() => {
    if (isLoginMode) {
      const savedCreds = localStorage.getItem('mora_saved_creds');
      if (savedCreds) {
        const { username: savedUser, password: savedPass } = JSON.parse(savedCreds);
        // Try to populate username field
        setUsername(savedUser || '');
        setPassword(savedPass || '');
      }
    } else {
        // Clear forms on register mode
        setUsername('');
        setPhone('');
        setPassword('');
    }
  }, [isLoginMode]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    setIsSubmitting(true);

    if (isLoginMode) {
        if (!username || !password) {
            alert("يرجى إدخال اسم المستخدم وكلمة المرور");
            setIsSubmitting(false);
            return;
        }
        
        try {
            const success = await login(username, password);
            if(!success) {
                alert("بيانات الدخول غير صحيحة");
                setIsSubmitting(false);
            }
        } catch (error) {
            console.error("Login failed", error);
            setIsSubmitting(false);
        }
    } else {
      // Registration Validation
      if (!username) { alert("يرجى إدخال اسم المستخدم"); setIsSubmitting(false); return; }
      
      // Phone Validation
      if (!phone) { 
          alert("يرجى إدخال رقم الهاتف"); 
          setIsSubmitting(false); 
          return; 
      }
      
      // Check if it's the specific Admin user
      const isAdminUser = (username === 'admen' && password === 'Amr1221@gmail.com');

      // Strict 11 Digits Check (Bypassed ONLY for Admin)
      if (!isAdminUser && phone.length !== 11) {
          alert("عفواً، يجب أن يتكون رقم الهاتف من 11 رقماً صحيحاً.");
          setIsSubmitting(false);
          return;
      }

      if (!password || password.length < 8) { alert("كلمة المرور يجب أن تكون 8 أحرف على الأقل"); setIsSubmitting(false); return; }
      if (!countryCode) { alert("يرجى اختيار الدولة"); setIsSubmitting(false); return; }
      if (!gender) { alert("يرجى اختيار النوع"); setIsSubmitting(false); return; }

      let finalProfilePic = profilePic;
      // Default avatars based on Gender using AVATARS constant
      if (!finalProfilePic) {
          finalProfilePic = gender === 'male' ? AVATARS.male[0] : AVATARS.female[0];
      }

      const selectedCountry = COUNTRIES.find(c => c.code === countryCode) || COUNTRIES[0];
      
      try {
          // Register with Phone (Mapped to email internally for compatibility, but labeled Phone)
          // This will trigger the logic in AppContext that detects 'admen' and assigns Admin Role + 50,000 Credits
          const success = await register(username, phone, password, selectedCountry, gender as 'male' | 'female', finalProfilePic, referralCode);
          if (!success) {
              // Only stop submitting if it returns false (failed)
              alert("فشل إنشاء الحساب. ربما الاسم أو الهاتف مستخدم بالفعل، أو هناك مشكلة في الاتصال.");
              setIsSubmitting(false);
          } else {
              // Success! Trigger the callback to show Plans page
              if (onRegisterSuccess) {
                  onRegisterSuccess();
              }
          }
      } catch (error) {
          console.error("Registration error", error);
          alert("حدث خطأ غير متوقع أثناء التسجيل. يرجى المحاولة مرة أخرى.");
          setIsSubmitting(false);
      }
    }
  };

  const handleBack = () => {
      if (onBack) {
          onBack();
      } else {
          window.location.reload();
      }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] overflow-y-auto py-10 relative font-cairo" dir="rtl">
      {/* High-End Ambient Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-amber-600/10 rounded-full blur-[150px] animate-pulse"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[150px] animate-pulse delay-2000"></div>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>
      </div>

      {/* Main Container */}
      <div className="z-10 w-full max-w-md p-8 relative modern-reveal">
        
        {/* Back Arrow */}
        <button 
            onClick={handleBack} 
            className="absolute top-0 left-4 text-slate-400 hover:text-amber-400 transition-colors bg-white/5 p-2 rounded-full z-20 hover:bg-white/10"
            title="رجوع"
        >
            <ArrowRight size={24} className="rotate-180" />
        </button>

        <div className="flex flex-col items-center mb-8 relative">
            <h1 className="text-3xl font-bold mt-2 bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 drop-shadow-sm tracking-tight text-center">
                {isLoginMode ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
            </h1>
            <p className="text-slate-400 text-xs mt-2 font-light text-center px-4">
                {isLoginMode ? 'مرحباً بعودتك! أدخل بياناتك للمتابعة' : 'انضم إلينا واحصل على 350 نقطة مجانية فوراً'}
            </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10 animate-fadeIn">
          
           {!isLoginMode && (
               <div className="flex flex-col items-center mb-6">
                    <div className="relative group cursor-pointer transition-transform hover:scale-105" onClick={() => fileInputRef.current?.click()}>
                        <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-dashed border-amber-500/50 flex items-center justify-center overflow-hidden shadow-xl">
                            {profilePic ? <img src={profilePic} alt="Profile" className="w-full h-full object-cover" /> : <UserCircle size={48} className="text-slate-500" />}
                        </div>
                        <div className="absolute bottom-0 right-0 bg-amber-500 rounded-full p-2 shadow-lg border-2 border-slate-900"><ArrowDown size={14} className="text-black" /></div>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-2 font-bold">صورة شخصية (اختياري)</span>
               </div>
           )}

           {/* Username Input */}
           <div className="relative group">
                <UserCheck className="absolute right-4 top-3.5 text-slate-500 z-10" size={18} />
                <input 
                    type="text" 
                    placeholder="اسم المستخدم" 
                    className="w-full bg-slate-950/40 border border-slate-700/50 rounded-xl py-3.5 px-12 text-white focus:outline-none focus:border-amber-500/60 transition-all"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
           </div>

           {/* Phone Input (Replaces Email) */}
           {!isLoginMode && (
               <div className="relative group">
                    <Phone className="absolute right-4 top-3.5 text-slate-500 z-10" size={18} />
                    <input 
                        type="tel" 
                        placeholder="رقم الهاتف (11 رقم)" 
                        // Forced text-right for alignment
                        className="w-full bg-slate-950/40 border border-slate-700/50 rounded-xl py-3.5 px-12 text-white focus:outline-none focus:border-amber-500/60 transition-all text-right"
                        value={phone}
                        onChange={(e) => {
                            // Only allow numbers to be typed
                            const val = e.target.value.replace(/\D/g, '');
                            if (val.length <= 11) setPhone(val);
                        }}
                        required
                        dir="rtl"
                    />
               </div>
           )}

           {/* Password Input */}
           <div className="relative group">
                <Lock className="absolute right-4 top-3.5 text-slate-500 z-10" size={18} />
                <input 
                    type="password" 
                    placeholder="كلمة المرور" 
                    className="w-full bg-slate-950/40 border border-slate-700/50 rounded-xl py-3.5 px-12 text-white focus:outline-none focus:border-amber-500/60 transition-all"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
           </div>
           
           {/* Password Requirement Hint */}
           {!isLoginMode && (
                <p className="text-[10px] text-slate-500 mt-1 whitespace-nowrap overflow-hidden text-ellipsis w-full text-right font-light px-2">
                    * يجب أن تكون كلمة المرور 8 أحرف على الأقل وتحتوي على أرقام وحروف إنجليزية.
                </p>
           )}

           {!isLoginMode && (
                <>
                    <div className="flex gap-4">
                        <button type="button" onClick={() => setGender('male')} className={`flex-1 py-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${gender === 'male' ? 'bg-blue-500/20 border-blue-500 text-blue-400 font-bold' : 'bg-slate-950/40 border-slate-700/50 text-slate-500 hover:bg-slate-900'}`}><Users size={16} /> ذكر</button>
                        <button type="button" onClick={() => setGender('female')} className={`flex-1 py-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${gender === 'female' ? 'bg-pink-500/20 border-pink-500 text-pink-400 font-bold' : 'bg-slate-950/40 border-slate-700/50 text-slate-500 hover:bg-slate-900'}`}><Users size={16} /> أنثى</button>
                    </div>

                    <div className="relative group">
                        <Globe className="absolute right-4 top-3.5 text-slate-500 z-10" size={18} />
                        <select 
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value)}
                            className={`w-full bg-slate-950/40 border border-slate-700/50 rounded-xl py-3.5 px-12 focus:outline-none focus:border-amber-500/60 appearance-none ${countryCode ? 'text-white' : 'text-slate-500'}`}
                            required
                        >
                            <option value="" disabled>اختر الدولة</option>
                            {COUNTRIES.map(c => (
                                <option key={c.code} value={c.code} className="bg-slate-900 text-white py-2">{c.flag} {c.name}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute left-4 top-4 text-slate-500 pointer-events-none" size={16} />
                    </div>

                    <div className="relative group">
                        <Tag className="absolute right-4 top-3.5 text-slate-500 z-10" size={18} />
                        <input 
                            type="text" 
                            placeholder="كود الدعوة (اختياري)" 
                            className="w-full bg-slate-950/40 border border-slate-700/50 rounded-xl py-3.5 px-12 text-white focus:outline-none focus:border-amber-500/60"
                            value={referralCode}
                            onChange={(e) => setReferralCode(e.target.value)}
                        />
                        {/* Professional Promotional Text */}
                        <div className="mt-2 flex items-center gap-2 bg-gradient-to-r from-amber-500/10 to-transparent p-2 rounded-lg border-r-2 border-amber-500">
                            <Gift size={16} className="text-amber-400 animate-bounce" />
                            <p className="text-[10px] text-slate-300 font-medium">
                                استخدم كود دعوة صديقك واحصل فوراً على <span className="text-amber-400 font-bold">25 كريدت مجانية</span> كهدية ترحيبية! 🎁
                            </p>
                        </div>
                    </div>
                </>
           )}

           <button 
                type="submit" 
                disabled={isSubmitting}
                className={`w-full mt-6 bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold py-3.5 rounded-xl border border-transparent hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all text-sm flex items-center justify-center gap-2 transform hover:scale-[1.02] ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}
           >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : (isLoginMode ? <><CheckCircle2 size={18} /> تسجيل الدخول</> : <><CheckCircle2 size={18} /> إتمام التسجيل</>)}
           </button>

        </form>

        <div className="mt-8 text-center relative z-10">
            <button 
                onClick={() => { setIsLoginMode(!isLoginMode); }}
                className="text-slate-400 hover:text-amber-300 text-sm transition-colors border-b border-transparent hover:border-amber-300 pb-0.5"
            >
                {isLoginMode ? 'ليس لديك حساب؟ إنشاء حساب جديد' : 'لديك حساب بالفعل؟ تسجيل دخول'}
            </button>
        </div>
        
        {/* Modern Spring Animation Styles */}
        <style>{`
          .modern-reveal {
            animation: modernScaleIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          @keyframes modernScaleIn {
            0% { opacity: 0; transform: scale(0.9) translateY(40px); filter: blur(10px); }
            100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
          }
        `}</style>
      </div>
    </div>
  );
};

export default Register;
