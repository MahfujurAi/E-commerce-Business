import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import { Category } from '../types';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { 
  Layers, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Eye, 
  EyeOff,
  MoreVertical,
  ExternalLink,
  HelpCircle
} from 'lucide-react';
import * as Icons from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { CategoryModal } from './CategoryModal';



export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Category[];
      setCategories(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'categories');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string, productCount: number) => {
    if (productCount > 0) {
      toast.error(`Cannot delete category with ${productCount} active products`);
      return;
    }

    if (confirm('Permanently decommission this category?')) {
      try {
        await deleteDoc(doc(db, 'categories', id));
        toast.success('Category purged');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
        toast.error('Deletion failed');
      }
    }
  };

  const reorderCategory = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= categories.length) return;

    try {
      const batch = writeBatch(db);
      const current = categories[index];
      const other = categories[newIndex];

      batch.update(doc(db, 'categories', current.id), { order: other.order });
      batch.update(doc(db, 'categories', other.id), { order: current.order });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'categories/reorder');
      toast.error('Reordering failed');
    }
  };

  const toggleVisibility = async (category: Category) => {
    try {
      await updateDoc(doc(db, 'categories', category.id), {
        isVisible: !category.isVisible
      });
      toast.success(`Category ${!category.isVisible ? 'visible' : 'hidden'}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `categories/${category.id}`);
      toast.error('Visibility toggle failed');
    }
  };

  const filtered = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getIcon = (iconName: string) => {
    const Icon = (Icons as any)[iconName] || Icons.HelpCircle;
    // @ts-ignore - Dynamic icon lookup from lucide-react
    return <Icon className="w-5 h-5" />;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Taxonomy Control</h2>
          <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">Hierarchical Node Management</p>
        </div>
        <button 
          onClick={() => {
            setEditingCategory(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-3xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-600/20 flex items-center gap-3 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" /> Initialize Node
        </button>
      </div>

      {/* Search & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 relative">
          <input
            type="text"
            placeholder="Search hierarchy..."
            className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2rem] py-5 px-14 outline-none focus:ring-4 focus:ring-blue-600/10 transition-all font-bold text-sm shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
        <div className="bg-gray-900 text-white p-6 rounded-[2rem] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Nodes</p>
            <p className="text-2xl font-black">{categories.length}</p>
          </div>
          <Layers className="w-8 h-8 text-blue-500 opacity-20" />
        </div>
      </div>

      {/* Categories Table/List */}
      <div className="bg-white dark:bg-gray-900 rounded-[3rem] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <th className="px-8 py-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Order</th>
                <th className="px-8 py-6 text-left text-[10_px] font-black uppercase tracking-widest text-gray-400">Node / Slug</th>
                <th className="px-8 py-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Visibility</th>
                <th className="px-8 py-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Product Count</th>
                <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              <AnimatePresence mode="popLayout">
                {loading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-8 py-10">
                        <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-full w-full" />
                      </td>
                    </tr>
                  ))
                ) : filtered.map((category, idx) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    key={category.id} 
                    className="group hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-all"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <button 
                          disabled={idx === 0}
                          onClick={() => reorderCategory(idx, 'up')}
                          className="p-1 text-gray-400 hover:text-blue-600 disabled:opacity-20 transition-colors"
                        >
                          <ChevronUp className="w-5 h-5" />
                        </button>
                        <button 
                          disabled={idx === categories.length - 1}
                          onClick={() => reorderCategory(idx, 'down')}
                          className="p-1 text-gray-400 hover:text-blue-600 disabled:opacity-20 transition-colors"
                        >
                          <ChevronDown className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                          {getIcon(category.icon)}
                        </div>
                        <div>
                          <h4 className="font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none">{category.name}</h4>
                          <p className="text-[10px] font-mono text-blue-600 tracking-tight mt-1">{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <button 
                        onClick={() => toggleVisibility(category)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2",
                          category.isVisible ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"
                        )}
                      >
                        {category.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {category.isVisible ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-xl flex items-center justify-center font-black text-xs">
                          {category.productCount || 0}
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Assets</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                        <button 
                          onClick={() => {
                            setEditingCategory(category);
                            setIsModalOpen(true);
                          }}
                          className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(category.id, category.productCount || 0)}
                          className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              }
              </AnimatePresence>
            </tbody>
          </table>
          
          {!loading && filtered.length === 0 && (
            <div className="py-20 text-center">
              <Layers className="w-16 h-16 mx-auto mb-6 opacity-20 text-gray-400" />
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">No hierarchy data found</h3>
              <p className="text-gray-500 text-xs uppercase tracking-widest mt-2">Create your first category node above</p>
            </div>
          )}
        </div>
      </div>

      <CategoryModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        category={editingCategory}
        onSuccess={() => {}}
        nextOrder={categories.length > 0 ? Math.max(...categories.map(c => c.order)) + 1 : 0}
      />
    </div>
  );
};
