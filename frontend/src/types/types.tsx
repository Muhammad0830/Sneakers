export interface AboutCardType {
  id: number;
  title: string;
  thesis: string;
  icon: React.ReactNode;
}

export interface TestimonialType {
  id: number;
  name: string;
  image?: string;
  text: string;
  likes: number;
  postedAt?: string;
}

export interface MoreFiltersType {
  name: string;
  isActive: boolean;
  elements?: React.ReactNode;
}

export interface appliedFiltersType {
  name: string;
  selectedValues: string[];
}

export interface Filters {
  name: string;
  isActive: boolean;
  isAsc: boolean;
}

export interface Trending {
  id: number;
  title: string;
  description?: string;
  image?: string | null;
  created_at?: string;
}

export type inCartProducts = {
  size: string;
  color: string;
  quantity: number;
};

export interface ProductReviewItem {
  id: number;
  userId: string;
  authorName: string;
  review: string;
  rating: number;
  created_at: string;
  updated_at?: string;
  isOwn: boolean;
}

export interface UserProductReview {
  id: number;
  rating: number;
  review: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: number;
  title: string;
  description?: string;
  image?: string | null;
  price: string;
  size: string[];
  color: string[];
  rating: string;
  reviewsCount?: number;
  reviews?: ProductReviewItem[];
  userReview?: UserProductReview | null;
  gender?: string;
  variants: string[];
  keyFeatures: string[];
  created_at?: string;
  updated_at?: string;
  discount_type?: string;
  discount_value?: string;
  sale_to?: string;
  sale_from?: string;
  is_liked?: boolean;
  inCartProducts?: inCartProducts[];
  ratedByUser?: number | null;
}

export interface ProductsDataProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: Product[];
  hasMore?: boolean;
}

export type User = {
  user: {
    id: string;
    email: string;
    name: string;
  };
};

export interface MyReview {
  id: number;
  review: string;
  rating: number;
  created_at: string;
  updated_at?: string;
  product: Product;
}

export interface InCartProducts {
  id: number;
  size: string;
  color: string;
  quantity: number;
  product: Product;
}

export type ResponseProps = {
  message: string;
};

export type ProductIdClientLikeProps = {
  id: number;
};

export type ProductIdClientMutateProps = {
  id: number;
  quantity: number;
  size: string;
  color: string;
};

export type ProductIdClientRateProps = {
  id: number;
  userId: string;
  rating: number;
};

export type ProductIdClientReviewProps = {
  id: number;
  review: string;
  rating: number;
};

export interface ProductFiltersMetadata {
  colors: string[];
  sizes: string[];
  genders: string[];
  minPrice: number;
  maxPrice: number;
}

export interface UserOrder {
  id: number;
  size: string;
  color: string;
  quantity: number;
  created_at: string;
  product: Product;
  orderDetail: {
    name: string;
    phoneNumber: string;
    address: string;
    paymentMethod: string;
  } | null;
}
