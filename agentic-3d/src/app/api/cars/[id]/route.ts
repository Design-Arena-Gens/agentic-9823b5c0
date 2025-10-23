import { NextResponse } from "next/server";
import { z } from "zod";
import CarModel, { type ICarModel } from "@/models/CarModel";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { Types } from "mongoose";

const CarUpdateSchema = z
  .object({
    make: z.string().optional(),
    model: z.string().optional(),
    year: z.number().optional(),
    bodyType: z.string().optional(),
    specifications: z
      .object({
        horsepower: z.number().optional(),
        torque: z.number().optional(),
        drivetrain: z.string().optional(),
        zeroToSixty: z.number().optional(),
        topSpeed: z.number().optional(),
      })
      .optional(),
    assets: z
      .object({
        gltfUrl: z.string().optional(),
        thumbnailUrl: z.string().optional(),
      })
      .optional(),
    defaultColors: z.array(z.string()).optional(),
    modificationCategories: z
      .array(
        z.object({
          category: z.string(),
          options: z.array(z.string()),
        })
      )
      .optional(),
  })
  .partial();

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await connectToDatabase();
  const car = await CarModel.findById(id).lean();
  if (!car) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ car: serialize(car as unknown as CarDoc) });
}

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
    const update = CarUpdateSchema.parse(body);
    await connectToDatabase();
    const car = await CarModel.findByIdAndUpdate(id, update, {
      new: true,
    }).lean();
    if (!car) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ car: serialize(car as unknown as CarDoc) });
  } catch (error) {
    console.error("Failed to update car model", error);
    return NextResponse.json(
      { error: "Failed to update car model" },
      { status: 500 }
    );
  }
}

type CarDoc = ICarModel & {
  _id: Types.ObjectId;
  [key: string]: unknown;
};

function serialize(car: CarDoc) {
  return {
    ...car,
    _id: car._id.toString(),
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
  await CarModel.findByIdAndDelete(id);
  return NextResponse.json({ message: "Deleted" });
}
