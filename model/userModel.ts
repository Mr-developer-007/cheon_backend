import { Document, model } from "mongoose";
import { Schema } from "mongoose";


interface IUser extends Document{
   name:string;
   email:string; 
   password :  string;
   isActive:Boolean;
   cart:Number;
}



const userSchema = new Schema<IUser>({
     name: {
      type: String,
     
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },


     password: {
      type: String,
      minlength: 6,
    },
     isActive: {
      type: Boolean,
      default: true,
    },
    cart:{
        type:Number,
        default:0
    }
},{
    timestamps:true
})

const User = model<IUser>("user",userSchema);

export default User;




