import type { NextFunction, Request, Response } from "express";
import Product, { IProduct } from "../model/ProductModel";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { DeleteR2Image, UploadR2Image } from "../helper/UploadImage";
import mongoose from "mongoose";
import Category from "../model/categoryModel";

import { redisClient } from "../helper/redis";

const uploadProductImage = async (file: Express.Multer.File) => {
  const webpBuffer = await sharp(file.buffer)
    .webp({ quality: 80 })
    .toBuffer();

  // don't start filename with /
  const filename = `products/${randomUUID()}.webp`;

  await UploadR2Image(filename, webpBuffer);

  return `${process.env.R2_PUBLIC_URL}/${filename}`;
};

const createSlug = (title: string) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const parseJSON = <T>(value: unknown, defaultValue: T): T => {
  try {
    if (!value) return defaultValue;
    if (typeof value === "string") return JSON.parse(value);
    return value as T;
  } catch {
    return defaultValue;
  }
};
const parseBoolean = (value: unknown, currentValue: boolean): boolean => {
  if (value === undefined || value === null) {
    return currentValue;
  }

  return value === true || value === "true";
};

export const CreateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      title,
      shortDescription,
      description,
      category,
      wearType,
      productfor,
      isFeatured,
      isBestSeller,
      isNewArrival,
    } = req.body;

    const files = req.files as {
      thumbnail?: Express.Multer.File[];
      images?: Express.Multer.File[];
    };

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Product title is required",
      });
    }

    if (!shortDescription) {
      return res.status(400).json({
        success: false,
        message: "Short description is required",
      });
    }

    if (!description) {
      return res.status(400).json({
        success: false,
        message: "Description is required",
      });
    }

    if (!files?.thumbnail?.[0]) {
      return res.status(400).json({
        success: false,
        message: "Thumbnail is required",
      });
    }

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Category is required",
      });
    }

    const variants = parseJSON(req.body.Variants, []);
    const features = parseJSON(req.body.features, {});
    const seo = parseJSON(req.body.seo, {});
    const tags = parseJSON(req.body.tags, []);
    const details = parseJSON(req.body.details, []);

    if (!Array.isArray(variants) || variants.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one variant is required",
      });
    }

    const slug = createSlug(title);

    const existingProduct = await Product.findOne({ slug });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "Product with this title already exists",
      });
    }

    const thumbnail = await uploadProductImage(files.thumbnail[0]);

    let images: string[] = [];

    if (files.images && files.images.length > 0) {
      images = await Promise.all(
        files.images.map((file) => uploadProductImage(file))
      );
    }

    const product = await Product.create({
      title,
      slug,
      shortDescription,
      description,
      thumbnail,
      images,
      category,
      wearType: wearType || "top",
      features,
      seo,
      productfor: productfor || "female",
      isFeatured: isFeatured === "true" || isFeatured === true,
      isBestSeller: isBestSeller === "true" || isBestSeller === true,
      isNewArrival: isNewArrival === "true" || isNewArrival === true,
      tags,
      details,
      variants:variants,
    });

    const mycategory = await Category.findById(category)
    if(!mycategory){
return res.json({
  success:false
})
    }
    mycategory.product.push(product._id)
    await mycategory?.save()

    return res.status(201).json({
      success: true, 
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};



export const getAllProducts= async( req: Request,res: Response,next: NextFunction)=>{
try {
  const products = await Product.find().select("title  thumbnail slug  status category wearType productfor") .populate({
        path: "category",
        select: "title slug image",
      })
      .sort({ createdAt: -1 })
      .lean();

       return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      count: products.length,
      data: products,
    });


} catch (error) {
      next(error);

}
}



export const getProductView= async( req: Request,res: Response,next: NextFunction)=>{
try {

  const {id} = req.params

  
  const product = await Product.findById(id).populate({
        path: "category",
        select: "title slug image",
      }).populate({path:"collections"})
      

       return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
     
      data: product,
    });


} catch (error) {
      next(error);

}
}



