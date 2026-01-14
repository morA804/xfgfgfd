
import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { PlanType, UserStatus } from '../../types';
import { Check, ChevronDown, ChevronUp, Zap, X, Star, Tag, Home, Clock, LogOut, AlertTriangle, Crown, Rocket, Shield, Leaf, LayoutGrid, Info, Smartphone, CreditCard, ArrowLeft, Lock } from 'lucide-react';

interface PlansProps {
    onClose?: () => void;
}

const Plans: React.FC<PlansProps> = ({ onClose }) => {
  const { user, updateUserPlan, logout, plans, validateCoupon, clearPlanNotification } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null); 
  const [notification, setNotification] = useState<'approved' | 'rejected' | null>(null);
  
  // New State for handling payment selection UI
  const [choosingPaymentFor, setChoosingPaymentFor] = useState<string | null>(null);

  // Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState('');

  // 1. Restore Payment State on Mount
  useEffect(() => {
      // Check if user previously clicked subscribe
      const pendingPlan = localStorage.getItem('mora_pending_payment_plan');
      if (pendingPlan) {
          setSelectedPlan(pendingPlan);
      }

      if (user?.planNotification) {
          setNotification(user.planNotification);
      }
  }, [user]);

  const handleCloseNotification = () => {
      setNotification(null);
      clearPlanNotification();
  };

  if (!user) return null;

  const toggleDetails = (planId: string) => {
      setExpandedPlanId(expandedPlanId === planId ? null : planId);
  };

  const handleApplyCoupon = () => {
      setCouponError('');
      if (!couponCode.trim()) return;

      const valid = validateCoupon(couponCode);
      if (valid) {
          setAppliedCoupon({ code: valid.code, discount: valid.discount });
          setCouponCode('');
      } else {
          setCouponError('الكوبون غير صالح أو منتهي الصلاحية');
          setAppliedCoupon(null);
      }
  };

  // Trigger Payment Selection UI
  const handleInitiateSubscribe = (type: PlanType) => {
      if (type === PlanType.FREE) {
          updateUserPlan(PlanType.FREE, UserStatus.ACTIVE);
          localStorage.removeItem('mora_pending_payment_plan'); 
          if (onClose) onClose();
      } else {
          setChoosingPaymentFor(type);
      }
  };

  // Execute Payment Action
  const handleExecutePayment = (method: 'instapay' | 'vodafone', planType: string, price: number) => {
      // 1. Persist Payment State (Critical for "Return" feature)
      localStorage.setItem('mora_pending_payment_plan', planType);
      setSelectedPlan(planType);
      setChoosingPaymentFor(null); // Close option menu

      // 2. Execute Specific Action
      if (method === 'instapay') {
          // Open InstaPay in new window
          window.open('https://ipn.eg/S/amrlotfylotfyosmanosm/instapay/51a5Jh', '_blank');
      } else if (method === 'vodafone') {
          // Open Phone Dialer with USSD for Cash Transfer
          // *9*7*Number*Amount#
          const vodafoneNumber = "01067941806";
          const ussdCode = `*9*7*${vodafoneNumber}*${price}#`;
          window.open(`tel:${encodeURIComponent(ussdCode)}`, '_self');
      }
  };

  const confirmPayment = (type: string) => {
      const pType = type as PlanType;
      updateUserPlan(pType, UserStatus.PENDING_PAYMENT);
      
      // Clear State after Confirmation
      localStorage.removeItem('mora_pending_payment_plan');
      setSelectedPlan(null); // Clear local selection
      setShowSuccess(true);
  };
  
  const handleCancelRegistration = () => {
      localStorage.removeItem('mora_pending_payment_plan');
      updateUserPlan(PlanType.FREE, UserStatus.ACTIVE);
  };

  const handleReturnHome = () => {
      if (onClose) {
          onClose(); 
      } else {
          window.location.reload(); 
      }
  };

  const getPlanBadge = (type: PlanType) => {
      switch(type) {
          case PlanType.FREE: return { label: 'Standard', icon: Leaf, color: 'text-slate-400', bg: 'bg-slate-400/10', border: 'border-slate-400/20' };
          case PlanType.WEEKLY: return { label: 'Starter', icon: Rocket, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20' };
          case PlanType.MONTHLY: return { label: 'Pro', icon: Shield, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' };
          case PlanType.YEARLY: return { label: 'Premium', icon: Crown, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20' };
          default: return { label: 'Plan', icon: Star, color: 'text-white', bg: 'bg-white/10', border: 'border-white/20' };
      }
  };

  if (showSuccess) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-center p-6 relative overflow-hidden animate-fadeIn font-cairo">
             <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900"></div>
              <div className="w-24 h-24 bg-amber-500/20 rounded-full flex items-center justify-center mb-6 border border-amber-500/50 relative z-10">
                  <Clock size={48} className="text-amber-500 animate-pulse" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2 z-10">تم استلام طلبك بنجاح</h2>
              <p className="text-slate-400 mb-8 max-w-md z-10 leading-relaxed">
                  جاري مراجعة عملية الدفع وتفعيل الباقة. <br/>
                  يمكنك الاستمرار في استخدام التطبيق وسيتم تحديث الباقة فور الموافقة.
              </p>
              
              <button 
                onClick={handleReturnHome}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 border border-green-500/30 rounded-xl hover:shadow-lg hover:scale-105 transition-all text-white font-bold z-10"
              >
                  <Home size={20} />
                  العودة للرئيسية
              </button>
          </div>
      );
  }

  // Always allow closing if onClose is passed (from App.tsx)
  const showClose = !!onClose; 

  return (
    <div className="min-h-screen bg-[#0f172a] pb-20 overflow-y-auto relative font-cairo scroll-smooth" dir="rtl">
      {/* Background */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-amber-900/10 to-transparent pointer-events-none"></div>

      {notification && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
              <div className={`relative w-full max-w-sm p-6 rounded-3xl border-2 shadow-2xl flex flex-col items-center text-center ${notification === 'approved' ? 'bg-slate-900 border-green-500 shadow-green-500/20' : 'bg-slate-900 border-red-500 shadow-red-500/20'}`}>
                  
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${notification === 'approved' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {notification === 'approved' ? <Check size={40} /> : <X size={40} />}
                  </div>

                  <h3 className={`text-2xl font-bold mb-2 ${notification === 'approved' ? 'text-green-400' : 'text-red-400'}`}>
                      {notification === 'approved' ? 'تم تفعيل الباقة بنجاح' : 'تم رفض طلب الاشتراك'}
                  </h3>
                  
                  <p className="text-slate-300 text-sm mb-6">
                      {notification === 'approved' ? 'استمتع الآن بكافة المميزات الحصرية!' : 'يرجى التأكد من بيانات الدفع والمحاولة مرة أخرى.'}
                  </p>

                  <button 
                    onClick={handleCloseNotification}
                    className={`w-full py-3 rounded-xl font-bold text-black transition-transform hover:scale-105 ${notification === 'approved' ? 'bg-green-500 hover:bg-green-400' : 'bg-red-500 hover:bg-red-400'}`}
                  >
                      حسناً
                  </button>
              </div>
          </div>
      )}

      <div className="p-6 flex justify-between items-center sticky top-0 z-30 bg-[#0f172a]/80 backdrop-blur-md border-b border-white/5 shadow-md">
        <div className="flex items-center gap-3">
            <LayoutGrid className="text-amber-500" size={24} />
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500">الباقات والاشتراكات</h1>
        </div>
        
        {showClose ? (
            <button onClick={onClose} className="p-2 bg-slate-800/50 backdrop-blur rounded-full hover:bg-slate-700 text-slate-300 transition-colors">
                <X size={24} />
            </button>
        ) : (
            <button onClick={logout} className="text-red-400 text-sm hover:text-red-300 px-4 py-2 bg-red-900/10 rounded-full hover:bg-red-900/20 transition flex items-center gap-2">
                 <LogOut size={16} /> خروج
            </button>
        )}
      </div>

      <div className="p-4 max-w-xl mx-auto md:max-w-4xl lg:max-w-6xl z-20 relative space-y-4 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6">
        {plans.map((plan) => {
            const isFree = plan.type === PlanType.FREE;
            const isExpanded = expandedPlanId === plan.id;
            
            // Check if plan is actively used (User status must be ACTIVE, otherwise considered NEED_PLAN/INACTIVE)
            let isCurrent = user.plan === plan.type && user.status === UserStatus.ACTIVE;
            
            let isPending = false;
            // Check real pending status OR pending local selection
            if ((user.status === UserStatus.PENDING_PAYMENT && user.plan === plan.type)) {
                isPending = true;
                isCurrent = false;
            }

            // Check if this plan was selected previously via LocalStorage (waiting for confirm)
            const isSelectedForPayment = selectedPlan === plan.type && !isPending; 
            const isChoosingPayment = choosingPaymentFor === plan.type;
            const isPopular = plan.isPopular;
            
            let finalPrice = Math.ceil(plan.priceUSD * user.country.currencyFactor);
            const currencySymbol = user.country.currency || '$';
            let originalPrice = finalPrice;
            
            if (appliedCoupon && !isFree) {
                const discountAmount = (finalPrice * appliedCoupon.discount) / 100;
                finalPrice = Math.ceil(finalPrice - discountAmount);
            }

            const badge = getPlanBadge(plan.type as PlanType);
            const BadgeIcon = badge.icon;

            return (
            <div 
                key={plan.id} 
                className={`relative rounded-3xl overflow-hidden backdrop-blur-md transition-all duration-300 w-full group
                ${isCurrent ? 'border-2 border-green-500 bg-green-900/10 shadow-2xl z-10 scale-[1.01]' : ''}
                ${isPending ? 'border-2 border-slate-600 bg-slate-800/80 opacity-90' : ''}
                ${isSelectedForPayment ? 'border-2 border-amber-500 bg-slate-800 shadow-xl z-10' : ''}
                ${!isCurrent && !isPending && !isSelectedForPayment ? 'border border-white/10 bg-slate-800/40 hover:bg-slate-800/80 hover:border-amber-500/30' : ''}
                `}
            >
                {/* Pending Overlay Lock */}
                {isPending && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mb-4 border border-slate-500">
                            <Lock size={32} className="text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-1">قيد المراجعة</h3>
                        <p className="text-sm text-slate-400">يرجى الانتظار حتى يتم تأكيد اشتراكك</p>
                    </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none transform translate-x-[-100%] group-hover:translate-x-[100%] duration-1000"></div>

                {isPopular && !isCurrent && !isPending && (
                    <div className="absolute top-0 left-0 bg-gradient-to-r from-amber-500 to-yellow-600 text-black text-[10px] font-bold px-3 py-1 rounded-br-xl z-20 shadow-lg flex items-center gap-1">
                        <Star size={10} fill="black" /> الأكثر مبيعاً
                    </div>
                )}
                
                {isCurrent && (
                    <div className="absolute top-0 left-0 bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-br-xl z-20 flex items-center gap-1 shadow-lg">
                        <Check size={12} /> باقتك الحالية
                    </div>
                )}

                <div className="p-5 flex flex-col relative h-full">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${badge.bg} ${badge.border}`}>
                                <BadgeIcon size={24} className={badge.color} />
                            </div>
                            <div>
                                <h3 className={`text-lg font-bold ${isPopular ? 'text-amber-100' : 'text-white'}`}>{plan.name}</h3>
                                <div className={`text-[10px] px-2 py-0.5 rounded w-fit ${badge.bg} ${badge.color} font-bold mt-1`}>{badge.label}</div>
                            </div>
                        </div>
                    </div>

                    <div className="mb-5 text-right w-full bg-black/20 p-4 rounded-2xl border border-white/5">
                         {appliedCoupon && !isFree ? (
                             <div className="flex flex-col items-end">
                                 <span className="text-xs text-slate-400 line-through mb-1">{originalPrice} {currencySymbol}</span>
                                 <div className="flex flex-row-reverse items-baseline gap-2">
                                     <span className="text-4xl md:text-5xl font-black text-green-400 tracking-tighter drop-shadow-md">
                                         {finalPrice}
                                     </span>
                                     <span className="text-xl md:text-2xl font-bold text-green-600">
                                         {currencySymbol}
                                     </span>
                                 </div>
                             </div>
                         ) : (
                             <div className="flex flex-row-reverse items-baseline gap-2 justify-end">
                                <span className={`text-4xl md:text-5xl font-black tracking-tighter drop-shadow-lg ${plan.priceUSD === 0 ? 'text-emerald-400' : 'text-white'}`}>
                                    {plan.priceUSD === 0 ? 'مجاناً' : `${finalPrice}`}
                                </span>
                                {plan.priceUSD > 0 && (
                                    <span className="text-xl md:text-2xl font-bold text-amber-500 drop-shadow-sm">
                                        {currencySymbol}
                                    </span>
                                )}
                             </div>
                         )}
                         {plan.priceUSD > 0 && <div className="text-xs text-slate-500 mt-1 font-light text-left w-full pl-2">يتم التجديد شهرياً</div>}
                    </div>

                    <div className="w-full h-px bg-white/5 mb-4"></div>
                    
                    <div className="flex justify-between items-center mb-4 text-sm bg-black/20 p-3 rounded-xl">
                        <div className="flex flex-col items-center flex-1 border-l border-white/5">
                            <span className="text-slate-400 text-xs">الكريدت</span>
                            <span className="text-amber-400 font-bold">{plan.credits.toLocaleString()}</span>
                        </div>
                        <div className="flex flex-col items-center flex-1">
                            <span className="text-slate-400 text-xs">المشاريع</span>
                            <span className="text-cyan-400 font-bold">{plan.sites}</span>
                        </div>
                    </div>

                    <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="space-y-3 mb-6 bg-slate-900/30 p-4 rounded-xl border border-white/5">
                             {plan.features.map((feat, idx) => (
                                    <div key={idx} className="flex items-start gap-2 text-slate-300 text-xs">
                                        <div className={`min-w-[16px] h-4 rounded-full ${badge.bg} flex items-center justify-center`}>
                                            <Check size={8} className={badge.color} />
                                        </div>
                                        <span>{feat}</span>
                                    </div>
                                ))}
                             {!isFree && (
                                 <div className="flex items-start gap-2 text-slate-300 text-xs pt-2 border-t border-white/5 mt-2">
                                    <div className="min-w-[16px] h-4 rounded-full bg-amber-500/10 flex items-center justify-center">
                                        <Crown size={8} className="text-amber-400" />
                                    </div>
                                    <span className="text-amber-200 font-bold">فتح جميع الموديلات المتقدمة</span>
                                </div>
                             )}
                        </div>
                    </div>
                    
                    {!isExpanded && (
                        <button 
                            onClick={() => toggleDetails(plan.id)}
                            className="text-xs text-slate-500 mb-4 text-center hover:text-amber-400 transition flex items-center justify-center gap-1 w-full py-2 hover:bg-white/5 rounded-lg border border-transparent hover:border-white/5"
                        >
                            <span>عرض التفاصيل والمميزات</span>
                            <ChevronDown size={12} />
                        </button>
                    )}

                    {isExpanded && (
                        <button 
                            onClick={() => toggleDetails(plan.id)}
                            className="text-xs text-slate-500 mb-4 text-center hover:text-white transition flex items-center justify-center gap-1 w-full"
                        >
                            <ChevronUp size={12} />
                            <span>إخفاء التفاصيل</span>
                        </button>
                    )}

                    {!isFree && !isCurrent && !isPending && !isSelectedForPayment && isExpanded && (
                        <div className="mb-4">
                            {!appliedCoupon ? (
                                <div className="group relative transition-all duration-300">
                                    <input 
                                        type="text" 
                                        placeholder="كود خصم؟" 
                                        className={`w-full bg-slate-900/50 border ${couponError ? 'border-red-500/50' : 'border-white/10 group-hover:border-amber-500/30'} rounded-xl py-2 px-4 text-xs text-white focus:outline-none focus:border-amber-500/50 transition-colors`}
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                    />
                                    <Tag className="absolute right-3 top-2 text-slate-500 group-hover:text-amber-400 transition-colors" size={14} />
                                    
                                    {couponCode && (
                                        <button 
                                            onClick={handleApplyCoupon}
                                            className="absolute left-1 top-1 bottom-1 px-3 bg-amber-500 hover:bg-amber-600 text-black text-[10px] font-bold rounded-lg transition-colors"
                                        >
                                            تطبيق
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-2 flex justify-between items-center animate-fadeIn">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-green-500 rounded-full p-0.5"><Check size={8} className="text-black" /></div>
                                        <span className="text-xs text-green-400 font-bold">{appliedCoupon.code} فعال</span>
                                    </div>
                                    <button onClick={() => setAppliedCoupon(null)} className="text-slate-500 hover:text-white transition"><X size={14}/></button>
                                </div>
                            )}
                            {couponError && <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1 animate-fadeIn"><X size={10}/> {couponError}</p>}
                        </div>
                    )}

                    <div className="mt-auto space-y-2">
                        {/* Free Plan Activation Button */}
                        {plan.priceUSD === 0 && (
                            <button 
                                onClick={() => handleInitiateSubscribe(plan.type as PlanType)}
                                disabled={isCurrent || isPending}
                                className={`w-full py-3 rounded-xl font-bold transition-all text-sm
                                    ${isCurrent 
                                        ? 'bg-slate-700/50 text-slate-500 cursor-default border border-white/5' 
                                        : 'bg-green-600 hover:bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]'
                                    }`}
                            >
                                {isCurrent ? 'مفعلة حالياً' : 'تفعيل'}
                            </button>
                        )}

                        {plan.priceUSD > 0 && (
                            <>
                                {isSelectedForPayment && (
                                    <div className="flex items-start justify-start gap-2 mb-2 animate-fadeIn bg-red-900/20 p-3 rounded-xl border border-red-500/20 text-right">
                                        <Info size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                                        <p className="text-[10px] text-red-300 font-bold leading-relaxed">
                                            يرجى إتمام عملية الدفع ثم الضغط على <span className="text-white">"تأكيد الدفع"</span>
                                        </p>
                                    </div>
                                )}

                                {/* Payment Selection Buttons */}
                                {isChoosingPayment && (
                                    <div className="space-y-2 animate-fadeIn bg-black/20 p-3 rounded-xl border border-white/10">
                                        <p className="text-[10px] text-center text-slate-400 mb-1">اختر وسيلة الدفع المناسبة</p>
                                        
                                        <button 
                                            onClick={() => handleExecutePayment('instapay', plan.type, finalPrice)}
                                            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all text-sm group"
                                        >
                                            <CreditCard size={16} className="text-purple-200" />
                                            <span>Insta Pay</span>
                                            <ArrowLeft size={14} className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-4" />
                                        </button>

                                        <button 
                                            onClick={() => handleExecutePayment('vodafone', plan.type, finalPrice)}
                                            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition-all text-sm group"
                                        >
                                            <Smartphone size={16} className="text-red-200" />
                                            <span>Vodafone Cash</span>
                                            <ArrowLeft size={14} className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-4" />
                                        </button>

                                        <button 
                                            onClick={() => setChoosingPaymentFor(null)}
                                            className="w-full py-1.5 text-[10px] text-slate-500 hover:text-white transition-colors"
                                        >
                                            إلغاء
                                        </button>
                                    </div>
                                )}

                                {/* Main Subscribe Button */}
                                {!isChoosingPayment && !isSelectedForPayment && (
                                    <button 
                                        onClick={() => handleInitiateSubscribe(plan.type as PlanType)}
                                        disabled={isCurrent || isPending} 
                                        className={`w-full py-3 rounded-xl font-bold transition-all shadow-lg text-sm
                                        ${isCurrent || isPending 
                                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-70 hidden' 
                                            : 'bg-gradient-to-r from-amber-500 to-yellow-600 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] text-black'
                                        }`}
                                    >
                                        {isCurrent ? 'باقتك الحالية' : 'اشترك الآن'}
                                    </button>
                                )}
                                
                                {/* Confirm Payment Button - Appears if previously selected (persisted) */}
                                {isSelectedForPayment && (
                                    <button 
                                        onClick={() => confirmPayment(plan.type as string)}
                                        className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-500 transition font-bold animate-fadeIn shadow-[0_0_15px_rgba(34,197,94,0.3)] flex items-center justify-center gap-2 mt-2 border border-green-400/30 hover:scale-105 text-sm"
                                    >
                                        <Check size={16} />
                                        تأكيد الدفع
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
            );
        })}
      </div>
    </div>
  );
};

export default Plans;
