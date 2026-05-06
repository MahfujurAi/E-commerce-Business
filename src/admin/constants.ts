import React from 'react';
import { 
  Users, 
  Package, 
  ShoppingBag, 
  Layers, 
  Ticket, 
  Truck, 
  MessageSquare, 
  Settings,
  LayoutDashboard
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', icon: LayoutDashboard, path: '/admin' },
  { label: 'Products', icon: Package, path: '/admin/products' },
  { label: 'Orders', icon: ShoppingBag, path: '/admin/orders' },
  { label: 'Categories', icon: Layers, path: '/admin/categories' },
  { label: 'Customers', icon: Users, path: '/admin/customers' },
  { label: 'Coupons', icon: Ticket, path: '/admin/coupons' },
  { label: 'Shipping', icon: Truck, path: '/admin/shipping' },
  { label: 'Reviews', icon: MessageSquare, path: '/admin/reviews' },
  { label: 'Settings', icon: Settings, path: '/admin/settings' },
];
