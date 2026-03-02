import mongoose from "mongoose";

export const connectDB = () => {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    process.exit(1);
  }

  mongoose
    .connect(MONGODB_URI, {
      dbName: "chat",
    })
    .then(() => {
      console.log("Database connected successfully");
    })
    .catch((error) => {
      console.log("Database connection error:", error);
    });
};
