import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div style={{ padding: "32px" }}>
      <h1 style={{ fontSize: 26, marginBottom: 12 }}>About this project</h1>
      <p style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 18 }}>
        This app is built for the <strong>FIBO Hackathon</strong> to showcase how{" "}
        <strong>JSON-native visual generation</strong> can give creative teams deterministic control
        over their images. Instead of wrestling with opaque text prompts, you describe a campaign
        goal in natural language and the app translates it into structured shot recipes: camera
        angle, FOV, focal length, lighting, palette, and seeds.
      </p>
      <p style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 28 }}>
        The goal is to make <strong>professional, repeatable visual workflows</strong> feel simple:
        art directors can tweak parameters like they would in a DCC or compositing tool, while the
        underlying Bria FIBO model guarantees consistent, controllable results.
      </p>

      <h2 style={{ fontSize: 22, marginBottom: 10 }}>What we built in this project</h2>
      <p style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 12 }}>
        Our project focuses on making FIBO&apos;s JSON-native power usable for non-technical creative
        teams. Key features we implemented:
      </p>
      <ul style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 28, paddingLeft: 20 }}>
        <li>
          <strong>Goal → JSON shot planner</strong> – a guided panel where you describe your campaign
          (goal, brand colors, tone, region, deliverables) and get back a deterministic list of shot
          recipes with rationale.
        </li>
        <li>
          <strong>Editable pro parameters</strong> – for each shot you can fine-tune camera angle,
          FOV, focal length, lighting description, palette, and seed, with live JSON representation
          so it is easy to debug and plug into pipelines.
        </li>
        <li>
          <strong>Render orchestration layer</strong> – a simple bridge that can call a FIBO render API
          (or fall back to placeholders) so teams can quickly validate recipes and iterate.
        </li>
        <li>
          <strong>History scaffold</strong> – a dedicated page reserved for storing and revisiting
          past plans/renders, so in a production version teams could reuse successful setups.
        </li>
      </ul>

      <h2 style={{ fontSize: 22, marginTop: 32, marginBottom: 10 }}>Team</h2>
      <p style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 18 }}>
        This project was designed and built by a small, focused team combining product thinking,
        engineering, and visual storytelling:
      </p>
      <ul style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 8, paddingLeft: 20 }}>
        <li style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <strong>Harshita Joshi</strong>
          <a
            href="https://www.linkedin.com/in/harshita-joshi05/"
            target="_blank"
            rel="noreferrer"
            aria-label="Harshita Joshi on LinkedIn"
          >
            <Image src="/linkedin.svg" alt="LinkedIn" width={20} height={20} />
          </a>
        </li>
        <li style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <strong>Jaivardhan Shukla</strong>
          <a
            href="https://www.linkedin.com/in/jaivardhan-shukla-3633a2190/"
            target="_blank"
            rel="noreferrer"
            aria-label="Jaivardhan Shukla on LinkedIn"
          >
            <Image src="/linkedin.svg" alt="LinkedIn" width={20} height={20} />
          </a>
        </li>
      </ul>
    </div>
  );
}