import mongoose, { Schema, Model, models } from "mongoose";

export interface IModification {
  userId: mongoose.Types.ObjectId;
  carModelId: mongoose.Types.ObjectId;
  name: string;
  configuration: Record<string, unknown>;
  thumbnailDataUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ModificationSchema =
  models.Modification ||
  mongoose.model<IModification>(
    "Modification",
    new Schema<IModification>(
      {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        carModelId: {
          type: Schema.Types.ObjectId,
          ref: "CarModel",
          required: true,
        },
        name: { type: String, required: true },
        configuration: Schema.Types.Mixed,
        thumbnailDataUrl: String,
      },
      { timestamps: true }
    )
  );

export default ModificationSchema as Model<IModification>;
