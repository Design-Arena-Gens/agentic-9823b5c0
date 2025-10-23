import { NextResponse } from "next/server";
import { z } from "zod";
import Accessory, { type IAccessory } from "@/models/Accessory";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { Types } from "mongoose";

const AccessoryUpdateSchema = z
  .object({
    name: z.string().optional(),
    category: z.string().optional(),
    description: z.string().optional(),
    compatibleBodyTypes: z.array(z.string()).optional(),
    imageUrl: z.string().optional(),
    attributes: z.record(z.string(), z.any()).optional(),
  })
  .partial();

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await requireUser("admin");
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const update = AccessoryUpdateSchema.parse(body);
    await connectToDatabase();
    const accessory = await Accessory.findByIdAndUpdate(id, update, {
      new: true,
    }).lean();
    if (!accessory) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      accessory: serialize(accessory as unknown as AccessoryDoc),
    });
  } catch (error) {
    console.error("Failed to update accessory", error);
    return NextResponse.json(
      { error: "Failed to update accessory" },
      { status: 500 }
    );
  }
}

type AccessoryDoc = IAccessory & {
  _id: Types.ObjectId;
  [key: string]: unknown;
};

function serialize(accessory: AccessoryDoc) {
  return {
    ...accessory,
    _id: accessory._id.toString(),
  };
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await requireUser("admin");
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  await Accessory.findByIdAndDelete(id);
  return NextResponse.json({ message: "Deleted" });
}
