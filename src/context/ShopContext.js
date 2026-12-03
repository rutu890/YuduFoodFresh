
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
} from 'react';
import { menuItems } from '../data/catalog';
import { initialNotifications } from '../data/notificationsData';
// const [membershipPayments, setMembershipPayments] = useState([]);

const ShopContext = createContext(null);

const INITIAL_PROFILE = {
  name: '',
  phone: '',
  email: '',
  dob: '',
  gender: '',
  dietary: 'No Preference',
  cuisines: [],
};

const INITIAL_NOTIFICATION_PREFS = {
  orderStatusAlerts: true,
  deliveryPartnerCalls: true,
  exclusiveFlashDeals: true,
  recommendationsReminders: true,
  pushNotifications: true,
  smsAlerts: true,
};

const LEGACY_ORDER_ITEM_MAP = {
  'Chicken Dum Biryani': 'm1',
  'Paneer Tikka': 'm2',
  'Veg Dum Biryani': 'm3',
  'Farmhouse Pizza': 'm4',
  'Ghee Podi Dosa': 'm5',
  'Classic Cold Coffee': 'm6',
  'Fresh Mango Shake': 'm7',
  'Fresh Lime Soda': 'm8',
  'Classic French Fries': 'm9',
  'Cheesy Garlic Bread': 'm10',
  'Crispy Onion Rings': 'm11',
};

