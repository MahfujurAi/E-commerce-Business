import React, { useState, useEffect } from 'react';
import { 
  getDocs, 
  collection, 
  query, 
  orderBy,
  updateDoc,
  doc
} from 'firebase/firestore';
import { db } from '../firebase';
import { Order } from '../types';
import { formatPrice, cn } from '../lib/utils';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { 
  Search, 
  Eye, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle,
  MoreVertical,
  Filter,
  Download,
  ChevronRight,
  Box
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { convertToCSV, downloadFile } from '../lib/exportUtils';
import { motion, AnimatePresence } from 'motion/react';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showFilters, setShowFilters] = useState(false);

  const exportOrders = () => {
    if (filteredOrders.length === 0) {
      toast.error('No matching data to export');
      return;
    }

    const exportData = filteredOrders.map(o => ({
      ID: o.id,
      Date: new Date(o.createdAt).toLocaleString(),
      User_ID: o.userId,
      Amount: o.totalAmount,
      Status: o.status,
      Items_Count: o.items.length,
      Payment: o.paymentMethod
    }));

    const csv = convertToCSV(exportData);
    downloadFile(csv, `orders_report_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Report generated successfully');
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
      setOrders(docs);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      toast.success(`Order status updated to ${status}`);
      fetchOrders();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      toast.error('Failed to update status');
    }
  };

  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'text-green-500 bg-green-500/10';
      case 'shipped': return 'text-blue-500 bg-blue-500/10';
      case 'processing': return 'text-orange-500 bg-orange-500/10';
      case 'pending': return 'text-orange-500 bg-orange-500/10';
      case 'cancelled': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
      order.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status.toLowerCase() === statusFilter.toLowerCase();
    
    const orderDate = new Date(order.createdAt);
    const matchesDate = (!dateRange.start || orderDate >= new Date(dateRange.start)) &&
                       (!dateRange.end || orderDate <= new Date(dateRange.end + 'T23:59:59'));

    return matchesSearch && matchesStatus && matchesDate;
  });

  const resetFilters = () => {
    setStatusFilter('all');
    setDateRange({ start: '', end: '' });
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Order Management</h2>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mt-1">Transaction history and fulfillment pipeline</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={exportOrders}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all text-xs uppercase tracking-widest shadow-lg shadow-blue-600/20"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 dark:bg-gray-800/50 px-4 py-2 rounded-lg border border-gray-100 dark:border-gray-800">
            {filteredOrders.length} / {orders.length} Assets Found
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by Order ID, Client Name or Email..."
              className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl py-4 px-12 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-2 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border",
              showFilters 
                ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20" 
                : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50"
            )}
          >
            <Filter className="w-4 h-4" />
            {showFilters ? 'Hide Filters' : 'Complex Filters'}
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 p-6 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-gray-100 dark:border-gray-800">
                <div className="space-y-2">
                  <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-2">Status Phase</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                  >
                    <option value="all">All Phases</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-2">Registry Start</label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-2">Registry End</label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    onClick={resetFilters}
                    className="w-full p-3 bg-red-50 dark:bg-red-900/10 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-all"
                  >
                    Reset Directives
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Order Info</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Customer</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Amount</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <React.Fragment key={order.id}>
                    <tr 
                      onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-2 h-2 rounded-full", getStatusColor(order.status).split(' ')[0].replace('text-', 'bg-'))} />
                          <div>
                            <p className="font-black text-gray-900 dark:text-white uppercase tracking-tighter font-display">#{order.id.substring(0, 8)}</p>
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-[10px] font-black text-blue-600">
                            {order.userId.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-gray-700 dark:text-gray-300 uppercase tracking-widest">ID: {order.userId.substring(0, 12)}...</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase">{order.items.length} Assets</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest", getStatusColor(order.status))}>
                          {order.status === 'delivered' && <CheckCircle2 className="w-3 h-3" />}
                          {order.status === 'shipped' && <Truck className="w-3 h-3" />}
                          {order.status === 'pending' && <Clock className="w-3 h-3" />}
                          {order.status === 'cancelled' && <XCircle className="w-3 h-3" />}
                          {order.status}
                        </div>
                      </td>
                      <td className="px-6 py-6 font-black text-lg font-display italic tracking-tight">{formatPrice(order.totalAmount)}</td>
                      <td className="px-6 py-6 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <motion.div
                            animate={{ rotate: expandedOrder === order.id ? 90 : 0 }}
                            className="p-2 text-gray-300 group-hover:text-blue-600 transition-colors"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </motion.div>
                          
                          <select
                            value={order.status}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className={cn(
                              "bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 transition-all appearance-none text-center min-w-[120px]",
                              getStatusColor(order.status)
                            )}
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                    
                    {/* Expandable Details */}
                    <AnimatePresence>
                      {expandedOrder === order.id && (
                        <tr>
                          <td colSpan={5} className="p-0 border-none">
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="bg-gray-50/50 dark:bg-gray-800/20 overflow-hidden"
                            >
                              <div className="p-8 space-y-10 animate-in fade-in slide-in-from-top-4 duration-500">
                                {/* Enhanced Detail Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                  {/* Customer Info Card */}
                                  <div className="p-8 bg-white dark:bg-black/20 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
                                    <div className="flex items-center gap-4">
                                      <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/10 rounded-xl flex items-center justify-center text-blue-600">
                                        <Eye className="w-5 h-5" />
                                      </div>
                                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 font-display italic">Client Credentials</p>
                                    </div>
                                    <div className="space-y-4">
                                      <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Identity</p>
                                        <p className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight font-display">{order.fullName || 'Unidentified Client'}</p>
                                      </div>
                                      <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Communication</p>
                                        <p className="text-[11px] font-bold text-blue-600 truncate">{order.email || 'N/A'}</p>
                                      </div>
                                      <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Secure Line</p>
                                        <p className="text-[11px] font-bold text-gray-600 dark:text-gray-400">{order.phone || 'N/A'}</p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Shipment Details Card */}
                                  <div className="p-8 bg-white dark:bg-black/20 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
                                    <div className="flex items-center gap-4">
                                      <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/10 rounded-xl flex items-center justify-center text-blue-600">
                                        <Truck className="w-5 h-5" />
                                      </div>
                                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 font-display italic">Deployment Specs</p>
                                    </div>
                                    <div className="space-y-4">
                                      <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Protocol Path</p>
                                        <p className="text-[11px] font-bold text-gray-900 dark:text-white leading-relaxed uppercase tracking-tight">
                                          {order.shippingAddress || 'Digital Fulfillment Path'}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Settlement Method</p>
                                        <p className="text-[11px] font-black text-blue-600 uppercase tracking-widest">{order.paymentMethod}</p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Order Metadata Card */}
                                  <div className="p-8 bg-white dark:bg-black/20 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
                                    <div className="flex items-center gap-4">
                                      <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/10 rounded-xl flex items-center justify-center text-blue-600">
                                        <Clock className="w-5 h-5" />
                                      </div>
                                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 font-display italic">Registry Stamp</p>
                                    </div>
                                    <div className="space-y-4">
                                      <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Transaction ID</p>
                                        <p className="text-[10px] font-mono font-bold text-gray-600 dark:text-gray-400 break-all leading-tight">{order.id}</p>
                                      </div>
                                      <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-1">Authenticated On</p>
                                        <p className="text-[11px] font-black text-gray-900 dark:text-white uppercase tracking-widest">
                                          {new Date(order.createdAt).toLocaleTimeString()} · {new Date(order.createdAt).toLocaleDateString()}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Asset Manifest Section */}
                                <div className="space-y-6">
                                  <div className="flex items-center justify-between px-4">
                                    <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-400 font-display italic">Asset Breakdown Manifest</h4>
                                    <div className="h-px flex-1 mx-8 bg-gray-100 dark:bg-gray-800" />
                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{order.items.length} Distinct Assets</p>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {order.items.map((item, idx) => (
                                      <motion.div 
                                        key={idx}
                                        whileHover={{ y: -4 }}
                                        className="flex items-center gap-5 p-5 bg-white dark:bg-black/40 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-premium hover:border-blue-600/10 transition-all"
                                      >
                                        <div className="w-16 h-16 rounded-2xl bg-gray-50 dark:bg-gray-900 overflow-hidden shrink-0 border border-gray-100 dark:border-gray-800 relative group">
                                          {item.images?.[0] ? (
                                            <img src={item.images[0]} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                          ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300"><Box className="w-6 h-6" /></div>
                                          )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-xs font-black text-gray-900 dark:text-white uppercase truncate font-display italic tracking-tight">{item.name}</p>
                                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1">Portion: {item.quantity} × {formatPrice(item.price)}</p>
                                        </div>
                                        <div className="text-right">
                                          <p className="text-sm font-black text-blue-600 font-display italic">{formatPrice(item.price * item.quantity)}</p>
                                        </div>
                                      </motion.div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-gray-500">
                    No orders recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
