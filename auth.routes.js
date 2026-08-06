import {Router} from "express";
import * as authController from "../controllers/auth.controller.js";

const authRouter = Router();

//post endpoint 
authRouter.post("/register" , authController.register);
//get api/auth/get 
authRouter.get("/getme" , authController.getme);

authRouter.post("/login" , authController.login);

authRouter.get("/refresh-token" , authController.refreshToken);
authRouter.get("/logout" , authController.logout);
authRouter.get("/logout-all" , authController.loggedOutAll);






export default authRouter;