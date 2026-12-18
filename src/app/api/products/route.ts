import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import { REVERSE_ENGINEERED_PRODUCTS } from "@/lib/constants";
import { parseDeleteRequest, verifyAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    // Try MongoDB
    try {
      await connectToDatabase();
      if (slug) {
        const item = await Product.findOne({ slug });
        if (item) return NextResponse.json(item);
      } else {
        const items = await Product.find().sort({ basePrice: -1 });
        if (items && items.length > 0) return NextResponse.json(items);
      }
    } catch (dbErr) {
      console.warn("MongoDB not reachable, using in-memory dataset:", dbErr);
    }

    // Fallback to our reverse-engineered dataset
    if (slug) {
      const match = REVERSE_ENGINEERED_PRODUCTS.find((p) => p.slug === slug);
      if (match) return NextResponse.json(match);
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(REVERSE_ENGINEERED_PRODUCTS);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const product = await Product.create(body);
    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = verifyAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized: admin login required" },
      { status: 401 }
    );
  }

  try {
    await connectToDatabase();
    const body = await req.json();
    const filter = body.id ? { id: body.id } : body.slug ? { slug: body.slug } : null;
    if (!filter) {
      return NextResponse.json({ error: "Missing product id or slug" }, { status: 400 });
    }
    const updated = await Product.findOneAndUpdate(filter, { $set: body }, { new: true, upsert: true });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = verifyAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Unauthorized: admin login required" },
      { status: 401 }
    );
  }

  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const slugParam = (searchParams.get("slug") || "").trim();
    const { id, ids, deleteAll } = await parseDeleteRequest(req);
    const targetId = id || slugParam;

    if (deleteAll) {
      const res = await Product.deleteMany({});
      return NextResponse.json({
        success: true,
        deletedCount: res.deletedCount || 0,
      });
    }

    if (ids.length > 0) {
      const objectIds = ids.filter((item) => mongoose.Types.ObjectId.isValid(item));
      const res = await Product.deleteMany({
        $or: [
          { id: { $in: ids } },
          { slug: { $in: ids } },
          ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
        ],
      });
      return NextResponse.json({
        success: true,
        deletedCount: res.deletedCount || 0,
      });
    }

    if (!targetId) {
      return NextResponse.json(
        { error: "Missing product id or slug" },
        { status: 400 }
      );
    }

    const res = await Product.deleteMany({
      $or: [
        { id: targetId },
        { slug: targetId },
        ...(mongoose.Types.ObjectId.isValid(targetId)
          ? [{ _id: targetId }]
          : []),
      ],
    });

    return NextResponse.json({
      success: true,
      deletedCount: res.deletedCount || 0,
      deletedId: targetId,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
