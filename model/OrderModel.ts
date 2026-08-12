import mongoose, { Document, Model, Schema, Types } from "mongoose";






interface IOrderItem extends Document{
  product:Types.ObjectId;  
   variantId:Types.ObjectId;
   quantity:Number;
    price:Number;
    total:Number;
}


const OrderItemSchema= new Schema<IOrderItem>({
   product:{
    type:Schema.Types.ObjectId,
    ref:"product"
   } ,
    variantId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
     price: {
      type: Number,
      required: true,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },
}, {_id: true})


interface IOrder extends Document{
      user:Types.ObjectId;  
      address:Types.ObjectId;
      items:IOrderItem[];
subtotal:Number;
discount:Number;
shippingCharge:Number;
grandTotal:Number;
couponCode?:String;
paymentStatus:"pending" | "paid" | "failed" | "refunded";
paymentId:String;
transactionId:String;
orderStatus: "placed" | "confirmed" | "processing"| "shipped" |"out_for_delivery" |"delivered" |"cancelled" |"returned";
trackingId:String;
cancellationReason?:String;
deliveredAt :Date | null;
cancelledAt : Date | null;
}


const OrderSchema = new Schema<IOrder>({
 user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    address: {
      type: Schema.Types.ObjectId,
      ref: "Address",
      required: true,
    }, 

   items: {
      type: [OrderItemSchema],
      required: true,
    
    },

     subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
     discount: {
      type: Number,
      default: 0,
      min: 0,
    },
     shippingCharge: {
      type: Number,
      default: 0,
      min: 0,
    },
     grandTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    couponCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
     paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
      index: true,
    },
     paymentId: {
      type: String,
      trim: true,
      default: "",
    },

    transactionId: {
      type: String,
      trim: true,
      default: "",
    },
    orderStatus: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "processing",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "returned",
      ],
      default: "placed",
      index: true,
    },
     trackingId: {
      type: String,
      trim: true,
      default: "",
    },
     cancellationReason: {
      type: String,
      trim: true,
      default: "",
    },
     deliveredAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

},{ timestamps: true,})



const Order: Model<IOrder> =
  mongoose.models.Order ||
  mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
