import mongoose from "mongoose";
import { type } from "node:os";
const userSchema = new mongoose.Schema({
    username :{
type:String,
required:[true, "username required"],
unique:[true, "username must be unique"]

    },
    email:{
type:String,
required :[true, 'must required'],
unique :[true, "email must be unique"]
    }, 
    password: {
type:String, 
required:[true],
    },
   verified: {
type:Boolean,
default:false
    }

})

const userModel = mongoose.model("users", userSchema);
export default userModel;