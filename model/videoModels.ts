import mongoose, { Document, model, Schema } from "mongoose";
interface IVideo extends Document{
    product:mongoose.Schema.Types.ObjectId;
    video:string;
    status:Boolean
}



const videoSchema = new Schema<IVideo>({
    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"product",
        
    },
    video:{
        type:String,
        required:true
    },
    status:{
        type:Boolean,
        default:true,
    }
},{timestamps:true})


const Video = model<IVideo>("video",videoSchema);
export default Video;