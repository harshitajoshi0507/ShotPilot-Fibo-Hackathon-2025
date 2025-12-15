import { GoalRequest, PlanResult, Shot } from "./types";

const shotTemplates: Array<
  Omit<Shot, "id" | "description" | "palette" | "subject" | "background" | "negativePrompts" | "seed">
> = [
  {
    title: "Hero wide",
    cameraAngle: "eye-level",
    fov: 60,
    focalLength: 35,
    aspectRatio: "16:9",
    lighting: "three-point with soft key and gentle rim",
    subject: "Primary subject centered",
    background: "On-brand environment, depth and separation",
  },
  {
    title: "Product close-up",
    cameraAngle: "macro low",
    fov: 35,
    focalLength: 85,
    aspectRatio: "4:5",
    lighting: "studio macro with controlled speculars",
    subject: "Tight focus on material/finish",
    background: "Clean backdrop, bokeh",
  },
  {
    title: "Lifestyle portrait",
    cameraAngle: "slightly low",
    fov: 55,
    focalLength: 50,
    aspectRatio: "3:4",
    lighting: "natural window light + subtle fill",
    subject: "Human subject interacting with product",
    background: "Authentic location, soft depth",
  },
  {
    title: "Detail texture",
    cameraAngle: "top-down",
    fov: 45,
    focalLength: 70,
    aspectRatio: "1:1",
    lighting: "controlled overhead softbox",
    subject: "Material/texture emphasis",
    background: "Neutral matte surface",
  },
  {
    title: "Packshot",
    cameraAngle: "eye-level",
    fov: 40,
    focalLength: 70,
    aspectRatio: "1:1",
    lighting: "studio even lighting, gentle gradient",
    subject: "Product centered, clean silhouette",
    background: "Seamless backdrop with on-brand color",
  },
];

function pickPalette(goal: GoalRequest): string {
  if (goal.palette) return goal.palette;
  if (goal.brandColors && goal.brandColors.length) {
    return `Palette anchored in ${goal.brandColors.join(", ")}`;
  }
  return "Cinematic neutral palette with controlled saturation";
}

function buildDescription(goal: GoalRequest, templateTitle: string): string {
  const tone = goal.tone ? `${goal.tone} tone.` : "";
  const region = goal.region ? `Respect regional norms for ${goal.region}.` : "";
  const deliverable = goal.deliverables?.length
    ? `Plan for deliverables: ${goal.deliverables.join(", ")}.`
    : "";
  return `${templateTitle} for "${goal.goal}". ${tone} ${region} ${deliverable}`.trim();
}

export function planShots(goal: GoalRequest): PlanResult {
  const palette = pickPalette(goal);
  const negative = [
    "off-brand colors",
    "distorted anatomy",
    "text artifacts",
    "incorrect logos",
    "nsfw",
  ];

  const shots: Shot[] = shotTemplates.map((tmpl, idx) => ({
    ...tmpl,
    id: `shot-${idx + 1}`,
    description: buildDescription(goal, tmpl.title),
    palette,
    negativePrompts: [...negative],
    controlHints:
      idx === 0
        ? { depth: "Prefer depth map to preserve composition", segmentation: "Keep subject cutout clean" }
        : idx === 2
        ? { pose: "Match subject posture to lifestyle intent" }
        : undefined,
    seed: 1000 + idx,
  }));

  const rationale = `Generated ${shots.length} shots with palette "${palette}". Enforced negative prompts for quality and safety.`;
  return { shots, rationale };
}

