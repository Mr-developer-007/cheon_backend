import {S3Client,PutObjectCommand,DeleteObjectCommand} from "@aws-sdk/client-s3"
import fs from "fs"
import dotenv from "dotenv"
dotenv.config()

const s3= new S3Client({

      region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

 export const UploadR2Image=async(filepath : string,fileStream  : any)=>{
      try {


          const command = new PutObjectCommand({
    Bucket: "cheon",
    Key: filepath,
    Body: fileStream,
    ContentType: "image/webp",
  });

  await s3.send(command);


      } catch (error) {
        console.log(error)
      }
}


export const DeleteR2Image = async(filepath : string)=>{
     const imageKey = filepath.split(".dev/")[1];
     await s3.send(
      new DeleteObjectCommand({
        Bucket: "cheon",
        Key: imageKey,
      })
    );
}


export const UploadR2Video= async(filepath : string,fileStream  : any)=>{
try {

   const command = new PutObjectCommand({
    Bucket: "cheon",
    Key: filepath,
    Body: fileStream,
    ContentType: "video/mp4",
    ContentDisposition: "inline",
  });

  await s3.send(command);
  
} catch (error) {
          console.log(error)

}
}
