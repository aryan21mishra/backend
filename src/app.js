import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));

app.use(express.json({ limit: "20kb" })); //for form

app.use(express.urlencoded({ extended: true, limit: "19kb" })); //for url

app.use(express.static("public")); //Allows users to access files directly via URLs like

app.use(cookieParser()); //Useful for reading cookies

app.use(express.json()); //Required when receiving JSON data in requests (e.g., from a React frontend making POST requests)

app.use(express.urlencoded({ extended: true })); // Required to handle form submissions like login/signup via traditional HTML forms.

//routes import
import userRouter from "./routes/user.routes.js";

//routes declaration
app.use("/api/v1/users", userRouter);

export { app };