export function getInitials(name = '') {
  const words = String(name).trim().split(/\s+/).filter(Boolean);

  if (!words.length) return 'YU';

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

const getCatalogItemById = (id) =>
  menuItems.find((product) => product.id === id);

const getCatalogItemByName = (name) => {
  const normalizedName = String(name || '').trim().toLowerCase();

  return menuItems.find(
    (product) => product.name.trim().toLowerCase() === normalizedName
  );
};

const normalizeOrderItem = (item) => {
  if (!item || typeof item !== 'object') return null;

  const catalogItem = item.id
    ? getCatalogItemById(item.id)
    : getCatalogItemByName(item.name || item.title);

  if (!catalogItem) return null;

  const quantity = Math.max(
    1,
    Math.floor(Number(item.quantity) || 1)
  );

  return {
    ...catalogItem,
    price: Number(catalogItem.price),
    quantity,
    portion: item.portion || 'Regular',
    extras: Array.isArray(item.extras) ? item.extras : [],
    restaurant: item.restaurant || catalogItem.restaurant,
  };
};

/**
 * Supports:
 * "Chicken Dum Biryani"
 * "2 × Chicken Dum Biryani"
 * "3 x Farmhouse Pizza"
 * Structured item objects containing id/name/quantity.
 */
export const resolveOrderItems = (order) => {
  if (!Array.isArray(order?.items)) return [];

  return order.items.flatMap((entry) => {
    if (entry && typeof entry === 'object') {
      const normalized = normalizeOrderItem(entry);
      return normalized ? [normalized] : [];
    }

    if (typeof entry !== 'string') return [];

    const match = entry.trim().match(/^(\d+)\s*[×x*]\s*(.+)$/i);
    const quantity = match
      ? Math.max(1, Math.floor(Number(match[1]) || 1))
      : 1;

    const name = (match ? match[2] : entry).trim();
    const mappedId = LEGACY_ORDER_ITEM_MAP[name];

    const catalogItem = mappedId
      ? getCatalogItemById(mappedId)
      : getCatalogItemByName(name);

    if (!catalogItem) return [];

    return [
      {
        ...catalogItem,
        price: Number(catalogItem.price),
        quantity,
        portion: 'Regular',
        extras: [],
        restaurant: catalogItem.restaurant,
      },
    ];
  });
};

const createCartKey = (item) =>
  `${item.id}-${item.portion || 'Regular'}-${(item.extras || []).join(',')}`;

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState(['r1', 'r2']);
  const [notifications, setNotifications] = useState(initialNotifications);
const [membershipBills, setMembershipBills] = useState([]);
const [membershipPayments, setMembershipPayments] = useState([]);
  const [profile, setProfile] = useState(INITIAL_PROFILE);

 

  const [notificationPrefs, setNotificationPrefs] = useState(
    INITIAL_NOTIFICATION_PREFS
  );



  // YUDU GOLD MEMBERSHIP
  const [isGoldMember, setIsGoldMember] = useState(false);
  const [goldPlan, setGoldPlan] = useState(null);

  const addNotification = (notification) => {
    const newNotification = {
      id: `NT-${Date.now()}`,
      unread: true,
      createdAt: new Date().toISOString(),
      ...notification,
    };

    setNotifications((previous) => [newNotification, ...previous]);

    return newNotification;
  };

 const activateGoldMembership = useCallback((plan = 'annual') => {
const amount = plan === 'annual' ? 999 : 149;
  const transactionId = `YGM-${Date.now()}`;
  const now = new Date().toISOString();

  const payment = {
    id: transactionId,
    transactionId,
    title: 'YUDU Gold Membership',
    plan,
    amount,
    paymentMethod: 'UPI',
    status: 'Successful',
    date: now,
    createdAt: now,
  };

  setGoldPlan(plan);
  setIsGoldMember(true);

  setMembershipPayments((current) => [payment, ...current]);

  setNotifications((current) => [
    {
      id: `NT-${Date.now()}`,
      type: 'membership',
      title: 'YUDU Gold activated!',
      message: `Your ${plan} membership is active. Payment of ₹${amount} was successful.`,
      amount,
      transactionId,
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      createdAt: now,
      unread: true,
    },
    ...current,
  ]);

  return payment;
}, []);

  // SUPPORT REQUESTS
  const [requests, setRequests] = useState([]);

  const addRequest = useCallback((request) => {
    setRequests((current) => [request, ...current]);
  }, []);

  // ORDERS
  const [orders, setOrders] = useState([
    {
      id: 'YD-20481',
      restaurant: 'Spice Garden',
      items: ['Chicken Dum Biryani', 'Paneer Tikka'],
      total: 649,
      status: 'On Delivery',
      date: 'Today, 7:18 PM',
    },
    {
      id: 'YD-20376',
      restaurant: 'Dosa Corner',
      items: ['Ghee Podi Dosa', 'Filter Coffee'],
      total: 318,
      status: 'Delivered',
      date: 'Yesterday, 8:05 PM',
    },
    {
      id: 'YD-20291',
      restaurant: 'Pizza Planet',
      items: ['Margherita Pizza'],
      total: 449,
      status: 'Cancelled',
      date: 'Nov 18, 9:40 PM',
    },
  ]);

  const [activeOrder, setActiveOrder] = useState(null);

  // PROFILE
  const updateProfile = useCallback((updatedProfile) => {
    setProfile((current) => ({
      ...current,
      ...updatedProfile,
    }));
  }, []);

  // NOTIFICATION PREFERENCES
  const updateNotificationPrefs = useCallback((updatedPrefs) => {
    setNotificationPrefs((current) => ({
      ...current,
      ...updatedPrefs,
    }));
  }, []);

  // ADD ONE OR MORE ITEMS TO CART
  const addToCart = useCallback((item) => {
    const normalized = normalizeOrderItem(item);

    if (!normalized) return false;

    const key = createCartKey(normalized);

    setCart((current) => {
      const existing = current.find((row) => row.key === key);

      if (existing) {
        return current.map((row) =>
          row.key === key
            ? {
              ...row,
              quantity: row.quantity + normalized.quantity,
            }
            : row
        );
      }

      return [...current, { ...normalized, key }];
    });

    return true;
  }, []);

  // REORDER / BULK ADD
  const addItemsToCart = useCallback((items) => {
    const sourceItems = Array.isArray(items) ? items : [];

    const resolvedItems = sourceItems.flatMap((entry) => {
      if (entry && typeof entry === 'object') {
        const normalized = normalizeOrderItem(entry);
        return normalized ? [normalized] : [];
      }

      if (typeof entry === 'string') {
        return resolveOrderItems({ items: [entry] });
      }

      return [];
    });

    if (!resolvedItems.length) {
      return {
        added: 0,
        skipped: sourceItems.length,
      };
    }

    setCart((current) => {
      let next = [...current];

      resolvedItems.forEach((item) => {
        const key = createCartKey(item);
        const existing = next.find((row) => row.key === key);

        if (existing) {
          next = next.map((row) =>
            row.key === key
              ? {
                ...row,
                quantity: row.quantity + item.quantity,
              }
              : row
          );
        } else {
          next.push({
            ...item,
            key,
          });
        }
      });

      return next;
    });

    return {
      added: resolvedItems.length,
      skipped: Math.max(
        0,
        sourceItems.length - resolvedItems.length
      ),
    };
  }, []);

  // CART QUANTITY
  const changeQuantity = useCallback((key, delta) => {
    setCart((current) =>
      current
        .map((row) =>
          row.key === key
            ? {
              ...row,
              quantity: Math.max(
                0,
                Number(row.quantity) + Number(delta)
              ),
            }
            : row
        )
        .filter((row) => row.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((current) => current.filter((row) => row.key !== key));
  }, []);

  // FAVORITES
  const toggleFavorite = useCallback((id) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id]
    );
  }, []);

  // PLACE ORDER
  const placeOrder = useCallback(
    (paymentMethod, address) => {
      if (!cart.length) return null;

      const subtotal = cart.reduce(
        (sum, item) =>
          sum + Number(item.price) * Number(item.quantity),
        0
      );

      const discount = 100;

      const order = {
        id: `YD-${Math.floor(20000 + Math.random() * 70000)}`,
        restaurant: cart[0]?.restaurant || 'YUDU Food',

        // Store structured data to make reorder mapping reliable.
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: Math.max(
            1,
            Math.floor(Number(item.quantity) || 1)
          ),
          portion: item.portion || 'Regular',
          extras: Array.isArray(item.extras) ? item.extras : [],
          restaurant:
            item.restaurant || cart[0]?.restaurant || 'YUDU Food',
        })),

        total: Math.max(0, subtotal + 25 + 43 - discount),
        status: 'On Delivery',
        date: 'Just now',
        paymentMethod,
        address,
      };

      setOrders((current) => [order, ...current]);
      setActiveOrder(order);
      setCart([]);

      return order;
    },
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      favorites,
      orders,
      activeOrder,
      profile,
      notificationPrefs,
      isGoldMember,
      goldPlan,
      requests,
      notifications,
    
      addNotification,
      notifications,
      membershipBills,
      membershipPayments,
    
membershipBills,

setNotifications,
setMembershipBills,

      addToCart,
      addItemsToCart,
      changeQuantity,
      removeFromCart,
      toggleFavorite,
      placeOrder,
      setActiveOrder,
      updateProfile,
      updateNotificationPrefs,
      activateGoldMembership,
      addRequest,
    }),
    [
      cart,
      favorites,
      orders,
      activeOrder,
      profile,
      notificationPrefs,
      isGoldMember,
      goldPlan,
      requests,
      addToCart,
      addItemsToCart,
      changeQuantity,
      removeFromCart,
      toggleFavorite,
      placeOrder,
      updateProfile,
      updateNotificationPrefs,
      activateGoldMembership,
      addRequest,
      notifications,
      membershipBills,
      membershipPayments,
    ]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const value = useContext(ShopContext);

  if (!value) {
    throw new Error('useShop must be used inside ShopProvider');
  }

  return value;
}
