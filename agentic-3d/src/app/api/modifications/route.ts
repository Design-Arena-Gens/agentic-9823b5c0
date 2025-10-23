import { NextResponse } from "next/server";
import { z } from "zod";
import Modification, { type IModification } from "@/models/Modification";
import type { ICarModel } from "@/models/CarModel";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { Types } from "mongoose";

const ModificationSchema = z.object({
  carModelId: z.string(),
  name: z.string(),
  configuration: z.record(z.string(), z.any()),
  thumbnailDataUrl: z.string().optional(),
});

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectToDatabase();

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  const query =
    scope === "all" && user.role === "admin"
      ? {}
      : { userId: user._id.toString() };

  const modifications = await Modification.find(query)
    .populate("carModelId")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({
    modifications: modifications.map((mod) =>
      serializeModification(mod as unknown as ModificationPopulatedDoc)
    ),
  });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const data = ModificationSchema.parse(body);
    await connectToDatabase();
    const modification = await Modification.create({
      ...data,
      userId: user._id,
    });
    const populated = await modification.populate("carModelId");
    return NextResponse.json({
      modification: serializeModification(
        populated.toObject() as unknown as ModificationPopulatedDoc
      ),
    });
  } catch (error) {
    console.error("Failed to save modification", error);
    return NextResponse.json(
      { error: "Failed to save modification" },
      { status: 500 }
    );
  }
}

type PopulatedCar = ICarModel & {
  _id: Types.ObjectId;
  [key: string]: unknown;
};

type ModificationPopulatedDoc = IModification & {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  carModelId?: PopulatedCar | null;
  [key: string]: unknown;
};

function serializeModification(mod: ModificationPopulatedDoc) {
  const car = mod.carModelId
    ? {
        ...mod.carModelId,
        _id: mod.carModelId._id.toString(),
      }
    : null;

  return {
    ...mod,
    _id: mod._id.toString(),
    userId: mod.userId?.toString() ?? mod.userId,
    carModelId: car,
    createdAt: mod.createdAt ? new Date(mod.createdAt).toISOString() : null,
    updatedAt: mod.updatedAt ? new Date(mod.updatedAt).toISOString() : null,
  };
}
