import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Package, ChevronRight, Clock, MapPin, CreditCard, Box, CheckCircle2, Truck, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { getLiveOrdersForUser } from '../lib/dbUtils';
import { Timestamp } from 'firebase/firestore';

export const Orders: React.FC = () => {
  const { user } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const liveOrders = await getLiveOrdersForUser(user.uid);
        setOrders(liveOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return CheckCircle2;
      case 'shipped': 
      case 'in transit': return Truck;
      default: return Box;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'text-green-500 bg-green-500/10';
      case 'shipped':
      case 'in transit': return 'text-blue-500 bg-blue-500/10';
      default: return 'text-orange-500 bg-orange-500/10';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#050505] py-40 text-center">
         <p className="text-gray-500 uppercase text-[10px] font-black tracking-widest">Authentication Required</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#050505] py-40 text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 uppercase text-[10px] font-black tracking-widest">Retrieving Archive...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#050505] py-24 pb-40">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-16">
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-600 mb-2"
          >
            Elite Registry
          </motion.p>
          <h1 className="text-5xl md:text-7xl font-black font-display text-gray-900 dark:text-white uppercase tracking-tighter italic">
            Purge <span className="text-blue-600">History</span>
          </h1>
        </div>

        <div className="space-y-8">
          {orders.map((order, i) => (
            <motion.div 
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              layout
              className={`glass-card rounded-[3.5rem] shadow-premium border-transparent hover:border-blue-600/10 transition-all group overflow-hidden ${selectedOrder === order.id ? 'ring-2 ring-blue-600/20' : ''}`}
            >
              {/* Main Summary */}
              <div 
                onClick={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
                className="p-8 md:p-10 cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-900/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-8"
              >
                <div className="flex items-center gap-8">
                  <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-xl group-hover:rotate-6 transition-transform ${getStatusColor(order.status)}`}>
                    {React.createElement(getStatusIcon(order.status), { className: "w-8 h-8" })}
                  </div>
                  <div>
                    <div className="flex items-center gap-4 mb-2">
                      <span className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight font-display">{order.id.substring(0, 10)}</span>
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-blue-600" /> {(order.createdAt as Timestamp)?.toDate().toLocaleDateString()}</span>
                      <span className="flex items-center gap-1.5"><Box className="w-3.5 h-3.5" /> {(order.items || []).length} Assets</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between md:justify-end gap-12 border-t md:border-t-0 pt-8 md:pt-0 border-gray-100 dark:border-gray-800">
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Settlement Sum</p>
                    <p className="text-3xl font-black text-gray-900 dark:text-white font-display italic tracking-tighter">{formatPrice(order.totalAmount || 0)}</p>
                  </div>
                  <motion.div
                    animate={{ rotate: selectedOrder === order.id ? 90 : 0 }}
                    className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-300 group-hover:text-blue-600 transition-colors"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </motion.div>
                </div>
              </div>

              {/* Detailed View */}
              <AnimatePresence>
                {selectedOrder === order.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-900/20"
                  >
                    <div className="p-10 space-y-12">
                      {/* Tracking Timeline */}
                      <div className="grid grid-cols-4 gap-4 relative">
                        <div className="absolute top-5 left-8 right-8 h-0.5 bg-gray-200 dark:bg-gray-800 -z-10" />
                        {[
                          { label: 'Authorized', icon: CheckCircle2, active: true },
                          { label: 'Authenticated', icon: ShieldCheck, active: true },
                          { label: 'Carrier', icon: Truck, active: order.status?.toLowerCase() !== 'processing' },
                          { label: 'Received', icon: Box, active: order.status?.toLowerCase() === 'delivered' }
                        ].map((step, idx) => (
                          <div key={idx} className="flex flex-col items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all ${step.active ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-300'}`}>
                              <step.icon className="w-5 h-5" />
                            </div>
                            <span className={`text-[8px] font-black uppercase tracking-widest text-center ${step.active ? 'text-blue-600' : 'text-gray-400'}`}>{step.label}</span>
                          </div>
                        ))}
                      </div>

                      {/* Content Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Summary Details */}
                        <div className="grid grid-cols-2 gap-8">
                          <div className="p-6 bg-white dark:bg-black/20 rounded-[2rem] border border-gray-100 dark:border-gray-800">
                            <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
                              <MapPin className="w-3 h-3 text-blue-600" /> Destination
                            </p>
                            <p className="text-[11px] font-black text-gray-900 dark:text-white uppercase tracking-tight truncate">{order.shippingAddress?.address}</p>
                          </div>
                          <div className="p-6 bg-white dark:bg-black/20 rounded-[2rem] border border-gray-100 dark:border-gray-800">
                            <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
                              <CreditCard className="w-3 h-3 text-blue-600" /> Ledger Protocol
                            </p>
                            <p className="text-[11px] font-black text-gray-900 dark:text-white uppercase tracking-tight">{order.paymentMethod}</p>
                          </div>
                        </div>

                        {/* Itemized List */}
                        <div className="space-y-4">
                          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400 ml-4 mb-4">Asset Breakdown</p>
                          {(order.items || []).map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-4 p-4 bg-white dark:bg-black/20 rounded-3xl border border-gray-100 dark:border-gray-800 hover:border-blue-600/20 transition-all">
                              <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-gray-100 dark:border-gray-800">
                                <img src={item.image || item.images?.[0]} alt="" className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-black text-gray-900 dark:text-white uppercase tracking-widest truncate">{item.name}</p>
                                <p className="text-[10px] font-bold text-gray-400">UNIT PORTION: {item.quantity}</p>
                              </div>
                              <p className="text-sm font-black text-blue-600 font-display italic">{formatPrice(item.price)}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end gap-6 pt-4">
                        <button className="px-8 py-4 bg-transparent border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-red-500 hover:border-red-500/20 text-[9px] font-black uppercase tracking-widest rounded-2xl transition-all">
                          Request Purge
                        </button>
                        <button className="px-8 py-4 bg-black dark:bg-white text-white dark:text-black text-[9px] font-black uppercase tracking-widest rounded-2xl shadow-xl hover:bg-blue-600 hover:text-white transition-all">
                          Live Authenticator
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
          
          {orders.length === 0 && (
            <div className="text-center py-32 glass-card rounded-[4rem] border-dashed border-gray-200 dark:border-gray-800">
              <div className="w-24 h-24 bg-gray-50 dark:bg-gray-900 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10">
                <ShoppingBag className="w-10 h-10 text-gray-200" />
              </div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase font-display italic mb-2">No Records Found</h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Your archive registry is currently empty</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
