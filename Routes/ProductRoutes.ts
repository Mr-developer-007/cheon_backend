import express from "express";
import { multerupload } from "../helper/MulterStore";
import { CreateProduct, EditProduct, getAllProducts, getProductEdit, getProductView, handleDeletePRoduct, searchProduct } from "../controller/productController";


const routes = express.Router()


routes.post("/create",multerupload.fields([
    {
        name:"thumbnail",
        maxCount:1
    },
    {
        name:"images",
        maxCount:15
    }
]),CreateProduct)


routes.get("/get/all",getAllProducts)
routes.get("/get/view/:id",getProductView)

routes.get("/get/edit/:id",getProductEdit)

routes.put("/update/:id",multerupload.fields([
    {
        name:"newthumbnail",
        maxCount:1
    },
    {
        name:"newimages",
        maxCount:15
    }]),EditProduct)

routes.delete("/delete/:id",handleDeletePRoduct)

routes.get("/search/:search",searchProduct)



export default routes