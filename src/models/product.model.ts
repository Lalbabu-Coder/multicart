import mongoose from "mongoose";
import { IUser } from "./user.model";

export interface IProduct {
  _id?: mongoose.Types.ObjectId;

  title: string;
  description: string;
  price: number;

  // 🔥 FINAL STOCK FIELD (ONLY ONE SOURCE OF TRUTH)
  stock: number; // vendor enters quantity (e.g. 11)

  image1: string;
  image2: string;
  image3: string;
  image4: string;

  category: string;

  // ✅ Wearable Product
  isWearable?: boolean;
  sizes?: string[];

  // ✅ Vendor
  vendor: IUser;

  // ✅ Admin Verification
  verificationStatus?: "pending" | "approved" | "rejected";
  rejectedReason?: string;
  approvedAt?: Date;

  isActive?: boolean;

  // ✅ Policies
  replacementDays?: number;
  freeDelivery?: boolean;
  warranty?: string;
  payOnDelivery?: boolean;

  // ✅ Product Highlights
  detailsPoints?: string[];

  // ✅ Reviews
  reviews?: {
    user: IUser;
    rating: number;
    comment?: string;
    image?: string;
    createdAt?: Date;
  }[];

  createdAt?: Date;
  updatedAt?: Date;
}

const productSchema = new mongoose.Schema<IProduct>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
    },

    // 🔥 ONLY STOCK CHECK USED EVERYWHERE
    stock: {
      type: Number,
      required: true,
      min: 0,
    },

    image1: { type: String, required: true },
    image2: { type: String, required: true },
    image3: { type: String, required: true },
    image4: { type: String, required: true },

    category: {
      type: String,
      required: true,
    },

    isWearable: {
      type: Boolean,
      default: false,
    },

    sizes: {
      type: [String],
      default: [],
    },

    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    rejectedReason: {
      type: String,
    },

    approvedAt: {
      type: Date,
    },

    isActive: {
      type: Boolean,
      default: false,
    },

    // ✅ Replacement Policy
    replacementDays: {
      type: Number,
      default: 0,
    },

    // ✅ Free Delivery
    freeDelivery: {
      type: Boolean,
      default: false,
    },

    // ✅ Warranty
    warranty: {
      type: String,
      default: "No Warranty",
    },

    // ✅ Cash on Delivery
    payOnDelivery: {
      type: Boolean,
      default: false,
    },

    // ✅ Product Detail Points
    detailsPoints: {
      type: [String],
      default: [],
    },

    // ✅ Reviews
    reviews: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },

        comment: {
          type: String,
          trim: true,
        },

        image: {
          type: String,
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

const Product =
  mongoose.models.Product ||
  mongoose.model<IProduct>("Product", productSchema);

export default Product;