export const getProductEdit= async( req: Request,res: Response,next: NextFunction)=>{
try {

  const {id} = req.params

  
  const product = await Product.findById(id);

       return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
     
      data: product,
    });


} catch (error) {
      next(error);

}
}

export const EditProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const {
      title,
      shortDescription,
      description,
      category,
      wearType,
      productfor,
      isFeatured,
      isBestSeller,
      isNewArrival,
    } = req.body;

    const files = (req.files ?? {}) as {
      newthumbnail?: Express.Multer.File[];
      newimages?: Express.Multer.File[];
    };

    const variants = parseJSON(req.body.variants, product.variants);
  
    const features = parseJSON(req.body.features, product.features);
    const seo = parseJSON(req.body.seo, product.seo ?? {});
    const tags = parseJSON<string[]>(req.body.tags, product.tags);
    const details = parseJSON<string[]>(req.body.details, product.details);
    const deleteImages = parseJSON<string[]>(req.body.deleteImages, []);

    /*
     * Update normal product fields only when provided.
     * This prevents undefined values from replacing old data.
     */

    if (typeof title === "string" && title.trim()) {
      const newSlug = createSlug(title);

      const slugExists = await Product.exists({
        slug: newSlug,
        _id: { $ne: product._id },
      });

      if (slugExists) {
        return res.status(409).json({
          success: false,
          message: "Another product with this title already exists",
        });
      }

      product.title = title.trim();
      product.slug = newSlug;
    }

    if (shortDescription !== undefined) {
      product.shortDescription = shortDescription;
    }

    if (description !== undefined) {
      product.description = description;
    }

    if (category !== undefined) {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }

      product.category = new mongoose.Types.ObjectId(category);
    }

    if (wearType !== undefined) {
      product.wearType = wearType;
    }

    if (productfor !== undefined) {
      product.productfor = productfor;
    }

    product.isFeatured = parseBoolean(
      isFeatured,
      product.isFeatured
    );

    product.isBestSeller = parseBoolean(
      isBestSeller,
      product.isBestSeller
    );

    product.isNewArrival = parseBoolean(
      isNewArrival,
      product.isNewArrival
    );

    

    product.seo = seo;
    product.tags = tags;
    product.details = details;

    // set() works well for Map and nested schema fields
    product.set("features", features);
    product.set("variants", variants);

    /*
     * Keep R2 files that should be removed after database save.
     * Saving first prevents the product from pointing to an already-deleted file.
     */

    const filesToDelete: string[] = [];

    // Replace thumbnail
    if (files.newthumbnail?.[0]) {
      const oldThumbnail = product.thumbnail;

      const newThumbnail = await uploadProductImage(
        files.newthumbnail[0]
      );

      product.thumbnail = newThumbnail;

      if (oldThumbnail) {
        filesToDelete.push(oldThumbnail);
      }
    }

    let images: string[] = [...product.images];

    // Only delete images that actually belong to this product
    const validDeleteImages = deleteImages.filter((image) =>
      images.includes(image)
    );

    if (validDeleteImages.length > 0) {
      images = images.filter(
        (image) => !validDeleteImages.includes(image)
      );

      filesToDelete.push(...validDeleteImages);
    }

    // Upload and append new product images
    if (files.newimages?.length) {
      const newImages = await Promise.all(
        files.newimages.map((file) => uploadProductImage(file))
      );

      images = [...images, ...newImages];
    }

    product.images = images;

    await product.save();

    // Delete previous files after database update
    const deleteResults = await Promise.allSettled(
      filesToDelete.map((image) =>
        DeleteR2Image(image)
      )
    );

    const failedDeletions = deleteResults.filter(
      (result) => result.status === "rejected"
    ).length;

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
      ...(failedDeletions > 0 && {
        warning: `${failedDeletions} old image(s) could not be removed from storage`,
      }),
    });
  } catch (error) {
    next(error);
  }
};

