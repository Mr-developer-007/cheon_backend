import type { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import User from "../model/userModel";

interface AuthRequest extends Request{
    user: any
}


interface UserTokenPayload extends JwtPayload {
  id: string;
}



export const verifyUser= async(req:AuthRequest,res:Response,next:NextFunction)=>{
try {
    const token = req.cookies.userToken

     if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login to access this resource",
      });
    }

  const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as UserTokenPayload;


 if (!decoded?.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }


    const user = await User.findById(decoded.id).select(
      "-password"
    );



    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled",
      });
    }

    req.user = user;

    next();


} catch (error) {
    
    return res.status(500).json({
        success:false,
        message:error 
    })
}
}

