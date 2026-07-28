import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ScoresSchema = new Schema(
  {
    frontend: { type: Number, required: true },
    backend: { type: Number, required: true },
    design: { type: Number, required: true },
  },
  { _id: false }
);

const ResultSchema = new Schema(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "Session",
      required: true,
      unique: true,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    scores: { type: ScoresSchema, required: true },
    recommendedTrack: {
      type: String,
      required: true,
      enum: ["frontend", "backend", "design"],
    },
    secondaryTrack: {
      type: String,
      enum: ["frontend", "backend", "design"],
    },
    insights: { type: [String], required: true, default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ResultSchema.index({ candidateId: 1 });
ResultSchema.index({ recommendedTrack: 1 });

export type ResultDocument = InferSchemaType<typeof ResultSchema>;

export const Result =
  (mongoose.models.Result as Model<ResultDocument>) ??
  mongoose.model<ResultDocument>("Result", ResultSchema);
