"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import styles from "./page.module.css";
import { GoalRequest, PlanResult, RenderedShot, Shot } from "@/lib/types";
import { buildShotRecipe } from "@/lib/fibo";

const starterGoal =
  "Launch winter drop for techwear sneakers in Tokyo: sleek, cinematic, professional product + lifestyle mix with HDR-friendly lighting.";

function splitList(value: string) {
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export default function Home() {
  const [goal, setGoal] = useState(starterGoal);
  const [brandColors, setBrandColors] = useState("#0f1c2f, #7ae3ff, #5de0b1");
  const [palette, setPalette] = useState("Cool cinematic neutrals with cyan accents");
  const [tone, setTone] = useState("Confident, high-tech, premium");
  const [region, setRegion] = useState("APAC");
  const [deliverables, setDeliverables] = useState("Hero 16:9, Vertical 9:16, Square 1:1");

  const [plan, setPlan] = useState<PlanResult | null>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const [renders, setRenders] = useState<RenderedShot[]>([]);
  const [planLoading, setPlanLoading] = useState(false);
  const [renderLoading, setRenderLoading] = useState(false);
  const [status, setStatus] = useState<string>("");

  const usedStub = useMemo(() => renders.some((r) => r.usedStub), [renders]);

  const saveHistoryEntry = (items: RenderedShot[]) => {
    if (typeof window === "undefined") return;
    try {
      const existingRaw = window.localStorage.getItem("fibo-history");
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const entry = {
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        goal,
        shots,
        renders: items,
      };
      const updated = [entry, ...existing].slice(0, 20);
      window.localStorage.setItem("fibo-history", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save history entry", e);
    }
  };

  const handlePlan = async () => {
    setPlanLoading(true);
    setStatus("Planning deterministic shot list...");
    try {
      const payload: GoalRequest = {
        goal,
        brandColors: splitList(brandColors),
        palette,
        tone,
        region,
        deliverables: splitList(deliverables),
      };
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const data = (await res.json()) as PlanResult;
      setPlan(data);
      setShots(data.shots);
      setRenders([]);
      setStatus("Planned shots with JSON-native controls ready.");
    } catch (error) {
      setStatus(`Plan error: ${(error as Error).message}`);
    } finally {
      setPlanLoading(false);
    }
  };

  const updateShot = <K extends keyof Shot>(id: string, key: K, value: Shot[K]) => {
    setShots((prev) => prev.map((shot) => (shot.id === id ? { ...shot, [key]: value } : shot)));
  };

  const handleRender = async () => {
    if (!shots.length) return;
    setRenderLoading(true);
    setStatus("Rendering via FIBO (or placeholders if no API key)...");
    try {
      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shots }),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const data = (await res.json()) as { items: RenderedShot[]; meta: { message: string } };
      setRenders(data.items);
      setStatus(data.meta.message);
      saveHistoryEntry(data.items);
    } catch (error) {
      setStatus(`Render error: ${(error as Error).message}`);
    } finally {
      setRenderLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.headline}>
          <h1>ShotPilot - Adaptive Brand Scene Director</h1>
          <p>
            Goal → structured JSON shots → deterministic renders. Surface FOV, angle, lighting, palette,
            seeds, and guardrails for controllable Bria FIBO generation.
          </p>
        </div>

        <div className={styles.grid}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>Goal intake</h2>
              <span className={styles.muted}>Describe the campaign and guardrails.</span>
            </div>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label>Goal</label>
                <textarea value={goal} onChange={(e) => setGoal(e.target.value)} />
              </div>
              <div className={styles.inlineFields}>
                <div className={styles.field}>
                  <label>Brand colors (comma separated)</label>
                  <input value={brandColors} onChange={(e) => setBrandColors(e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Palette hint</label>
                  <input value={palette} onChange={(e) => setPalette(e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Tone</label>
                  <input value={tone} onChange={(e) => setTone(e.target.value)} />
                </div>
              </div>
              <div className={styles.inlineFieldsTwo}>
                <div className={styles.field}>
                  <label>Region / compliance</label>
                  <input value={region} onChange={(e) => setRegion(e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label>Deliverables</label>
                  <input value={deliverables} onChange={(e) => setDeliverables(e.target.value)} />
                </div>
              </div>
              <div className={styles.buttonRow}>
                <button className={`${styles.button} ${styles.buttonPrimary}`} onClick={handlePlan} disabled={planLoading}>
                  {planLoading ? "Planning..." : "Plan JSON shots"}
                </button>
                <button
                  className={styles.button}
                  onClick={() => {
                    setGoal(starterGoal);
                    setBrandColors("#0f1c2f, #7ae3ff, #5de0b1");
                    setPalette("Cool cinematic neutrals with cyan accents");
                    setTone("Confident, high-tech, premium");
                    setRegion("APAC");
                    setDeliverables("Hero 16:9, Vertical 9:16, Square 1:1");
                  }}
                >
                  Reset fields
                </button>
              </div>
              <div className={styles.statusBar}>{status}</div>
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>Shot recipes</h2>
              <span className={styles.muted}>
                Adjustable JSON controls (FOV, lens, lighting, palette, seeds).
              </span>
            </div>
            {plan && <div className={styles.muted}>{plan.rationale}</div>}
            {shots.length === 0 && <p className={styles.muted}>Plan first to populate shots.</p>}
            <div className={styles.shotList}>
              {shots.map((shot) => (
                <div key={shot.id} className={styles.shotCard}>
                  <div className={styles.shotTitleRow}>
                    <div className={styles.shotTitle}>{shot.title}</div>
                    <span className={styles.tag}>{shot.aspectRatio}</span>
                  </div>
                  <div className={styles.muted}>{shot.description}</div>

                  <div className={styles.shotGrid}>
                    <div className={styles.shotRow}>
                      <div className={styles.miniField}>
                        <label>Camera angle</label>
                        <select
                          value={shot.cameraAngle}
                          onChange={(e) => updateShot(shot.id, "cameraAngle", e.target.value)}
                        >
                          <option value="eye-level">eye-level</option>
                          <option value="slightly low">slightly low</option>
                          <option value="macro low">macro low</option>
                          <option value="top-down">top-down</option>
                          <option value="bird-view">bird-view</option>
                        </select>
                      </div>
                      <div className={styles.miniField}>
                        <label>FOV ({shot.fov}°)</label>
                        <input
                          type="range"
                          min={28}
                          max={90}
                          value={shot.fov}
                          onChange={(e) => updateShot(shot.id, "fov", Number(e.target.value))}
                        />
                      </div>
                      <div className={styles.miniField}>
                        <label>Focal length (mm)</label>
                        <input
                          type="number"
                          value={shot.focalLength}
                          onChange={(e) => updateShot(shot.id, "focalLength", Number(e.target.value))}
                        />
                      </div>
                    </div>
                    <div className={styles.shotRow}>
                      <div className={styles.miniField}>
                        <label>Lighting</label>
                        <input
                          value={shot.lighting}
                          onChange={(e) => updateShot(shot.id, "lighting", e.target.value)}
                        />
                      </div>
                      <div className={styles.miniField}>
                        <label>Palette</label>
                        <input
                          value={shot.palette}
                          onChange={(e) => updateShot(shot.id, "palette", e.target.value)}
                        />
                      </div>
                      <div className={styles.miniField}>
                        <label>Seed</label>
                        <input
                          type="number"
                          value={shot.seed}
                          onChange={(e) => updateShot(shot.id, "seed", Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={styles.jsonBox}>
                    <pre>{JSON.stringify(buildShotRecipe(shot), null, 2)}</pre>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.buttonRow}>
              <button
                className={`${styles.button} ${styles.buttonPrimary}`}
                onClick={handleRender}
                disabled={!shots.length || renderLoading}
              >
                {renderLoading ? "Rendering..." : "Render shots"}
              </button>
              <button className={styles.button} onClick={() => setRenders([])}>
                Clear renders
              </button>
            </div>
            <div className={styles.statusBar}>
              {usedStub
                ? "Using placeholder images. Configure FIBO_API_BASE + FIBO_API_KEY for live renders."
                : renders.length
                ? "Rendered with configured endpoint."
                : "Awaiting render."}
            </div>
          </div>
        </div>

        {renders.length > 0 && (
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>Renders</h2>
              <span className={styles.muted}>Each tile shows the shot recipe used.</span>
            </div>
            <div className={styles.renders}>
              {renders.map((item) => (
                <div key={item.id} className={styles.renderCard}>
                  {item.url ? (
                    <Image src={item.url} alt={item.shot.title} width={768} height={768} unoptimized />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        paddingTop: "100%",
                        background: "#0b0e16",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#666",
                        fontSize: 14,
                      }}
                    >
                      No image URL
                    </div>
                  )}
                  <div className={styles.renderMeta}>
                    <div>
                      <strong>{item.shot.title}</strong> — seed {item.shot.seed}
                    </div>
                    <div className={styles.muted}>{item.shot.cameraAngle}, FOV {item.shot.fov}°</div>
                    <div className={styles.muted}>{item.shot.lighting}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
