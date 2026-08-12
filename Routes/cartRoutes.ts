import express from "express";
import { AddtoCart, decCart, getCart, incCart, removeCart } from "../controller/CartController";
import { verifyUser } from "../middlewere/userMiddlewere";

const routes = express.Router()

routes.post("/add-to-cart",verifyUser as any,AddtoCart as any)
routes.get("/get",verifyUser as any,getCart as any)
routes.patch("/dec/:id",verifyUser as any,decCart as any)

routes.patch("/inc/:id",verifyUser as any,incCart as any)
routes.delete("/delete/:id",verifyUser as any,removeCart as any)



export default routes


