import { NextResponse } from "next/server";
import { z } from "zod";
import CarModel from "@/models/CarModel";
import Accessory from "@/models/Accessory";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const RecommendationSchema = z.object({
  carModelId: z.string(),
  preferredColor: z.string().optional(),
  drivingStyle: z.enum(["daily", "track", "luxury"]).optional(),
});

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = RecommendationSchema.parse(body);
    await connectToDatabase();

    const car = await CarModel.findById(data.carModelId).lean();
    if (!car) {
      return NextResponse.json({ error: "Car not found" }, { status: 404 });
    }

    const accessories = await Accessory.find({
      compatibleBodyTypes: car.bodyType,
    }).lean();

    const recommendations = accessories.slice(0, 5).map((accessory) => ({
      accessoryId: accessory._id.toString(),
      name: accessory.name,
      category: accessory.category,
      description: accessory.description,
      rationale: buildRationale(accessory.category, car.bodyType, data),
    }));

    const colorRecommendation =
      data.preferredColor ||
      car.defaultColors?.[Math.floor(Math.random() * car.defaultColors.length)] ||
      "#1f2937";

    return NextResponse.json({
      recommendations,
      color: colorRecommendation,
    });
  } catch (error) {
    console.error("Failed to generate recommendations", error);
    return NextResponse.json(
      { error: "Failed to generate recommendations" },
      { status: 500 }
    );
  }
}

function buildRationale(
  category: string,
  bodyType: string,
  data: { drivingStyle?: "daily" | "track" | "luxury" }
) {
  if (category === "spoiler" && data.drivingStyle === "track") {
    return "Optimized for high downforce and track stability.";
  }
  if (category === "interior" && data.drivingStyle === "luxury") {
    return "Enhances cabin comfort for premium experiences.";
  }
  if (category === "wheels" && bodyType === "sedan") {
    return "Balances efficiency with a refined aesthetic.";
  }
  if (category === "exhaust") {
    return "Improves performance tone without sacrificing reliability.";
  }
  return "Popular choice among users with similar builds.";
}
