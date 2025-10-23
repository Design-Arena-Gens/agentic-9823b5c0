"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Accessory, CarModel, Modification } from "@/types";

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then((res) => res.json());

type AdminTab = "cars" | "accessories" | "modifications";

export default function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("cars");
  const { data: carData, mutate: mutateCars } = useSWR<{ cars: CarModel[] }>(
    "/api/cars",
    fetcher
  );
  const { data: accessoryData, mutate: mutateAccessories } = useSWR<{
    accessories: Accessory[];
  }>("/api/accessories", fetcher);

  const { data: modificationData } = useSWR<{ modifications: Modification[] }>(
    "/api/modifications?scope=all",
    fetcher
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-emerald-300">Admin Control</h1>
          <p className="text-sm text-slate-400">
            Manage the ISO vehicle library, accessories catalog, and user builds.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AdminTabButton
            label="Car Models"
            active={tab === "cars"}
            onClick={() => setTab("cars")}
          />
          <AdminTabButton
            label="Accessories"
            active={tab === "accessories"}
            onClick={() => setTab("accessories")}
          />
          <AdminTabButton
            label="User Builds"
            active={tab === "modifications"}
            onClick={() => setTab("modifications")}
          />
        </div>
      </header>

      {tab === "cars" && (
        <CarAdminPanel cars={carData?.cars ?? []} onRefresh={mutateCars} />
      )}
      {tab === "accessories" && (
        <AccessoryAdminPanel
          accessories={accessoryData?.accessories ?? []}
          onRefresh={mutateAccessories}
        />
      )}
      {tab === "modifications" && (
        <ModificationAudit modifications={modificationData?.modifications ?? []} />
      )}
    </div>
  );
}

function AdminTabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
        active
          ? "bg-emerald-400 text-slate-900 shadow-lg shadow-emerald-500/30"
          : "border border-slate-700 text-slate-100 hover:border-emerald-400 hover:text-emerald-300"
      }`}
    >
      {label}
    </button>
  );
}

function CarAdminPanel({
  cars,
  onRefresh,
}: {
  cars: CarModel[];
  onRefresh: () => void;
}) {
  const [form, setForm] = useState({
    isoCode: "",
    make: "",
    model: "",
    year: new Date().getFullYear(),
    bodyType: "",
    horsepower: 0,
    torque: 0,
    drivetrain: "",
    zeroToSixty: 0,
    topSpeed: 0,
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        isoCode: form.isoCode,
        make: form.make,
        model: form.model,
        year: Number(form.year),
        bodyType: form.bodyType,
        specifications: {
          horsepower: Number(form.horsepower),
          torque: Number(form.torque),
          drivetrain: form.drivetrain,
          zeroToSixty: Number(form.zeroToSixty),
          topSpeed: Number(form.topSpeed),
        },
        defaultColors: ["#1f2937", "#ffffff", "#111827"],
        modificationCategories: [
          { category: "Paint", options: ["Classic", "Metallic", "Matte"] },
          { category: "Wheels", options: ["Standard 19\"", "Forged 20\"", "Track 21\""] },
        ],
      };
      const response = await fetch("/api/cars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Failed to create car");
      }
      toast.success("Car model added");
      onRefresh();
      setForm({
        isoCode: "",
        make: "",
        model: "",
        year: new Date().getFullYear(),
        bodyType: "",
        horsepower: 0,
        torque: 0,
        drivetrain: "",
        zeroToSixty: 0,
        topSpeed: 0,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save car");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <div className="rounded-3xl border border-slate-800 bg-slate-950/40 p-6">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
          Add ISO Car Model
        </h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          <InputField
            label="ISO Code"
            value={form.isoCode}
            onChange={(value) => setForm((state) => ({ ...state, isoCode: value }))}
          />
          <InputField
            label="Make"
            value={form.make}
            onChange={(value) => setForm((state) => ({ ...state, make: value }))}
          />
          <InputField
            label="Model"
            value={form.model}
            onChange={(value) => setForm((state) => ({ ...state, model: value }))}
          />
          <InputField
            label="Body Type"
            value={form.bodyType}
            onChange={(value) => setForm((state) => ({ ...state, bodyType: value }))}
          />
          <InputField
            label="Year"
            type="number"
            value={String(form.year)}
            onChange={(value) =>
              setForm((state) => ({ ...state, year: Number(value) }))
            }
          />
          <InputField
            label="Horsepower"
            type="number"
            value={String(form.horsepower)}
            onChange={(value) =>
              setForm((state) => ({ ...state, horsepower: Number(value) }))
            }
          />
          <InputField
            label="Torque"
            type="number"
            value={String(form.torque)}
            onChange={(value) =>
              setForm((state) => ({ ...state, torque: Number(value) }))
            }
          />
          <InputField
            label="Drivetrain"
            value={form.drivetrain}
            onChange={(value) =>
              setForm((state) => ({ ...state, drivetrain: value }))
            }
          />
          <InputField
            label="0-60 mph (s)"
            type="number"
            value={String(form.zeroToSixty)}
            onChange={(value) =>
              setForm((state) => ({ ...state, zeroToSixty: Number(value) }))
            }
          />
          <InputField
            label="Top Speed (mph)"
            type="number"
            value={String(form.topSpeed)}
            onChange={(value) =>
              setForm((state) => ({ ...state, topSpeed: Number(value) }))
            }
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-emerald-400 py-2 text-xs font-semibold text-slate-900 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-300 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add car model"}
          </button>
        </form>
      </div>
      <div className="rounded-3xl border border-slate-800 bg-slate-950/40 p-6">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
          Existing Models
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {cars.map((car) => (
            <div
              key={car._id}
              className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4"
            >
              <div className="text-sm font-semibold text-emerald-200">
                {car.make} {car.model} {car.year}
              </div>
              <div className="text-xs text-slate-400">
                {car.isoCode} · {car.bodyType.toUpperCase()}
              </div>
              <div className="mt-3 text-xs text-slate-500">
                {car.specifications.horsepower} hp · {car.specifications.zeroToSixty}s 0-60
              </div>
            </div>
          ))}
          {!cars.length && (
            <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 text-sm text-slate-500">
              No car models available. Seed data should populate automatically.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AccessoryAdminPanel({
  accessories,
  onRefresh,
}: {
  accessories: Accessory[];
  onRefresh: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    category: "wheels",
    description: "",
    compatibleBodyTypes: "sedan,sports",
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        description: form.description,
        compatibleBodyTypes: form.compatibleBodyTypes
          .split(",")
          .map((item) => item.trim()),
      };
      const response = await fetch("/api/accessories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Failed to create accessory");
      }
      toast.success("Accessory added");
      onRefresh();
      setForm({
        name: "",
        category: "wheels",
        description: "",
        compatibleBodyTypes: "sedan,sports",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save accessory"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <div className="rounded-3xl border border-slate-800 bg-slate-950/40 p-6">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
          Add Accessory
        </h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          <InputField
            label="Name"
            value={form.name}
            onChange={(value) => setForm((state) => ({ ...state, name: value }))}
          />
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Category
            </label>
            <select
              value={form.category}
              onChange={(event) =>
                setForm((state) => ({ ...state, category: event.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
            >
              {[
                "wheels",
                "spoiler",
                "exhaust",
                "bumper",
                "headlights",
                "interior",
                "wrap",
                "sticker",
                "other",
              ].map((option) => (
                <option key={option} value={option}>
                  {option.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <InputField
            label="Description"
            value={form.description}
            onChange={(value) =>
              setForm((state) => ({ ...state, description: value }))
            }
          />
          <InputField
            label="Compatible Body Types (comma separated)"
            value={form.compatibleBodyTypes}
            onChange={(value) =>
              setForm((state) => ({ ...state, compatibleBodyTypes: value }))
            }
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-emerald-400 py-2 text-xs font-semibold text-slate-900 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-300 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add accessory"}
          </button>
        </form>
      </div>
      <div className="rounded-3xl border border-slate-800 bg-slate-950/40 p-6">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
          Catalog
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {accessories.map((accessory) => (
            <div
              key={accessory._id}
              className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4"
            >
              <div className="text-sm font-semibold text-emerald-200">
                {accessory.name}
              </div>
              <div className="text-xs text-slate-400">
                {accessory.category.toUpperCase()}
              </div>
              <p className="mt-2 text-xs text-slate-500">{accessory.description}</p>
              <div className="mt-2 text-[11px] text-slate-500">
                Compatible: {accessory.compatibleBodyTypes.join(", ")}
              </div>
            </div>
          ))}
          {!accessories.length && (
            <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 text-sm text-slate-500">
              No accessories registered. Seed data adds starter items.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ModificationAudit({ modifications }: { modifications: Modification[] }) {
  const grouped = useMemo(() => {
    return modifications.reduce((acc, mod) => {
      const key = mod.carModelId.isoCode;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(mod);
      return acc;
    }, {} as Record<string, Modification[]>);
  }, [modifications]);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/40 p-6">
      <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
        Audit Trail
      </h3>
      <div className="mt-6 space-y-6">
        {Object.entries(grouped).map(([isoCode, mods]) => (
          <div key={isoCode}>
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              {isoCode}
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {mods.map((mod) => (
                <div
                  key={mod._id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-300"
                >
                  <div className="text-sm font-semibold text-emerald-200">
                    {mod.name}
                  </div>
                  <div className="mt-2 text-[11px] uppercase tracking-widest text-slate-500">
                    {mod.carModelId.make} {mod.carModelId.model}
                  </div>
                  <pre className="mt-3 max-h-40 overflow-y-auto rounded-xl bg-slate-900/60 p-3 text-[10px] text-slate-400">
                    {JSON.stringify(mod.configuration, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        ))}
        {!modifications.length && (
          <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-sm text-slate-500">
            No user builds saved yet.
          </div>
        )}
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
      />
    </div>
  );
}
