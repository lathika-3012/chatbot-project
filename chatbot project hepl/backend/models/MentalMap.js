import mongoose from "mongoose";

const mentalMapSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: "Session" },
  problem: String,
  root_cause: String,
  factors: [String],
  options: [String],
  recommended_choice: String,
  action_plan: [String],
  motivation: String,
  summary: String,
  mindmap_text: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("MentalMap", mentalMapSchema);
