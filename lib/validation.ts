import { z } from "zod";

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, { error: "Invalid id." });

export const createCandidateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Name is required." })
    .max(200, { error: "Name is too long." }),
  email: z.email({ error: "Enter a valid email address." }).trim(),
  background: z
    .string()
    .trim()
    .max(500, { error: "Keep this under 500 characters." })
    .optional(),
});

export const createSessionSchema = z.object({
  candidateId: objectIdSchema,
});

export const allowedEmailSchema = z.email({ error: "Invalid email address." });

export const checkAllowedEmailSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }).trim(),
});

export const patchAnswerSchema = z.object({
  questionId: objectIdSchema,
  optionId: z.string().min(1, { error: "optionId is required." }),
});

export const adminLoginSchema = z.object({
  passcode: z.string().min(1, { error: "Passcode is required." }),
});
