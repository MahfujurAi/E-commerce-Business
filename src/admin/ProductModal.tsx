import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Upload, 
  Plus, 
  Trash2,
  Save,
  Image as ImageIcon,
  Link as LinkIcon
} from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, doc, updateDoc, getDocs, query, deleteDoc } from 'firebase/firestore';
import { Product } from '../types';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  onSuccess: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, product, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [isZooming, setIsZooming] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: 0,
    discountPrice: 0,
    stock: 0,
    description: '',
    images: [] as string[],
    specifications: [{ key: '', value: '' }],
    status: 'active',
    classification: 'Standard',
    isNew: false,
    isHot: false
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left) / width) * 100;
    const y = ((e.pageY - top) / height) * 100;
    setZoomPosition({ x, y });
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const snapshot = await getDocs(query(collection(db, 'categories')));
        const cats = snapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name }));
        setCategories(cats);
        if (cats.length > 0 && !product) {
          setFormData(prev => ({ ...prev, category: cats[0].name }));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        category: product.category,
        price: product.price,
        discountPrice: product.discountPrice || 0,
        stock: product.stock,
        description: product.description,
        images: product.images || [],
        specifications: product.specifications || [{ key: '', value: '' }],
        status: product.status || 'active',
        classification: product.classification || 'Standard',
        isNew: product.isNew || false,
        isHot: product.isHot || false
      });
    } else {
      setFormData(prev => ({
        ...prev,
        name: '',
        price: 0,
        discountPrice: 0,
        stock: 0,
        description: '',
        images: [],
        specifications: [{ key: '', value: '' }],
        status: 'active',
        classification: 'Standard',
        isNew: false,
        isHot: false
      }));
    }
  }, [product, isOpen]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          setFormData(prev => ({
            ...prev,
            images: [...prev.images, base64String]
          }));
          if (formData.images.length === 0) {
            setSelectedImageIndex(0);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => {
      const nextImages = prev.images.filter((_, i) => i !== index);
      // Adjust selected index if we removed the currently selected one or one before it
      if (selectedImageIndex >= nextImages.length) {
        setSelectedImageIndex(Math.max(0, nextImages.length - 1));
      } else if (selectedImageIndex === index && index === nextImages.length) {
         setSelectedImageIndex(Math.max(0, index - 1));
      }
      return { ...prev, images: nextImages };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.images.length === 0) {
      toast.error('Please add at least one image');
      return;
    }
    setLoading(true);
    try {
      if (product) {
        await updateDoc(doc(db, 'products', product.id), formData);
        toast.success('Product updated');
      } else {
        await addDoc(collection(db, 'products'), {
          ...formData,
          createdAt: new Date().toISOString()
        });
        toast.success('Product added');
      }
      onSuccess();
      onClose();
    } catch (error) {
      handleFirestoreError(error, product ? OperationType.UPDATE : OperationType.CREATE, product ? `products/${product.id}` : 'products');
      toast.error('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const addImageUrl = () => {
    const url = prompt('Enter Image URL:');
    if (url) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, url]
      }));
    }
  };

  const suggestedKeys = ['Brand', 'Model', 'Color', 'Material', 'Dimensions', 'Weight', 'Connectivity', 'Warranty'];

  const addSpec = (key = '') => setFormData({
    ...formData,
    specifications: [...formData.specifications, { key, value: '' }]
  });

  const removeSpec = (index: number) => {
    const newSpecs = formData.specifications.filter((_, i) => i !== index);
    setFormData({ ...formData, specifications: newSpecs });
  };

  const clearAllSpecs = () => {
    if (confirm('Are you sure you want to wipe all specifications?')) {
      setFormData({ ...formData, specifications: [] });
    }
  };

  const updateSpec = (index: number, field: 'key' | 'value', value: string) => {
    const newSpecs = [...formData.specifications];
    newSpecs[index] = { ...newSpecs[index], [field]: value };
    setFormData({ ...formData, specifications: newSpecs });
  };

  const handleLocalDelete = async () => {
    if (!product) return;
    if (!confirm('Are you sure you want to permanently purge this asset from the registry?')) return;
    
    setDeleteLoading(true);
    try {
      await deleteDoc(doc(db, 'products', product.id));
      toast.success('Asset purged successfully');
      onSuccess();
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${product.id}`);
      toast.error('Failed to purge asset');
    } finally {
      setDeleteLoading(false);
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
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-5xl bg-white dark:bg-gray-900 rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
              {product ? 'Synchronize Record' : 'Process New Asset'}
            </h2>
            <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">Industrial Grade Inventory Control</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-2xl transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Column: Media */}
            <div className="lg:col-span-12 xl:col-span-5 space-y-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Interactive Asset Viewer</label>
                  {formData.images.length > 0 && (
                    <span className="text-[8px] font-black uppercase text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md">
                      {selectedImageIndex + 1} / {formData.images.length}
                    </span>
                  )}
                </div>

                {/* Main Interactive Preview */}
                <div 
                  className="relative aspect-square rounded-[3rem] bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 overflow-hidden group cursor-crosshair"
                  onMouseMove={handleMouseMove}
                  onMouseEnter={() => setIsZooming(true)}
                  onMouseLeave={() => setIsZooming(false)}
                >
                  <AnimatePresence mode="wait">
                    {formData.images.length > 0 ? (
                      <motion.div
                        key={formData.images[selectedImageIndex]}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        className="w-full h-full"
                      >
                        <img 
                          src={formData.images[selectedImageIndex]} 
                          alt="" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Zoom Layer */}
                        <motion.div 
                          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          style={{
                            backgroundImage: `url(${formData.images[selectedImageIndex]})`,
                            backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                            backgroundSize: '250%',
                            backgroundRepeat: 'no-repeat'
                          }}
                        />
                      </motion.div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 dark:text-gray-700">
                        <ImageIcon className="w-16 h-16 mb-4 opacity-20" />
                        <p className="text-[10px] font-black uppercase tracking-widest">No Media Available</p>
                      </div>
                    )}
                  </AnimatePresence>
                  
                  {isZooming && formData.images.length > 0 && (
                    <div className="absolute bottom-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-md rounded-xl text-white text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                       Enhanced Inspection Mode
                    </div>
                  )}
                </div>

                {/* Thumbnail Strip */}
                <div className="flex gap-4 overflow-x-auto pb-2 px-1 snap-x no-scrollbar group/strip">
                  {formData.images.map((img, idx) => (
                    <motion.div
                      key={`${img}-${idx}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={cn(
                        "relative shrink-0 w-24 aspect-square rounded-2xl overflow-hidden cursor-pointer border-2 transition-all snap-center group/thumb",
                        selectedImageIndex === idx 
                          ? "border-blue-600 ring-4 ring-blue-600/10" 
                          : "border-transparent opacity-60 hover:opacity-100"
                      )}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(idx);
                        }}
                        className="absolute top-1 right-1 p-1.5 bg-red-600/80 hover:bg-red-600 text-white rounded-lg opacity-0 group-hover/thumb:opacity-100 transition-all hover:scale-110 shadow-lg backdrop-blur-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                  
                  <button 
                    type="button"
                    onClick={addImageUrl}
                    className="shrink-0 w-24 aspect-square rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-all gap-1"
                  >
                    <LinkIcon className="w-4 h-4" />
                    <span className="text-[8px] font-black uppercase">Add Link</span>
                  </button>
                </div>

                {/* Management Zone */}
                <div className="space-y-4 pt-4">
                  <div 
                    className={cn(
                      "relative group cursor-pointer transition-all duration-500",
                      "border-4 border-dashed rounded-[3rem] p-10 text-center flex flex-col items-center justify-center gap-4",
                      dragActive 
                        ? "border-blue-600 bg-blue-50/50 dark:bg-blue-900/20 scale-[0.99] shadow-inner" 
                        : "border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800/40"
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      multiple 
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFiles(e.target.files)}
                    />
                    <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-[2rem] shadow-premium flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                      <Upload className={cn("w-8 h-8 transition-colors duration-500", dragActive ? "text-blue-600 animate-bounce" : "text-gray-400")} />
                    </div>
                    <div>
                      <p className="font-black text-gray-900 dark:text-white uppercase tracking-tighter text-lg leading-tight"> Drop Assets Here </p>
                      <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mt-1"> or click to explore registry </p>
                    </div>
                    
                    {dragActive && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 bg-blue-600/5 backdrop-blur-[2px] rounded-[3rem] flex items-center justify-center"
                      >
                         <div className="bg-white dark:bg-gray-900 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
                            <Plus className="w-4 h-4 text-blue-600" />
                            <span className="text-xs font-black uppercase tracking-widest text-blue-600">Release to Upload</span>
                         </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Information */}
            <div className="lg:col-span-12 xl:col-span-7 space-y-10">
              {/* Core Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Reference Name</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. ULTRACORE SERIES 9"
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-lg uppercase tracking-tight"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Classification</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-black uppercase tracking-widest text-xs appearance-none"
                  >
                    {categories.length > 0 ? categories.map(cat => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    )) : (
                      <option value="">No Categories Found</option>
                    )}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Availability</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-black uppercase tracking-widest text-xs appearance-none"
                  >
                    <option value="active">Operational (Active)</option>
                    <option value="inactive">Suspended (Inactive)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Classification Tier</label>
                  <select 
                    value={formData.classification}
                    onChange={(e) => setFormData({...formData, classification: e.target.value as any})}
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-black uppercase tracking-widest text-xs appearance-none"
                  >
                    {[
                      { val: 'Standard', label: 'Standard Assets' },
                      { val: 'Premium', label: 'Premium Grade' },
                      { val: 'Limited', label: 'Limited Edition' },
                      { val: 'Refurbished', label: 'Refurbished Unit' }
                    ].map(tier => (
                      <option key={tier.val} value={tier.val}>{tier.label}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                  <div 
                    onClick={() => setFormData({...formData, isNew: !formData.isNew})}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all border-2",
                      formData.isNew ? "bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-800" : "bg-gray-50 border-transparent dark:bg-gray-800/50"
                    )}
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">New Arrival</span>
                    <div className={cn("w-4 h-4 rounded-full", formData.isNew ? "bg-green-500" : "bg-gray-300")} />
                  </div>
                  <div 
                    onClick={() => setFormData({...formData, isHot: !formData.isHot})}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all border-2",
                      formData.isHot ? "bg-orange-50 border-orange-200 dark:bg-orange-900/10 dark:border-orange-800" : "bg-gray-50 border-transparent dark:bg-gray-800/50"
                    )}
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">Hot / Trending</span>
                    <div className={cn("w-4 h-4 rounded-full", formData.isHot ? "bg-orange-500" : "bg-gray-300")} />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Base Valuation (৳)</label>
                  <input 
                    required
                    type="number" 
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-black text-xl"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Offer Valuation (৳)</label>
                    {formData.discountPrice > 0 && formData.discountPrice < formData.price && (
                      <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-green-500 text-white rounded-full animate-pulse">Discount Active</span>
                    )}
                  </div>
                  <input 
                    type="number" 
                    value={formData.discountPrice || ''}
                    onChange={(e) => setFormData({...formData, discountPrice: parseFloat(e.target.value) || 0})}
                    placeholder="Optional Discount"
                    className={cn(
                      "w-full border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 transition-all font-black text-xl",
                      formData.discountPrice > 0 
                        ? "bg-green-50 dark:bg-green-900/10 text-green-600 focus:ring-green-600" 
                        : "bg-gray-50 dark:bg-gray-800/50 text-gray-400 focus:ring-blue-600"
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">In-Stock Surplus</label>
                  <input 
                    required
                    type="number" 
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value)})}
                    className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-black text-xl"
                  />
                </div>
              </div>

              {/* Technical Bio */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 px-1">Asset Narrative (Description)</label>
                <textarea 
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-[2rem] py-6 px-8 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium resize-none leading-relaxed"
                  placeholder="Elaborate on the technical and aesthetic merits..."
                />
              </div>

              {/* Specifications Grid */}
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Technical Parameters</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                       {suggestedKeys.map(key => (
                         <button 
                           key={key}
                           type="button"
                           onClick={() => addSpec(key)}
                           className="text-[8px] font-black uppercase px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-blue-600 hover:text-white rounded-md transition-all"
                         >
                           + {key}
                         </button>
                       ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={clearAllSpecs} className="px-3 py-2 text-[8px] font-black uppercase text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all">Clear All</button>
                    <button type="button" onClick={() => addSpec()} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
                      <Plus className="w-3 h-3" /> Custom Key
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  <AnimatePresence mode="popLayout">
                    {formData.specifications.length > 0 ? (
                      formData.specifications.map((spec, idx) => (
                        <motion.div 
                          key={idx} 
                          layout
                          initial={{ opacity: 0, y: 10 }} 
                          animate={{ opacity: 1, y: 0 }} 
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex gap-3 group items-start"
                        >
                          <div className="flex-1 space-y-1">
                            <input 
                              type="text" 
                              value={spec.key}
                              onChange={(e) => updateSpec(idx, 'key', e.target.value)}
                              placeholder="Spec Label"
                              className="w-full bg-gray-100 dark:bg-gray-800/80 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 text-[10px] font-black uppercase tracking-widest transition-all"
                            />
                          </div>
                          <div className="flex-[2] space-y-1">
                            <input 
                              type="text" 
                              value={spec.value}
                              onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                              placeholder="Asset Value"
                              className="w-full bg-gray-50 dark:bg-gray-800/30 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 text-[10px] font-bold transition-all"
                            />
                          </div>
                          <button 
                            type="button" 
                            onClick={() => removeSpec(idx)}
                            className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))
                    ) : (
                      <div className="py-12 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-[2rem] text-center">
                        <p className="text-[10px] font-black uppercase text-gray-400">No parameters defined for this asset</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-12 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-2 px-6 py-4 rounded-3xl bg-gray-50 dark:bg-gray-800">
              <ImageIcon className="w-4 h-4 text-blue-600" />
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                {formData.images.length} Image{formData.images.length !== 1 ? 's' : ''} Staged
              </span>
            </div>
            
            <div className="flex gap-4">
              {product && (
                <button 
                  type="button" 
                  onClick={handleLocalDelete}
                  disabled={deleteLoading || loading}
                  className="px-6 py-5 font-black uppercase tracking-widest text-[9px] text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-all flex items-center gap-2 group"
                >
                  {deleteLoading ? (
                    <div className="w-3 h-3 border-2 border-red-200 border-t-red-500 rounded-full animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3 group-hover:rotate-12 transition-transform" />
                  )}
                  Purge Asset
                </button>
              )}
              <button 
                type="button" 
                onClick={onClose}
                className="px-10 py-5 font-black uppercase tracking-widest text-xs text-gray-500 hover:text-gray-950 transition-colors"
              >
                Discard
              </button>
              <button 
                type="submit"
                disabled={loading}
                className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-12 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all shadow-2xl shadow-blue-600/30 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {product ? 'Synchronize Record' : 'Initialize Asset'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
