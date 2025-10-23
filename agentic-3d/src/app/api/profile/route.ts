import { NextResponse } from "next/server";
import { z } from "zod";
import User from "@/models/User";
import { connectToDatabase } from "@/lib/db";
import { requireUser, hashPassword } from "@/lib/auth";

const ProfileUpdateSchema = z
  .object({
    name: z.string().optional(),
    avatarUrl: z.string().optional(),
    password: z.string().min(8).optional(),
  })
  .partial();

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
  });
}

export async function PUT(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = ProfileUpdateSchema.parse(body);
    await connectToDatabase();
    if (data.password) {
      data.password = await hashPassword(data.password);
    }

    const update: Record<string, unknown> = {};
    if (data.name) update.name = data.name;
    if (data.avatarUrl) update.avatarUrl = data.avatarUrl;
    if (data.password) update.passwordHash = data.password;

    const updated = await User.findByIdAndUpdate(user._id, update, {
      new: true,
    });

    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        avatarUrl: updated.avatarUrl,
      },
    });
  } catch (error) {
    console.error("Failed to update profile", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
