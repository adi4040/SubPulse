import express from "express";
import cors from "cors";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

// Configure JSON body parsing
app.use(express.json());

// Configure CORS using CLIENT_ORIGIN
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.use(cors({ origin: clientOrigin }));

// Health-check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
    },
  });
});

// API routes
app.use("/api/subscriptions", subscriptionRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
