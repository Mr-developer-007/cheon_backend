import mongoose, { Model, Schema } from "mongoose";
import { Types } from "mongoose";
import { Document } from "mongoose";



export interface ICart extends Document {
  product: Types.ObjectId;
  user: Types.ObjectId;
  variantId: Types.ObjectId;
  quantity: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

const cartSchema = new Schema<ICart>({


    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"product",
          required: true,

    },
     user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    variantId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
   quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity cannot be less than 1"],
      default: 1,
    },

    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },



},{ timestamps:true })



cartSchema.index(
  {
    user: 1,
    product: 1,
    variantId: 1,
  },
  {
    unique: true,
  }
);

const Cart: Model<ICart> =
  mongoose.models.Cart ||
  mongoose.model<ICart>("Cart", cartSchema);

export default Cart;




