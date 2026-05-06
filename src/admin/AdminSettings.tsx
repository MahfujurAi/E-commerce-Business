import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { 
  Store, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Globe, 
  CreditCard, 
  Bell, 
  ShieldCheck,
  Save
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export const AdminSettings: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    storeName: 'Khoriddari',
    storeEmail: 'support@khoriddari.bd',
    storePhone: '+880 1234 567890',
    storeAddress: '123 Street Name, Dhaka, Bangladesh',
    timezone: 'Asia/Dhaka',
    currency: 'BDT (৳)',
    maintenanceMode: false,
    taxVat: 5,
    freeShippingThreshold: 5000
  });

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Settings updated successfully!');
    }, 1500);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Store Settings</h2>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Changes
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* General Info */}
        <section className="bg-white dark:bg-gray-900 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <Store className="w-5 h-5 text-blue-600" />
            <h3 className="font-black uppercase tracking-wider text-sm">General Information</h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Store Name</label>
              <input 
                type="text" 
                value={config.storeName}
                onChange={(e) => setConfig({...config, storeName: e.target.value})}
                className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Store Email</label>
              <div className="relative">
                <input 
                  type="email" 
                  value={config.storeEmail}
                  onChange={(e) => setConfig({...config, storeEmail: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-10 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm"
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Phone</label>
              <div className="relative">
                <input 
                  type="tel" 
                  value={config.storePhone}
                  onChange={(e) => setConfig({...config, storePhone: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-10 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm"
                />
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Address</label>
              <div className="relative">
                <textarea 
                  rows={2}
                  value={config.storeAddress}
                  onChange={(e) => setConfig({...config, storeAddress: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-10 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm resize-none"
                />
                <MapPin className="absolute left-3 top-4 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </section>

        {/* Region & Logic */}
        <section className="bg-white dark:bg-gray-900 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <Globe className="w-5 h-5 text-blue-600" />
            <h3 className="font-black uppercase tracking-wider text-sm">Localization & Logic</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Timezone</label>
              <div className="relative">
                <select className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-10 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm appearance-none">
                  <option>Asia/Dhaka (GMT+6)</option>
                  <option>Asia/Kolkata (GMT+5:30)</option>
                </select>
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Default Currency</label>
              <div className="relative">
                <select className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-10 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm appearance-none">
                  <option>BDT (৳)</option>
                  <option>USD ($)</option>
                </select>
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Tax/VAT (%)</label>
                <input 
                  type="number" 
                  value={config.taxVat}
                  onChange={(e) => setConfig({...config, taxVat: parseInt(e.target.value)})}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Free Ship Threshold</label>
                <input 
                  type="number" 
                  value={config.freeShippingThreshold}
                  onChange={(e) => setConfig({...config, freeShippingThreshold: parseInt(e.target.value)})}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Security & Maintenance */}
        <section className="md:col-span-2 bg-white dark:bg-gray-900 p-8 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-2xl flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black uppercase tracking-tight text-gray-900 dark:text-white">Maintenance Mode</h3>
                <p className="text-xs text-gray-500">Temporarily disable public access to your store while you make changes.</p>
              </div>
            </div>
            <button 
              onClick={() => setConfig({...config, maintenanceMode: !config.maintenanceMode})}
              className={cn(
                "px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all",
                config.maintenanceMode 
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/30" 
                  : "bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200"
              )}
            >
              {config.maintenanceMode ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </section>
      </div>

      <div className="flex items-center gap-4 p-6 bg-blue-50 dark:bg-blue-900/10 rounded-[2.5rem] border border-blue-100 dark:border-blue-900/30">
        <Bell className="w-8 h-8 text-blue-600 shrink-0" />
        <p className="text-[10px] text-blue-900/60 dark:text-blue-200/60 font-medium leading-relaxed uppercase tracking-widest">
          Tip: You can customize your store's appearance and checkout logic from the advanced settings module in the future.
        </p>
      </div>
    </div>
  );
};
