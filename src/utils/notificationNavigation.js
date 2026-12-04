import { Alert } from 'react-native';

/**
 * Change these to match the screen names registered in your navigator.
 */
export const ROUTES = {
  orders: 'Orders',
  orderTracking: 'OrderTracking',
  offers: 'Offers',
  membership: 'Offers',
  checkout: 'Checkout',
};

const has = (text, pattern) => pattern.test(text);

/**
 * Decides where a notification should open.
 * Returns { route, params, label } or null when there is nothing to open.
 * `label` is the small call-to-action shown on the card.
 */
export function getNotificationTarget(item, { cartCount = 0 } = {}) {
  if (!item) return null;

  const text = `${item.title || ''} ${item.message || ''}`.toLowerCase();
  const baseParams = {
    notificationId: item.id,
    orderId: item.orderId,
    source: 'notification',
  };

  // YUDU Gold activation / membership payments
  if (item.type === 'membership' || has(text, /gold|membership/)) {
    return {
      route: ROUTES.membership,
      params: { ...baseParams, transactionId: item.transactionId },
      label: 'View membership',
    };
  }

  // Offers and coupons
  if (item.couponCode || item.category === 'Offers') {
    return {
      route: ROUTES.offers,
      params: { ...baseParams, couponCode: item.couponCode },
      label: item.couponCode ? 'View offer' : 'See all offers',
    };
  }

  // Payments
  if (item.category === 'Payments') {
    const failed = has(text, /fail|declin|unable|could not|couldn't/);
    if (failed) {
      return cartCount > 0
        ? { route: ROUTES.checkout, params: baseParams, label: 'Review payment' }
        : { route: ROUTES.orders, params: baseParams, label: 'Review payment' };
    }
    return { route: ROUTES.orders, params: baseParams, label: 'View order' };
  }

  // Live delivery updates
  if (
    item.category === 'Delivery' ||
    has(text, /on the way|picked up|out for delivery|arriv/)
  ) {
    return { route: ROUTES.orderTracking, params: baseParams, label: 'Track order' };
  }

  // Order updates (confirmed, preparing, delivered, cancelled...)
  if (item.category === 'Orders') {
    return { route: ROUTES.orders, params: baseParams, label: 'View order details' };
  }

  return null;
}

/** True when `name` is registered in this navigator or any parent navigator. */
function routeExists(navigation, name) {
  let nav = navigation;
  while (nav) {
    const names = nav.getState?.()?.routeNames;
    if (names && names.includes(name)) return true;
    nav = nav.getParent?.();
  }
  return false;
}

/**
 * Opens the right screen for a notification.
 * If no screen applies (or it isn't registered), shows the full message instead,
 * so a tap never feels dead and never crashes.
 */
export function openNotification(navigation, item, options) {
  const target = getNotificationTarget(item, options);

  if (!target || !routeExists(navigation, target.route)) {
    Alert.alert(item?.title || 'Notification', item?.message || '');
    return false;
  }

  navigation.navigate(target.route, target.params);
  return true;
}