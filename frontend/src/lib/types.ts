export type CartItem = {
  product_id: string;
  name: string;
  price: number;
  sale_price: number | null;
  image_url: string | null;
  quantity: number;
  stock: number;
};

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  items_count: number;
  created_at: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  orders: number;
  total_order_value: number;
  joined_at: string;
};

export type Coupon = {
  id: string;
  code: string;
  discount_percent: number;
  max_uses: number;
  used: number;
  expires_at: string | null;
  active: boolean;
};
