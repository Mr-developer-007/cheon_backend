import type { NextFunction, Request, Response } from "express";
import sharp from "sharp";
import { randomUUID } from "crypto";
import Collection from "../model/collectionModel";
import { DeleteR2Image, UploadR2Image } from "../helper/UploadImage";
import { redisClient } from "../helper/redis";
import Product from "../model/ProductModel";


const uploadCollectionImage = async (file: Express.Multer.File) => {
  const webpBuffer = await sharp(file.buffer)
    .webp({ quality: 80 })
    .toBuffer();

  const filename = `collection/${randomUUID()}.webp`;

  await UploadR2Image(filename, webpBuffer);

  return `${process.env.R2_PUBLIC_URL}/${filename}`;
};
 

const parseProducts = (product: any): string[] => {
  if (!product) return [];

  if (Array.isArray(product)) {
    return product;
  }

  if (typeof product === "string") {
    try {
      const parsed = JSON.parse(product);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      return product.split(",").map((id) => id.trim());
    }
  }

  return [];
};


export const createCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { title, des } = req.body;

    if (!title || !des) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Collection image is required",
      });
    }

    const image = await uploadCollectionImage(req.file);
    

    const collection = await Collection.create({
      title,
      des,
      image,
     
    });

    return res.status(201).json({
      success: true,
      message: "Collection created successfully",
      collection,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------
// GET ALL COLLECTIONS
// -----------------------------
export const getAllCollections = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const collections = await Collection.find()
      
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: collections.length,
      collections,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------
// GET SINGLE COLLECTION
// -----------------------------
export const getSingleCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const collectionId = req.params.id;

    const collection = await Collection.findById(collectionId).populate(
  [{
    path:"product",select:"title shortDescription thumbnail slug"  }]
    );

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    return res.status(200).json({
      success: true,
      collection,
    });
  } catch (error) {
    next(error);
  }
};


export const updateCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const collectionId = req.params.id;
    const { title, des, product, isActive } = req.body;

    const collection = await Collection.findById(collectionId);

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    if (title) collection.title = title;
    if (des) collection.des = des;

    if (typeof isActive !== "undefined") {
      collection.isActive = isActive === "true" || isActive === true;
    }

    if (product) {
      collection.product = parseProducts(product) as any;
    }

    if (req.file) {
      const newImage = await uploadCollectionImage(req.file);

     
      await DeleteR2Image(collection.image);

      collection.image = newImage;
    }

    await collection.save();

    return res.status(200).json({
      success: true,
      message: "Collection updated successfully",
      collection,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------
// DELETE COLLECTION
// -----------------------------
export const deleteCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const collectionId = req.params.id;

    const collection = await Collection.findById(collectionId);

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    await DeleteR2Image(collection.image);

    await collection.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Collection deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};


export const addProductToCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const collectionId = req.params.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }
      const product = await Product.findById(productId)
    if(!product){
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const collection = await Collection.findByIdAndUpdate(
      collectionId,
      {
        $addToSet: {
          product: productId,
        },
      },
      { new: true }
    ).populate([
      {path:"product",select:"title shortDescription thumbnail slug"}
    ]);

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

  
product.collections.push(collection._id)
await product.save()


    return res.status(200).json({
      success: true,
      message: "Product added to collection successfully",
      collection,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------
// REMOVE PRODUCT FROM COLLECTION
// -----------------------------
export const removeProductFromCollection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const collectionId = req.params.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

     const product = await Product.findById(productId)
    if(!product){
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const collection = await Collection.findByIdAndUpdate(
      collectionId,
      {
        $pull: {
          product: productId,
        },
      },
      { new: true }
    ).populate("product");

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

product.collections = product.collections?.filter((item)=>item !==collection._id);
await product.save()


    return res.status(200).json({
      success: true,
      message: "Product removed from collection successfully",
      collection,
    });
  } catch (error) {
    next(error);
  }
};

// -----------------------------
// TOGGLE COLLECTION STATUS
// -----------------------------
export const toggleCollectionStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const collectionId = req.params.id;

    const collection = await Collection.findById(collectionId);

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    collection.isActive = !collection.isActive;

    await collection.save();

    return res.status(200).json({
      success: true,
      message: "Collection status updated successfully",
      collection,
    });
  } catch (error) {
    next(error);
  }
};




export const getCollection=async(req: Request,
  res: Response,
  next: NextFunction)=>{
    try {
      const key= "collection";

      const CasheCollect = await redisClient.get(key);
      if(CasheCollect){
        return res.status(200).json({
          success:true,
          data:JSON.parse(CasheCollect)
        })
      }
   const collections = await Collection.find().sort({ createdAt: -1 });

  await redisClient.setEx(key, 60 * 60, JSON.stringify(collections));

    return res.status(200).json({
      success: true,
      fromCache: false,
      count: collections.length,
      data: collections,
    });



    } catch (error) {
      next(error)
    }

}



export const GetSingleColl = async(req: Request,res: Response,next: NextFunction)=>{
try {
  const id = req.params.id

const collection = await Collection.findById(id)
      .populate({
        path: "product",
        select:
          "title slug thumbnail shortDescription category wearType productfor variants isFeatured isBestSeller isNewArrival",
        populate: {
          path: "category",
          select: "title slug image",
        },
      })
      .lean();

       if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Collection fetched successfully",
      data: collection,
    });


} catch (error) {
  next(error)
}
}

