import type { NextFunction, Request, Response } from "express";
import Address from "../model/addressModel";


interface IRequest extends Request{
    user:any
}
export  const createAddress = async(req:IRequest,res:Response,next:NextFunction)=>{
try {
    const user = req.user;
const {fullname,phone,alternatePhone,address,landmark,city,state,pincode,addressType} = req.body;
if(!fullname || !phone || !address || !city || !state || !pincode){
return res.status(304).json({
    success:false,
    message:"need all felds"
})
}

 await Address.findOneAndUpdate({user:user._id},{
    isDefault:false
 })

 const newAddress= await Address.create({
 user:user._id,fullname,phone,alternatePhone,address,landmark,city,state,pincode,addressType,isDefault:true
})


return res.status(201).json({
    success:true,
    message:"Address created",
    address:newAddress
})


} catch (error) {
   next(error) 
}

}

export const GetAddress = async(req:IRequest,res:Response,next:NextFunction)=>{
    try {
        const user = req.user
        const address = await Address.find({user:user._id})

        return res.status(200).json({
            sccess:true,
            address
        })
    } catch (error) {
        next(error)
    }
}