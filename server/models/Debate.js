import mongoose from "mongoose";

const debateSchema = new mongoose.Schema({
  userId: String,
  topic: String,
  finalScore: Number,
  results: [{
    text: String,
    mistakes: String,
    corrected: String,
    suggestions: String,
    confidence: Number,
    speechRate: Number,  // ADDED
    pitchVar: Number,    // ADDED
    jitter: Number,      // ADDED
    fillerWords: Number, // ADDED
    grammar: Number,
    vocabulary: Number,
    relevance: Number,
    argument: Number
  }]
}, { timestamps: true });
export default mongoose.model("Debate", debateSchema);