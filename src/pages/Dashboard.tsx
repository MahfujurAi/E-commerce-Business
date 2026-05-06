import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, 
  Package, 
  Heart, 
  Settings, 
  LogOut, 
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../lib/utils';
import { getLiveOrdersForUser } from '../lib/dbUtils';
import { Timestamp } from 'firebase/firestore';

export const Dashboard: React.FC = () => {
  const { user, logout, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        const liveOrders = await getLiveOrdersForUser(user.uid);
        setOrders(liveOrders.slice(0, 5)); // Just the most recent 5 for dashboard
      } catch (error) {
        console.error("Error fetching dashboard orders:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-8">
        <div className="w-24 h-24 bg-blue-100 text-blue-600 mx-auto rounded-full flex items-center justify-center">
          <User className="w-12 h-12" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Welcome Back!</h2>
          <p className="text-gray-500 max-w-sm mx-auto">Please sign in to access your dashboard, track orders, and view your wishlist.</p>
        </div>
        <button 
          onClick={() => loginWithGoogle()}
          className="px-12 py-5 bg-blue-600 text-white font-black rounded-full hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar */}
        <aside className="space-y-8">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm text-center">
            <div className="w-24 h-24 bg-blue-600 text-white mx-auto rounded-full flex items-center justify-center text-4xl font-black mb-4">
              {user.displayName[0]}
            </div>
            <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">{user.displayName}</h2>
            <p className="text-sm text-gray-500 mb-6">{user.email}</p>
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black rounded-full uppercase tracking-widest">
              {user.role} Member
            </span>
          </div>

          <nav className="bg-white dark:bg-gray-900 p-4 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm">
            <ul className="space-y-2">
              {[
                { label: 'My Orders', icon: Package, link: '/orders' },
                { label: 'Wishlist', icon: Heart, link: '/wishlist' },
                { label: 'Profile Settings', icon: Settings, link: '/settings' },
              ].map((item, i) => (
                <li key={i}>
                  <Link 
                    to={item.link} 
                    className="flex items-center justify-between p-4 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <item.icon className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                      <span className="text-sm font-bold text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white uppercase tracking-wider">{item.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </Link>
                </li>
              ))}
              <li>
                <button 
                  onClick={() => { logout(); navigate('/'); }}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-bold uppercase tracking-wider">Logout</span>
                </button>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Content */}
        <div className="lg:col-span-3 space-y-12">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-8 bg-blue-600 text-white rounded-[2.5rem] shadow-xl shadow-blue-600/20">
              <p className="text-xs font-black uppercase tracking-widest text-blue-200 mb-2">Total Orders</p>
              <h3 className="text-4xl font-black">{orders.length}</h3>
            </div>
            <div className="p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800">
              <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Wishlist Items</p>
              <h3 className="text-4xl font-black text-gray-900 dark:text-white">0</h3>
            </div>
            <div className="p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800">
              <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Loyalty Points</p>
              <h3 className="text-4xl font-black text-gray-900 dark:text-white">100</h3>
            </div>
          </div>

          {/* Recent Orders */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Recent Orders</h2>
              <Link to="/orders" className="text-blue-600 text-sm font-bold uppercase tracking-widest hover:underline">View All</Link>
            </div>
            
            <div className="space-y-4">
              {loading ? (
                [1, 2].map(i => (
                  <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-3xl animate-pulse" />
                ))
              ) : orders.map((order) => (
                <div 
                  key={order.id} 
                  className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-lg transition-all"
                >
                  <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                    }`}>
                      <Package className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-900 dark:text-white">{order.id.substring(0, 10)}</p>
                      <p className="text-xs text-gray-500">{(order.createdAt as Timestamp)?.toDate().toLocaleDateString()} • {(order.items || []).length} items</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between md:justify-end gap-12">
                    <div className="text-right">
                      <p className="text-lg font-black text-gray-900 dark:text-white">{formatPrice(order.totalAmount || 0)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {order.status === 'delivered' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-green-600" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-green-600">Delivered</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 text-orange-600" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-orange-600">Processing</span>
                          </>
                        )}
                      </div>
                    </div>
                    <Link to="/orders" className="px-6 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-xs font-black rounded-xl transition-all uppercase tracking-widest">
                      Details
                    </Link>
                  </div>
                </div>
              ))}
              {!loading && orders.length === 0 && (
                <div className="py-12 text-center bg-gray-50 dark:bg-gray-900 rounded-3xl border border-dashed border-gray-200 dark:border-gray-800">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">No recent activity detected</p>
                </div>
              )}
            </div>
          </section>

          {/* Need Help */}
          <div className="bg-gray-50 dark:bg-gray-900 p-8 rounded-[2.5rem] border border-dashed border-gray-200 dark:border-gray-800 flex flex-col md:flex-row items-center gap-8">
            <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center text-blue-600 shrink-0 shadow-sm">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Need assistance with your orders?</h4>
              <p className="text-gray-500 text-sm mt-1">Our support team is available 24/7 to help you with any issues or queries.</p>
            </div>
            <Link to="/contact" className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-black rounded-full hover:shadow-md transition-all border border-gray-100 dark:border-gray-800 md:ml-auto">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
