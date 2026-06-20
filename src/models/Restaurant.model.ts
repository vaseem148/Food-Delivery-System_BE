import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IMenuItem {
  _id?: Types.ObjectId;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  isAvailable: boolean;
  preparationTime: number; // minutes
  tags?: string[];
}

export interface IRestaurant extends Document {
  owner: Types.ObjectId;
  name: string;
  description?: string;
  cuisine: string[];
  address: {
    street: string;
    city: string;
    postalCode: string;
    coordinates: { lat: number; lng: number };
  };
  phone: string;
  email: string;
  logo?: string;
  coverImage?: string;
  menu: IMenuItem[];
  rating: number;
  totalRatings: number;
  deliveryRadius: number; // km
  deliveryFee: number;
  minimumOrder: number;
  estimatedDeliveryTime: number; // minutes
  isOpen: boolean;
  openingHours: {
    day: string;
    open: string;
    close: string;
    isClosed: boolean;
  }[];
  isVerified: boolean;
  commissionRate: number; // percentage
  totalRevenue: number;
  createdAt: Date;
  updatedAt: Date;
}

const RestaurantSchema = new Schema<IRestaurant>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: String,
    cuisine: [{ type: String, trim: true }],
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      coordinates: {
        lat: { type: Number, required: true, default: 0 },
        lng: { type: Number, required: true, default: 0 },
      },
    },
    phone: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    logo: String,
    coverImage: String,
    menu: [
      {
        name: { type: String, required: true },
        description: { type: String, default: '' },
        price: { type: Number, required: true, min: 0 },
        category: { type: String, required: true },
        image: String,
        isAvailable: { type: Boolean, default: true },
        preparationTime: { type: Number, default: 15 },
        tags: [String],
      },
    ],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    deliveryRadius: { type: Number, default: 5 },
    deliveryFee: { type: Number, default: 2.5 },
    minimumOrder: { type: Number, default: 10 },
    estimatedDeliveryTime: { type: Number, default: 30 },
    isOpen: { type: Boolean, default: false },
    openingHours: [
      {
        day: String,
        open: String,
        close: String,
        isClosed: { type: Boolean, default: false },
      },
    ],
    isVerified: { type: Boolean, default: false },
    commissionRate: { type: Number, default: 15 },
    totalRevenue: { type: Number, default: 0 },
  },
  { timestamps: true }
);

RestaurantSchema.index({ owner: 1 });
RestaurantSchema.index({ 'address.city': 1, isOpen: 1 });
RestaurantSchema.index({ cuisine: 1 });

export const Restaurant = mongoose.model<IRestaurant>('Restaurant', RestaurantSchema);
