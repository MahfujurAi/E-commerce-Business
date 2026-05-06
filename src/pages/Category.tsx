import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { products as dummyProducts, categories as dummyCategories } from '../data/dummy';
import { getLiveProducts, getLiveCategories } from '../lib/dbUtils';
import { Product, Category } from '../types';
import { ProductCard } from '../components/ProductCard';
import { 
  Filter, 
  ChevronDown, 
  LayoutGrid, 
  List, 
  Search, 
  SlidersHorizontal,
  Star,
  X 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q')?.toLowerCase();
  
  const [products, setProducts] = useState<Product[]>(dummyProducts);
  const [categories, setCategories] = useState<Category[]>(dummyCategories);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState(100000);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [liveProducts, liveCategories] = await Promise.all([
          getLiveProducts(),
          getLiveCategories()
        ]);
        
        if (liveProducts.length > 0) setProducts(liveProducts);
        if (liveCategories.length > 0) setCategories(liveCategories);
      } catch (error) {
        console.error("Failed to sync products:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const category = categories.find(c => c.slug === slug);
  
  const filteredProducts = products.filter(p => {
    const matchesCategory = slug ? p.category === slug : true;
    const matchesSearch = query ? p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query) : true;
    const matchesPrice = p.price <= priceRange;
    return matchesCategory && matchesSearch && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      {/* Header */}
      <div className="mb-12 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-4 uppercase">
          {slug ? category?.name : query ? `Search: ${query}` : 'All Products'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Showing {filteredProducts.length} premium products selected just for you.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8 bg-white dark:bg-gray-900 p-4 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-blue-600 hover:text-white rounded-xl font-bold transition-all"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <div className="hidden sm:flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600' : 'text-gray-400'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600' : 'text-gray-400'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full appearance-none bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-xl font-bold text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-600 transition-all"
            >
              <option value="featured">Featured First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Filters Sidebar */}
        <AnimatePresence>
          {showFilters && (
            <motion.aside 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="w-full lg:w-64 shrink-0 space-y-8"
            >
              <div className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-black uppercase tracking-wider text-sm">Filters</h3>
                  <button onClick={() => setShowFilters(false)} className="lg:hidden p-1 hover:bg-gray-100 rounded-full">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-8">
                  {/* Price Filter */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Price Range</h4>
                    <input 
                      type="range" 
                      min="0" 
                      max="50000" 
                      step="1000"
                      value={priceRange}
                      onChange={(e) => setPriceRange(parseInt(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                    <div className="flex justify-between text-xs font-bold">
                      <span>৳0</span>
                      <span className="text-blue-600">৳{priceRange}</span>
                    </div>
                  </div>

                  {/* Rating Filter */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Rating</h4>
                    <div className="space-y-2">
                      {[4, 3, 2].map((r) => (
                        <label key={r} className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600" />
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`w-3 h-3 ${i < r ? 'fill-current' : 'text-gray-200'}`} />
                            ))}
                          </div>
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">& Up</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Stock Filter */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Availability</h4>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600" />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Show In Stock Only</span>
                    </label>
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Product Grid */}
        <div className="flex-1">
          {filteredProducts.length > 0 ? (
            <div className={viewMode === 'grid' 
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" 
              : "flex flex-col gap-6"
            }>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-white dark:bg-gray-900 rounded-[3rem] border-2 border-dashed border-gray-100 dark:border-gray-800">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">No products found</h3>
              <p className="text-gray-500 max-w-xs mx-auto">Try adjusting your filters or search terms to find what you're looking for.</p>
              <button 
                onClick={() => {setPriceRange(50000); setSortBy('featured');}}
                className="mt-6 text-blue-600 font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


