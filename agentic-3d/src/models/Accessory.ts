import mongoose, { Schema, Model, models } from "mongoose";

export type AccessoryCategory =
  | "wheels"
  | "spoiler"
  | "exhaust"
  | "bumper"
  | "headlights"
  | "interior"
  | "wrap"
  | "sticker"
  | "other";

export interface IAccessory {
  name: string;
  category: AccessoryCategory;
  description: string;
  compatibleBodyTypes: string[];
  imageUrl?: string;
  attributes: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const AccessorySchema =
  models.Accessory ||
  mongoose.model<IAccessory>(
    "Accessory",
    new Schema<IAccessory>(
      {
        name: { type: String, required: true },
        category: {
          type: String,
          enum: [
            "wheels",
            "spoiler",
            "exhaust",
            "bumper",
            "headlights",
            "interior",
            "wrap",
            "sticker",
            "other",
          ],
          required: true,
        },
        description: String,
        compatibleBodyTypes: [String],
        imageUrl: String,
        attributes: Schema.Types.Mixed,
      },
      { timestamps: true }
    )
  );

export default AccessorySchema as Model<IAccessory>;
