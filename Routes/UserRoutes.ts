import express from "express";
import { CreateUserbyEmail, createUserByGoogle, getUserData, loginUser, verifyOtp,verifyus } from "../controller/UserAuthController";
import { verifyUser } from "../middlewere/userMiddlewere";


const routes = express.Router();


routes.post("/auth/sendotp",CreateUserbyEmail)
routes.post("/auth/verifyotp",verifyOtp)
routes.post("/auth/login",loginUser)
routes.post("/auth/google",createUserByGoogle)
routes.get("/auth/verify",verifyUser as any,verifyus as any)

routes.get("/info",verifyUser as any,getUserData as any)

// verifyotp




export default routes;