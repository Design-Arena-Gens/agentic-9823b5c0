import { NextResponse } from "next/server";
import { z } from "zod";
import Accessory, { type IAccessory } from "@/models/Accessory";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { Types } from "mongoose";

const AccessorySchema = z.object({
  name: z.string(),
  category: z.string(),
  description: z.string().optional(),
  compatibleBodyTypes: z.array(z.string()),
  imageUrl: z.string().optional(),
  attributes: z.record(z.string(), z.any()).optional(),
});

export async function GET() {
  await connectToDatabase();
  const accessories = await Accessory.find()
    .sort({ category: 1, name: 1 })
    .lean();
  return NextResponse.json({
    accessories: accessories.map((item) =>
      serializeAccessory(item as unknown as AccessoryDoc)
    ),
  });
}

export async function POST(request: Request) {
  const user = await requireUser("admin");
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = AccessorySchema.parse(body);
    await connectToDatabase();
    const accessory = await Accessory.create(data);
    return NextResponse.json({
      accessory: serializeAccessory(
        accessory.toObject() as unknown as AccessoryDoc
      ),
    });
  } catch (error) {
    console.error("Failed to create accessory", error);
    return NextResponse.json(
      { error: "Failed to create accessory" },
      { status: 500 }
    );
  }
}

type AccessoryDoc = IAccessory & {
  _id: Types.ObjectId;
  [key: string]: unknown;
};

function serializeAccessory(accessory: AccessoryDoc) {
  return {
    ...accessory,
    _id: accessory._id.toString(),
  };
}
