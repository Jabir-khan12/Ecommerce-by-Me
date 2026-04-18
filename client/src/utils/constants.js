export const PRODUCT_SORT_OPTIONS = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Top Rated', value: '-averageRating' },
  { label: 'Most Popular', value: '-sold' },
  { label: 'Name: A-Z', value: 'name' },
];

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export const PAYMENT_METHODS = [
  { id: 'stripe', label: 'Credit/Debit Card', currency: 'USD', icon: '💳' },
  { id: 'jazzcash', label: 'JazzCash', currency: 'PKR', icon: '📱' },
  { id: 'easypaisa', label: 'Easypaisa', currency: 'PKR', icon: '📱' },
  { id: 'cod', label: 'Cash on Delivery', currency: 'PKR', icon: '💵' },
];

export const USER_ROLES = {
  CUSTOMER: 'customer',
  SELLER: 'seller',
  ADMIN: 'admin',
};

export const ITEMS_PER_PAGE = 12;
export const ADMIN_ITEMS_PER_PAGE = 20;
