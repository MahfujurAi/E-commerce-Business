import React, { useState, useEffect } from 'react';
import { 
  getDocs, 
  collection, 
  query, 
  deleteDoc,
  doc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { formatPrice, cn } from '../lib/utils';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ExternalLink,
  Package,
  Download,
  ChevronDown,
  X,
  Power,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ProductModal } from './ProductModal';
import { motion, AnimatePresence } from 'motion/react';
import { convertToCSV, downloadFile } from '../lib/exportUtils';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const exportProducts = () => {
    if (products.length === 0) {
      toast.error('No inventory data to export');
      return;
    }

    const exportData = products.map(p => ({
      ID: p.id,
      Name: p.name,
      Category: p.category,
      Base_Price: p.price,
      Discount_Price: p.discountPrice || 0,
      Stock: p.stock,
      Status: p.status || 'active'
    }));

    const csv = convertToCSV(exportData);
    downloadFile(csv, `inventory_audit_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Inventory report generated');
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'products'));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
      setProducts(docs);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products');
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to permanently purge this asset from the registry?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        toast.success('Asset purged');
        setSelectedIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        fetchProducts();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
        toast.error('Failed to purge asset');
      }
    }
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (confirm(`Are you sure you want to permanently purge ${count} selected assets from the registry?`)) {
      setLoading(true);
      try {
        const ids = Array.from(selectedIds) as string[];
        const deletePromises = ids.map(id => deleteDoc(doc(db, 'products', id)));
        await Promise.all(deletePromises);
        toast.success(`${count} assets purged successfully`);
        setSelectedIds(new Set());
        await fetchProducts();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, 'products/bulk');
        toast.error('Failed during bulk purge operation');
      } finally {
        setLoading(false);
      }
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length && filtered.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(p => p.id)));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (item: Product) => {
    const newStatus = (item.status || 'active').toLowerCase() === 'active' ? 'inactive' : 'active';
    try {
      await updateDoc(doc(db, 'products', item.id), {
        status: newStatus
      });
      toast.success(`Product ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
      fetchProducts();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${item.id}`);
      toast.error('Failed to update status');
    }
  };

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const productStatus = (p.status || 'active').toLowerCase();
    const matchesStatus = statusFilter === 'all' || productStatus === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Product Catalog</h2>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mt-1">Registry of all digital and physical assets</p>
        </div>
        <div className="flex items-center gap-3">
          <AnimatePresence>
            {selectedIds.size > 0 && (
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onClick={handleBulkDelete}
                className="flex items-center gap-2 bg-red-50 dark:bg-red-900/10 text-red-600 border border-red-100 dark:border-red-800/50 px-6 py-3 rounded-2xl font-black transition-all shadow-sm hover:bg-red-100 text-[9px] uppercase tracking-widest"
              >
                <Trash2 className="w-3.5 h-3.5" /> Purge {selectedIds.size} Assets
              </motion.button>
            )}
          </AnimatePresence>
          <button 
            onClick={exportProducts}
            className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-800 px-6 py-3 rounded-2xl font-bold transition-all shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-xs uppercase tracking-widest"
          >
            <Download className="w-4 h-4 text-blue-600" /> Export CSV
          </button>
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20 text-xs uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" /> Process Asset
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search items by name or category..."
            className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl py-4 px-12 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-blue-600 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl py-4 pl-6 pr-12 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-[10px] uppercase tracking-widest cursor-pointer appearance-none min-w-[160px]"
            >
              <option value="all">All Inventory</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-5 w-12">
                  <button 
                    onClick={toggleSelectAll}
                    className={cn(
                      "w-5 h-5 rounded-lg border-2 transition-all flex items-center justify-center",
                      selectedIds.size === filtered.length && filtered.length > 0
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "border-gray-200 dark:border-gray-700"
                    )}
                  >
                    {selectedIds.size === filtered.length && filtered.length > 0 && <X className="w-3.5 h-3.5" />}
                  </button>
                </th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Product</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Category</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Price</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Stock</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className={cn(
                    "hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group",
                    selectedIds.has(item.id) && "bg-blue-50/30 dark:bg-blue-900/5"
                  )}>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => toggleSelect(item.id)}
                        className={cn(
                          "w-5 h-5 rounded-lg border-2 transition-all flex items-center justify-center",
                          selectedIds.has(item.id)
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "border-gray-200 dark:border-gray-700 group-hover:border-blue-400"
                        )}
                      >
                        {selectedIds.has(item.id) && <X className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden shrink-0">
                          <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 dark:text-white truncate uppercase tracking-tighter">{item.name}</p>
                          <p className="text-[10px] text-gray-500 font-medium font-mono">ID: {item.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-[10px] font-black uppercase tracking-widest rounded-lg text-gray-600 dark:text-gray-400">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "w-2 h-2 rounded-full",
                          (item.status?.toLowerCase() === 'inactive') ? "bg-red-500" : "bg-green-500"
                        )} />
                        <span className={cn(
                          "text-[9px] font-black uppercase tracking-widest",
                          (item.status?.toLowerCase() === 'inactive') ? "text-red-500" : "text-green-500"
                        )}>
                          {item.status || 'Active'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {item.discountPrice && item.discountPrice > 0 ? (
                        <div className="flex flex-col">
                          <span className="font-black text-gray-900 dark:text-white">{formatPrice(item.discountPrice)}</span>
                          <span className="text-[10px] text-gray-400 line-through font-bold">{formatPrice(item.price)}</span>
                        </div>
                      ) : (
                        <span className="font-black text-gray-900 dark:text-white">{formatPrice(item.price)}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${item.stock > 10 ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="font-bold">{item.stock}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleToggleStatus(item)}
                          className={cn(
                            "p-2.5 rounded-xl transition-all border",
                            (item.status?.toLowerCase() === 'inactive')
                              ? "bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 border-emerald-100 dark:border-emerald-800/50 hover:bg-emerald-100"
                              : "bg-amber-50 dark:bg-amber-900/10 text-amber-600 border-amber-100 dark:border-amber-800/50 hover:bg-amber-100"
                          )}
                          title={(item.status?.toLowerCase() === 'inactive') ? "Activate Asset" : "Deactivate Asset"}
                        >
                          {(item.status?.toLowerCase() === 'inactive') ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => handleEdit(item)}
                          className="p-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all border border-blue-100 dark:border-blue-800/50"
                          title="Edit Blueprint"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 transition-all border border-red-100 dark:border-red-800/50"
                          title="Purge Asset"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <ProductModal 
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            product={selectedProduct}
            onSuccess={fetchProducts}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
