import express from "express";
import cors from "cors";
import unknownEndpoint from "./middlewares/middleware";
import sneakersRouter from "./routes/sneakers";
import authRouter from "./routes/auth";
import userRouter from "./routes/user";
import cookieParser from "cookie-parser";

const app = express();

// enable CORS for the frontend origin
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://sneakers-l9jb.vercel.app",
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/sneakers", sneakersRouter);
app.use("/auth", authRouter);
app.use("/user", userRouter);

app.use(unknownEndpoint);

export default app;
