export interface ProductReviewItem {
  id: number;
  userId: string;
  authorName: string;
  review: string;
  rating: number;
  created_at: string;
  updated_at: string;
  isOwn: boolean;
}

export interface Product {
  id: number;
  title: string;
  description: string | null;
  image: string | null;
  color: string[];
  size: string[];
  price: string;
  rating: string;
  reviewsCount: number;
  gender: string | null;
  variants: string[];
  keyFeatures: string[];
  created_at?: string;
  updated_at?: string;
  discount_type?: string | null;
  discount_value?: string | null;
  sale_from?: string | null;
  sale_to?: string | null;
  is_liked?: boolean;
}

export interface Trending {
  id: number;
  title: string;
  description: string | null;
  image: string | null;
  created_at?: string;
}

export interface Testimonial {
  id: number;
  name: string;
  image: string | null;
  text: string;
  postedAt: string;
  likes: number;
}
