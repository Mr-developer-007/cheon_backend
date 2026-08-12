import express from "express";
import { verifyUser } from "../middlewere/userMiddlewere";
import { ApplyCouponCode } from "../controller/CouponCodeController";
const routes = express.Router();

routes.post("/apply",verifyUser as any,ApplyCouponCode as any)


export default routes
