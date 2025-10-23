import { create } from "zustand";
import { Accessory, CarModel } from "@/types";

export interface ConfigState {
  selectedCar?: CarModel;
  paintColor?: string;
  wheelOption?: string;
  aeroOption?: string;
  interiorOption?: string;
  wrapOption?: string;
  accessories: Accessory[];
  appliedAccessories: string[];
  setCar: (car: CarModel) => void;
  setPaintColor: (color: string) => void;
  setWheelOption: (option: string) => void;
  setAeroOption: (option: string) => void;
  setInteriorOption: (option: string) => void;
  setWrapOption: (option?: string) => void;
  setAccessories: (items: Accessory[]) => void;
  toggleAccessory: (id: string) => void;
  reset: () => void;
}

const initialState = {
  accessories: [],
  appliedAccessories: [],
};

export const useConfiguratorStore = create<ConfigState>((set) => ({
  ...initialState,
  setCar: (car) =>
    set(() => ({
      selectedCar: car,
      paintColor: car.defaultColors?.[0],
      wheelOption: car.modificationCategories
        ?.find((item) => item.category.toLowerCase().includes("wheel"))
        ?.options?.[0],
      aeroOption: car.modificationCategories
        ?.find((item) => item.category.toLowerCase().includes("spoiler") || item.category.toLowerCase().includes("aero"))
        ?.options?.[0],
      interiorOption: car.modificationCategories
        ?.find((item) => item.category.toLowerCase().includes("interior"))
        ?.options?.[0],
      wrapOption: undefined,
      appliedAccessories: [],
    })),
  setPaintColor: (color) => set({ paintColor: color }),
  setWheelOption: (option) => set({ wheelOption: option }),
  setAeroOption: (option) => set({ aeroOption: option }),
  setInteriorOption: (option) => set({ interiorOption: option }),
  setWrapOption: (option) => set({ wrapOption: option }),
  setAccessories: (items) => set({ accessories: items }),
  toggleAccessory: (id) =>
    set((state) => {
      const exists = state.appliedAccessories.includes(id);
      return {
        appliedAccessories: exists
          ? state.appliedAccessories.filter((item) => item !== id)
          : [...state.appliedAccessories, id],
      };
    }),
  reset: () => set({ ...initialState, selectedCar: undefined }),
}));
