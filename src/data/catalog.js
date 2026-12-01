
export const restaurants = [
  {
    id: 'r1',
    name: 'Nizam Dum House',
    cuisine: 'Biryani · Mughlai',
    area: 'Madhapur, Hyderabad',
    rating: 4.5,
    time: '30–35 min',
    distance: '2.4 km',
    price: 350,
    offer: '50% OFF up to ₹100',
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1000&auto=format&fit=crop',
    featured: true,
    veg: false,

    fullAddress: '',
    phone: '',
    openingHours: '',
    closingTime: '',
    diningAvailable: true,
    deliveryAvailable: true,
    liveSince: '',
    diningPageUrl: '',
    photos: [],
  },
  {
    id: 'r2',
    name: 'Fire & Crust',
    cuisine: 'Pizza · Italian',
    area: 'Madhapur, Hyderabad',
    rating: 4.4,
    time: '25–30 min',
    distance: '3.1 km',
    price: 450,
    offer: '20% OFF',
    image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=1000',
    featured: true,
    veg: false,

    fullAddress: '',
    phone: '',
    openingHours: '',
    closingTime: '',
    diningAvailable: true,
    deliveryAvailable: true,
    liveSince: '',
    diningPageUrl: '',
    photos: [],
  },
  {
    id: 'r3',
    name: 'Dosa Corner',
    cuisine: 'South Indian',
    area: 'Hitech City, Hyderabad',
    rating: 4.8,
    time: '15–20 min',
    distance: '1.4 km',
    price: 180,
    offer: 'FREE DELIVERY',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=1000',
    featured: false,
    veg: true,

    fullAddress: '',
    phone: '',
    openingHours: '',
    closingTime: '',
    diningAvailable: true,
    deliveryAvailable: true,
    liveSince: '',
    diningPageUrl: '',
    photos: [],
  },
  {
    id: 'r4',
    name: 'Tiffin Tales',
    cuisine: 'South Indian · Snacks',
    area: 'Kondapur, Hyderabad',
    rating: 4.3,
    time: '20–25 min',
    distance: '2.0 km',
    price: 220,
    offer: '15% OFF',
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=1000',
    featured: false,
    veg: true,

    fullAddress: '',
    phone: '',
    openingHours: '',
    closingTime: '',
    diningAvailable: true,
    deliveryAvailable: true,
    liveSince: '',
    diningPageUrl: '',
    photos: [],
  },
  {
    id: 'r5',
    name: 'Spice Garden',
    cuisine: 'North Indian · Biryani',
    area: 'Madhapur, Hyderabad',
    rating: 4.6,
    time: '25–30 min',
    distance: '2.1 km',
    price: 400,
    offer: '₹100 OFF',
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1000',
    featured: false,
    veg: false,

    fullAddress: '',
    phone: '',
    openingHours: '',
    closingTime: '',
    diningAvailable: true,
    deliveryAvailable: true,
    liveSince: '',
    diningPageUrl: '',
    photos: [],
  },
];



