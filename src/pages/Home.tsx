import React, { useEffect, useState } from 'react';
import { Hero } from '../components/Hero';
import { ProductCard } from '../components/ProductCard';
import { categories as dummyCategories, products as dummyProducts } from '../data/dummy';
import { getLiveProducts, getLiveCategories } from '../lib/dbUtils';
import { Product, Category } from '../types';
import { Link } from 'react-router-dom';
import { 
  Truck, 
  ShieldCheck, 
  Zap, 
  Headphones, 
  ArrowRight,
  Cpu,
  Gamepad2,
  Smartphone,
  User as UserIcon,
  Timer
} from 'lucide-react';
import { motion } from 'motion/react';

export const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(dummyProducts);
  const [categories, setCategories] = useState<Category[]>(dummyCategories);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [liveProducts, liveCategories] = await Promise.all([
          getLiveProducts(12),
          getLiveCategories()
        ]);
        
        if (liveProducts.length > 0) setProducts(liveProducts);
        if (liveCategories.length > 0) setCategories(liveCategories);
      } catch (error) {
        console.error("Failed to sync storefront:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const featuredProducts = products.slice(0, 8);
  const flashSaleProducts = products.filter(p => (p.discount && p.discount > 0) || (p.discountPrice && p.discountPrice < p.price)).slice(0, 4);

  return (
    <div className="space-y-16 pb-16">
      <Hero />

      {/* Benefits */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {[
            { icon: Truck, title: "Free Shipping", sub: "Orders over ৳5000" },
            { icon: ShieldCheck, title: "Secure Payment", sub: "100% safe checkout" },
            { icon: Zap, title: "Fast Delivery", sub: "Within 24-48 hours" },
            { icon: Headphones, title: "24/7 Support", sub: "Dedicated assistance" },
          ].map((benefit, i) => (
            <div key={i} className="flex flex-col items-center text-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4">
                <benefit.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-1">{benefit.title}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">{benefit.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Shop by Category</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Explore our wide range of premium collections</p>
          </div>
          <Link to="/shop" className="text-blue-600 font-bold flex items-center gap-2 hover:gap-3 transition-all">
            See All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {categories.map((cat, i) => {
            const Icon = cat.slug === 'electronics' ? Cpu : 
                         cat.slug === 'toys' ? Gamepad2 : 
                         cat.slug === 'accessories' ? Smartphone : UserIcon;
            return (
              <Link 
                key={i} 
                to={`/category/${cat.slug}`}
                className="group relative h-48 overflow-hidden rounded-3xl"
              >
                <div className="absolute inset-0 bg-blue-600 group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6">
                  <Icon className="w-12 h-12 mb-4 group-hover:scale-125 transition-transform" />
                  <h3 className="text-xl font-black uppercase tracking-tighter">{cat.name}</h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Flash Sale */}
      <section className="container mx-auto px-4">
        <div className="bg-gray-900 dark:bg-black rounded-[2.5rem] p-8 md:p-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px] rounded-full" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-600/20 blur-[100px] rounded-full" />
          
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-xs font-black rounded-full uppercase tracking-widest animate-pulse">
                  <Timer className="w-4 h-4" />
                  Flash Sale Ends In
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">Don't Miss the Deals</h2>
                <p className="text-gray-400 max-w-md">Get up to 50% discount on selected products. Offer valid for a limited time only!</p>
              </div>
              <div className="flex gap-4">
                {['21', '08', '45'].map((time, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-3xl font-black text-white border border-white/10">
                      {time}
                    </div>
                    <span className="text-[10px] font-black text-gray-500 uppercase mt-2 tracking-widest">
                      {i === 0 ? 'Hours' : i === 1 ? 'Mins' : 'Secs'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {flashSaleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Featured Products</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Our hand-picked selections for you</p>
          </div>
          <Link to="/shop" className="text-blue-600 font-bold flex items-center gap-2 hover:gap-3 transition-all">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="container mx-auto px-4">
        <div className="bg-blue-600 rounded-[2.5rem] p-8 md:p-16 flex flex-col items-center text-center text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="relative z-10 max-w-2xl"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">Stay in the Loop</h2>
            <p className="text-blue-100 text-lg mb-10">Subscribe to our newsletter and get ৳500 off on your first order! Plus early access to all our sales.</p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 px-6 py-4 rounded-full bg-white text-gray-900 font-medium outline-none focus:ring-4 focus:ring-blue-400 transition-all"
              />
              <button className="px-8 py-4 bg-gray-900 text-white font-black rounded-full hover:bg-black transition-all shadow-xl">
                Subscribe
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
