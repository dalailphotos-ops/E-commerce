import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose, { Document, Model } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface AdminSession {
  authenticated: boolean;
  role: "admin" | "superadmin" | null;
  email: string | null;
}

/**
 * Verifies the HTTP-only `admin_token` cookie issued by `/api/admin/login`.
 */
export function verifyAdminSession(): AdminSession {
  const token = cookies().get("admin_token");
  if (!token || !token.value) {
    return { authenticated: false, role: null, email: null };
  }

  const expectedAdminEmail = (
    process.env.ADMIN_EMAIL || "admin@assonclothing.com"
  )
    .trim()
    .toLowerCase();
  const expectedSuperEmail = (
    process.env.SUPERADMIN_EMAIL || "superadmin@assonclothing.com"
  )
    .trim()
    .toLowerCase();

  try {
    const decoded = Buffer.from(token.value, "base64").toString("utf-8");
    if (decoded.startsWith("{")) {
      const data = JSON.parse(decoded);
      const tokenEmail = String(data.email || "").trim().toLowerCase();
      const isKnownEmail =
        tokenEmail === expectedAdminEmail || tokenEmail === expectedSuperEmail;

      if (!isKnownEmail) {
        return { authenticated: false, role: null, email: null };
      }

      if (
        typeof data.timestamp === "number" &&
        Date.now() - data.timestamp > SESSION_MAX_AGE_MS
      ) {
        return { authenticated: false, role: null, email: null };
      }

      const role =
        data.role === "superadmin" || tokenEmail === expectedSuperEmail
          ? "superadmin"
          : "admin";

      return {
        authenticated: true,
        role,
        email: data.email || expectedAdminEmail,
      };
    }

    // Legacy token format fallback
    const [legacyEmail] = decoded.split(":");
    const cleanLegacy = String(legacyEmail || "").trim().toLowerCase();
    if (
      cleanLegacy !== expectedAdminEmail &&
      cleanLegacy !== expectedSuperEmail
    ) {
      return { authenticated: false, role: null, email: null };
    }

    return {
      authenticated: true,
      role: cleanLegacy === expectedSuperEmail ? "superadmin" : "admin",
      email: legacyEmail,
    };
  } catch {
    return { authenticated: false, role: null, email: null };
  }
}

export async function parseDeleteRequest(req: NextRequest): Promise<{
  id: string;
  ids: string[];
  deleteAll: boolean;
}> {
  const { searchParams } = new URL(req.url);
  let id = (searchParams.get("id") || "").trim();
  let deleteAll = searchParams.get("deleteAll") === "true";
  let ids: string[] = [];

  try {
    const rawBody = await req.text();
    if (rawBody) {
      const body = JSON.parse(rawBody);
      if (typeof body.id === "string" && !id) id = body.id.trim();
      if (Array.isArray(body.ids)) {
        ids = body.ids
          .map((item: unknown) => String(item || "").trim())
          .filter(Boolean);
      }
      if (body.deleteAll === true) deleteAll = true;
    }
  } catch {
    // Ignore empty or non-JSON DELETE body when query params are used
  }

  return { id, ids, deleteAll };
}

/**
 * Shared authenticated DELETE handler for MongoDB document collections.
 */
export async function executeAdminDelete<T extends Document>(
  req: NextRequest,
  model: Model<T>,
  options?: {
    entityName?: string;
    onBeforeDeleteDocs?: (docs: T[]) => Promise<void>;
  }
): Promise<NextResponse> {
  const session = verifyAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized: admin login required" },
      { status: 401 }
    );
  }

  try {
    await connectToDatabase();
    const { id, ids, deleteAll } = await parseDeleteRequest(req);

    if (deleteAll) {
      if (options?.onBeforeDeleteDocs) {
        const docs = await model.find({});
        if (docs.length > 0) await options.onBeforeDeleteDocs(docs);
      }
      const res = await model.deleteMany({});
      return NextResponse.json({
        success: true,
        deletedCount: res.deletedCount || 0,
      });
    }

    if (ids.length > 0) {
      const validIds = ids.filter((item) =>
        mongoose.Types.ObjectId.isValid(item)
      );
      if (validIds.length === 0) {
        return NextResponse.json(
          { error: "No valid record IDs provided" },
          { status: 400 }
        );
      }
      if (options?.onBeforeDeleteDocs) {
        const docs = await model.find({ _id: { $in: validIds } });
        if (docs.length > 0) await options.onBeforeDeleteDocs(docs);
      }
      const res = await model.deleteMany({ _id: { $in: validIds } });
      return NextResponse.json({
        success: true,
        deletedCount: res.deletedCount || 0,
      });
    }

    if (!id) {
      return NextResponse.json(
        { error: "Missing record id" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid record ID format" },
        { status: 400 }
      );
    }

    const doc = await model.findById(id);
    if (!doc) {
      return NextResponse.json(
        { error: `${options?.entityName || "Record"} not found` },
        { status: 404 }
      );
    }

    if (options?.onBeforeDeleteDocs) {
      await options.onBeforeDeleteDocs([doc]);
    }

    await model.findByIdAndDelete(id);
    return NextResponse.json({
      success: true,
      deletedCount: 1,
      deletedId: id,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete record" },
      { status: 500 }
    );
  }
}
