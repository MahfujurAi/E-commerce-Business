import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingBag, Home, Heart, Grid } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

import { motion, AnimatePresence } from 'motion/react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full shadow-lg shadow-blue-600/30" 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-500">
      <Header />
      <main className="flex-grow relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] glass-card rounded-[2rem] px-8 py-4 flex items-center justify-between z-40 shadow-premium">
        <Link 
          to="/" 
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            location.pathname === '/' ? "text-blue-600 scale-110" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          )}
        >
          <Home className="w-5 h-5" />
          <span className="text-[8px] font-black uppercase tracking-widest">Home</span>
        </Link>
        <Link 
          to="/shop" 
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            location.pathname === '/shop' ? "text-blue-600 scale-110" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          )}
        >
          <Grid className="w-5 h-5" />
          <span className="text-[8px] font-black uppercase tracking-widest">Shop</span>
        </Link>
        <Link 
          to="/wishlist" 
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            location.pathname === '/wishlist' ? "text-blue-600 scale-110" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          )}
        >
          <Heart className="w-5 h-5" />
          <span className="text-[8px] font-black uppercase tracking-widest">Saved</span>
        </Link>
        <Link 
          to="/cart" 
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            location.pathname === '/cart' ? "text-blue-600 scale-110" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          )}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[8px] font-black uppercase tracking-widest">Cart</span>
        </Link>
      </nav>
    </div>
  );
};