export const menuItems = [
  // 1. CHICKEN DUM BIRYANI
  {
    id: 'm1',
    restaurantId: 'r1',
    restaurant: 'Nizam Dum House',
    name: 'Chicken Dum Biryani',
    description:
      'Fragrant basmati rice layered with tender chicken and slow-cooked dum spices.',
    price: 329,
    category: 'Bestseller',
    image:
      'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=1000',
    images: [
      'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=1000',
      'https://images.unsplash.com/photo-1559528896-c5310744cce8?w=1000',
      'https://images.unsplash.com/photo-1691171047345-dbcd78402f9e?w=1000',
    ],
    veg: false,
  },

  // 2. PANEER TIKKA
  {
    id: 'm2',
    restaurantId: 'r1',
    restaurant: 'Nizam Dum House',
    name: 'Paneer Tikka',
    description:
      'Char-grilled paneer cubes with mint chutney.',
    price: 249,
    category: 'Starters',
    image:
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=1000',
    images: [
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=1000',
      'https://images.unsplash.com/photo-1788843304145-bec146aa83c5?w=1000',
      'https://images.unsplash.com/photo-1775717427684-75b886ebbfc9?w=1000',
    ],
    veg: true,
  },

  // 3. VEG DUM BIRYANI
  {
    id: 'm3',
    restaurantId: 'r1',
    restaurant: 'Nizam Dum House',
    name: 'Veg Dum Biryani',
    description:
      'Aromatic basmati rice with seasonal vegetables.',
    price: 249,
    category: 'Biryani',
    image:
      'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=1000',
    images: [
      'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=1000',
      'https://images.unsplash.com/photo-1691171047403-0abfd83f0ea7?w=1000',
      'https://images.unsplash.com/photo-1691171047281-e30fd549803b?w=1000',
    ],
    veg: true,
  },

  // 4. FARMHOUSE PIZZA
  {
    id: 'm4',
    restaurantId: 'r2',
    restaurant: 'Fire & Crust',
    name: 'Farmhouse Pizza',
    description:
      'Loaded with peppers, olives, onion and mozzarella.',
    price: 399,
    category: 'Pizza',
    image:
      'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=1000',
    images: [
      'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=1000',
      'https://images.unsplash.com/photo-1665033628673-7de125eb6b12?w=1000',
      'https://images.unsplash.com/photo-1743615357618-de4ac111c79c?w=1000',
    ],
    veg: true,
  },

  // 5. GHEE PODI DOSA
  {
    id: 'm5',
    restaurantId: 'r3',
    restaurant: 'Dosa Corner',
    name: 'Ghee Podi Dosa',
    description:
      'Crispy dosa with ghee, podi and coconut chutney.',
    price: 119,
    category: 'South Indian',
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=1000',
    images: [
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=1000',
      'https://images.unsplash.com/photo-1743615467204-8fdaa85ff2db?w=1000',
      'https://images.unsplash.com/photo-1743517894265-c86ab035adef?w=1000',
    ],
    veg: true,
  },

  // 6. COLD COFFEE
  {
    id: 'm6',
    restaurantId: 'r1',
    restaurant: 'Nizam Dum House',
    name: 'Classic Cold Coffee',
    description: 'Chilled creamy coffee served with a smooth finish.',
    price: 119,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=1000',
    images: [],
    veg: true,
  },

  // 7. MANGO SHAKE
  {
    id: 'm7',
    restaurantId: 'r1',
    restaurant: 'Nizam Dum House',
    name: 'Fresh Mango Shake',
    description: 'Refreshing mango shake made with creamy milk.',
    price: 99,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=1000',
    images: [],
    veg: true,
  },

  // 8. FRESH LIME SODA
  {
    id: 'm8',
    restaurantId: 'r1',
    restaurant: 'Nizam Dum House',
    name: 'Fresh Lime Soda',
    description: 'Refreshing lime soda served chilled.',
    price: 59,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=1000',
    images: [],
    veg: true,
  },

  // 9. FRENCH FRIES
  {
    id: 'm9',
    restaurantId: 'r2',
    restaurant: 'Fire & Crust',
    name: 'Classic French Fries',
    description: 'Golden crispy fries seasoned with a little salt.',
    price: 99,
    category: 'Sides',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=1000',
    images: [],
    veg: true,
  },

  // 10. GARLIC BREAD
  {
    id: 'm10',
    restaurantId: 'r2',
    restaurant: 'Fire & Crust',
    name: 'Cheesy Garlic Bread',
    description: 'Toasted garlic bread topped with melted cheese.',
    price: 149,
    category: 'Sides',
    image: 'https://images.unsplash.com/photo-1619531040576-f9416740661f?w=1000',
    images: [],
    veg: true,
  },

  // 11. ONION RINGS
  {
    id: 'm11',
    restaurantId: 'r2',
    restaurant: 'Fire & Crust',
    name: 'Crispy Onion Rings',
    description: 'Crunchy golden onion rings with a delicious coating.',
    price: 119,
    category: 'Sides',
    image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=1000',
    images: [],
    veg: true,
  },

];

