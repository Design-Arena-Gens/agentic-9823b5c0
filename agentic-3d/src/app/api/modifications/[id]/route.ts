import { NextResponse } from "next/server";
import { z } from "zod";
import Modification, { type IModification } from "@/models/Modification";
import type { ICarModel } from "@/models/CarModel";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { Types } from "mongoose";

const ModificationUpdateSchema = z
  .object({
    name: z.string().optional(),
    configuration: z.record(z.string(), z.any()).optional(),
    thumbnailDataUrl: z.string().optional(),
  })
  .partial();

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const update = ModificationUpdateSchema.parse(body);
    await connectToDatabase();
    const modification = await Modification.findOneAndUpdate(
      { _id: id, userId: user._id },
      update,
      { new: true }
    )
      .populate("carModelId")
      .lean();
    if (!modification) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      modification: serialize(modification as unknown as ModificationDoc),
    });
  } catch (error) {
    console.error("Failed to update modification", error);
    return NextResponse.json(
      { error: "Failed to update modification" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectToDatabase();
  const modification = await Modification.findOneAndDelete({
    _id: id,
    userId: user._id,
  });
  if (!modification) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ message: "Deleted" });
}

type PopulatedCar = ICarModel & {
  _id: Types.ObjectId;
  [key: string]: unknown;
};

type ModificationDoc = IModification & {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  carModelId?: PopulatedCar | null;
  [key: string]: unknown;
};

function serialize(mod: ModificationDoc) {
  return {
    ...mod,
    _id: mod._id.toString(),
    userId: mod.userId.toString(),
    carModelId: mod.carModelId
      ? {
          ...mod.carModelId,
          _id: mod.carModelId._id.toString(),
        }
      : null,
  };
}
