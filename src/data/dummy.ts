import { Product, Category } from '../types';

export const categories: Category[] = [
  { id: '1', name: 'Electronics', slug: 'electronics', icon: 'Cpu' },
  { id: '2', name: 'Toys', slug: 'toys', icon: 'Gamepad2' },
  { id: '3', name: 'Mobile Accessories', slug: 'accessories', icon: 'Smartphone' },
  { id: '4', name: 'Gents Products', slug: 'gents', icon: 'User' },
];

export const products: Product[] = [
  // Electronics
  {
    id: 'e1',
    name: 'Wireless Noise Cancelling Headphones',
    description: 'High-quality wireless headphones with active noise cancellation and 30-hour battery life.',
    price: 15500,
    category: 'electronics',
    images: ['https://picsum.photos/id/1/600/400', 'https://picsum.photos/id/2/600/400'],
    rating: 4.8,
    reviews: [
      { 
        id: 'rev1',
        productId: 'e1',
        productName: 'Wireless Noise Cancelling Headphones',
        userId: 'u1',
        userName: 'Mahfuj', 
        rating: 5, 
        comment: 'Amazing sound quality!', 
        status: 'approved',
        createdAt: '2024-04-10T00:00:00Z' 
      }
    ],
    stock: 15,
    isHot: true
  },
  {
    id: 'e2',
    name: 'Smart Watch Series 7',
    description: 'Advanced features including heart rate monitor, GPS, and water resistance.',
    price: 8500,
    category: 'electronics',
    images: ['https://picsum.photos/id/175/600/400'],
    rating: 4.5,
    reviews: [],
    stock: 25,
    isNew: true
  },
  {
    id: 'e3',
    name: '4K Ultra HD Action Camera',
    description: 'Capture your adventures in stunning detail with this waterproof action cam.',
    price: 5200,
    category: 'electronics',
    images: ['https://picsum.photos/id/250/600/400'],
    rating: 4.2,
    reviews: [],
    stock: 10,
    discount: 15
  },
  {
    id: 'e4',
    name: 'Portable Bluetooth Speaker',
    description: 'Deep bass and 360-degree sound in a compact, rugged design.',
    price: 2800,
    category: 'electronics',
    images: ['https://picsum.photos/id/367/600/400'],
    rating: 4.6,
    reviews: [],
    stock: 40
  },
  {
    id: 'e5',
    name: 'Wireless Gaming Mouse',
    description: 'Ultra-fast wireless technology with high precision sensor.',
    price: 3500,
    category: 'electronics',
    images: ['https://picsum.photos/id/444/600/400'],
    rating: 4.7,
    reviews: [],
    stock: 12,
    isHot: true
  },

  // Toys
  {
    id: 't1',
    name: 'Remote Control Supercar',
    description: '1:14 scale high-speed RC car with rechargeable batteries.',
    price: 2200,
    category: 'toys',
    images: ['https://picsum.photos/id/133/600/400'],
    rating: 4.4,
    reviews: [],
    stock: 30,
    isNew: true
  },
  {
    id: 't2',
    name: 'Building Blocks Set (500pcs)',
    description: 'Educational building blocks for creative play and complex constructions.',
    price: 1800,
    category: 'toys',
    images: ['https://picsum.photos/id/231/600/400'],
    rating: 4.9,
    reviews: [],
    stock: 50
  },
  {
    id: 't3',
    name: 'Plush Teddy Bear (Large)',
    description: 'Super soft and cuddly teddy bear, perfect for kids.',
    price: 1200,
    category: 'toys',
    images: ['https://picsum.photos/id/625/600/400'],
    rating: 4.5,
    reviews: [],
    stock: 20,
    discount: 10
  },
  {
    id: 't4',
    name: 'Drone with Camera for Kids',
    description: 'Easy-to-fly mini drone with 720p camera and altitude hold.',
    price: 4500,
    category: 'toys',
    images: ['https://picsum.photos/id/829/600/400'],
    rating: 4.1,
    reviews: [],
    stock: 15,
    isHot: true
  },
  {
    id: 't5',
    name: 'Magnetic Tiles Set',
    description: '3D magnetic building set for spatial awareness development.',
    price: 2500,
    category: 'toys',
    images: ['https://picsum.photos/id/964/600/400'],
    rating: 4.8,
    reviews: [],
    stock: 18
  },

  // Mobile Accessories
  {
    id: 'a1',
    name: 'Fast Charging Power Bank 20000mAh',
    description: 'High-capacity power bank with PD 3.0 fast charging support.',
    price: 3200,
    category: 'accessories',
    images: ['https://picsum.photos/id/160/600/400'],
    rating: 4.6,
    reviews: [],
    stock: 60,
    isHot: true
  },
  {
    id: 'a2',
    name: 'Universal Magnetic Car Mount',
    description: 'Strong magnetic phone holder for car dashboards and air vents.',
    price: 450,
    category: 'accessories',
    images: ['https://picsum.photos/id/21/600/400'],
    rating: 4.3,
    reviews: [],
    stock: 100
  },
  {
    id: 'a3',
    name: 'Wireless Earbuds with Charging Case',
    description: 'TWS earbuds with Bluetooth 5.2 and touch controls.',
    price: 1500,
    category: 'accessories',
    images: ['https://picsum.photos/id/42/600/400'],
    rating: 4.4,
    reviews: [],
    stock: 45,
    isNew: true
  },
  {
    id: 'a4',
    name: 'Premium Leather Phone Wallet',
    description: 'Handcrafted leather case with card slots and viewing stand.',
    price: 850,
    category: 'accessories',
    images: ['https://picsum.photos/id/64/600/400'],
    rating: 4.5,
    reviews: [],
    stock: 35
  },
  {
    id: 'a5',
    name: 'USB-C to Lightning Cable (MFi Certified)',
    description: '2-meter braided cable for fast charging and data sync.',
    price: 950,
    category: 'accessories',
    images: ['https://picsum.photos/id/85/600/400'],
    rating: 4.7,
    reviews: [],
    stock: 120,
    discount: 5
  },

  // Gents Products
  {
    id: 'g1',
    name: 'Premium Leather Wallet',
    description: 'Handmade genuine leather wallet with RFID protection.',
    price: 1800,
    category: 'gents',
    images: ['https://picsum.photos/id/96/600/400'],
    rating: 4.8,
    reviews: [],
    stock: 25,
    isHot: true
  },
  {
    id: 'g2',
    name: 'Classic Stainless Steel Watch',
    description: 'Elegant dress watch with Japanese quartz movement.',
    price: 4500,
    category: 'gents',
    images: ['https://picsum.photos/id/102/600/400'],
    rating: 4.6,
    reviews: [],
    stock: 15,
    isNew: true
  },
  {
    id: 'g3',
    name: 'Men\'s Grooming Kit',
    description: 'Complete 10-in-1 grooming set for hair, beard, and body.',
    price: 3500,
    category: 'gents',
    images: ['https://picsum.photos/id/111/600/400'],
    rating: 4.5,
    reviews: [],
    stock: 20
  },
  {
    id: 'g4',
    name: 'Polarized Aviator Sunglasses',
    description: 'UV400 protection with classic aviator metal frame.',
    price: 1200,
    category: 'gents',
    images: ['https://picsum.photos/id/121/600/400'],
    rating: 4.4,
    reviews: [],
    stock: 40,
    discount: 20
  },
  {
    id: 'g5',
    name: 'Oxford Canvas Backpack',
    description: 'Durable travel and laptop backpack with multiple compartments.',
    price: 2800,
    category: 'gents',
    images: ['https://picsum.photos/id/129/600/400'],
    rating: 4.7,
    reviews: [],
    stock: 30
  },
];
