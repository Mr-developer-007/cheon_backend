
import express from "express";
import { ApplyCouponCode, CreateCouponcode, deleteCoupon, getAllCoupons } from "../controller/CouponCodeController";
import { verifyUser } from "../middlewere/userMiddlewere";
const routes = express.Router();


routes.post("/create",CreateCouponcode)
routes.get("/getall",getAllCoupons)
routes.delete('/delete/:id',deleteCoupon)




export default routes