import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart, Flame } from 'lucide-react';
import { Product } from '../types';
import { formatPrice } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { motion } from 'motion/react';
import { toast } from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  const discountPercentage = product.discountPrice && product.discountPrice < product.price
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : product.discount;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="group relative bg-white dark:bg-gray-900 rounded-[2rem] shadow-premium hover:shadow-premium-hover transition-all duration-500 overflow-hidden border border-gray-100 dark:border-gray-800"
    >
      {/* Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        {product.classification && (
          <span className="px-3 py-1 bg-black dark:bg-white text-white dark:text-black text-[8px] font-black rounded-full uppercase tracking-[0.2em] shadow-lg">
            {product.classification}
          </span>
        )}
        {product.isNew && (
          <span className="px-3 py-1 bg-blue-600 text-white text-[8px] font-black rounded-full uppercase tracking-[0.2em] shadow-lg shadow-blue-600/30">
            Heritage
          </span>
        )}
        {discountPercentage && discountPercentage > 0 && (
          <span className="px-3 py-1 bg-red-600 text-white text-[8px] font-black rounded-full uppercase tracking-[0.2em] shadow-lg">
            -{discountPercentage}%
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="absolute top-4 right-4 z-10 p-2.5 bg-white/40 dark:bg-black/40 backdrop-blur-2xl rounded-2xl text-gray-400 hover:text-red-500 transition-colors border border-white/20"
      >
        <Heart className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
      </motion.button>

      <Link to={`/product/${product.id}`} className="block">
        {/* Image */}
        <div className="aspect-square overflow-hidden bg-gray-100 dark:bg-gray-700">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em] font-display">
              {product.category}
            </p>
            <div className="flex items-center gap-1 text-yellow-400">
              <Star className="w-2.5 h-2.5 fill-current" />
              <span className="text-[10px] font-black text-gray-500">{product.rating}</span>
            </div>
          </div>
          
          <h3 className="text-base font-black text-gray-900 dark:text-white line-clamp-1 mb-4 group-hover:text-blue-600 transition-colors uppercase tracking-tight font-display">
            {product.name}
          </h3>
          
          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              {product.discountPrice && product.discountPrice > 0 ? (
                <>
                  <span className="text-[10px] font-black text-gray-400 line-through tracking-widest uppercase">
                    From {formatPrice(product.price)}
                  </span>
                  <span className="text-xl font-black text-gray-900 dark:text-white font-display tracking-tighter">
                    {formatPrice(product.discountPrice)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-black text-gray-900 dark:text-white font-display tracking-tighter">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.1, rotate: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleAddToCart}
              className="p-3.5 bg-black dark:bg-white text-white dark:text-black rounded-2xl shadow-xl hover:shadow-black/20 transition-all flex items-center justify-center"
            >
              <ShoppingCart className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
