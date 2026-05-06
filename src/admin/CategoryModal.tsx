import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Info, 
  Link as LinkIcon, 
  Eye, 
  EyeOff,
  Layout,
  Laptop,
  Smartphone,
  Watch,
  Gamepad,
  Camera,
  Headphones,
  Speaker,
  Cpu,
  Monitor,
  Printer,
  MousePointer2,
  Keyboard,
  HardDrive
} from 'lucide-react';
import { db, auth } from '../firebase';
import { Category } from '../types';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  getDocs,
  Timestamp 
} from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: Category | null;
  onSuccess: () => void;
  nextOrder: number;
}

const ICON_OPTIONS = [
  { name: 'Layout', icon: Layout },
  { name: 'Laptop', icon: Laptop },
  { name: 'Smartphone', icon: Smartphone },
  { name: 'Watch', icon: Watch },
  { name: 'Gamepad', icon: Gamepad },
  { name: 'Camera', icon: Camera },
  { name: 'Headphones', icon: Headphones },
  { name: 'Speaker', icon: Speaker },
  { name: 'Cpu', icon: Cpu },
  { name: 'Monitor', icon: Monitor },
  { name: 'Printer', icon: Printer },
  { name: 'Mouse', icon: MousePointer2 },
  { name: 'Keyboard', icon: Keyboard },
  { name: 'Storage', icon: HardDrive },
];

export const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose, category, onSuccess, nextOrder }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    icon: 'Layout',
    isVisible: true,
    order: nextOrder
  });

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        icon: category.icon || 'Layout',
        isVisible: category.isVisible !== undefined ? category.isVisible : true,
        order: category.order || 0
      });
    } else {
      setFormData({
        name: '',
        slug: '',
        description: '',
        icon: 'Layout',
        isVisible: true,
        order: nextOrder
      });
    }
  }, [category, nextOrder]);

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: generateSlug(name)
    }));
  };

  const checkSlugUniqueness = async (slug: string) => {
    try {
      const q = query(collection(db, 'categories'), where('slug', '==', slug));
      const snapshot = await getDocs(q);
      if (!category) {
        return snapshot.empty;
      } else {
        // If editing, allow the same slug as the current category
        return snapshot.empty || snapshot.docs[0].id === category.id;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'categories/slug-check');
      return true; // Fallback to avoid blocking if listing fails, but ideally we'd throw
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.slug) {
        throw new Error('Name and Slug are required');
      }

      const isUnique = await checkSlugUniqueness(formData.slug);
      if (!isUnique) {
        throw new Error('Slug must be unique');
      }

      const data = {
        ...formData,
        updatedAt: Timestamp.now()
      };

      if (category) {
        await updateDoc(doc(db, 'categories', category.id), data);
        toast.success('Category updated');
      } else {
        await addDoc(collection(db, 'categories'), {
          ...data,
          productCount: 0,
          createdAt: Timestamp.now()
        });
        toast.success('Category created');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      handleFirestoreError(error, category ? OperationType.UPDATE : OperationType.CREATE, category ? `categories/${category.id}` : 'categories');
      toast.error(error.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-[3rem] shadow-2xl overflow-hidden"
      >
        <form onSubmit={handleSubmit} className="flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
            <div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                {category ? 'Configure Axis' : 'Initialize Category'}
              </h3>
              <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">
                Taxonomy Definition Protocol
              </p>
            </div>
            <button 
              type="button" 
              onClick={onClose}
              className="p-3 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-2xl transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Primary Identity */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Namespace</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Cyber Hardware"
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-4 focus:ring-blue-600/10 transition-all font-bold text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Resource Slug</label>
                  <div className="relative">
                    <input 
                      required
                      type="text" 
                      value={formData.slug}
                      onChange={(e) => setFormData({...formData, slug: generateSlug(e.target.value)})}
                      placeholder="cyber-hardware"
                      className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-4 focus:ring-blue-600/10 transition-all font-mono text-xs text-blue-600"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                      <LinkIcon className="w-3 h-3 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Visibility State</label>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, isVisible: !formData.isVisible})}
                      className={cn(
                        "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all",
                        formData.isVisible ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
                      )}
                    >
                      {formData.isVisible ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                  <div 
                    onClick={() => setFormData({...formData, isVisible: !formData.isVisible})}
                    className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                  >
                    {formData.isVisible ? <Eye className="w-5 h-5 text-green-500" /> : <EyeOff className="w-5 h-5 text-gray-400" />}
                    <span className="text-xs font-bold uppercase tracking-tight">Toggle storefront availability</span>
                  </div>
                </div>
              </div>

              {/* Icon & Metadata */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Icon Representation</label>
                  <div className="grid grid-cols-4 gap-2">
                    {ICON_OPTIONS.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setFormData({...formData, icon: item.name})}
                        className={cn(
                          "aspect-square rounded-xl flex flex-col items-center justify-center gap-1 transition-all",
                          formData.icon === item.name 
                            ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20 scale-105" 
                            : "bg-gray-50 dark:bg-gray-800/50 text-gray-400 hover:bg-gray-100"
                        )}
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="text-[8px] font-black uppercase">{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Description</label>
                  <textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Briefly describe this category's scope..."
                    rows={3}
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-4 focus:ring-blue-600/10 transition-all font-medium text-sm resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-8 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-4 bg-gray-50/50 dark:bg-gray-800/30">
            <button 
              type="button" 
              onClick={onClose}
              className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Abort
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-blue-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : (
                <>
                  <Save className="w-4 h-4" />
                  {category ? 'Commit Changes' : 'Initialize'}
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
