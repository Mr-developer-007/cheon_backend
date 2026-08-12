import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICollection extends Document {
  title: string;
  des: string;
  image: string;
  product: Types.ObjectId[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}



const collectionSchema = new Schema<ICollection>(
  {
    title: {
      type: String,
      required: [true, "Collection title is required"],
      trim: true,
    },

    des: {
      type: String,
      required: [true, "Collection description is required"],
      trim: true,
    },

    image: {
      type: String,
      required: [true, "Collection image is required"],
    },

    product: [
      {
        type: Schema.Types.ObjectId,
        ref: "product",
      },
    ],

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);





const Collection: Model<ICollection> =
  mongoose.models.Collection ||
  mongoose.model<ICollection>("Collection", collectionSchema);

export default Collection;