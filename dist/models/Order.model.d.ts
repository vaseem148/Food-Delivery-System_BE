import mongoose, { Document, Types } from 'mongoose';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready_for_pickup' | 'out_for_delivery' | 'delivered' | 'cancelled';
export interface IOrderItem {
    menuItemId: Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    notes?: string;
}
export interface IOrder extends Document {
    orderNumber: string;
    customer: Types.ObjectId;
    restaurant: Types.ObjectId;
    rider?: Types.ObjectId;
    items: IOrderItem[];
    status: OrderStatus;
    subtotal: number;
    deliveryFee: number;
    tax: number;
    total: number;
    deliveryAddress: {
        street: string;
        city: string;
        postalCode: string;
        coordinates?: {
            lat: number;
            lng: number;
        };
    };
    estimatedDeliveryTime?: Date;
    actualDeliveryTime?: Date;
    paymentMethod: 'card' | 'cash' | 'wallet';
    paymentStatus: 'pending' | 'paid' | 'refunded';
    specialInstructions?: string;
    statusHistory: {
        status: OrderStatus;
        timestamp: Date;
        note?: string;
    }[];
    createdAt: Date;
    updatedAt: Date;
}
export declare const Order: mongoose.Model<IOrder, {}, {}, {}, mongoose.Document<unknown, {}, IOrder, {}, {}> & IOrder & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Order.model.d.ts.map