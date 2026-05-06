import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../lib/utils';
import { 
  CreditCard, 
  Truck, 
  MapPin, 
  ArrowLeft, 
  CheckCircle2, 
  ShieldCheck,
  Smartphone,
  Banknote,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-hot-toast';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';

export const Checkout: React.FC = () => {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    paymentMethod: 'cod',
    cardNumber: '',
    expiry: '',
    cvc: '',
    bkashNumber: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    // Format card number
    if (name === 'cardNumber') {
      const sanitized = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      const parts = sanitized.match(/.{1,4}/g);
      const formatted = parts ? parts.join(' ') : sanitized;
      if (formatted.length <= 19) setFormData(prev => ({ ...prev, [name]: formatted }));
      return;
    }
    // Format expiry
    if (name === 'expiry') {
      const sanitized = value.replace(/[^0-9]/gi, '');
      let formatted = sanitized;
      if (sanitized.length >= 2) {
        formatted = sanitized.slice(0, 2) + '/' + sanitized.slice(2, 4);
      }
      if (formatted.length <= 5) setFormData(prev => ({ ...prev, [name]: formatted }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (step === 1) {
      if (!formData.fullName || !formData.phone || !formData.address) {
        toast.error('Please complete all delivery details');
        return;
      }
      setStep(2);
      return;
    }

    if (formData.paymentMethod === 'card' && (!formData.cardNumber || !formData.expiry)) {
      toast.error('Please enter valid card details');
      return;
    }

    setProcessingPayment(true);
    
    try {
      // Simulate complex payment processing
      await new Promise(resolve => setTimeout(resolve, 3500));
      
      // Save order to Firestore
      const orderData = {
        userId: user?.uid || 'anonymous',
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        items: cart,
        totalAmount: totalPrice * 1.05, // Including 5% tax/surcharge
        status: 'pending',
        paymentMethod: formData.paymentMethod,
        shippingAddress: `${formData.address}, ${formData.city}, ${formData.zipCode}`,
        createdAt: new Date().toISOString() // Or serverTimestamp() if compatible with local Order type
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      setProcessingPayment(false);
      clearCart();
      setStep(3);
      toast.success('Order processed successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
      setProcessingPayment(false);
    }
  };

  if (cart.length === 0 && step !== 3) {
    navigate('/cart');
    return null;
  }

  if (step === 3) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center container mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full glass-card p-12 rounded-[4rem] shadow-premium text-center space-y-10 border-blue-600/10"
        >
          <div className="relative mx-auto w-32 h-32">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 12 }}
              className="w-full h-full bg-blue-600 text-white rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-blue-600/40"
            >
              <CheckCircle2 className="w-16 h-16" />
            </motion.div>
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -inset-4 border-2 border-blue-600/20 rounded-[3rem]" 
            />
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-600">Verification Success</p>
            <h2 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter font-display italic uppercase">Order <span className="text-blue-600">Locked In</span></h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
              Your transaction has been authorized. Invoice #EL-{Math.floor(Math.random() * 900000) + 100000} is dispatched to your portal.
            </p>
          </div>

          <div className="p-8 bg-gray-50 dark:bg-gray-800/50 rounded-[2.5rem] grid grid-cols-2 gap-8 text-left border border-gray-100 dark:border-gray-700/50">
            <div>
              <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Expected Delivery</p>
              <p className="text-sm font-black text-gray-900 dark:text-white italic">24-48 Hours</p>
            </div>
            <div>
              <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Carrier</p>
              <p className="text-sm font-black text-gray-900 dark:text-white italic">Elite Logistics</p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-8 py-5 bg-black dark:bg-white text-white dark:text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-gray-900 dark:hover:bg-gray-100 transition-all shadow-xl"
            >
              Order Protocol
            </button>
            <button 
              onClick={() => navigate('/')}
              className="flex-1 px-8 py-5 bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30"
            >
              Return to Catalog
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 lg:py-24 max-w-7xl">
      <AnimatePresence>
        {processingPayment && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-2xl flex flex-col items-center justify-center text-center p-6"
          >
            <div className="relative mb-12">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-32 h-32 border-2 border-blue-600/20 border-t-blue-600 rounded-full"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <ShieldCheck className="w-10 h-10 text-blue-600 animate-pulse" />
              </div>
            </div>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-600 mb-4"
            >
              Secure Transaction Engine
            </motion.p>
            <h2 className="text-3xl font-black text-white font-display italic uppercase tracking-tighter">
              Authorizing Payment...
            </h2>
            <p className="text-gray-500 mt-4 max-w-xs text-xs font-medium leading-relaxed">
              We are verifying your credentials with the global payment gateway. Do not refresh this page.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setStep(s => Math.max(1, s - 1))}
        className="flex items-center gap-3 text-gray-400 font-black uppercase tracking-widest text-[10px] mb-12 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {step === 1 ? 'Back to Selection' : 'Return to Address'}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-12">
          {/* Stepper */}
          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-3 ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-[1.25rem] flex items-center justify-center font-black border-2 transition-all ${step >= 1 ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/10 shadow-lg shadow-blue-600/20' : 'border-gray-200 dark:border-gray-800'}`}>01</div>
              <span className="font-black uppercase tracking-widest text-[10px] hidden sm:block">Archive</span>
            </div>
            <div className="h-px w-12 bg-gray-200 dark:bg-gray-800" />
            <div className={`flex items-center gap-3 ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-[1.25rem] flex items-center justify-center font-black border-2 transition-all ${step >= 2 ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/10 shadow-lg shadow-blue-600/20' : 'border-gray-200 dark:border-gray-800'}`}>02</div>
              <span className="font-black uppercase tracking-widest text-[10px] hidden sm:block">Payment</span>
            </div>
          </div>

          <form onSubmit={handlePlaceOrder}>
            {step === 1 ? (
              <motion.section 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-12 rounded-[4rem] shadow-premium space-y-10 border-transparent hover:border-blue-600/5 transition-all"
              >
                <div className="flex items-center gap-4">
                  <MapPin className="w-7 h-7 text-blue-600" />
                  <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase font-display italic">Delivery <span className="text-blue-600">Protocol</span></h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Legal Name</label>
                    <input 
                      required
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      type="text" 
                      placeholder="Identified Client" 
                      className="w-full px-8 py-5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold text-sm"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Communication</label>
                    <input 
                      required
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      type="email" 
                      placeholder="client@elite.com" 
                      className="w-full px-8 py-5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold text-sm"
                    />
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Secure Line</label>
                    <input 
                      required
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      type="tel" 
                      placeholder="+880 1700 000 000" 
                      className="w-full px-8 py-5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold text-sm"
                    />
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Deployment Zone</label>
                    <textarea 
                      required
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows={3}
                      placeholder="Suite, Floor, Building Name..." 
                      className="w-full px-8 py-5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-[2rem] outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold text-sm resize-none"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">City Hub</label>
                    <input 
                      required
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      type="text" 
                      placeholder="Dhaka Center" 
                      className="w-full px-8 py-5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold text-sm"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Postal Index</label>
                    <input 
                      required
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      type="text" 
                      placeholder="1212" 
                      className="w-full px-8 py-5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-black dark:bg-white text-white dark:text-black py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[11px] transition-all shadow-2xl shadow-black/20 hover:bg-blue-600 hover:text-white"
                  >
                    Proceed to Authorization
                  </button>
                </div>
              </motion.section>
            ) : (
              <motion.section 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-12 rounded-[4rem] shadow-premium space-y-12 border-transparent hover:border-blue-600/5 transition-all"
              >
                <div className="flex items-center gap-4">
                  <CreditCard className="w-7 h-7 text-blue-600" />
                  <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase font-display italic">Payment <span className="text-blue-600">Gateway</span></h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { id: 'cod', label: 'Cash / Heritage', icon: Banknote, desc: 'Authorize upon retrieval' },
                    { id: 'bkash', label: 'Mobile Ledger', icon: Smartphone, desc: 'Encrypted Digital Transfer' },
                    { id: 'card', label: 'Global Debit', icon: CreditCard, desc: 'Visa, Amex, Premium' },
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.id }))}
                      className={`flex items-start gap-5 p-8 rounded-[2.5rem] border-2 text-left transition-all ${
                        formData.paymentMethod === method.id 
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/10 shadow-lg shadow-blue-600/10' 
                          : 'border-gray-50 dark:border-gray-800 hover:border-blue-200 dark:hover:border-gray-700'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                        formData.paymentMethod === method.id ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                      }`}>
                        <method.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-black uppercase tracking-widest text-[10px] mb-1 font-display">{method.label}</p>
                        <p className="text-[10px] font-medium text-gray-500 dark:text-gray-400 leading-normal">{method.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {formData.paymentMethod === 'card' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-8 p-8 bg-gray-50 dark:bg-gray-800/50 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 overflow-hidden"
                    >
                      <div className="space-y-3">
                        <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-4">Registry Number</label>
                        <div className="relative">
                          <input 
                            name="cardNumber"
                            value={formData.cardNumber}
                            onChange={handleInputChange}
                            type="text" 
                            placeholder="0000 0000 0000 0000" 
                            className="w-full px-8 py-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-mono font-bold text-sm tracking-widest"
                          />
                          <CreditCard className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-4">Expiry Period</label>
                          <input 
                            name="expiry"
                            value={formData.expiry}
                            onChange={handleInputChange}
                            type="text" 
                            placeholder="MM/YY" 
                            className="w-full px-8 py-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-mono font-bold text-sm"
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-4">Security Key</label>
                          <div className="relative">
                            <input 
                              name="cvc"
                              value={formData.cvc}
                              onChange={handleInputChange}
                              type="password" 
                              maxLength={3}
                              placeholder="***" 
                              className="w-full px-8 py-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-mono font-bold text-sm"
                            />
                            <ShieldCheck className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {formData.paymentMethod === 'bkash' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-8 p-8 bg-gray-50 dark:bg-gray-800/50 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 overflow-hidden"
                    >
                      <div className="space-y-3">
                        <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-4">Registered Mobile ID</label>
                        <div className="relative">
                          <input 
                            name="bkashNumber"
                            value={formData.bkashNumber}
                            onChange={handleInputChange}
                            type="tel" 
                            placeholder="017..-..." 
                            className="w-full px-8 py-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold text-sm"
                          />
                          <Smartphone className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-loose italic opacity-60">
                        * A secure OTP (One-Time Password) will be transmitted to your terminal for vault verification.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="p-10 bg-blue-50 dark:bg-blue-900/10 rounded-[3rem] border border-blue-100 dark:border-blue-950 flex items-center gap-6">
                  <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-3xl flex items-center justify-center text-blue-600 shadow-xl shadow-blue-500/10">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-blue-600">Enterprise Security</p>
                    <p className="text-[11px] text-blue-900/60 dark:text-blue-200/60 leading-relaxed font-medium">
                      All transactional data is purged post-authorization. Your legacy is secure with Khoriddari.
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black dark:bg-white text-white dark:text-black py-7 rounded-[2.5rem] font-black uppercase tracking-[0.4em] text-[12px] transition-all shadow-2xl shadow-black/30 hover:bg-blue-600 hover:text-white flex items-center justify-center gap-4 group"
                  >
                    Authorize Payment Protocol
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                  </button>
                </div>
              </motion.section>
            )}
          </form>
        </div>

        {/* Sidebar Summary */}
        <aside className="lg:col-span-4 self-start">
          <div className="glass-card p-10 rounded-[3.5rem] shadow-premium border-transparent sticky top-32">
            <h3 className="text-xl font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white mb-10 font-display italic">Selected <span className="text-blue-600">Assets</span></h3>
            <div className="space-y-8 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-6 group">
                  <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-[1.5rem] overflow-hidden shrink-0 border border-gray-100 dark:border-gray-700 shadow-sm relative">
                    <img src={item.images[0]} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125" />
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <p className="text-[11px] font-black text-gray-900 dark:text-white truncate uppercase tracking-widest mb-1 italic">
                      {item.name}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Qty: {item.quantity}</p>
                      <p className="text-sm font-black text-blue-600 font-display italic">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-10 border-t border-gray-100 dark:border-gray-800 space-y-4">
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                <span>Base Revenue</span>
                <span className="text-gray-900 dark:text-white font-display italic text-sm">{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                <span>Value Surcharge (5%)</span>
                <span className="text-gray-900 dark:text-white font-display italic text-sm">{formatPrice(totalPrice * 0.05)}</span>
              </div>
              <div className="flex justify-between items-center pt-8 border-t border-gray-100 dark:border-gray-800">
                <span className="text-xs font-black uppercase tracking-[0.3em] text-blue-600">Consolidated Total</span>
                <span className="text-3xl font-black text-gray-900 dark:text-white font-display italic tracking-tighter">
                  {formatPrice(totalPrice * 1.05)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
