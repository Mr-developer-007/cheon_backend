import express from "express";
import { createAddress, GetAddress } from "../controller/addressController";
import { verifyUser } from "../middlewere/userMiddlewere";
const routes = express.Router()

routes.post("/create",verifyUser as any,createAddress as any)

routes.get("/get",verifyUser as any,GetAddress as any)



export default routes
