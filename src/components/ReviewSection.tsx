import React, { useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Review } from '../types';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { Star, MessageSquare, Send, Clock, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';



interface ReviewSectionProps {
  productId: string;
  productName: string;
}



export const ReviewSection: React.FC<ReviewSectionProps> = ({ productId, productName }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Only show approved reviews to users
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', productId),
      where('status', '==', 'approved'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Review[];
      setReviews(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reviews');
    });

    return () => unsubscribe();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to leave a review');
      return;
    }

    if (!comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        productId,
        productName,
        userId: user.id || user.uid,
        userName: user.name || user.email?.split('@')[0] || 'Anonymous',
        rating,
        comment,
        status: 'pending', // Reviews go to pending first
        createdAt: Timestamp.now()
      });
      
      toast.success('Review submitted for moderation!');
      setComment('');
      setRating(5);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
    : '0';

  return (
    <div className="space-y-12">
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row items-center gap-8 p-10 bg-gray-50 dark:bg-gray-800/50 rounded-[3rem] border border-gray-100 dark:border-gray-800">
        <div className="text-center md:text-left">
          <h4 className="text-6xl font-black text-gray-900 dark:text-white tracking-tighter">{averageRating}</h4>
          <div className="flex text-yellow-400 my-2">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={cn("w-5 h-5", i < Math.floor(Number(averageRating)) ? "fill-current" : "")} 
              />
            ))}
          </div>
          <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Total verified reviews: {reviews.length}</p>
        </div>
        <div className="flex-1 space-y-3 w-full">
           {[5, 4, 3, 2, 1].map(star => {
             const count = reviews.filter(r => Math.floor(r.rating) === star).length;
             const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
             return (
               <div key={star} className="flex items-center gap-4">
                 <span className="text-[10px] font-bold text-gray-500 w-4">{star}</span>
                 <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      className="h-full bg-yellow-400"
                    />
                 </div>
                 <span className="text-[10px] font-bold text-gray-400 w-8">{count}</span>
               </div>
             );
           })}
        </div>
      </div>

      {/* Write Review */}
      <div className="bg-white dark:bg-gray-900 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm">
        <h4 className="text-xl font-black text-gray-900 dark:text-white tracking-tight leading-none mb-6">Write an Asset Report</h4>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Your Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="transition-all"
                >
                  <Star 
                    className={cn(
                      "w-8 h-8 transition-all",
                      (hoverRating || rating) >= star 
                        ? "text-yellow-400 fill-yellow-400 scale-110" 
                        : "text-gray-200 dark:text-gray-800"
                    )} 
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Commentary</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Elaborate on your experience with this asset..."
              rows={4}
              className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-[2rem] py-6 px-8 outline-none focus:ring-4 focus:ring-blue-600/10 transition-all font-medium resize-none leading-relaxed"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-blue-600/30 disabled:opacity-50"
          >
            {submitting ? 'Transmitting...' : (
              <>
                <Send className="w-4 h-4" />
                Submit Report
              </>
            )}
          </button>
        </form>
      </div>

      {/* Reviews List */}
      <div className="space-y-8">
        <h4 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">Recent Signals</h4>
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="popLayout">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={review.id}
                  className="bg-white dark:bg-gray-900 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center font-black text-xl">
                        {review.userName[0]}
                      </div>
                      <div>
                        <h5 className="font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none">{review.userName}</h5>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={cn("w-3 h-3", i < review.rating ? "fill-current" : "")} 
                              />
                            ))}
                          </div>
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Verified</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                      <Clock className="w-4 h-4" />
                      {review.createdAt?.toDate?.() ? review.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </div>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed pl-4 border-l-4 border-blue-600/10 italic">
                    "{review.comment}"
                  </p>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-[3rem]">
                 <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-20 text-gray-400" />
                 <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">No signals received for this asset yet</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
