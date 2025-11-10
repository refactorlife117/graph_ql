import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  product: String,
  price: Number,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  }
});

export const Order = mongoose.model("Order", orderSchema);
