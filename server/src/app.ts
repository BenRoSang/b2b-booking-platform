import express, { type Application, type Request, type Response } from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/api/health", (_req: Request, res: Response) => {
  res.send("Hello World!");
});

export default app;
