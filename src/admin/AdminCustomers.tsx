import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/errorUtils';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy,
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { User } from '../types';
import { 
  Users, 
  Search, 
  Shield, 
  Ban, 
  CheckCircle2, 
  MoreVertical,
  Mail,
  MapPin,
  Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { convertToCSV, downloadFile } from '../lib/exportUtils';

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const exportCustomers = () => {
    if (customers.length === 0) {
      toast.error('No customer data to export');
      return;
    }

    const exportData = customers.map(c => ({
      UID: c.uid,
      Name: c.displayName,
      Email: c.email,
      Role: c.role,
      Address: c.address || 'N/A'
    }));

    const csv = convertToCSV(exportData);
    downloadFile(csv, `customer_directory_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Directory exported successfully');
  };

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'users'));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      setCustomers(docs);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filtered = customers.filter(c => 
    c.displayName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Customer Directory</h2>
        <button 
          onClick={exportCustomers}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all text-[10px] uppercase tracking-widest shadow-lg shadow-blue-600/20"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search by name, email, or user ID..."
          className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl py-4 px-12 outline-none focus:ring-2 focus:ring-blue-600 transition-all font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Customer</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Role</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Address</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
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
              ) : filtered.length > 0 ? (
                filtered.map((customer) => (
                  <tr key={customer.uid} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl flex items-center justify-center font-black">
                          {customer.displayName[0]}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white uppercase tracking-tighter">{customer.displayName}</p>
                          <div className="flex items-center gap-1 text-[10px] text-gray-500 lowercase">
                            <Mail className="w-3 h-3" />
                            {customer.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center gap-1 w-fit",
                        customer.role === 'admin' ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-600"
                      )}>
                        {customer.role === 'admin' && <Shield className="w-3 h-3" />}
                        {customer.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-xs text-gray-500 italic max-w-[200px] truncate">
                        <MapPin className="w-3 h-3" />
                        {customer.address || 'Address not listed'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-green-500">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Active</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 rounded-lg transition-all" title="Block User">
                          <Ban className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 rounded-lg transition-all">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    No customers found matching your search.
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
