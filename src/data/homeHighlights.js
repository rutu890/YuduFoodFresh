

const foodImages = {
  biryani:
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=500',
  pizza:
    'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700',
  burger:
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700',
};

export const topOffers = [
  {
    id: 'offer-1',
    name: 'Starbucks Coffee',
    subtitle: 'Beverages',
    rating: '4.5',
    time: '15–20 min',
    offer: '₹150 OFF',
    condition: 'ABOVE ₹299',
    image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=500',
  },
  {
    id: 'offer-2',
    name: 'Patel’s Gulshan',
    subtitle: 'North Indian',
    rating: '3.8',
    time: '25–30 min',
    offer: '₹140 OFF',
    condition: 'ABOVE ₹199',
    image: foodImages.biryani,
  },
  {
    id: 'offer-3',
    name: 'Pizza Hut',
    subtitle: 'Pizzas',
    rating: '4.0',
    time: '20–25 min',
    offer: '60% OFF',
    condition: 'UPTO ₹110',
    image: foodImages.pizza,
  },
];

export const bestSellers = [
  {
    id: 'seller-1',
    name: 'Burger King',
    restaurant: 'Cidco',
    cuisine: 'Burgers, American',
    rating: '4.1',
    reviews: '8.0K+',
    time: '30–35 mins',
    distance: '5.0 km',
    tag: 'ITEMS AT ₹49',
    image: foodImages.burger,
    category: 'Burgers',
  },
  {
    id: 'seller-2',
    name: 'Behrouz Biryani',
    restaurant: 'Cidco',
    cuisine: 'Biryani, North Indian',
    rating: '4.1',
    reviews: '2.4K+',
    time: '20–25 mins',
    distance: '3.0 km',
    tag: 'BUY 1 GET 1',
    image: foodImages.biryani,
    category: 'Biryani',
  },
];