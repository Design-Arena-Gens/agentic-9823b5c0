import { NextResponse } from "next/server";
import { z } from "zod";
import CarModel, { type ICarModel } from "@/models/CarModel";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { Types } from "mongoose";

const CarSchema = z.object({
  isoCode: z.string(),
  make: z.string(),
  model: z.string(),
  year: z.number(),
  bodyType: z.string(),
  specifications: z.object({
    horsepower: z.number(),
    torque: z.number(),
    drivetrain: z.string(),
    zeroToSixty: z.number(),
    topSpeed: z.number(),
  }),
  assets: z
    .object({
      gltfUrl: z.string().optional(),
      thumbnailUrl: z.string().optional(),
    })
    .optional(),
  defaultColors: z.array(z.string()),
  modificationCategories: z
    .array(
      z.object({
        category: z.string(),
        options: z.array(z.string()),
      })
    )
    .optional(),
});

export async function GET() {
  await connectToDatabase();
  const cars = await CarModel.find().sort({ make: 1, model: 1 }).lean();
  return NextResponse.json({
    cars: cars.map((car) => serializeCar(car as unknown as CarDoc)),
  });
}

export async function POST(request: Request) {
  const user = await requireUser("admin");
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = CarSchema.parse(body);
    await connectToDatabase();
    const existing = await CarModel.findOne({ isoCode: data.isoCode });
    if (existing) {
      return NextResponse.json(
        { error: "ISO code already exists" },
        { status: 400 }
      );
    }
    const car = await CarModel.create(data);
    return NextResponse.json({
      car: serializeCar(car.toObject() as unknown as CarDoc),
    });
  } catch (error) {
    console.error("Failed to create car model", error);
    return NextResponse.json(
      { error: "Failed to create car model" },
      { status: 500 }
    );
  }
}

type CarDoc = ICarModel & {
  _id: Types.ObjectId;
  [key: string]: unknown;
};

function serializeCar(car: CarDoc) {
  return {
    ...car,
    _id: car._id.toString(),
  };
}
