import mongoose from "mongoose";
// import { log } from "node:console";
import config from "./config.js";
// import config from ".src/config/config.js";

async function connectDb(){
    try{
    await  mongoose.connect( config.MONGO_URI);
    console.log("connect to the database");
    }catch (error){
        console.log("error connected to db" , error);
        
    }
}
export default connectDb;