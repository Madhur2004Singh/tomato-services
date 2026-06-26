// The purpose of this file is database configuration

import mongoose from "mongoose";

const connectDB=async()=>{
    //
    try {
        await mongoose.connect(process.env.MONGO_URI as string,{
            dbName:"Zomato_Clone",// This tells MongoDB which database to use inside the cluster.
            
            
        }
    );
        console.log("mongoDb is connected");
    } catch (error) {
        console.log(error);
        
    }
}

export default connectDB;