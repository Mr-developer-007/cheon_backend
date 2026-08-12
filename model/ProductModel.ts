import mongoose, { Document, model, Schema, Types } from "mongoose";


interface IVariantAttributes {
  itemtype?: string;
  value?: string;
}
interface IVariants {
   sku?: string;
  attributes?: IVariantAttributes;
  stock: number;
  mrp?: number;
  basePrice: number;
  images: string[];
  isActive: boolean;
}
interface ISeo {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface IProduct extends Document{
title:string;
slug:string;
shortDescription:string;
description:string;
thumbnail:string;
images:string[];
status:boolean;
category:Types.ObjectId;
collections:Types.ObjectId[];
wearType:"top" |"bottom" |"other" ;
productfor: "male" | "female" | "both"
isFeatured:boolean;
isBestSeller:boolean;
isNewArrival:boolean;
tags:string[];
details:string[];
variants:IVariants[];
seo?:ISeo;

  features: Map<string, string>;
}

const VariantSchema = new Schema<IVariants>({
  sku: { type: String, trim: true, sparse: true },
  attributes: {
    itemtype:{
    type:String,
    },
    value:{
        type:String,
    }
  },

    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },

    mrp: {
      type: Number,
      min: [0, "MRP cannot be negative"],
    },

    basePrice: {
      type: Number,
      required: [true, "Base price is required"],
      min: [0, "Base price cannot be negative"],
    },

    images: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  
});
 
const ProductSchema = new Schema<IProduct>({
    title:{
        type: String,
      required: [true, "Product title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    slug:{
          type: String,
      required: [true, "Slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
   shortDescription: {
      type: String,
      required: [true, "Short description is required"],
      trim: true,
      maxlength: [300, "Short description cannot exceed 300 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    thumbnail:{
        type:String,
        required:true, 
    },
    
    status:{
        type:Boolean,
        default:true
    },
    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Category",
        required: [true, "Category is required"],
      index: true,

    },
    collections:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Collection" 
    }],
    wearType:{
        type:String,
        required:true,
        enum:["top","bottom","other"],
        default:"top",
        index: true,
    },
    
    features:{
        type: Map,
    
      default: {}},


    seo: {
      metaTitle: {
        type: String,
        trim: true,
        maxlength: [60, "Meta title cannot exceed 60 characters"],
      },
      metaDescription: {
        type: String,
        trim: true,
        maxlength: [160, "Meta description cannot exceed 160 characters"],
      },
      keywords: [{
        type: String,
        trim: true,
        lowercase: true,
      }],
    },


     productfor: {
      type: String,
      enum: ["male", "female", "both"],
      default: "female",
      index: true,
    },


    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
      index: true,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
      index: true,
    },
   images: {
  type: [String],
  default: [],
},

tags: {
  type: [String],
  default: [],
},

details: {
  type: [String],
  default: [],
},

    variants:[VariantSchema]









    

},{
    timestamps:true
})


const Product = model("product",ProductSchema)

export default Product

