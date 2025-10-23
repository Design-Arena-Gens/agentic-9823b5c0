import { NextResponse } from "next/server";
import { z } from "zod";
import User from "@/models/User";
import { connectToDatabase } from "@/lib/db";
import {
  applySessionCookie,
  createSession,
  hashPassword,
  type UserWithId,
} from "@/lib/auth";

const RegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = RegisterSchema.parse(body);
    await connectToDatabase();
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "user",
    });

    const token = await createSession(user as UserWithId);
    const response = NextResponse.json({ message: "Registered successfully" });
    applySessionCookie(response, token);

    return response;
  } catch (error) {
    console.error("Register error", error);
    return NextResponse.json(
      { error: "Failed to register user" },
      { status: 500 }
    );
  }
}