export const handleDeletePRoduct=async(  req: Request,
  res: Response,
  next: NextFunction)=>{
try {
  const  id = req.params.id;

  const product = await Product.findById(id)

  if(!product){
     return res.status(404).json({
        success: false,
        message: "Product not found",
      });
  }
  await DeleteR2Image(product.thumbnail)

 await  Promise.allSettled(
   product.images.map((image) =>
        DeleteR2Image(image)
      )
 )
await product.deleteOne();
  return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    
    });
} catch (error) {
  next(error)
}
}


export const searchProduct = async(req: Request,
  res: Response,
  next: NextFunction)=>{
  try {
    const search = String(req.params.search || "").trim();

    if (!search) {
      return res.status(400).json({
        success: false,
        message: "Search value is required",
      });
    }

 const products = await Product.find({
      status: true,
      $or: [
        { title: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
        { shortDescription: { $regex: search, $options: "i" } },
      ],
    }).select(
        "title thumbnail shortDescription slug"
      ).limit(20)
      .lean();



return res.status(200).json({
      success: true,
    
      data: products,
    });
  } catch (error) {
    next(error)
  }
}





const allowedTypes = [
  "isFeatured",
  "isBestSeller",
  "isNewArrival",
] as const;

type FeatureType = (typeof allowedTypes)[number];

export const getFetursProducts= async(req: Request,res: Response,next: NextFunction)=>{
try {

  const type = req.params.type as string
 if (!allowedTypes.includes(type as FeatureType)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid product type. Use isFeatured, isBestSeller or isNewArrival",
      });
    }

    const key = `feature-products:${type}`;
 
 const cachedData = await redisClient.get(key);

    if (cachedData) {
      return res.status(200).json({
        success: true,
        source: "cache",
        data: JSON.parse(cachedData),
      });
    }


 const filter = {
      status: true,
      [type]: true,
    };

    const products = await Product.find(filter)
      .select(
        "title slug thumbnail shortDescription category wearType productfor variants isFeatured isBestSeller isNewArrival"
      )
      .populate({
        path: "category",
        select: "title slug image",
      })
      .sort({ createdAt: -1 })
      .lean();



  await redisClient.set(key, JSON.stringify(products), {
      EX: 300,
    });

    return res.status(200).json({
      success: true,
     
     
      data: products,
    });



} catch (error) {
  next(error)
}
}

export const getSingleProduct=async(req: Request,res: Response,next: NextFunction)=>{
  try {
     const slug = String(req.params.slug || "")
      .trim()
      .toLowerCase();
       if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Product slug is required",
      });
    }
    
 const product = await Product.findOne({
      slug,
      status: true,
    })
      .populate({
        path: "category",
        select: "title slug",
      })
      .populate({
        path: "collections",
        select: "title ",
      })
      .lean();
       if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });

  } catch (error) {
    next(error)
  }
}


export const getTopWereProducts= async(req: Request,res: Response,next: NextFunction)=>{
try {


    const key = `topwere`;
 
 const cachedData = await redisClient.get(key);

    if (cachedData) {
      return res.status(200).json({
        success: true,
        source: "cache",
        data: JSON.parse(cachedData),
      });
    }




    const products = await Product.find({wearType:"top"})
      .select(
        "title slug thumbnail shortDescription category wearType productfor variants isFeatured isBestSeller isNewArrival"
      )
      .populate({
        path: "category",
        select: "title slug image",
      })
      .sort({ createdAt: -1 })
      .lean();



  await redisClient.set(key, JSON.stringify(products), {
      EX: 300,
    });

    return res.status(200).json({
      success: true,
     
     
      data: products,
    });



} catch (error) {
  next(error)
}
}


