import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const WeightsSchema = new Schema(
  {
    frontend: { type: Number, required: true, min: 0, max: 3, default: 0 },
    backend: { type: Number, required: true, min: 0, max: 3, default: 0 },
    design: { type: Number, required: true, min: 0, max: 3, default: 0 },
  },
  { _id: false }
);

const OptionSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    weights: { type: WeightsSchema, required: true },
  },
  { _id: false }
);

const QuestionSchema = new Schema(
  {
    order: { type: Number, required: true, unique: true },
    type: {
      type: String,
      required: true,
      enum: ["scenario", "likert", "tradeoff"],
    },
    text: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    // Extends the spec's literal data model: the 15 named sub-dimensions
    // (5 per track) need somewhere to live so "trait insights" have
    // something concrete to derive from. See lib/dimensions.ts.
    dimension: { type: String, required: true, trim: true },
    options: {
      type: [OptionSchema],
      required: true,
      validate: {
        validator: function (this: { type?: string }, options: unknown[]) {
          const max = this.type === "likert" ? 5 : 4;
          return options.length >= 2 && options.length <= max;
        },
        message:
          "Scenario/tradeoff questions allow 2-4 options; likert questions allow up to 5.",
      },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type QuestionDocument = InferSchemaType<typeof QuestionSchema>;

export const Question =
  (mongoose.models.Question as Model<QuestionDocument>) ??
  mongoose.model<QuestionDocument>("Question", QuestionSchema);
