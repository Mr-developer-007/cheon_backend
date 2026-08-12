import type { NextFunction, Request, Response } from "express";
import { DeleteR2Image, UploadR2Video } from "../helper/UploadImage";
import { randomUUID } from "crypto";
import path from "path";
import Video from "../model/videoModels";
import { redisClient } from "../helper/redis";



const uploadVideo = async (file: Express.Multer.File) => {

  // don't start filename with /
   if (!file.mimetype.startsWith("video/")) {
    throw new Error("Uploaded file must be a video");
  }
  

  const filename = `videos/${randomUUID()}.mp4`;


  await UploadR2Video(filename, file.buffer);

  return `${process.env.R2_PUBLIC_URL}/${filename}`;
};


export const createVideo=async(req: Request,res: Response,next: NextFunction)=>{
try {

const { productid } = req.body; // Check video file 
if (!req.file) { return res.status(400).json({ success: false, message: "Video file is required", }); } 
if (!productid) { return res.status(400).json({ success: false, message: "Product ID is required", }); }


 if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Video file is required",
      });
    }
        const videoUrl = await uploadVideo(req.file);


const video = await Video.create({ product: productid, video: videoUrl, });
return res.status(201).json({ success: true, message: "Video uploaded successfully", video, });
    
} catch (error) {
    next(error);
}
}

export const getVideo = async(req: Request,res: Response,next: NextFunction)=>{
    try {
        const videos = await Video.find().populate({path:"product",select:"title thumbnail"})
        return res.status(200).json({
            success:true,
            videos
        })


    } catch (error) {
     next(error)   
    }
}

export const deleteVideo =async(req: Request,res: Response,next: NextFunction)=>{
    try {
        const id = req.params.id;
      
        const video = await Video.findById(id);
        if(!video){
          return res.status(404).json({ success: false, message: "Video not found", });
        }

        await DeleteR2Image(video.video)


await video.deleteOne(); 
return res.status(200).json({ success: true, message: "Video deleted successfully" });


    } catch (error) {
        next(error)
    }
}

export const updateStatus=async(req: Request,res: Response,next: NextFunction)=>{
    try {
        const {status} =req.body
        const id = req.params.id;
const video = await Video.findByIdAndUpdate( id, { $set: { status } }, { new: true, runValidators: true, } ).populate("product", "title thumbnail");
        if (!video) { return res.status(404).json({ success: false, message: "Video not found", }); }

return res.status(200).json({ success: true, message: status ? "Video activated successfully" : "Video deactivated successfully", video, });
        
    } catch (error) {
        next(error)
    }
}


export const ClientVideos =async(req: Request,res: Response,next: NextFunction)=>{
    try {
        const key = "clientvideos";
        const cacheVideos = await redisClient.get(key);
        if(cacheVideos){
            return res.status(200).json({
                success:true,
                videos:JSON.parse(cacheVideos)
            })
        }

const randomVideos = await Video.aggregate([ { $match: { status: true, }, }, { $sample: { size: 7, }, }, ]);
const videos = await Video.populate(randomVideos, { path: "product", select: "title slug thumbnail", });
await redisClient.set( key, JSON.stringify(videos), { EX: 300, } );


return res.status(200).json({ success: true,  videos, });

    } catch (error) {
        next(error)
    }
}

