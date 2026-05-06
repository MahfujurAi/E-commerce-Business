import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products as dummyProducts } from '../data/dummy';
import { 
  Star, 
  ShoppingCart, 
  Heart, 
  Share2, 
  Truck, 
  ShieldCheck, 
  RotateCcw,
  Plus,
  Minus,
  MessageSquare,
  Package
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../lib/utils';
import { ProductCard } from '../components/ProductCard';
import { ReviewSection } from '../components/ReviewSection';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { getLiveProductById, getLiveProducts } from '../lib/dbUtils';
import { Product } from '../types';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');
  const { addToCart } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
    const loadProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const liveProduct = await getLiveProductById(id);
        if (liveProduct) {
          setProduct(liveProduct);
          // Load related products
          const allProducts = await getLiveProducts(20);
          const related = allProducts
            .filter(p => p.category === liveProduct.category && p.id !== liveProduct.id)
            .slice(0, 4);
          setRelatedProducts(related);
        } else {
          // Fallback to dummy if id matches dummy
          const dummy = dummyProducts.find(p => p.id === id);
          if (dummy) setProduct(dummy);
        }
      } catch (error) {
        console.error("Error loading product detail:", error);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-8" />
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Accessing Asset Registry...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-red-100 text-red-600 mx-auto rounded-[2rem] flex items-center justify-center mb-10">
          <Package className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-black mb-4 uppercase tracking-tight italic">Asset Not Found</h2>
        <p className="text-gray-500 mb-8 max-w-sm mx-auto uppercase text-[10px] font-bold tracking-widest leading-loose">The requested item code does not exist in our central distribution nodes or may have been decommissioned.</p>
        <Link to="/" className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 text-white font-black rounded-2xl hover:bg-black transition-all">Back to Hangar</Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`${quantity} x ${product.name} added to cart!`);
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 space-y-16">
      {/* Product Top */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="aspect-square rounded-[2rem] overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-100 dark:border-gray-700"
          >
            <img 
              src={product.images[activeImage]} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <div className="grid grid-cols-4 gap-4">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                  activeImage === i ? 'border-blue-600' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-full uppercase tracking-widest">
                {product.category}
              </span>
              <div className="flex gap-2">
                <button className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:text-red-500 transition-colors">
                  <Heart className="w-5 h-5" />
                </button>
                <button className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:text-blue-500 transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-gray-900 dark:text-white">{product.rating}</span>
                <span className="text-sm text-gray-500">(128 Reviews)</span>
              </div>
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-bold">
                <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-4xl font-black text-gray-900 dark:text-white">
              {formatPrice(product.price)}
            </span>
            {product.discount && (
              <div className="flex flex-col">
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(product.price * (1 + product.discount / 100))}
                </span>
                <span className="text-xs font-bold text-red-500 uppercase">Save {product.discount}%</span>
              </div>
            )}
          </div>

          <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
            {product.description}
          </p>

          <div className="space-y-4 pt-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-gray-500">Select Quantity</h4>
            <div className="flex items-center gap-6">
              <div className="flex items-center border border-gray-200 dark:border-gray-800 rounded-2xl p-1 w-32 justify-between">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-lg">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => q + 1)}
                  className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button 
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-800 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-blue-600/20 transition-all hover:-translate-y-1"
              >
                <ShoppingCart className="w-6 h-6" />
                Add to Cart
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-blue-600">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white uppercase">Free Shipping</p>
                <p className="text-[10px] text-gray-500">On all orders</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-blue-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white uppercase">2 Year Warranty</p>
                <p className="text-[10px] text-gray-500">Service guarantee</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-blue-600">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white uppercase">30 Days Return</p>
                <p className="text-[10px] text-gray-500">Hassle free policy</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details & Reviews */}
      <section className="bg-white dark:bg-gray-900 rounded-[3rem] p-8 md:p-14 border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-12 relative z-10">
          <div className="flex bg-gray-50 dark:bg-gray-800/50 p-1.5 rounded-2xl w-fit border border-gray-100 dark:border-gray-800">
            <button 
              onClick={() => setActiveTab('specs')}
              className={cn(
                "px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all",
                activeTab === 'specs' 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                  : "text-gray-400 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              Technical Specs
            </button>
            <button 
              onClick={() => setActiveTab('reviews')}
              className={cn(
                "px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all",
                activeTab === 'reviews' 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                  : "text-gray-400 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              Field Reports
            </button>
          </div>
          
          <AnimatePresence mode="wait">
            {activeTab === 'specs' ? (
              <motion.div 
                key="specs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Architecture</h3>
                    <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">Industrial Grade Parameters</p>
                  </div>
                  <MessageSquare className="w-8 h-8 text-blue-100" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'Manufacturer', value: 'NEXUS-7' },
                    { label: 'Chassis', value: 'Polymer Composite' },
                    { label: 'Deployment', value: 'Global Q2 2024' },
                    { label: 'Mass', value: '1.2 KG Nominal' },
                    { label: 'Power Source', value: 'Solid State Cell' },
                    { label: 'Maintenance', value: 'Semi-Annual' }
                  ].map((spec, i) => (
                    <div key={i} className="flex items-center justify-between p-6 bg-gray-50/50 dark:bg-gray-800/30 rounded-[2rem] border border-transparent hover:border-blue-600/10 transition-all group">
                      <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{spec.label}</span>
                      <span className="text-gray-900 dark:text-white font-black tracking-tight uppercase text-sm">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="reviews"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <ReviewSection productId={product.id} productName={product.name} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-600/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Related Products</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">You might also like these picked for you</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
