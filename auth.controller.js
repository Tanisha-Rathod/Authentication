   
   import userModel from "../models/user.model.js";
   import crypto from "crypto";

import dotenv from "dotenv";
dotenv.config();

   // crptyo is a in build in node js for hash the passward for security we donnt store password in plan text in database
   import jwt from "jsonwebtoken";// use for creating tokens verify server its build buy this server or not
// import config from "../config/config.js";
// import sessionModel from "../models/session.model.js";
import sessionModel from "../models/session.model.js";
// import { sessionModel } from "../models/session.model.js";
import { sendEmail } from "../services/email.service.js";
import otpModdel from "../models/otp.model.js"
import { generateOtp, generateOtpEmailTemplate} from "../utills/utill.js"

    export async function  register(req,res){

    const {username, email, password} = req.body;


console.log("Body:", req.body);

const isuserAlreadyExist = await userModel.findOne({
  $or: [{ username }, { email }]
});

console.log("User found:", isuserAlreadyExist);

// 
 if(isuserAlreadyExist){
    return  res.status(409).json({message: "username or email already exist"});
 }

const hashHadPassword = crypto.createHash("sha256").update(password).digest("hex");
const user = await userModel.create({
    username,
    email,
     password : hashHadPassword
})

// response send krne se pehle email send kr rhe honge 
const otp =  generateOtp();
const html = generateOtpEmailTemplate(otp)
const otpHash= crypto.createHash("sha256").update(otp).digest("hex")
await otpModdel.create({
email,
user:user._id,
otpHash

})
await sendEmail(email, "your verification" ,`your otp code is ${otp}`, html)
// console.log("Created user:", user);

//register k time pr accesss token generate na krenge email feature me 
// const  accessToken = jwt.sign({
// id:user._id
// } , 
//  process.env.JWT_SECRET,
// {
//    expiresIn: "15min"
// })


// const  refreshToken = jwt.sign({
// id:user._id
// } , 
//  process.env.JWT_SECRET,
// {
//    expiresIn: "7d"
// })

// const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

// console.log("Register Hash:", refreshTokenHash);
// const session = await sessionModel.create({
//    user: user._id,
//    refreshTokenHash,
//    ip:req.ip,
//    userAgent : req.headers["user-agent"]

// })

// const  accessToken = jwt.sign({
// id:user._id,
// sessionId :session._id
// } , 
//  process.env.JWT_SECRET,
// {
//    expiresIn: "15m"
// })




// res.cookie("refreshToken", refreshToken, {
// httpOnly:true ,
// secure:true,
// sameSite:"strict",
// maxAge : 7 * 24 * 60 *60 *1000

// })

res.status(201).json({message:"registerd successfully", 
   user:{
      
      username : user.username,
      email : user.email,
      verified:user.verified
   },
})

   }


