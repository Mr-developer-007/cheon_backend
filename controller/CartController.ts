import type { NextFunction, Request, Response } from "express";
import Cart from "../model/cartModel";
import mongoose from "mongoose";
import Product from "../model/ProductModel";
import User from "../model/userModel";
interface IRequest extends Request{
user:any
}

export const AddtoCart= async(req:IRequest,res:Response,next:NextFunction)=>{
    try {
      const { product: productId, variantId, quantity = 1 } = req.body;
    const userId = req.user?._id;

    const cartQuantity = Number(quantity);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please login to add products to cart.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !mongoose.Types.ObjectId.isValid(variantId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product or variant ID.",
      });
    }

    if (
      !Number.isInteger(cartQuantity) ||
      cartQuantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1.",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const variant = product.variants?.find(
      (item: any) =>
        item._id.toString() === variantId.toString()
    );

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
    }

    if (!variant.isActive) {
      return res.status(400).json({
        success: false,
        message: "This product variant is currently unavailable.",
      });
    }

    const variantStock = Number(variant.stock || 0);

    if (variantStock < cartQuantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${variantStock} item(s) available in stock.`,
      });
    }

   
    const sellingPrice = Number(variant.mrp);

    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product price.",
      });
    }

    const existingCartItem = await Cart.findOne({
      product: productId,
      user: userId,
      variantId,
    });

    if (existingCartItem) {
      const updatedQuantity =
        existingCartItem.quantity + cartQuantity;

      if (updatedQuantity > variantStock) {
        return res.status(400).json({
          success: false,
          message: `You can only add ${variantStock} item(s) of this variant.`,
        });
      }

      existingCartItem.quantity = updatedQuantity;
      existingCartItem.price = sellingPrice;

      await existingCartItem.save();

      return res.status(200).json({
        success: true,
        message: "Cart quantity updated successfully.",
        cart: existingCartItem,
      });
    }

    const newCartItem = await Cart.create({
      product: productId,
      user: userId,
      variantId,
      quantity: cartQuantity,
      price: sellingPrice,
    });

    await User.findByIdAndUpdate(userId,
      {$inc:{cart:1}}
    )

    return res.status(201).json({
      success: true,
      message: "Product added to cart successfully.",
      cart: newCartItem,
      newcart:true
    });






    } catch (error) {
        next(error)
    }
}


export const getCart = async(req:IRequest,res:Response,next:NextFunction)=>{
  try {
    const user = req.user;
if (!user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const cart = await Cart.find({ user: user._id })
      .populate({
        path: "product",
        select: "title name thumbnail wearType productfor variants slug",
      })
      .sort({ createdAt: -1 })
      .lean();


      const cartItems = cart.map((item: any) => {
      const product = item.product;

      const selectedVariant = product?.variants?.find(
        (variant: any) =>
          variant._id.toString() === item.variantId?.toString()
      );

      const price =
        selectedVariant?.mrp ||
        selectedVariant?.sellingPrice ||
        selectedVariant?.price ||
        item.price ||
        0;

      const quantity = item.quantity || 1;

      return {
        _id: item._id,
        product: {
          _id: product?._id,
          title: product?.title || product?.name,
          slug: product?.slug,
          thumbnail: product?.thumbnail,
          wearType: product?.wearType,
          productfor: product?.productfor,
        },
        variant: selectedVariant || null,
        variantId: item.variantId,
        quantity,
        price,
        total: price * quantity,
      };
    });

    const grandTotal = cartItems.reduce(
      (sum: number, item: any) => sum + item.total,
      0
    );




    return res.status(200).json({
      success: true,
      message: "Cart fetched successfully",
      count: cartItems.length,
      grandTotal,
      cartItems,
    });






  } catch (error) {
    next(error)
  }
}

export const decCart = async(req:IRequest,res:Response,next:NextFunction)=>{
try {
  const {id} =req.params;
  const userId = req.user._id;
  
  const cartItem = await Cart.findOne({_id:id,user:userId})


    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }
   if (cartItem.quantity <= 1) {
      await Cart.deleteOne({
        _id: id,
        user: userId,
      });

    await User.findByIdAndUpdate(userId,
      {$inc:{cart:-1}}
    )
  return res.status(200).json({
        success: true,
        remove:true,
        message: "Cart item removed",
      });
    }
  cartItem.quantity -= 1;

    await cartItem.save();


 return res.status(200).json({
      success: true,
      message: "Cart quantity decreased",
      cartItem,
    });



} catch (error) {
  next(error)
}
}


export const incCart = async (
  req: IRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const cartItem = await Cart.findOne({
      _id: id,
      user: userId,
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    cartItem.quantity += 1;

    await cartItem.save();

    return res.status(200).json({
      success: true,
      message: "Cart quantity increased",
      cartItem,
    });
  } catch (error) {
    next(error);
  }
};
export const removeCart= async(req:IRequest,res:Response,next:NextFunction)=>{
  try {
    const {id} = req.params;
    const userId = req.user._id;

   const cart = await Cart.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }
 await User.findByIdAndUpdate(userId,
      {$inc:{cart:-1}}
    )

     return res.status(200).json({
      success: true,
      message: "Item removed from cart",
    });

  } catch (error) {
    next(error)
  }
}


export const getCartBuy = async(req:Request,res:Response,next:NextFunction)=>{
  try {
  
    const {productid,quantity,variantId} = req.query


    const product = await Product.findById(productid).select("title name thumbnail wearType productfor variants slug")
  
      
   const selectedVariant = product?.variants?.find(
        (variant: any) =>
          variant._id.toString() === variantId?.toString()
      );

      const price =  Number(selectedVariant?.mrp)
const cartItems =  {
        product: {
          _id: product?._id,
          title: product?.title,
          slug: product?.slug,
          thumbnail: product?.thumbnail,
          wearType: product?.wearType,
          productfor: product?.productfor,
        },
        variant: selectedVariant || null,
        variantId: variantId,
        quantity,
        price,
        total: price * Number(quantity),
      };



  


    return res.status(200).json({
      success: true,
      message: "Cart fetched successfully",
      grandTotal: price * Number(quantity),
      cartItems,
    });






  } catch (error) {
    next(error)
  }
}