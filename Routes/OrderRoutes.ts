
import express from "express";
import { verifyUser } from "../middlewere/userMiddlewere";
import { createOrder, verifyRazorpayPayment } from "../controller/OrderController";
const routes = express.Router();

routes.post("/create-order",verifyUser as any ,createOrder as any )
routes.post("/verify-order",verifyUser as any ,verifyRazorpayPayment as any )


export default routes;