//login 
export async function login(req,res){
   const {email, password} = req.body;
   const user =  await userModel.findOne({email});
   if(!user){
      return res.status(400).json({message:"invalid credentials"})
   }

if(!user.verified){
   return res.status(400).json({ message: "email not verifiedd"})
}




   console.log("Password from request:", password);
   const hassehedPassword = crypto.createHash("sha256").update(password).digest("hex");

   console.log("Hashed entered password:", hassehedPassword);
// console.log("Stored password:", user.password);
console.log(user);
// console.log(user.toObject());

const isPasswordValid = hassehedPassword === user.password;

console.log("Match:", isPasswordValid);

if(!isPasswordValid){
      return res.status(400).json({message:"invalid email or password"})
   
}

const refreshToken = jwt.sign({
   id : user._id,

}, process.env.JWT_SECRET,{
   expiresIn:"7d"
})

   const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")
const session = await sessionModel. create({
   user:user._id,
   refreshTokenHash,
   ip : req.ip,
   userAgent : req.headers["user-agent"]
})

const accessToken = jwt.sign({
         id:user.id,
         sessionId : session.id

      }, process.env.JWT_SECRET, {
expiresIn:"15min"
      } )


res.cookie("refreshToken", refreshToken ,{
   httpOnly:true,
   secure:true,
   sameSite:"strict",
   maxAge:7*24*60*60*1000
})
return res.status(200).json({ message:"logged in successfully",
   user: {
username:user.username,
email : user.email,
   }, 
},accessToken )

}






   //make fun to understand wheres the req comes from
   export async function getme (req,res){
      const token = req.headers.authorization?.split(" ")[1];
      console.log(token);
      
      if(!token){
      return res.status(404).json({message:"token not found"})
      }


      //verify token if token found
      // const decoded = jet.verify(token, config.JWT_SECRET);
           const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // console.log(decoded);
      const user =  await userModel.findById(decoded.id);
      return res.status(200).json({
         message:"user fetch successfully",
         user : {
            username : user.username,
            email: user.email
         }
      })
 
   }
   export async function refreshToken(req,res){
      const refreshToken = req.cookies.refreshToken;
      if(!refreshToken){
         return res.status(401).json({message:" refreshtoken not found"})
      }

      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
//verify if token revoked false or true
const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
const session = await sessionModel.findOne({
   refreshTokenHash,
   revoked:false
})
 if(!session){
   return res.status(401).json({message:"invalid session"})
 }




      const accessToken = jwt.sign({
         id:decoded.id,

      }, process.env.JWT_SECRET, {
expiresIn:"15min"
      } )

//for adding some extra layer of seurity  we also generate refresh token
const newrefreshToken = jwt.sign(
   {
   id:decoded.id
}, process.env.JWT_SECRET ,{
   expiresIn :"7d"
} 
)


const newrefreshTokenHash = crypto.createHash("sha256").update(newrefreshToken).digest("hex");
session.refreshTokenHash = newrefreshTokenHash;
 await session.save();










res.cookie("refreshToken", newrefreshToken ,{
   httpOnly:true,
   secure:true,
   sameSite:"strict",
   maxAge:7*24*60*60*1000
})



res.status(200).json({message:"successfully refresh",
   accessToken}
)
   }

   //logout fun
   export  async function logout(req,res){
      console.log(req.cookies);
console.log(req.cookies.refreshToken);
      const refreshToken = req.cookies.refreshToken;
      if(!refreshToken){
         return res.status(400).json({message:"refreshToken not found"})
      }

      //convert into hash 
const refreshTokenHash =crypto.createHash("sha256").update(refreshToken).digest("hex");
const session = await sessionModel.findOne({
   refreshTokenHash,
   revoked:false
})
///////
console.log("Session Found:", session);

if(!session){
   return res.status(400).json({message:"invalid refresh token "})
}

session.revoked = true,
await session.save();

res.clearCookie("refreshToken");
res.status(200).json({ message:"logged out successfully"})

   }

   //logout all
   export async function loggedOutAll(req,res){
      const refreshToken = req.cookies.refreshToken;
      if(!refreshToken){
         return res.status(401).json({message:"refreshtoken not found"})

         const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
         await sessionModel.updateMany({
            user: decoded._id,
            revoked:false
         }, 
         {
            revoked:true
         }
      )
      }


      res.clearCookie("refreshToken");
      return res.status(201).json({message:"logout all successfully"});

   }

//    export async function verifyEmail(req,res){
//       const {otp, email} = req.body;
//       const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
//       const otpDoc = await otpModdel.findOne({
//          email,
//          otpHash
//       })
//       if(!otpDoc){
//          return resolveSoa.statuss(400).json({message:"invalidd otp"})
//       }
//       const usser = await userModel.findByIdAndUpdate(otpDoc.user,{
//          verified:true
//       })

//       await otpModdel.deleteMany({
//           usser: otpDoc.user
//       })

// return res.status(200).json({message:"verified succesfully",
//    user:{
//       username:user.username,
//       email:user.email,
//       verified:user.verified
//    }
// })


//    }

export async function verifyEmail(req, res) {
  const { otp, email } = req.body;

  const otpHash = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  const otpDoc = await otpModdel.findOne({
    email,
    otpHash,
  });

  if (!otpDoc) {
    return res.status(400).json({
      message: "Invalid OTP",
    });
  }

  const user = await userModel.findByIdAndUpdate(
    otpDoc.user,
    { verified: true },
    { new: true }
  );

  await otpModdel.deleteMany({
    user: otpDoc.user,
  });

  return res.status(200).json({
    message: "Verified successfully",
    user: {
      username: user.username,
      email: user.email,
      verified: user.verified,
    },
  });
}