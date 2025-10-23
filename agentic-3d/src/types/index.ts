export interface CarSpecification {
  horsepower: number;
  torque: number;
  drivetrain: string;
  zeroToSixty: number;
  topSpeed: number;
}

export interface CarModificationCategory {
  category: string;
  options: string[];
}

export interface CarModel {
  _id: string;
  isoCode: string;
  make: string;
  model: string;
  year: number;
  bodyType: string;
  specifications: CarSpecification;
  assets: {
    gltfUrl?: string;
    thumbnailUrl?: string;
  };
  defaultColors: string[];
  modificationCategories: CarModificationCategory[];
}

export interface Accessory {
  _id: string;
  name: string;
  category: string;
  description: string;
  compatibleBodyTypes: string[];
  imageUrl?: string;
  attributes: Record<string, unknown>;
}

export interface Modification {
  _id: string;
  carModelId: CarModel;
  name: string;
  configuration: Record<string, unknown>;
  thumbnailDataUrl?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  avatarUrl?: string;
}
