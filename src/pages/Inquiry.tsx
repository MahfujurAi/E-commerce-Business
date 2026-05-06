import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MessageSquare, Phone, Send, MapPin, Clock } from 'lucide-react';

export const Inquiry: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#050505] py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-24">
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-600 mb-4 block"
            >
              Concierge Services
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-8xl font-black font-display text-gray-900 dark:text-white uppercase tracking-tighter italic"
            >
              How can we <span className="text-blue-600">Assist?</span>
            </motion.h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            {/* Contact Info */}
            <div className="lg:col-span-4 space-y-8">
              {[
                { icon: Phone, title: "Executive Line", value: "+880 1700 000 000", sub: "Available 24/7" },
                { icon: Mail, title: "Inquiries", value: "elite@khoriddari.com", sub: "Response within 2h" },
                { icon: MapPin, title: "Headquarters", value: "Gulshan-2, Dhaka", sub: "Elite Business District" }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-6 items-center p-8 glass-card rounded-[2.5rem] shadow-premium hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-all cursor-pointer group"
                >
                  <div className="w-14 h-14 bg-black dark:bg-white rounded-2xl flex items-center justify-center text-white dark:text-black shadow-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">{item.title}</p>
                    <p className="text-sm font-black text-gray-900 dark:text-white italic">{item.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Inquiry Form */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-8 p-12 glass-card rounded-[4rem] shadow-premium border-blue-600/5 relative overflow-hidden"
            >
              <div className="relative z-10">
                <h3 className="text-2xl font-black font-display uppercase italic mb-8 flex items-center gap-3">
                  <MessageSquare className="w-6 h-6 text-blue-600" />
                  Direct Message
                </h3>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Full Identity</label>
                      <input 
                        required
                        type="text" 
                        placeholder="John Doe"
                        className="w-full bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Communication Channel</label>
                      <input 
                        required
                        type="email" 
                        placeholder="john@elite.com"
                        className="w-full bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Classification</label>
                    <select className="w-full bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none transition-all">
                      <option>General Inquiry</option>
                      <option>Corporate Partnership</option>
                      <option>Product Authentication</option>
                      <option>Order Status</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Message Narrative</label>
                    <textarea 
                      required
                      placeholder="Your inquiry details..."
                      rows={5}
                      className="w-full bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-3xl p-6 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                    />
                  </div>

                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={submitted}
                    className="w-full py-5 bg-black dark:bg-white text-white dark:text-black font-black uppercase tracking-[0.3em] text-[10px] rounded-2xl shadow-xl hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-3 disabled:bg-green-600 disabled:text-white"
                  >
                    {submitted ? (
                      <>Transmitted Successfully</>
                    ) : (
                      <>
                        Transmit Inquiry
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </form>
              </div>

              {/* Decorative Circle */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
