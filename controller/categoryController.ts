import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import Category from "../model/categoryModel";
import { UploadR2Image } from "../helper/UploadImage";
import { redisClient } from "../helper/redis";
// import { DeleteR2Image } from "../helper/UploadImage"; // if you have delete helper

interface MulterFile {
  buffer: Buffer;
  mimetype?: string;
  originalname?: string;
}



const createSlug = (title: string) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const uploadCategoryImage = async (file: MulterFile) => {
  const webpBuffer = await sharp(file.buffer)
    .webp({ quality: 80 })
    .toBuffer();

  const filename = `category/${randomUUID()}.webp`;

  await UploadR2Image(filename, webpBuffer);

  return `${process.env.R2_PUBLIC_URL}/${filename}`;
};

// CREATE CATEGORY
export const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Category title is required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Category image is required",
      });
    }

    const slug = createSlug(title);

    const alreadyCategory = await Category.findOne({ slug });

    if (alreadyCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    const image = await uploadCategoryImage(req.file);

    const category = await Category.create({
      title,
      slug,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL CATEGORIES
export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await Category.find()
     
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE CATEGORY
export const getSingleCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categoryId = req.params.id;

    const category = await Category.findById(categoryId).populate("product");

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE CATEGORY
export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categoryId = req.params.id;
    const { title, isActive } = req.body;

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (title) {
      const slug = createSlug(title);

      const alreadyCategory = await Category.findOne({
        slug,
        _id: { $ne: categoryId },
      });

      if (alreadyCategory) {
        return res.status(409).json({
          success: false,
          message: "Category already exists",
        });
      }

      category.title = title;
      category.slug = slug;
    }

    if (typeof isActive !== "undefined") {
      category.isActive = isActive === "true" || isActive === true;
    }

    if (req.file) {
      const newImage = await uploadCategoryImage(req.file);

      // Optional old image delete from R2
      // const oldKey = category.image.replace(`${process.env.R2_PUBLIC_URL}/`, "");
      // await DeleteR2Image(oldKey);

      category.image = newImage;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE CATEGORY
export const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categoryId = req.params.id;

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Optional old image delete from R2
    // const oldKey = category.image.replace(`${process.env.R2_PUBLIC_URL}/`, "");
    // await DeleteR2Image(oldKey);

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// TOGGLE CATEGORY STATUS
export const toggleCategoryStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categoryId = req.params.id;

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    category.isActive = !category.isActive;

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category status updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};


export const GetCategoriesFrontend = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const key = "categories_frontend";

    const cacheCat = await redisClient.get(key);

    if (cacheCat) {
      return res.status(200).json({
        success: true,
        fromCache: true,
        data: JSON.parse(cacheCat),
      });
    }

    const cat = await Category.find({ isActive: true })
      .select("title slug image product isActive")
    
      .sort({ createdAt: -1 });

    await redisClient.set(key, JSON.stringify(cat), {
      EX: 300, // 5 minutes
    });

    return res.status(200).json({
      success: true,
      data: cat,
    });
  } catch (error) {
    next(error);
  }
};