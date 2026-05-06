import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const slides = [
  {
    id: 1,
    title: "Empower Your Business",
    subtitle: "Enterprise Solutions",
    description: "Scale your e-commerce operations with our professional-grade tools and logistics support.",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1920&h=1080",
    color: "bg-blue-600",
    link: "/admin"
  },
  {
    id: 2,
    title: "Seamless Integration",
    subtitle: "Global Commerce",
    description: "Connect with customers worldwide through our high-performance digital infrastructure.",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&q=80&w=1920&h=1080",
    color: "bg-purple-600",
    link: "/shop"
  },
  {
    id: 3,
    title: "Smart Logistics",
    subtitle: "Efficient Delivery",
    description: "Optimize your supply chain with our advanced tracking and fulfillment systems.",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1920&h=1080",
    color: "bg-orange-600",
    link: "/category/electronics"
  }
];

export const Hero: React.FC = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prev = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <section className="relative h-[400px] md:h-[600px] w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <img 
              src={slides[current].image} 
              alt={slides[current].title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          </div>

          {/* Content */}
          <div className="relative h-full container mx-auto px-4 flex flex-col justify-center items-start">
            <div className="max-w-3xl">
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="inline-block px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black rounded-full mb-6 uppercase tracking-[0.3em] shadow-lg shadow-blue-600/30"
              >
                {slides[current].subtitle}
              </motion.span>
              <motion.h1 
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                className="text-5xl md:text-8xl font-black text-white leading-[0.9] mb-8 tracking-tighter font-display uppercase italic"
              >
                {slides[current].title.split(' ').map((word, i) => (
                  <span key={i} className="block last:text-blue-600">{word}</span>
                ))}
              </motion.h1>
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-gray-300 text-lg md:text-2xl mb-10 leading-tight max-w-md font-medium"
              >
                {slides[current].description}
              </motion.p>
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap gap-6"
              >
                <Link
                  to={slides[current].link}
                  className="px-10 py-5 bg-white text-gray-900 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-blue-600 hover:text-white transition-all flex items-center gap-3 group shadow-2xl shadow-black/50"
                >
                  Explore Now
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/shop"
                  className="px-10 py-5 bg-black/40 border border-white/10 text-white font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-white/10 transition-all backdrop-blur-xl"
                >
                  The Collection
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-8 z-20">
        <button 
          onClick={prev}
          className="w-14 h-14 rounded-2xl bg-white/5 hover:bg-white/10 backdrop-blur-2xl border border-white/10 flex items-center justify-center text-white transition-all group active:scale-90"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="flex gap-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={cn(
                "h-1 rounded-full transition-all duration-500",
                current === i ? "bg-blue-600 w-12" : "bg-white/20 w-4 hover:bg-white/40"
              )}
            />
          ))}
        </div>
        <button 
          onClick={next}
          className="w-14 h-14 rounded-2xl bg-white/5 hover:bg-white/10 backdrop-blur-2xl border border-white/10 flex items-center justify-center text-white transition-all group active:scale-90"
        >
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </section>
  );
};

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}
