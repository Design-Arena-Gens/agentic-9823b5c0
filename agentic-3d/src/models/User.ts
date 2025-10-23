import mongoose, { Schema, Model, models } from "mongoose";

export type UserRole = "user" | "admin";

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema =
  models.User ||
  mongoose.model<IUser>(
    "User",
    new Schema<IUser>(
      {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        avatarUrl: String,
      },
      { timestamps: true }
    )
  );

export default UserSchema as Model<IUser>;
