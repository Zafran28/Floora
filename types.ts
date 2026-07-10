import Stripe from "stripe";

export interface UserDetails {
  id: string;
  frist_name: string;
  last_name: string;
  full_name?: string;
  avatar_url?: string;
  billing_address?: Stripe.Address;
  payment_method?: Stripe.PaymentMethod[Stripe.PaymentMethod.Type];
}

export interface Artists {
  imageUrl: string | undefined;
  name: any;
  image: string;
  id: string;
  author: string;
  picture: string;
  description: string;
  followers: number;
  facebook: string;
  instagram: string;
  Linkedin: string;
}

export interface Song {
  [x: string]: any;
  audioUrl: string;
  song_id: string;
  id: string;
  title: string;
  song_uri: string;
  image_uri: string;
  user_id: string;
  video_uri: string;
  artist_id: string;
  favorites: number;
}

export interface Product {
  id: string;
  active?: boolean;
  name?: string;
  description?: string;
  image?: string;
  metadata?: Stripe.Metadata;
}

export interface Price {
  id: string;
  product_id?: string;
  active?: boolean;
  description?: string;
  unit_amount?: number;
  type?: Stripe.Price.Type;
  currency?: string;
  interval?: Stripe.Price.Recurring.Interval;
  interval_count?: number;
  trial_period_days?: number | null;
  metadata?: Stripe.Metadata;
  products?: Product;
}

export interface ProductWithPrice extends Product {
  prices?: Price[];
}

export interface Customer {
  id: string;
  stripe_customer_id?: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  status?: Stripe.Subscription.Status;
  metadata?: Stripe.Metadata;
  price_id?: string;
  quantity?: number;
  cancel_at_period_end?: boolean;
  created: string;
  current_period_start: string;
  current_period_end: string;
  ended_at?: string;
  cancel_at?: string;
  canceled_at?: string;
  trial_start?: string;
  trial_end?: string;
  prices?: Price;
}

// types.ts

export interface Lyric {
  id: string;
  song_id: string;
  content: string;
  created_at?: string;
  updated_at?: string;
}

export interface LyricLine {
  id: string;
  lyric_id: string;
  line: string;
  timestamp_ms?: number;
  line_order: number;
  created_at?: string;
}

export interface LyricWord {
  id?: string;
  lyric_line_id: string;
  word: string;
  start_ms: number;
  end_ms: number;
}
