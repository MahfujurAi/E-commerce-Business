import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Target, Award, Gem } from 'lucide-react';

export const Heritage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-[#050505]">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920" 
            alt="Heritage Background" 
            className="w-full h-full object-cover opacity-60 grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/0 via-[#050505]/20 to-[#050505]" />
        </div>
        
        <div className="relative z-10 text-center px-4">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="inline-block px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black rounded-full mb-6 uppercase tracking-[0.4em]"
          >
            Since 1994
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="text-6xl md:text-9xl font-black font-display text-gray-900 dark:text-white uppercase tracking-tighter italic leading-none"
          >
            Our <span className="text-blue-600">Legacy</span>
          </motion.h1>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-32 container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl font-black font-display text-gray-900 dark:text-white uppercase mb-8 italic">
              Crafting <span className="text-blue-600">Perfection</span>
            </h2>
            <p className="text-xl text-gray-500 dark:text-gray-400 leading-relaxed font-medium mb-10">
              Khoriddari began as a small boutique workshop, dedicated to the belief that products should be more than just items—they should be experiences. For over three decades, we have scoured the globe for the finest materials and most innovative designs.
            </p>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h4 className="text-3xl font-black text-blue-600 font-display italic">50k+</h4>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Curated Items</p>
              </div>
              <div>
                <h4 className="text-3xl font-black text-blue-600 font-display italic">120</h4>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Global Partners</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-[4rem] overflow-hidden shadow-premium">
              <img 
                src="https://images.unsplash.com/photo-1551135049-8a33b5883817?auto=format&fit=crop&q=80&w=1000" 
                alt="Craftsmanship" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-10 -left-10 p-10 glass-card rounded-[3rem] shadow-premium hidden md:block">
              <Award className="w-12 h-12 text-blue-600 mb-4" />
              <p className="text-xs font-black uppercase tracking-widest text-gray-500 max-w-[150px]">
                Excellence in Digital Commerce 2024
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-gray-50 dark:bg-gray-900/40">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: ShieldCheck, title: "Integrity", desc: "Every transaction is a promise of quality and trust that we uphold." },
              { icon: Target, title: "Precision", desc: "From UI design to logistics, we move with surgical accuracy." },
              { icon: Gem, title: "Exclusivity", desc: "Access to world-class collections curated specifically for the elite." }
            ].map((v, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-center p-10 glass-card rounded-[3rem] shadow-premium border-transparent hover:border-blue-600/20 transition-all"
              >
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-8 shadow-lg shadow-blue-600/30">
                  <v.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black font-display uppercase italic mb-4 text-gray-900 dark:text-white">{v.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium leading-loose">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
