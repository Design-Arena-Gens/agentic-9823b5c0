import mongoose, { Schema, Model, models } from "mongoose";

export interface ICarSpecification {
  horsepower: number;
  torque: number;
  drivetrain: string;
  zeroToSixty: number;
  topSpeed: number;
}

export interface ICarAsset {
  gltfUrl?: string;
  thumbnailUrl?: string;
}

export interface ICarModificationCategory {
  category: string;
  options: string[];
}

export interface ICarModel {
  isoCode: string;
  make: string;
  model: string;
  year: number;
  bodyType: string;
  specifications: ICarSpecification;
  assets: ICarAsset;
  defaultColors: string[];
  modificationCategories: ICarModificationCategory[];
  createdAt: Date;
  updatedAt: Date;
}

const CarModelSchema =
  models.CarModel ||
  mongoose.model<ICarModel>(
    "CarModel",
    new Schema<ICarModel>(
      {
        isoCode: { type: String, required: true, unique: true },
        make: { type: String, required: true },
        model: { type: String, required: true },
        year: { type: Number, required: true },
        bodyType: { type: String, required: true },
        specifications: {
          horsepower: Number,
          torque: Number,
          drivetrain: String,
          zeroToSixty: Number,
          topSpeed: Number,
        },
        assets: {
          gltfUrl: String,
          thumbnailUrl: String,
        },
        defaultColors: [String],
        modificationCategories: [
          {
            category: String,
            options: [String],
          },
        ],
      },
      { timestamps: true }
    )
  );

export default CarModelSchema as Model<ICarModel>;
