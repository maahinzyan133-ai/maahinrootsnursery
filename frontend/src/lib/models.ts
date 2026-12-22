export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  subcategory: string | null;
  description: string | null;
  price: number;
  sale_price: number | null;
  stock: number;
  image_url: string | null;
  is_bestseller: boolean;
  is_active: boolean;
  created_at: string;
  light_needs: string | null;
  water_frequency: string | null;
  care_tips: string | null;
  difficulty: string | null;
};

export type Review = {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  items: { product_id?: number; name: string; quantity: number; price: number }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: string;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  count?: number;
};
