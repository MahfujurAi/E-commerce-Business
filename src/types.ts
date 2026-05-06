export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  images: string[];
  rating: number;
  reviews: Review[];
  stock: number;
  discount?: number;
  isNew?: boolean;
  isHot?: boolean;
  classification?: 'Standard' | 'Premium' | 'Limited' | 'Refurbished';
  specifications?: { key: string; value: string }[];
  status?: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  isVisible?: boolean;
  order?: number;
  productCount?: number;
}

export interface User {
  uid: string;
  displayName: string;
  email: string;
  address?: string;
  role: 'customer' | 'admin';
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  shippingAddress: string;
  fullName?: string;
  email?: string;
  phone?: string;
  createdAt: string;
}
