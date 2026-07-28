import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const AnswerSchema = new Schema(
  {
    questionId: {
      type: Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    optionId: { type: String, required: true },
    answeredAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false }
);

const SessionSchema = new Schema({
  candidateId: {
    type: Schema.Types.ObjectId,
    ref: "Candidate",
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["in_progress", "completed"],
    default: "in_progress",
  },
  answers: { type: [AnswerSchema], default: [] },
  startedAt: { type: Date, required: true, default: Date.now },
  completedAt: { type: Date },
});

SessionSchema.index({ candidateId: 1 });

export type SessionDocument = InferSchemaType<typeof SessionSchema>;

export const Session =
  (mongoose.models.Session as Model<SessionDocument>) ??
  mongoose.model<SessionDocument>("Session", SessionSchema);
