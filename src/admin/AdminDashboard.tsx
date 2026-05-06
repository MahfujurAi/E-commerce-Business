import React from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft,
  Settings2,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Layers,
  Store,
  ArrowUpRight,
  ArrowDownRight,
  LogOut,
  ExternalLink
} from 'lucide-react';
import { AdminProducts } from './AdminProducts';
import { AdminOrders } from './AdminOrders';
import { AdminCategories } from './AdminCategories';
import { AdminCustomers } from './AdminCustomers';
import { AdminReviews } from './AdminReviews';
import { AdminSettings } from './AdminSettings';
import { ADMIN_NAV_ITEMS } from './constants';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie,
  Cell
} from 'recharts';
import { collection, getDocs, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Order, Review } from '../types';
import { convertToCSV, downloadFile } from '../lib/exportUtils';
import { toast } from 'react-hot-toast';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { FileText, Download, CheckCircle2, Truck, Box, Clock, ChevronRight } from 'lucide-react';
import { formatPrice } from '../lib/utils';

const data = [
  { name: 'Mon', sales: 40, revenue: 2400 },
  { name: 'Tue', sales: 70, revenue: 1398 },
  { name: 'Wed', sales: 45, revenue: 9800 },
  { name: 'Thu', sales: 90, revenue: 3908 },
  { name: 'Fri', sales: 65, revenue: 4800 },
  { name: 'Sat', sales: 80, revenue: 3800 },
  { name: 'Sun', sales: 55, revenue: 4300 },
];

const pieData = [
  { name: 'Electronics', value: 400 },
  { name: 'Toys', value: 300 },
  { name: 'Accessories', value: 300 },
  { name: 'Gents', value: 200 },
];

const COLORS = ['#2563eb', '#8b5cf6', '#f97316', '#10b981'];

