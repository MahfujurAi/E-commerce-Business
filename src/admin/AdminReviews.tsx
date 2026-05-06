import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy,
  doc, 
  updateDoc,
  deleteDoc,
  getDoc
} from 'firebase/firestore';
import { Review } from '../types';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { 
  MessageSquare, 
  Star, 
  Search, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  User, 
  ExternalLink,
  ThumbsUp,
  Filter,
  Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { convertToCSV, downloadFile } from '../lib/exportUtils';



export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const exportReviews = () => {
    if (reviews.length === 0) {
      toast.error('No feedback data to export');
      return;
    }

    const exportData = reviews.map(r => ({
      ID: r.id,
      Product: r.productName,
      User: r.userName,
      Rating: r.rating,
      Comment: r.comment,
      Status: r.status,
      Date: new Date(r.createdAt).toLocaleString()
    }));

    const csv = convertToCSV(exportData);
    downloadFile(csv, `feedback_signals_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Signals exported successfully');
  };

  const fetchReviews = async () => {
    setLoading(true);
    try {
      // For this implementation, I'll assume a 'reviews' collection exists
      // If it doesn't, we'd normally get an empty list or error which we handle
      const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Review[];
      setReviews(docs);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'reviews', id), { status });
      toast.success(`Review ${status}`);
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
    }
  };

  const deleteReview = async (id: string) => {
    if (confirm('Permanently remove this review?')) {
      try {
        await deleteDoc(doc(db, 'reviews', id));
        toast.success('Review deleted');
        setReviews(prev => prev.filter(r => r.id !== id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
      }
    }
  };

  const filtered = reviews.filter(r => {
    const matchesSearch = r.userName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         r.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.comment.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || r.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">User Feedback</h2>
          <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">Sentiment & Quality Verification</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={exportReviews}
            className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-50 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-blue-600" /> Export Signals
          </button>
          <div className="flex bg-white dark:bg-gray-900 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  filter === f 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                    : "text-gray-400 hover:text-gray-900 dark:hover:text-white"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Filter by customer, product, or content..."
          className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2rem] py-5 px-14 outline-none focus:ring-4 focus:ring-blue-600/10 transition-all font-bold text-sm shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence mode="popLayout">
          {loading ? (
             <div className="py-20 text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
             </div>
          ) : filtered.length > 0 ? (
            filtered.map((review) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={review.id}
                className="bg-white dark:bg-gray-900 rounded-[3rem] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
              >
                <div className="flex flex-col lg:flex-row">
                  {/* Left Column: Author & Product */}
                  <div className="lg:w-80 p-8 border-b lg:border-b-0 lg:border-r border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center font-black text-xl">
                        {review.userName[0]}
                      </div>
                      <div>
                        <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none">{review.userName}</h4>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Verified Buyer</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Target Product</p>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs truncate uppercase tracking-tight">{review.productName}</span>
                          <ExternalLink className="w-3 h-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Time Log</p>
                        <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                          <Clock className="w-3 h-3" />
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 p-8 flex flex-col justify-between space-y-6">
                    <div>
                      <div className="flex items-center gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={cn(
                              "w-4 h-4", 
                              i < review.rating ? "fill-orange-500 text-orange-500" : "text-gray-200 dark:text-gray-800"
                            )} 
                          />
                        ))}
                        <span className="ml-2 text-[10px] font-black uppercase tracking-widest text-orange-600">{review.rating}.0 Rating</span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 font-medium leading-relaxed italic border-l-4 border-blue-600/20 pl-4 py-2">
                        "{review.comment}"
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-50 dark:border-gray-800/50 pt-6">
                      <div className="flex items-center gap-3">
                        <span className={cn(
                           "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2",
                           review.status === 'approved' ? "bg-green-100 text-green-600" :
                           review.status === 'rejected' ? "bg-red-100 text-red-600" :
                           "bg-orange-100 text-orange-600"
                        )}>
                          {review.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                          {review.status === 'pending' && <Clock className="w-3 h-3" />}
                          {review.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                        {review.status !== 'approved' && (
                          <button 
                            onClick={() => updateStatus(review.id, 'approved')}
                            className="p-3 bg-green-50 text-green-600 rounded-2xl hover:bg-green-100 transition-all font-black text-[10px] flex items-center gap-2 uppercase tracking-widest"
                          >
                            <ThumbsUp className="w-4 h-4" /> Approve
                          </button>
                        )}
                        {review.status !== 'rejected' && (
                          <button 
                            onClick={() => updateStatus(review.id, 'rejected')}
                            className="p-3 bg-red-50 text-red-600 rounded-2xl hover:bg-red-100 transition-all font-black text-[10px] flex items-center gap-2 uppercase tracking-widest"
                          >
                            <Trash2 className="w-4 h-4" /> Reject
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="py-20 text-center bg-gray-50 dark:bg-gray-800/30 rounded-[3rem] border-2 border-dashed border-gray-200 dark:border-gray-800">
               <MessageSquare className="w-16 h-16 mx-auto mb-6 opacity-20 text-gray-400" />
               <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">No feedback signals found</h3>
               <p className="text-gray-500 text-xs uppercase tracking-widest mt-2">Adjust filters or search parameters</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-8 bg-blue-600 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-blue-600/30 overflow-hidden relative group">
          <div className="relative z-10">
            <h3 className="text-2xl font-black uppercase tracking-tight mb-1">Feedback Policy</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 max-w-md">
              All reviews must adhere to our community guidelines. Approval status is reflected across the entire platform edge network instantly.
            </p>
          </div>
          <button className="relative z-10 px-8 py-4 bg-white text-blue-600 font-black rounded-3xl uppercase tracking-widest text-[10px] shadow-xl hover:scale-105 transition-all">
            Review Guidelines
          </button>
          {/* Abstract blobs */}
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-black/10 rounded-full blur-2xl" />
      </div>
    </div>
  );
};
