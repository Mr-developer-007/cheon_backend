import  type { NextFunction, Request, Response } from "express";
import Razorpay from "razorpay";
import "dotenv/config"
import Order from "../model/OrderModel";
import crypto from "crypto";
import Cart from "../model/cartModel";
import Address from "../model/addressModel";

   const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
  
  
interface IRequest extends Request{
user:any
}


  export const createOrder= async(req:IRequest,res:Response,next:NextFunction)=>{
    try {
const {address,items,subtotal,discount,shippingCharge,grandTotal,couponCode}= req.body

const user = req.user
    if (!grandTotal || grandTotal <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    const fulladdress = await  Address.findById(address);
    if(!fulladdress){
 return res.status(400).json({
        success: false,
        message: "Invalid Address",
      });
    }

   const amountInPaise = Math.round(Number(grandTotal) * 100);
         const receipt = `receipt_${Date.now()}`;

      const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: req.user?._id?.toString() || "guest",
      },
    });

const order= await Order.create({address,items,subtotal,discount,shippingCharge,grandTotal,couponCode,user:user._id})



    order.paymentId=razorpayOrder.id

await order.save();
 return res.status(201).json({
      success: true,
      message: " order created successfully",
      key: process.env.RAZORPAY_KEY_ID,
      order: {
       id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
       
      },
       orderId: order._id,
        customerEmail: user.email,
       fulladdress

    });


        
    } catch (error) {
        next(error)
    }
  }


  export const verifyRazorpayPayment= async(req:IRequest,res:Response,next:NextFunction)=>{
    try {

         const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
      ordertype
    } = req.body;




     const userId = req.user?._id;
      if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !orderId
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification data",
      });
    }
  const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET as string
      )
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
         const isPaymentValid =
      generatedSignature === razorpay_signature;

  if (!isPaymentValid) {
      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "failed",
      });

      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

     await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "paid"})


  if(ordertype=="cart"){

  await Cart.deleteMany({user:userId})
//   await User.findByIdAndUpdate(userid,{cartCount:0})
}

//    await sendNewOrderEmail(order as any,req.user.email as string)

 return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      
    });

    } catch (error) {
        next(error)
    }
  }