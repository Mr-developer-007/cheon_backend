import express from "express";
import { getCollection, GetSingleColl } from "../controller/CollectionControler";
import { GetCategoriesFrontend } from "../controller/categoryController";
import { getBottomWereProducts, getFetursProducts, getFilterProducts, getSingleProduct, getTopWereProducts, searchProduct } from "../controller/productController";
import { ClientVideos } from "../controller/videoController";
import { getCartBuy } from "../controller/CartController";
const routes = express.Router()


routes.get("/collections",getCollection)
routes.get("/category",GetCategoriesFrontend)
routes.get("/product/fetures/:type",getFetursProducts)
routes.get("/product/collection/:id",GetSingleColl)
routes.get("/product/single/:slug",getSingleProduct)
routes.get("/product/topwere",getTopWereProducts)

routes.get("/product/bottomwere",getBottomWereProducts)
routes.get("/getbuy",getCartBuy)

routes.get("/products",getFilterProducts)
routes.get("/search/:search",searchProduct)


//videos
routes.get("/videos/random",ClientVideos)



export default routes 