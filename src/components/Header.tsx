import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ShoppingBag, 
  Search, 
  User, 
  Menu, 
  X, 
  Moon, 
  Sun,
  Heart,
  Store,
  ArrowLeft,
  Settings2,
  LogOut
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

import { motion, AnimatePresence } from 'motion/react';

export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const { totalItems } = useCart();
  const { theme, toggleTheme } = useTheme();
  const { user, loginWithGoogle, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHomePage = location.pathname === '/';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsMenuOpen(false);
    }
  };

  return (
    <header className={cn(
      "sticky top-0 left-0 right-0 z-50 w-full transition-all duration-500",
      isScrolled 
        ? "bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl border-b border-gray-200/80 dark:border-gray-800/80 shadow-premium" 
        : "bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50"
    )}>
      <div className={cn(
        "container mx-auto px-4 flex items-center justify-between transition-all duration-500",
        isScrolled ? "h-16" : "h-20"
      )}>
        <div className="flex items-center gap-4 lg:gap-8">
          {/* Back Button */}
          {!isHomePage && (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => navigate(-1)}
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700 shadow-sm"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
          )}

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div 
              animate={{ 
                scale: isScrolled ? 0.9 : 1,
                rotate: isScrolled ? 0 : 0 
              }}
              whileHover={{ rotate: 12, scale: 1.1 }}
              className="relative"
            >
              <div className={cn(
                "bg-black dark:bg-white rounded-2xl transition-all duration-500 ease-out shadow-lg",
                isScrolled ? "p-2" : "p-2.5"
              )}>
                <Store className={cn("text-white dark:text-black transition-all", isScrolled ? "w-4 h-4" : "w-5 h-5")} />
              </div>
              <motion.div 
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-1 -right-1 w-3 h-3 bg-blue-600 rounded-full border-2 border-white dark:border-gray-900 shadow-sm shadow-blue-600/50" 
              />
            </motion.div>
            <div className="flex flex-col -space-y-1">
              <span className="text-2xl font-black font-display tracking-tighter text-gray-900 dark:text-white uppercase transition-colors group-hover:text-blue-600">
                Khorid<span className="text-blue-600 group-hover:text-black dark:group-hover:text-white transition-colors">dari</span>
              </span>
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-gray-400 dark:text-gray-500 leading-none">
                Elite Boutique
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 ml-4">
            {[
              { name: 'Index', path: '/' },
              { name: 'Catalog', path: '/shop' },
              { name: 'Heritage', path: '/heritage' },
              { name: 'Inquiry', path: '/contact' }
            ].map((link) => (
              <Link 
                key={link.name}
                to={link.path}
                className={cn(
                  "px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all rounded-xl relative group",
                  location.pathname === link.path 
                    ? "text-blue-600" 
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                )}
              >
                {link.name}
                {location.pathname === link.path && (
                  <motion.div 
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-blue-50 dark:bg-blue-900/10 rounded-xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-blue-600 group-hover:w-1/2 transition-all duration-300" />
              </Link>
            ))}
          </nav>
        </div>

        {/* Search Bar - Desktop */}
        <form 
          onSubmit={handleSearch}
          className="hidden xl:flex flex-1 max-w-sm mx-8 relative group"
        >
          <input
            type="text"
            placeholder="Search catalog..."
            className="w-full bg-gray-50/50 dark:bg-gray-800/30 border border-gray-100/50 dark:border-gray-700/30 rounded-2xl py-2.5 px-10 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/50 text-gray-900 dark:text-white placeholder-gray-400 outline-none transition-all shadow-inner text-[10px] font-black uppercase tracking-widest"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
          <motion.button
            whileHover={{ scale: 1.1, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="p-2.5 bg-gray-50/50 dark:bg-gray-800/30 hover:bg-white dark:hover:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 transition-all border border-gray-100/50 dark:border-gray-700/30 shadow-sm relative overflow-hidden group"
            aria-label="Toggle theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={theme}
                initial={{ y: 20, opacity: 0, rotate: 45 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: -20, opacity: 0, rotate: -45 }}
                transition={{ duration: 0.3, ease: "backOut" }}
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5 text-indigo-600" />
                ) : (
                  <Sun className="w-5 h-5 text-yellow-400" />
                )}
              </motion.div>
            </AnimatePresence>
            
            {/* Visual indicator of active mode */}
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/0 to-blue-500/0 group-hover:from-blue-500/5 group-hover:to-transparent transition-all" />
          </motion.button>

          <Link 
            to="/wishlist" 
            className="hidden sm:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-400 relative transition-colors"
          >
            <Heart className="w-5 h-5" />
          </Link>

          <Link 
            to="/cart" 
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-400 relative transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white dark:border-gray-900">
                {totalItems}
              </span>
            )}
          </Link>

          <div className="hidden sm:block h-6 w-px bg-gray-200 dark:bg-gray-800 mx-1" />

          {user ? (
            <div className="relative group">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-3 p-1.5 pl-3 bg-gray-50/50 dark:bg-gray-800/30 border border-gray-100/50 dark:border-gray-700/30 rounded-2xl hover:bg-white dark:hover:bg-gray-800 transition-all shadow-sm"
              >
                <div className="flex flex-col items-end -space-y-1 hidden md:flex">
                  <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Portal</span>
                  <span className="text-[11px] font-black text-gray-900 dark:text-white uppercase tracking-tight font-display">
                    {user.displayName.split(' ')[0]}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-xl bg-black dark:bg-white flex items-center justify-center text-white dark:text-black shadow-lg shadow-black/10 transition-transform group-hover:rotate-6">
                  <User className="w-5 h-5" />
                </div>
              </motion.button>
              
              {/* Dropdown */}
              <div className="absolute right-0 mt-4 w-56 bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl border border-gray-200/50 dark:border-gray-800/50 rounded-[2rem] shadow-premium opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 py-3 z-50 overflow-hidden">
                <div className="px-5 py-3 mb-2 border-b border-gray-100 dark:border-gray-800">
                  <p className="text-[8px] font-black uppercase tracking-[0.3em] text-blue-600 mb-1">Authenticated</p>
                  <p className="text-xs font-black text-gray-900 dark:text-white truncate font-display italic">{user.email}</p>
                </div>
                
                {user.role === 'admin' && (
                  <Link to="/admin" className="flex items-center gap-3 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all">
                    <Settings2 className="w-3.5 h-3.5" />
                    Management Panel
                  </Link>
                )}
                
                <Link to="/dashboard" className="flex items-center gap-3 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all">
                  <User className="w-3.5 h-3.5" />
                  Account Brief
                </Link>
                
                <Link to="/orders" className="flex items-center gap-3 px-5 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Purge History
                </Link>
                
                <div className="h-px bg-gray-100 dark:bg-gray-800 mx-5 my-2" />
                
                <button 
                  onClick={() => logout()}
                  className="w-full flex items-center gap-3 px-5 py-4 text-[10px] font-black uppercase tracking-widest text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Terminate Session
                </button>
              </div>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => loginWithGoogle()}
              className="hidden sm:flex items-center gap-3 px-6 py-3 bg-black dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-black/20"
            >
              <User className="w-4 h-4" />
              Member Access
            </motion.button>
          )}

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 transition-colors border border-gray-100 dark:border-gray-800"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={cn(
        "md:hidden absolute top-16 left-0 w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 transition-all duration-300 overflow-hidden",
        isMenuOpen ? "max-h-96 py-4" : "max-h-0"
      )}>
        <div className="container mx-auto px-4 flex flex-col gap-4">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search products..."
              className="w-full bg-gray-100 dark:bg-gray-800 border-none rounded-xl py-3 px-10 text-gray-900 dark:text-white outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </form>
          
          <nav className="flex flex-col gap-2">
            <Link to="/category/electronics" className="py-2 text-gray-700 dark:text-gray-300 font-medium" onClick={() => setIsMenuOpen(false)}>Electronics</Link>
            <Link to="/category/toys" className="py-2 text-gray-700 dark:text-gray-300 font-medium" onClick={() => setIsMenuOpen(false)}>Toys</Link>
            <Link to="/category/accessories" className="py-2 text-gray-700 dark:text-gray-300 font-medium" onClick={() => setIsMenuOpen(false)}>Mobile Accessories</Link>
            <Link to="/category/gents" className="py-2 text-gray-700 dark:text-gray-300 font-medium" onClick={() => setIsMenuOpen(false)}>Gents Products</Link>
          </nav>

          {!user && (
            <button
              onClick={() => { loginWithGoogle(); setIsMenuOpen(false); }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white font-semibold rounded-xl"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
