import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  verifyPasscode,
} from "@/lib/admin-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { adminLoginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(400, "VALIDATION_ERROR", "A passcode is required.");
  }

  if (!verifyPasscode(parsed.data.passcode)) {
    return jsonError(401, "INVALID_PASSCODE", "Incorrect passcode.");
  }

  const response = jsonOk({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, createAdminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
