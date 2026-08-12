import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cookieparser from "cookie-parser"
import mongoose from "mongoose";
import { connectRedis } from "./helper/redis";
import { errorHandler } from "./middlewere/errorHandler";
import cors from "cors"
import CollectionRoutes from "./Routes/collectionRoutes"
import CategoryRoutes from "./Routes/CategoryRoutes"
import ProductRoutes from "./Routes/ProductRoutes"
import CouponRoutes from "./Routes/CouponCodeRoute"
import CouponCodeRoutes from "./Routes/couponRoutes"

import VideoRoutes from "./Routes/videoRoutes"





import DataRoutes from "./Routes/dataRoutes"
import userRoutes from "./Routes/UserRoutes"
import cartRoutes from "./Routes/cartRoutes"
import AddressRoutes from "./Routes/addressRoutes"
import OrderRoutes from "./Routes/OrderRoutes"




const app = express()
app.use(express.json());
app.use(cookieparser())

app.use(cors({
    origin:process.env.URLS?.split(","),

        credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],

})) 



//-------------------------?all ////////////--------------------------->


app.use("/api/v1/all",DataRoutes)




//// --------------user------------////


app.use("/api/v1/user",userRoutes)
app.use("/api/v1/cart",cartRoutes)
app.use("/api/v1/address",AddressRoutes)

app.use("/api/v1/order",OrderRoutes)
app.use("/api/v1/coupon",CouponCodeRoutes)



//------------------------->admin/////////------------------------------------->

app.use("/api/v1/admin/collection",CollectionRoutes)
app.use("/api/v1/admin/category",CategoryRoutes)
app.use("/api/v1/admin/product",ProductRoutes)
app.use("/api/v1/admin/coupon",CouponRoutes)

app.use("/api/v1/admin/video",VideoRoutes)





app.use(errorHandler)

const PORT = process.env.PORT

mongoose.connect(process.env.DB_URL as string).then(()=>{
    app.listen(PORT,()=>{
        console.log(`http://localhost:${PORT}`)
    })
    connectRedis()
})





