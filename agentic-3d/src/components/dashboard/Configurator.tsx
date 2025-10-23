/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { HexColorPicker } from "react-colorful";
import dynamic from "next/dynamic";
import { Accessory, CarModel, Modification } from "@/types";
import { useConfiguratorStore } from "@/stores/useConfiguratorStore";
import { classNames, formatSpec } from "@/lib/utils";
import { useSession } from "@/hooks/useSession";
import { toast } from "sonner";

const CarScene = dynamic(() => import("@/components/three/CarScene"), {
  ssr: false,
});

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then((res) => res.json());

export default function Configurator() {
  const sceneContainerId = "configurator-scene";
  const {
    selectedCar,
    setCar,
    paintColor,
    setPaintColor,
    wheelOption,
    setWheelOption,
    aeroOption,
    setAeroOption,
    interiorOption,
    setInteriorOption,
    wrapOption,
    setWrapOption,
    accessories,
    setAccessories,
    appliedAccessories,
    toggleAccessory,
  } = useConfiguratorStore();

  const { user } = useSession();
  const [modifications, setModifications] = useState<Modification[]>([]);
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<string | null>(null);

  const { data: carData } = useSWR<{ cars: CarModel[] }>("/api/cars", fetcher);
  const { data: accessoryData } = useSWR<{ accessories: Accessory[] }>(
    "/api/accessories",
    fetcher
  );

  useEffect(() => {
    if (carData?.cars?.length && !selectedCar) {
      setCar(carData.cars[0]);
    }
  }, [carData, selectedCar, setCar]);

  useEffect(() => {
    if (accessoryData?.accessories) {
      setAccessories(accessoryData.accessories);
    }
  }, [accessoryData, setAccessories]);

  useEffect(() => {
    async function loadModifications() {
      const response = await fetch("/api/modifications", {
        credentials: "include",
      });
      if (response.ok) {
        const result = await response.json();
        setModifications(result.modifications);
      }
    }
    loadModifications();
  }, []);

  const currentConfig = useMemo(() => {
    return {
      paintColor,
      wheelOption,
      aeroOption,
      interiorOption,
      wrapOption,
      accessories: appliedAccessories,
    };
  }, [paintColor, wheelOption, aeroOption, interiorOption, wrapOption, appliedAccessories]);

  async function saveDesign() {
    if (!selectedCar) return;
    const name =
      window.prompt("Name this build", `${selectedCar.make} ${selectedCar.model} Custom`);
    if (!name) return;

    setLoading(true);
    try {
      const thumbnail = await captureScreenshot(sceneContainerId);
      const response = await fetch("/api/modifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          carModelId: selectedCar._id,
          configuration: currentConfig,
          thumbnailDataUrl: thumbnail,
        }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Unable to save build");
      }
      const result = await response.json();
      setModifications((prev) => [result.modification, ...prev]);
      toast.success("Build saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  async function exportGLTF() {
    const canvas = document.querySelector(
      `#${sceneContainerId} canvas`
    ) as HTMLCanvasElement | null;
    if (!canvas) {
      toast.error("Canvas not ready");
      return;
    }
    const { GLTFExporter } = await import(
      "three/examples/jsm/exporters/GLTFExporter.js"
    );
    const exporter = new GLTFExporter();
    const scene = window.__THREE_SCENE__;
    if (!scene) {
      toast.error("Scene unavailable");
      return;
    }
    exporter.parse(
      scene,
      (result: unknown) => {
        const payload =
          typeof result === "string" ? result : JSON.stringify(result);
        const blob = new Blob([payload], {
          type: "model/gltf+json",
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `${selectedCar?.make ?? "car"}-${Date.now()}.gltf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("GLTF exported");
      },
      undefined,
      { binary: false }
    );
  }

  async function exportImage() {
    const dataUrl = await captureScreenshot(sceneContainerId);
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${selectedCar?.model ?? "car"}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Image exported");
  }

  async function exportPdf() {
    const dataUrl = await captureScreenshot(sceneContainerId);
    if (!dataUrl || !selectedCar) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.addImage(dataUrl, "PNG", 10, 10, 190, 100);
    doc.setFontSize(16);
    doc.text(`${selectedCar.make} ${selectedCar.model}`, 10, 120);
    doc.setFontSize(11);
    doc.text(`Paint: ${paintColor}`, 10, 130);
    if (wheelOption) doc.text(`Wheels: ${wheelOption}`, 10, 138);
    if (aeroOption) doc.text(`Aero: ${aeroOption}`, 10, 146);
    if (interiorOption) doc.text(`Interior: ${interiorOption}`, 10, 154);
    doc.text(
      `Accessories: ${
        appliedAccessories.length ? appliedAccessories.length : "None"
      }`,
      10,
      162
    );
    doc.save(`${selectedCar.make}-${selectedCar.model}.pdf`);
    toast.success("PDF exported");
  }

  async function requestRecommendations() {
    if (!selectedCar) return;
    setLoading(true);
    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          carModelId: selectedCar._id,
          preferredColor: paintColor,
        }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "AI recommendation failed");
      }
      const result = await response.json();
      const suggestion = result.recommendations?.[0];
      if (suggestion) {
        setRecommendation(`${suggestion.name} — ${suggestion.rationale}`);
      }
      if (result.color) {
        setPaintColor(result.color);
      }
      toast.success("AI recommendations updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI service unreachable");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-semibold text-emerald-300">
            Interactive Configurator
          </h2>
          <p className="text-sm text-slate-400">
            Logged in as {user?.name ?? "Guest"} · Customize and export your build assets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={exportImage}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Export PNG
          </button>
          <button
            onClick={exportPdf}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Export PDF
          </button>
          <button
            onClick={exportGLTF}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Export GLTF
          </button>
          <button
            onClick={saveDesign}
            disabled={loading}
            className="rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-900 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-300 disabled:opacity-60"
          >
            Save Build
          </button>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-6 rounded-3xl border border-slate-800 bg-slate-950/50 p-6 shadow-lg shadow-emerald-500/10">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
            Vehicle Library
          </h3>
          <div className="flex flex-col gap-4">
            {carData?.cars.map((car) => (
              <button
                key={car._id}
                onClick={() => setCar(car)}
                className={classNames(
                  "flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3 text-left transition hover:border-emerald-400/70 hover:text-emerald-200",
                  selectedCar?._id === car._id &&
                    "border-emerald-400/80 bg-slate-900 text-emerald-200"
                )}
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-slate-800/80 text-xs uppercase text-slate-300">
                  {car.make.slice(0, 2)}
                </div>
                <div>
                  <div className="text-sm font-semibold">
                    {car.make} {car.model}
                  </div>
                  <div className="text-xs text-slate-400">
                    {car.year} · {car.bodyType.toUpperCase()}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section className="space-y-6">
          <CarScene
            containerId={sceneContainerId}
            paintColor={paintColor}
            wheelOption={wheelOption}
            aeroOption={aeroOption}
            interiorOption={interiorOption}
            wrapOption={wrapOption}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <ConfiguratorGroup title="Paint & Wrap">
              <div className="flex flex-col gap-4">
                <HexColorPicker
                  color={paintColor ?? "#1f2937"}
                  onChange={(color) => setPaintColor(color)}
                />
                <div className="flex flex-wrap gap-2">
                  {selectedCar?.defaultColors?.map((color) => (
                    <button
                      key={color}
                      onClick={() => setPaintColor(color)}
                      className={classNames(
                        "size-8 rounded-full border border-slate-700 transition hover:-translate-y-1 hover:border-emerald-400",
                        paintColor === color && "ring-2 ring-emerald-400"
                      )}
                      style={{ background: color }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                  {["Neon Pulse", "Stealth Matte", "Chrome Wave"].map((wrap) => (
                    <WrapPill
                      key={wrap}
                      active={wrapOption === wrap}
                      onSelect={() => setWrapOption(wrap)}
                    >
                      {wrap}
                    </WrapPill>
                  ))}
                  <WrapPill active={!wrapOption} onSelect={() => setWrapOption(undefined)}>
                    No Wrap
                  </WrapPill>
                </div>
              </div>
            </ConfiguratorGroup>

            <ConfiguratorGroup title="Performance Hardware">
              <OptionList
                label="Wheel Design"
                options={
                  selectedCar?.modificationCategories?.find((item) =>
                      item.category.toLowerCase().includes("wheel")
                    )
                    ?.options ?? []
                }
                current={wheelOption}
                onSelect={setWheelOption}
              />
              <OptionList
                label="Aerodynamics"
                options={
                  selectedCar?.modificationCategories?.find((item) =>
                      item.category.toLowerCase().includes("spoiler") ||
                      item.category.toLowerCase().includes("aero")
                    )
                    ?.options ?? []
                }
                current={aeroOption}
                onSelect={setAeroOption}
              />
              <OptionList
                label="Interior"
                options={
                  selectedCar?.modificationCategories?.find((item) =>
                      item.category.toLowerCase().includes("interior")
                    )
                    ?.options ?? []
                }
                current={interiorOption}
                onSelect={setInteriorOption}
              />
            </ConfiguratorGroup>

            <ConfiguratorGroup title="Accessory Library">
              <div className="flex flex-col gap-3">
                {accessories.map((item) => (
                  <label
                    key={item._id}
                    className={classNames(
                      "flex cursor-pointer items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-3 transition hover:border-emerald-400/60 hover:text-emerald-200",
                      appliedAccessories.includes(item._id) &&
                        "border-emerald-400/80 text-emerald-200"
                    )}
                  >
                    <div>
                      <div className="text-sm font-semibold">{item.name}</div>
                      <div className="text-xs text-slate-400">
                        {item.category.toUpperCase()} · {item.description}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={appliedAccessories.includes(item._id)}
                      onChange={() => toggleAccessory(item._id)}
                      className="size-4 rounded border border-slate-600 bg-slate-950"
                    />
                  </label>
                ))}
              </div>
            </ConfiguratorGroup>

            <ConfiguratorGroup title="Vehicle Specs">
              {selectedCar && (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <Spec label="Horsepower" value={formatSpec(selectedCar.specifications.horsepower, "hp")} />
                  <Spec label="Torque" value={formatSpec(selectedCar.specifications.torque, "Nm")} />
                  <Spec label="0-60 mph" value={`${selectedCar.specifications.zeroToSixty.toFixed(1)}s`} />
                  <Spec label="Top Speed" value={formatSpec(selectedCar.specifications.topSpeed, "mph")} />
                  <Spec label="Drivetrain" value={selectedCar.specifications.drivetrain} />
                  <Spec label="ISO Code" value={selectedCar.isoCode} />
                </div>
              )}
            </ConfiguratorGroup>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-950/50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
                  AI Recommendations
                </h3>
                <p className="text-xs text-slate-500">
                  Suggests color and accessory combinations based on similar builds.
                </p>
              </div>
              <button
                onClick={requestRecommendations}
                disabled={loading}
                className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-emerald-400 hover:text-emerald-300 disabled:opacity-60"
              >
                Refresh Suggestions
              </button>
            </div>
            <div className="mt-4 text-sm text-emerald-200">
              {recommendation ?? "No recommendations yet. Run the assistant to get insights."}
            </div>
          </div>

          <SavedBuilds modifications={modifications} />
        </section>
      </div>
    </div>
  );
}

async function captureScreenshot(containerId: string) {
  const canvas = document
    .querySelector(`#${containerId} canvas`) as HTMLCanvasElement | null;
  if (!canvas) {
    return null;
  }
  return canvas.toDataURL("image/png");
}

function WrapPill({
  children,
  active,
  onSelect,
}: {
  children: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={classNames(
        "rounded-full border border-slate-700 px-3 py-1 transition hover:border-emerald-400 hover:text-emerald-300",
        active && "border-emerald-400 text-emerald-200"
      )}
    >
      {children}
    </button>
  );
}

function OptionList({
  label,
  options,
  current,
  onSelect,
}: {
  label: string;
  options: string[];
  current?: string;
  onSelect: (value: string) => void;
}) {
  if (!options.length) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-500">
        No options configured for this category.
      </div>
    );
  }
  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
      <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onSelect(option)}
            className={classNames(
              "rounded-full border border-slate-700 px-3 py-1 text-xs transition hover:border-emerald-400 hover:text-emerald-300",
              current === option && "border-emerald-400 bg-emerald-400/10 text-emerald-200"
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function ConfiguratorGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-950/40 p-6 shadow-lg shadow-emerald-500/10">
      <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
      <div className="text-xs uppercase tracking-widest text-slate-500">
        {label}
      </div>
      <div className="text-sm font-semibold text-emerald-200">{value}</div>
    </div>
  );
}

function SavedBuilds({ modifications }: { modifications: Modification[] }) {
  if (!modifications.length) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-950/40 p-6 text-sm text-slate-400">
        No saved builds yet. Save a configuration to build your collection.
      </div>
    );
  }
  return (
    <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-950/40 p-6">
      <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
        Saved Builds
      </h3>
      <div className="grid gap-4 md:grid-cols-2">
        {modifications.map((build) => (
          <div
            key={build._id}
            className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
          >
            {build.thumbnailDataUrl ? (
              <img
                src={build.thumbnailDataUrl}
                alt={build.name}
                className="h-40 w-full rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-500">
                No thumbnail available
              </div>
            )}
            <div className="mt-3 text-sm font-semibold text-emerald-200">
              {build.name}
            </div>
            <div className="text-xs text-slate-400">
              {build.carModelId.make} {build.carModelId.model}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
