import express from "express";
import morgan from 'morgan';
import authRouter from "./Routes/auth.routes.js";
// import cookieParser from "cookie-parser"
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json()); // midddleware\
app.use(morgan("dev"));
app.use(cookieParser())
app.use("/api/auth", authRouter);
export default app;



// 8XIGDC95IoGA6t6r

// mongodb+srv://tanu-123:8XIGDC95IoGA6t6r@yt-backend.578bhxx.mongodb.net/
// mongodb+srv://tanu-123:8XIGDC95IoGA6t6r@yt-backend.578bhxx.mongodb.net/

