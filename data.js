// Initial Mock Data for Coffee Shop POS

export const INITIAL_PRODUCTS = [
  // Coffee Category
  {
    id: 'c1',
    name: 'Espresso',
    nameTh: 'เอสเพรสโซ่',
    category: 'coffee',
    price: 55,
    priceIced: 60,
    priceFrappe: 70,
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=400&q=80',
    stock: null, // Unlimited/Brewed on demand
    isCustomizable: true
  },
  {
    id: 'c2',
    name: 'Americano',
    nameTh: 'อเมริกาโน่',
    category: 'coffee',
    price: 60,
    priceIced: 65,
    priceFrappe: 75,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80',
    stock: null,
    isCustomizable: true
  },
  {
    id: 'c3',
    name: 'Caffe Latte',
    nameTh: 'ลาเต้',
    category: 'coffee',
    price: 65,
    priceIced: 70,
    priceFrappe: 80,
    image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=400&q=80',
    stock: null,
    isCustomizable: true
  },
  {
    id: 'c4',
    name: 'Cappuccino',
    nameTh: 'คาปูชิโน่',
    category: 'coffee',
    price: 65,
    priceIced: 70,
    priceFrappe: 80,
    image: 'https://images.unsplash.com/photo-1572442388796-11668ba67e53?auto=format&fit=crop&w=400&q=80',
    stock: null,
    isCustomizable: true
  },
  {
    id: 'c5',
    name: 'Caramel Macchiato',
    nameTh: 'คาราเมล มัคคิอาโต',
    category: 'coffee',
    price: 75,
    priceIced: 80,
    priceFrappe: 90,
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=400&q=80',
    stock: null,
    isCustomizable: true
  },
  {
    id: 'c6',
    name: 'Mocha',
    nameTh: 'มอคค่า',
    category: 'coffee',
    price: 70,
    priceIced: 75,
    priceFrappe: 85,
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=400&q=80',
    stock: null,
    isCustomizable: true
  },
  {
    id: 'c7',
    name: 'Matcha Green Tea',
    nameTh: 'มัทฉะ ลาเต้',
    category: 'non-coffee',
    price: 70,
    priceIced: 75,
    priceFrappe: 85,
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=400&q=80',
    stock: null,
    isCustomizable: true
  },
  {
    id: 'c8',
    name: 'Thai Milk Tea',
    nameTh: 'ชาไทยเย็น',
    category: 'non-coffee',
    price: 55,
    priceIced: 60,
    priceFrappe: 70,
    image: 'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=400&q=80',
    stock: null,
    isCustomizable: true
  },

  // Bakery Category (Has stock count)
  {
    id: 'b1',
    name: 'Butter Croissant',
    nameTh: 'ครัวซองต์เนยสด',
    category: 'bakery',
    price: 65,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80',
    stock: 15,
    isCustomizable: false
  },
  {
    id: 'b2',
    name: 'Almond Croissant',
    nameTh: 'ครัวซองต์อัลมอนด์',
    category: 'bakery',
    price: 85,
    image: 'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?auto=format&fit=crop&w=400&q=80',
    stock: 10,
    isCustomizable: false
  },
  {
    id: 'b3',
    name: 'New York Cheesecake',
    nameTh: 'นิวยอร์ก ชีสเค้ก',
    category: 'bakery',
    price: 110,
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=400&q=80',
    stock: 8,
    isCustomizable: false
  },
  {
    id: 'b4',
    name: 'Fudge Brownie',
    nameTh: 'ฟัดจ์ บราวนี่',
    category: 'bakery',
    price: 60,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=400&q=80',
    stock: 12,
    isCustomizable: false
  },
  {
    id: 'b5',
    name: 'Blueberry Muffin',
    nameTh: 'บลูเบอร์รี่ มัฟฟิน',
    category: 'bakery',
    price: 70,
    image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=400&q=80',
    stock: 6,
    isCustomizable: false
  },
  {
    id: 'b6',
    name: 'Chocolate Lava Cake',
    nameTh: 'ช็อกโกแลตลาวาเค้ก',
    category: 'bakery',
    price: 95,
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=400&q=80',
    stock: 5,
    isCustomizable: false
  }
];

export const INITIAL_MEMBERS = [
  {
    id: 'm1',
    name: 'สมชาย ใจดี',
    phone: '0812345678',
    points: 45,
    tier: 'Gold',
    joinedDate: '2025-01-15'
  },
  {
    id: 'm2',
    name: 'กานดา สุขใจ',
    phone: '0898765432',
    points: 12,
    tier: 'Silver',
    joinedDate: '2025-03-01'
  },
  {
    id: 'm3',
    name: 'วิชัย รักกาแฟ',
    phone: '0861112233',
    points: 110,
    tier: 'VIP Platinum',
    joinedDate: '2024-11-20'
  }
];

export const INITIAL_USERS = [
  {
    id: 'u1',
    username: 'cashier',
    pin: '1234',
    name: 'พนักงานขาย หน้าร้าน',
    role: 'cashier',
    avatar: '☕'
  },
  {
    id: 'u2',
    username: 'admin',
    pin: '8888',
    name: 'เจ้าของร้าน (Admin)',
    role: 'admin',
    avatar: '👑'
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-20260725-001',
    timestamp: '2026-07-25T08:30:00.000Z',
    items: [
      { id: 'c3', name: 'ลาเต้ (เย็น)', price: 70, quantity: 2, options: 'ความหวาน 50%, นมสด' },
      { id: 'b1', name: 'ครัวซองต์เนยสด', price: 65, quantity: 1, options: '' }
    ],
    subtotal: 205,
    discount: 0,
    total: 205,
    paymentMethod: 'promptpay',
    memberId: 'm1',
    memberName: 'สมชาย ใจดี',
    pointsEarned: 4,
    pointsRedeemed: 0,
    cashierName: 'พนักงานขาย หน้าร้าน'
  },
  {
    id: 'ORD-20260725-002',
    timestamp: '2026-07-25T09:15:00.000Z',
    items: [
      { id: 'b3', name: 'นิวยอร์ก ชีสเค้ก', price: 110, quantity: 1, options: '' },
      { id: 'c2', name: 'อเมริกาโน่ (ร้อน)', price: 60, quantity: 1, options: 'หวาน 0%' }
    ],
    subtotal: 170,
    discount: 50,
    total: 120,
    paymentMethod: 'cash',
    memberId: 'm3',
    memberName: 'วิชัย รักกาแฟ',
    pointsEarned: 2,
    pointsRedeemed: 10,
    cashierName: 'พนักงานขาย หน้าร้าน'
  }
];
