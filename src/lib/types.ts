export type GoalRequest = {
  goal: string;
  brandColors?: string[];
  palette?: string;
  region?: string;
  tone?: string;
  deliverables?: string[];
};

export type Shot = {
  id: string;
  title: string;
  description: string;
  cameraAngle: string;
  fov: number;
  focalLength: number;
  aspectRatio: string;
  lighting: string;
  palette: string;
  subject: string;
  background: string;
  controlHints?: {
    depth?: string;
    pose?: string;
    segmentation?: string;
  };
  negativePrompts: string[];
  seed: number;
};

export type PlanResult = {
  shots: Shot[];
  rationale: string;
};

export type RenderInput = {
  shots: Shot[];
  renderWidth?: number;
  renderHeight?: number;
};

export type RenderedShot = {
  id: string;
  url: string;
  shot: Shot;
  usedStub: boolean;
  fiboRequest: Record<string, unknown>;
};

export type RenderResult = {
  items: RenderedShot[];
  meta: {
    usedStub: boolean;
    message: string;
  };
};

