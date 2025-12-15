"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { RenderedShot, Shot } from "@/lib/types";

type HistoryEntry = {
  id: string;
  createdAt: string;
  goal: string;
  shots: Shot[];
  renders: RenderedShot[];
};

export default function HistoryClient() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem("fibo-history");
      if (!raw) return;
      const parsed = JSON.parse(raw) as HistoryEntry[];
      setEntries(parsed);
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  const clearHistory = () => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem("fibo-history");
    setEntries([]);
  };

  return (
    <div style={{ padding: "32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 24, marginBottom: 8 }}>History</h1>
        {entries.length > 0 && (
          <button
            onClick={clearHistory}
            style={{
              border: "1px solid var(--stroke)",
              background: "var(--panel-strong)",
              color: "var(--muted)",
              padding: "6px 10px",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Clear history
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <p style={{ maxWidth: 640, color: "var(--muted)", lineHeight: 1.6 }}>
          No saved sessions yet. Run a plan and render from the Home page; each render session will be
          stored here locally in your browser.
        </p>
      ) : (
        <div style={{ display: "grid", gap: 16, marginTop: 12 }}>
          {entries.map((entry) => (
            <div
              key={entry.id}
              style={{
                borderRadius: 16,
                border: "1px solid var(--stroke)",
                background: "var(--panel)",
                padding: 16,
                display: "grid",
                gap: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>Session</div>
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>
                    {new Date(entry.createdAt).toLocaleString()}
                  </div>
                </div>
                <div style={{ maxWidth: 520, color: "var(--muted)", fontSize: 13 }}>
                  {entry.goal.length > 160 ? `${entry.goal.slice(0, 160)}…` : entry.goal}
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 10,
                  marginTop: 6,
                }}
              >
                {entry.renders.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      borderRadius: 12,
                      border: "1px solid var(--stroke)",
                      overflow: "hidden",
                      background: "var(--panel-strong)",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {item.url ? (
                      <Image
                        src={item.url}
                        alt={item.shot.title}
                        width={512}
                        height={512}
                        unoptimized
                        style={{ width: "100%", height: "auto" }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          paddingTop: "75%",
                          background: "#0b0e16",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#666",
                          fontSize: 13,
                        }}
                      >
                        No image URL
                      </div>
                    )}
                    <div style={{ padding: "8px 10px", display: "grid", gap: 2 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{item.shot.title}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        Seed {item.shot.seed} • {item.shot.cameraAngle}, FOV {item.shot.fov}°
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


