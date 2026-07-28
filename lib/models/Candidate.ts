import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CandidateSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    background: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

CandidateSchema.index({ email: 1 });
CandidateSchema.index({ createdAt: -1 });

export type CandidateDocument = InferSchemaType<typeof CandidateSchema>;

export const Candidate =
  (mongoose.models.Candidate as Model<CandidateDocument>) ??
  mongoose.model<CandidateDocument>("Candidate", CandidateSchema);