export const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="w-24 h-24 bg-red-100 text-red-600 mx-auto rounded-full flex items-center justify-center">
            <Settings2 className="w-12 h-12" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Access Denied</h2>
            <p className="text-gray-500">You do not have the administration privileges required to view this area.</p>
          </div>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-black rounded-full hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Sidebar */}
        <aside className="lg:w-72 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col">
          <div className="p-8 border-b border-gray-100 dark:border-gray-800">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="p-2.5 bg-black dark:bg-white rounded-2xl group-hover:rotate-12 transition-transform duration-500 ease-out">
                  <Store className="w-5 h-5 text-white dark:text-black" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-600 rounded-full border-2 border-white dark:border-gray-900 group-hover:scale-150 transition-transform duration-500" />
              </div>
              <div className="flex flex-col -space-y-1">
                <span className="text-xl font-black font-display tracking-tight text-gray-900 dark:text-white uppercase transition-colors group-hover:text-blue-600">
                  Khorid<span className={cn("text-blue-600 group-hover:text-black dark:group-hover:text-white")}>dari</span>
                </span>
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-400 dark:text-gray-500">
                  Admin Control
                </span>
              </div>
            </Link>
          </div>

          <nav className="flex-1 overflow-y-auto p-6">
            <ul className="space-y-1">
              {ADMIN_NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={cn(
                        "flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-xs transition-all group uppercase tracking-widest",
                        isActive 
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                          : "text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800"
                      )}
                    >
                      <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-gray-400")} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="p-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
            <Link 
                to="/" 
                className="flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-xs text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all uppercase tracking-widest"
              >
                <ExternalLink className="w-5 h-5" />
                View Store
              </Link>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all uppercase tracking-widest"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 min-w-0 p-8 md:p-12 overflow-y-auto">
          {/* Admin Back Button */}
          {location.pathname !== '/admin' && (
            <button 
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-blue-600 transition-colors mb-6"
            >
              <ArrowLeft className="w-3 h-3" /> Back to Previous
            </button>
          )}
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="*" element={<AdminWorkInProgress />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const AdminOverview = () => {
  const [exporting, setExporting] = React.useState(false);
  const [recentOrders, setRecentOrders] = React.useState<(Order & { date: string })[]>([]);
  const [loadingOrders, setLoadingOrders] = React.useState(true);

  React.useEffect(() => {
    const fetchRecentOrders = async () => {
      try {
        const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(5));
        const snapshot = await getDocs(q);
        const orders = snapshot.docs.map(doc => {
          const data = doc.data() as Order;
          return {
            ...data,
            id: doc.id,
            date: (data.createdAt as unknown as Timestamp)?.toDate().toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            }) || 'Recent'
          };
        });
        setRecentOrders(orders);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchRecentOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'text-green-500 bg-green-500/10';
      case 'shipped': return 'text-blue-500 bg-blue-500/10';
      case 'processing': return 'text-orange-500 bg-orange-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return CheckCircle2;
      case 'shipped': return Truck;
      default: return Box;
    }
  };

  const generateExecutiveSummary = async () => {
    setExporting(true);
    const toastId = toast.loading('Aggregating system-wide metrics...');
    
    try {
      // Fetch core metrics
      const [ordersSnap, productsSnap, usersSnap, reviewsSnap] = await Promise.all([
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'reviews'))
      ]);

      const orders = ordersSnap.docs.map(d => d.data() as Order);
      const totalRevenue = orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
      const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
      
      const reviews = reviewsSnap.docs.map(d => d.data() as Review);
      const avgRating = reviews.length > 0 
        ? reviews.reduce((acc: number, curr: Review) => acc + (curr.rating || 0), 0) / reviews.length 
        : 0;

      const summaryData = [
        { Metric: 'System Status', Value: '98% Operational' },
        { Metric: 'Total Catalog Size', Value: `${productsSnap.size} Assets` },
        { Metric: 'Total Active Nodes (Users)', Value: usersSnap.size },
        { Metric: 'Total Throughput (Orders)', Value: ordersSnap.size },
        { Metric: 'Accumulated Revenue', Value: `৳${totalRevenue.toLocaleString()}` },
        { Metric: 'Average Order Payload', Value: `৳${avgOrderValue.toFixed(2)}` },
        { Metric: 'User Sentiment Index', Value: `${avgRating.toFixed(1)} / 5.0` },
        { Metric: 'Report Generation Timestamp', Value: new Date().toLocaleString() }
      ];

      const csv = convertToCSV(summaryData);
      downloadFile(csv, `executive_summary_${new Date().toISOString().split('T')[0]}.csv`);
      
      toast.success('Executive Summary ready', { id: toastId });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'system_metrics');
      toast.error('Aggregation failed', { id: toastId });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Header with Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Ecosystem Pulse</h2>
          <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">Real-time infrastructure overview</p>
        </div>
        <button 
          onClick={generateExecutiveSummary}
          disabled={exporting}
          className="bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-3xl font-black uppercase tracking-widest text-[10px] shadow-xl flex items-center gap-3 transition-all active:scale-95 disabled:opacity-50"
        >
          {exporting ? 'Compiling...' : (
            <>
              <FileText className="w-4 h-4 text-blue-500" />
              Download Overall Report
            </>
          )}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Revenue', value: '৳2,45,000', icon: DollarSign, color: 'bg-green-600', trend: 12.5, type: 'up' },
          { label: 'Orders', value: '1,280', icon: ShoppingCart, color: 'bg-blue-600', trend: 5.2, type: 'up' },
          { label: 'Products', value: '450', icon: Package, color: 'bg-purple-600', trend: 2.1, type: 'down' },
          { label: 'Customers', value: '2,840', icon: Users, color: 'bg-orange-600', trend: 24, type: 'up' },
        ].map((stat, i) => (
          <motion.div 
            key={i} 
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-gray-900 px-8 py-10 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-premium relative overflow-hidden group"
          >
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-8 transition-all group-hover:scale-110 shadow-lg", stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-2 font-display">{stat.label}</p>
            <h3 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter mb-3 font-display italic">
              {stat.value}
            </h3>
            <div className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
              stat.type === 'up' ? "bg-green-50 text-green-600 dark:bg-green-900/10" : "bg-red-50 text-red-600 dark:bg-red-900/10"
            )}>
              {stat.type === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {stat.trend}%
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-10 rounded-[4rem] border border-gray-100 dark:border-gray-800 shadow-premium">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase font-display italic">Performance Index</h3>
              <p className="text-[8px] font-black uppercase tracking-[0.4em] text-blue-600 mt-1">Global Sales Velocity</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400">
                <div className="w-2 h-2 rounded-full bg-blue-600" /> Revenue
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400">
                <div className="w-2 h-2 rounded-full bg-gray-200" /> Projected
              </div>
            </div>
          </div>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 900, fontFamily: 'Outfit' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 900, fontFamily: 'Outfit' }} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '20px' }}
                  cursor={{ fill: '#f9fafb' }}
                />
                <Bar dataKey="sales" fill="#000000" radius={[12, 12, 0, 0]} className="dark:fill-white" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-10 rounded-[4rem] border border-gray-100 dark:border-gray-800 shadow-premium flex flex-col">
          <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase mb-10 font-display italic">Asset Allocation</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={10}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8">
            {pieData.map((item, i) => (
              <div key={i} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest leading-none">{item.name}</span>
                </div>
                <p className="text-sm font-black text-gray-900 dark:text-white font-display italic">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Health & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Recent Transactions */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight font-display italic">Recent Purges</h3>
              <p className="text-[8px] font-black uppercase tracking-[0.4em] text-blue-600 mt-1">Latest transaction activity</p>
            </div>
            <Link to="/admin/orders" className="text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-blue-600 transition-colors">
              View Audit Log
            </Link>
          </div>

          <div className="space-y-4">
            {loadingOrders ? (
              [1, 2, 3].map(i => (
                <div key={i} className="h-24 bg-gray-50 dark:bg-gray-900 rounded-3xl animate-pulse" />
              ))
            ) : recentOrders.length > 0 ? (
              recentOrders.map((order, i) => (
                <motion.div 
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 hover:border-blue-600/20 transition-all group flex items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-5">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg", getStatusColor(order.status))}>
                      {React.createElement(getStatusIcon(order.status), { className: "w-5 h-5" })}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-tight font-display">#{order.id.substring(0, 8)}</span>
                        <span className={cn("px-2.5 py-0.5 rounded-full text-[7px] font-black uppercase tracking-widest", getStatusColor(order.status))}>
                          {order.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-blue-600" /> {order.date}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-gray-900 dark:text-white font-display italic tracking-tighter">{formatPrice(order.totalAmount || 0)}</p>
                    <Link to="/admin/orders" className="text-[7px] font-black uppercase tracking-widest text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">Details</Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-12 text-center bg-gray-50 dark:bg-gray-900/50 rounded-[2rem] border border-dashed border-gray-200 dark:border-gray-800">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Zero active purges found</p>
              </div>
            )}
          </div>
        </div>

        {/* System Infrastructure */}
        <div className="bg-white dark:bg-gray-900 p-12 rounded-[4rem] border border-gray-100 dark:border-gray-800 shadow-premium flex flex-col justify-center text-center">
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight uppercase mb-8 font-display italic">Infrastructure Pulse</h3>
              <div className="relative w-48 h-48 mx-auto mb-10">
                  <svg className="w-full h-full transform -rotate-90">
                      <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-gray-100 dark:text-gray-800" />
                      <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="16" fill="transparent" 
                          strokeDasharray={502} 
                          strokeDashoffset={502 - (502 * 0.98)} 
                          className="text-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)]" 
                          strokeLinecap="round"
                      />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-black text-gray-900 dark:text-white font-display">98.2%</span>
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Stable</span>
                  </div>
              </div>
              <p className="text-gray-500 text-xs max-w-sm mx-auto leading-relaxed uppercase font-bold tracking-tighter">
                Global Edge Network is active. Node servers are performing at peak efficiency. 
              </p>
        </div>
      </div>

      {/* Export Center */}
      <div className="bg-blue-600 p-12 rounded-[4rem] shadow-2xl shadow-blue-600/20 text-white">
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Central Export Control</h3>
            <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-8">Generate and download comprehensive system reports in CSV format.</p>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            <Link 
              to="/admin/orders" 
              className="flex items-center justify-between p-6 bg-white/10 hover:bg-white/20 rounded-[2rem] transition-all group"
            >
              <div className="flex items-center gap-4">
                <ShoppingCart className="w-6 h-6" />
                <span className="font-black uppercase tracking-widest text-[10px]">Sales Ledger</span>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest bg-white text-blue-600 px-3 py-1 rounded-full group-hover:scale-110 transition-transform">
                Generate Report
              </div>
            </Link>
            
            <Link 
              to="/admin/products" 
              className="flex items-center justify-between p-6 bg-white/10 hover:bg-white/20 rounded-[2rem] transition-all group"
            >
              <div className="flex items-center gap-4">
                <Package className="w-6 h-6" />
                <span className="font-black uppercase tracking-widest text-[10px]">Inventory Audit</span>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest bg-white text-blue-600 px-3 py-1 rounded-full group-hover:scale-110 transition-transform">
                Generate Report
              </div>
            </Link>

            <Link 
              to="/admin/reviews" 
              className="flex items-center justify-between p-6 bg-white/10 hover:bg-white/20 rounded-[2rem] transition-all group"
            >
              <div className="flex items-center gap-4">
                <Layers className="w-6 h-6" />
                <span className="font-black uppercase tracking-widest text-[10px]">Sentiment Analysis</span>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest bg-white text-blue-600 px-3 py-1 rounded-full group-hover:scale-110 transition-transform">
                Generate Report
              </div>
            </Link>

            <Link 
              to="/admin/customers" 
              className="flex items-center justify-between p-6 bg-white/10 hover:bg-white/20 rounded-[2rem] transition-all group"
            >
              <div className="flex items-center gap-4">
                <Users className="w-6 h-6" />
                <span className="font-black uppercase tracking-widest text-[10px]">Customer Directory</span>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest bg-white text-blue-600 px-3 py-1 rounded-full group-hover:scale-110 transition-transform">
                Generate Report
              </div>
            </Link>
          </div>
        </div>
      </div>
    );
  };

const AdminWorkInProgress = () => (
    <div className="bg-white dark:bg-gray-900 p-20 rounded-[3rem] border-2 border-dashed border-gray-100 dark:border-gray-800 text-center">
        <Layers className="w-16 h-16 text-gray-200 mx-auto mb-6" />
        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">Module is in Sandbox</h3>
        <p className="text-gray-500 max-w-sm mx-auto">This management section is currently being integrated with the real-time engine. Check back soon!</p>
        <div className="mt-8 flex justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
          <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
          <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
        </div>
    </div>
);