export const getBottomWereProducts= async(req: Request,res: Response,next: NextFunction)=>{
try {


    const key = `bottomwere`;
 
 const cachedData = await redisClient.get(key);

    if (cachedData) {
      return res.status(200).json({
        success: true,
        source: "cache",
        data: JSON.parse(cachedData),
      });
    }




    const products = await Product.find({wearType:"bottom"})
      .select(
        "title slug thumbnail shortDescription category wearType productfor variants isFeatured isBestSeller isNewArrival"
      )
      .populate({
        path: "category",
        select: "title slug image",
      })
      .sort({ createdAt: -1 })
      .lean();



  await redisClient.set(key, JSON.stringify(products), {
      EX: 300,
    });

    return res.status(200).json({
      success: true,
     
     
      data: products,
    });



} catch (error) {
  next(error)
}
}

const escapeRegex = (value: string) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const parseNumber = (
  value: unknown,
  defaultValue: number
): number => {
  const number = Number(value);

  return Number.isFinite(number) ? number : defaultValue;
};

export const getFilterProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      type,
      cat,
      page = "1",
      sort,
      search,
    } = req.query;

    // -----------------------------
    // Pagination
    // -----------------------------
    const pageLimit = 16;

    const currentPage = Math.max(
      parseNumber(page, 1),
      1
    );

    const skip = (currentPage - 1) * pageLimit;

    // -----------------------------
    // Filter
    // -----------------------------
    const filter: Record<string, any> = {};

    // -----------------------------
    // Wear Type
    // -----------------------------
    if (typeof type === "string") {
      const wearType = type.trim().toLowerCase();

      if (wearType === "top-wear") {
        filter.wearType = "top";
      }

      if (wearType === "bottom-wear") {
        filter.wearType = "bottom";
      }
    }

    // -----------------------------
    // Category
    // -----------------------------
    if (typeof cat === "string" && cat.trim()) {
      const category = await Category.findOne({
        slug: cat.trim().toLowerCase(),
        status: true,
      })
        .select("_id")
        .lean();

      if (!category) {
        return res.status(200).json({
          success: true,
          message: "No products found",
          products: [],
          pagination: {
            page: currentPage,
            limit: pageLimit,
            totalProducts: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: currentPage > 1,
          },
        });
      }

      filter.category = category._id;
    }

    // -----------------------------
    // Search
    // -----------------------------
    if (typeof search === "string" && search.trim()) {
      const safeSearch = escapeRegex(search.trim());

      filter.$or = [
        {
          title: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          slug: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          shortDescription: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          tags: {
            $regex: safeSearch,
            $options: "i",
          },
        },
      ];
    }

    // -----------------------------
    // Sorting
    // -----------------------------
    let selectedSort: Record<string, 1 | -1> = {
      createdAt: -1,
    };

    switch (sort) {
      case "newest":
        selectedSort = {
          createdAt: -1,
        };
        break;

      case "oldest":
        selectedSort = {
          createdAt: 1,
        };
        break;

      case "name-asc":
        selectedSort = {
          title: 1,
        };
        break;

      case "name-desc":
        selectedSort = {
          title: -1,
        };
        break;

      default:
        selectedSort = {
          createdAt: -1,
        };
    }

    // -----------------------------
    // Fetch Products + Count
    // -----------------------------
    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .populate({
          path: "category",
          select: "name slug image",
        })
        .sort(selectedSort)
        .skip(skip)
        .limit(pageLimit)
        .lean(),

      Product.countDocuments(filter),
    ]);

    // -----------------------------
    // Pagination
    // -----------------------------
    const totalPages = Math.ceil(
      totalProducts / pageLimit
    );

    // -----------------------------
    // Response
    // -----------------------------
    return res.status(200).json({
      success: true,
      message: products.length
        ? "Products fetched successfully"
        : "No products found",

      products,

      pagination: {
        page: currentPage,
        limit: pageLimit,
        totalProducts,
        totalPages,

        hasNextPage:
          currentPage < totalPages,

        hasPreviousPage:
          currentPage > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};