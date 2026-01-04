import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  name: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Session", sessionSchema);
