import { ADMIN_COOKIE_NAME } from "@/lib/admin-auth";
import { jsonOk } from "@/lib/api-response";

export async function POST() {
  const response = jsonOk({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return response;
}
