import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { Question } from "@/lib/models/Question";
import { AllowedEmail } from "@/lib/models/AllowedEmail";
import { QUESTION_BANK } from "@/scripts/question-bank";

async function seed() {
  await connectToDatabase();

  for (const question of QUESTION_BANK) {
    await Question.findOneAndUpdate(
      { order: question.order },
      { $set: question },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const count = await Question.countDocuments();
  console.log(
    `Seeded ${QUESTION_BANK.length} questions (upsert by order). Total questions in DB: ${count}.`
  );

  // Optional: exempt a developer's own account from the single-use
  // allowlist check so it can start the quiz any number of times.
  const testingEmail = process.env.SEED_TESTING_EMAIL;
  if (testingEmail) {
    await AllowedEmail.findOneAndUpdate(
      { email: testingEmail },
      { $set: { unlimitedUse: true } },
      { upsert: true, setDefaultsOnInsert: true }
    );
    console.log(`Seeded testing email ${testingEmail} (unlimited use).`);
  }

  await mongoose.connection.close();
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
