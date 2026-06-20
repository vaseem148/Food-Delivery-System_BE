import mongoose, { Document, Types } from 'mongoose';
export interface IMenuItem {
    _id?: Types.ObjectId;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isAvailable: boolean;
    preparationTime: number;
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
        coordinates: {
            lat: number;
            lng: number;
        };
    };
    phone: string;
    email: string;
    logo?: string;
    coverImage?: string;
    menu: IMenuItem[];
    rating: number;
    totalRatings: number;
    deliveryRadius: number;
    deliveryFee: number;
    minimumOrder: number;
    estimatedDeliveryTime: number;
    isOpen: boolean;
    openingHours: {
        day: string;
        open: string;
        close: string;
        isClosed: boolean;
    }[];
    isVerified: boolean;
    commissionRate: number;
    totalRevenue: number;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Restaurant: mongoose.Model<IRestaurant, {}, {}, {}, mongoose.Document<unknown, {}, IRestaurant, {}, {}> & IRestaurant & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Restaurant.model.d.ts.map