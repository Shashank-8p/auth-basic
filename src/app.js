import express from "express";
import healthCheckRouter from "./routes/healthcheck.routes.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";


const app = express();

app.use(cors());

app.use(cookieParser())

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.use("/api/v1/healthcheck", healthCheckRouter)
app.use("/api/v1/auth", authRouter);


export default app;


