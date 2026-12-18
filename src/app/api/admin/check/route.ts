import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";

export async function GET() {
  const session = verifyAdminSession();
  return NextResponse.json(session);
}
