import express from "express";
import { multerupload } from "../helper/MulterStore";
import { createCategory, deleteCategory, getCategories, toggleCategoryStatus } from "../controller/categoryController";

const routes = express.Router()


routes.post("/create",multerupload.single("image"),createCategory)
routes.get("/get",getCategories)
routes.delete("/delete/:id",deleteCategory)
routes.put("/update/:id",toggleCategoryStatus)


export default routes