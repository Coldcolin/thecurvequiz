import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const AllowedEmailSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      unique: true,
    },
    // Bypasses the single-use check below — used for test accounts (e.g. the
    // developer's own email) that need to start the quiz more than once.
    unlimitedUse: { type: Boolean, required: true, default: false },
    // Set the moment this email is used to create a Candidate. Non-null
    // blocks reuse, except when unlimitedUse is true.
    usedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type AllowedEmailDocument = InferSchemaType<typeof AllowedEmailSchema>;

export const AllowedEmail =
  (mongoose.models.AllowedEmail as Model<AllowedEmailDocument>) ??
  mongoose.model<AllowedEmailDocument>("AllowedEmail", AllowedEmailSchema);
