import mongoose from "mongoose";
import { DB_Name } from "../constant.js";

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_Name}`
    );
    console.log(`\n MangoDB connected !! DB HOST: ${connectionInstance}`);
  } catch (error) {
    console.log("MongoDB connection Failed:", error);
    process.exist(1);
  }
};

export default connectDB;
