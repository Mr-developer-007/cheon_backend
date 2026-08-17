import type { NextFunction, Request, Response } from "express";
import User from "../model/userModel";
import { sendOTP } from "../helper/sendOtp";
import { redisClient } from "../helper/redis";
import  bcript from "bcryptjs"
import jwt from "jsonwebtoken"
import { OAuth2Client } from "google-auth-library";
import Order from "../model/OrderModel";


 export const CreateUserbyEmail = async(req:Request,res:Response,next:NextFunction)=>{
try {
    const {email} = req.body;
    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

 const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }





    const user = await User.findOne({email});
    if(user){
         return res.status(409).json({
        success: false,
        message: "An account already exists with this email",
      });
    }

    const otp = Math.floor(10000 + Math.random() * 90000);
  const emailResult = await sendOTP(normalizedEmail,otp)

   if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: "Unable to send verification OTP",
      });
    }



 const redisKey = `signup:otp:${normalizedEmail}`;

 await redisClient.set(redisKey, otp, {
      EX: 10 * 60,
    });
     return res.status(200).json({
      success: true,
      message: "Verification OTP sent successfully",
      email: normalizedEmail,
    });

} catch (error) {
    next(error);
}

}

export const verifyOtp= async(req:Request,res:Response,next:NextFunction)=>{
try { 
    const {email,otp,password}=req.body;

      if (!email || !otp || !password) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and password are required",
      });
    }

    if(password.lenght <6 ||  password.lenght >20){
  return res.status(400).json({
        success: false,
        message: "Password must be between 6 and 20 characters",
      });
}

const existingUser = await User.findOne({
      email
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Account already exists with this email",
      });
    }

 const redisKey = `signup:otp:${email}`;
const storedOtp = await redisClient.get(redisKey)

if(!storedOtp){
    return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP",
      });
}

if(storedOtp !==String(otp).trim()){
    return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
}




const hashpasswod = await bcript.hash(password,10)

 const user= await  User.create({
    email,password:hashpasswod
})
  await redisClient.del(redisKey);




const token = await jwt.sign({id:user._id},process.env.JWT_SECRET as string,{
expiresIn:"30d"
})

res.cookie("userToken", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: "/",
});





  return res.status(201).json({
      success: true,
      message: "Account created successfully",
     
    });
    
} catch (error) {
    next(error)
}
}


export const loginUser = async(req:Request,res:Response,next:NextFunction)=>{
  try {
    const {email,password} = req.body;

      if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({
      email: normalizedEmail,
    });

    if(!user){
       return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const comparePassword = bcript.compare(password,user.password)

    if(!comparePassword){
       return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });

    }

 if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled",
      });
    }

const token = await jwt.sign({id:user._id},process.env.JWT_SECRET as string,{
expiresIn:"30d"
})

res.cookie("userToken", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: "/",
});


  return res.status(201).json({
      success: true,
      message: "Account login successfully",
     
    });

  } catch (error) {
    next(error)
  }
}



const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);



export const createUserByGoogle= async(req:Request,res:Response,next:NextFunction)=>{
  try {
    
  const { token } = req.body;

        const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

 const payload = ticket.getPayload();

const email = payload?.email;
const name = payload?.name;
let allready = await User.findOne({email});
if(!allready){
allready =  await User.create({email,name})
}
 const usertoken = jwt.sign(
      { id: allready._id },
      process.env.JWT_SECRET!,
      { expiresIn: "40d" }
    );

     res.cookie("userToken", usertoken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      maxAge: 60 * 60 * 24 * 40 * 1000,
    });

 return res.status(201).json({
      success: true,
      message: "Account login successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}



interface IRequest extends Request{
user:any
}

export const verifyus = async(req:IRequest,res:Response,next:NextFunction)=>{
try {

  const user = req.user


  return res.status(200).json({
    success:true,
    user
  })
  
} catch (error) {
  next(error)
}
}


export const getUserData= async(req:IRequest,res:Response,next:NextFunction)=>{
  try {
 const user = req.user


 const orders = await Order.find({user:user._id}).populate("address")
      .populate({
        path: "items.product",
        select: "title thumbnail price slug",
      })
      .sort({ createdAt: -1 });

 


       return res.status(200).json({
      success: true,
    
        
        orders,
        totalOrders: orders.length,
    
    });

    
  } catch (error) {
    next(error)
  }
}




