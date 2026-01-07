import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import Product from "@/models/product.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await connectDb();

    // 🔐 AUTH
    const session = await auth();
    if (!session?.user?.email) {
      console.log("❌ AUTH FAILED");
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId, quantity = 1 } = await req.json();

    console.log("🟡 REQ BODY:", { productId, quantity });

    if (!productId || quantity <= 0) {
      console.log("❌ INVALID REQUEST DATA");
      return NextResponse.json(
        { message: "Invalid request data" },
        { status: 400 }
      );
    }

    // 👤 USER
    const user = await User.findOne({ email: session.user.email });
    console.log("🟡 USER:", user?._id);

    if (!user) {
      console.log("❌ USER NOT FOUND");
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    if (!user.cart) {
      user.cart = [];
    }

    // 📦 PRODUCT
    const product = await Product.findById(productId);
    if (!product) {
      console.log("❌ PRODUCT NOT FOUND");
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    console.log("🟡 PRODUCT:", {
      stock: product.stock,
      isActive: product.isActive,
      verificationStatus: product.verificationStatus,
    });

    // ✅ PRODUCT STATUS CHECK
    if (!product.isActive || product.verificationStatus !== "approved") {
      console.log("❌ PRODUCT NOT ACTIVE / NOT APPROVED");
      return NextResponse.json(
        { message: "Product not available" },
        { status: 400 }
      );
    }

    // 🔥 STOCK CHECK
    if (!product.stock || product.stock <= 0) {
      console.log("❌ OUT OF STOCK");
      return NextResponse.json(
        { message: "Product out of stock" },
        { status: 400 }
      );
    }

    if (product.stock < quantity) {
      console.log("❌ INSUFFICIENT STOCK");
      return NextResponse.json(
        { message: "Not enough stock available" },
        { status: 400 }
      );
    }

    // 🛒 CHECK EXISTING ITEM
    const existingItem = user.cart.find(
      (item: any) => item.product?.toString() === productId.toString()
    );

    if (existingItem) {
      existingItem.quantity += quantity;
      console.log("🟢 UPDATED CART ITEM");
    } else {
      user.cart.push({
        product: product._id,
        quantity,
      });
      console.log("🟢 ADDED NEW ITEM TO CART");
    }

    await user.save();

    console.log("✅ CART SAVED SUCCESSFULLY");

    return NextResponse.json(
      {
        message: "Product added to cart ✅",
        cart: user.cart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("🔥 ADD TO CART ERROR:", error);
    return NextResponse.json(
      { message: "Add to cart failed" },
      { status: 500 }
    );
  }
}
