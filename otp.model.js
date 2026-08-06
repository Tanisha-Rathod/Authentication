import mongoose from 'mongoose';
import { type } from 'node:os';
const otpSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true, "email is required"]
    }, 
    user:{
        type:mongoose.Schema.ObjectId,
         ref:"users",

        require:[true, "email i reqquire"],
    },
    otpHash:{
        type:String,
        require:[true,"otphassh is required" ]
    }},{
        timestamps:true
    
})


const otpModel = mongoose.model("otps", otpSchema);
export default otpModel;