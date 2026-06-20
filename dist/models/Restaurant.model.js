"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Restaurant = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const RestaurantSchema = new mongoose_1.Schema({
    owner: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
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
}, { timestamps: true });
RestaurantSchema.index({ owner: 1 });
RestaurantSchema.index({ 'address.city': 1, isOpen: 1 });
RestaurantSchema.index({ cuisine: 1 });
exports.Restaurant = mongoose_1.default.model('Restaurant', RestaurantSchema);
//# sourceMappingURL=Restaurant.model.js.map