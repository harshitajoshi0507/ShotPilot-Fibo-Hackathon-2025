import { RenderInput, RenderResult, RenderedShot, Shot } from "./types";

type FiboEnv = {
  baseUrl?: string;
  apiKey?: string;
  generatePath?: string;
  falKey?: string;
  falModel?: string;
};

const defaultSize = { width: 768, height: 768 };

function buildFiboPayload(shot: Shot, size = defaultSize): Record<string, unknown> {
  return {
    prompt: shot.description,
    // Request synchronous generation when supported by provider (Bria v2 honors `sync`).
    sync: true,
    camera_angle: shot.cameraAngle,
    fov: shot.fov,
    focal_length: shot.focalLength,
    aspect_ratio: shot.aspectRatio,
    lighting: shot.lighting,
    palette: shot.palette,
    subject: shot.subject,
    background: shot.background,
    negative_prompt: shot.negativePrompts.join(", "),
    seed: shot.seed,
    width: size.width,
    height: size.height,
    control_hints: shot.controlHints,
  };
}

function buildGenerateUrl(env: FiboEnv): string | undefined {
  if (!env.baseUrl) return undefined;
  if (env.generatePath) {
    const trimmed = env.generatePath.startsWith("/") ? env.generatePath : `/${env.generatePath}`;
    return `${env.baseUrl.replace(/\/$/, "")}${trimmed}`;
  }
  // Bria v2 default: /image/generate
  if (env.baseUrl.endsWith("/image/generate")) return env.baseUrl;
  return `${env.baseUrl.replace(/\/$/, "")}/image/generate`;
}

async function callFiboApi(
  shot: Shot,
  env: FiboEnv,
  size = defaultSize
): Promise<RenderedShot> {
  // Fal.ai path: prefer dedicated flow when FAL_KEY is present.
  if (env.falKey) {
    const falResult = await callFal(shot, env, size);
    if (falResult) return falResult;
  }

  const fallback: RenderedShot = {
    id: shot.id,
    url: `https://placehold.co/${size.width}x${size.height}/png?text=${encodeURIComponent(shot.title)}`,
    shot,
    usedStub: true,
    fiboRequest: buildFiboPayload(shot, size),
  };

  const url = buildGenerateUrl(env);
  if (!url || !env.apiKey) {
    return fallback;
  }

  const payload = buildFiboPayload(shot, size);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Bria API v2 uses `api_token` header for auth.
        api_token: env.apiKey,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`FIBO render failed (${res.status}): ${text}`);
    }

    const data = (await res.json()) as {
      url?: string;
      image_url?: string;
      result?: { image_url?: string };
      status_url?: string;
      request_id?: string;
      status?: string;
    };

    // Direct image URL cases
    const directUrl = data.url || data.image_url || data.result?.image_url;
    if (directUrl) {
      return {
        id: shot.id,
        url: directUrl,
        shot,
        usedStub: false,
        fiboRequest: payload,
      };
    }

    // Async case: poll status_url if provided
    if (data.status_url) {
      const polled = await pollStatus(data.status_url);
      if (polled) {
        return {
          id: shot.id,
          url: polled,
          shot,
          usedStub: false,
          fiboRequest: payload,
        };
      }
    }

    return {
      id: shot.id,
      url: "",
      shot,
      usedStub: false,
      fiboRequest: payload,
    };
  } catch (error) {
    console.error("FIBO render error", error);
    return fallback;
  }
}

async function callFal(
  shot: Shot,
  env: FiboEnv,
  size = defaultSize
): Promise<RenderedShot | null> {
  try {
    const { fal } = await import("@fal-ai/client");
    fal.config({ credentials: env.falKey });

    const model = env.falModel ?? "fal-ai/flux/dev";
    const result = (await fal.subscribe(model, {
      input: {
        prompt: shot.description,
        seed: shot.seed,
        image_size: `${size.width}x${size.height}`,
      },
    })) as { images?: Array<{ url?: string }> };

    const url = result.images?.[0]?.url;
    if (!url) throw new Error("Fal response missing image url");

    return {
      id: shot.id,
      url,
      shot,
      usedStub: false,
      fiboRequest: { model, prompt: shot.description, seed: shot.seed, image_size: `${size.width}x${size.height}` },
    };
  } catch (error) {
    console.error("Fal render error", error);
    return null;
  }
}

async function pollStatus(statusUrl: string): Promise<string | null> {
  // Poll up to ~10s total
  const maxAttempts = 10;
  const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(statusUrl, { method: "GET", cache: "no-store" });
      if (!res.ok) {
        await delay(1000);
        continue;
      }
      const data = (await res.json()) as {
        status?: string;
        result?: { image_url?: string };
        image_url?: string;
      };
      if (data.status === "COMPLETED") {
        return data.result?.image_url || data.image_url || null;
      }
      if (data.status === "ERROR") {
        return null;
      }
    } catch {
      // ignore and retry
    }
    await delay(1000);
  }
  return null;
}

export async function renderShots(input: RenderInput): Promise<RenderResult> {
  const env: FiboEnv = {
    baseUrl: process.env.FIBO_API_BASE,
    apiKey: process.env.FIBO_API_KEY,
    generatePath: process.env.FIBO_GENERATE_PATH,
    falKey: process.env.FAL_KEY,
    falModel: process.env.FAL_MODEL ?? "bria/fibo/generate",
  };

  const items = await Promise.all(
    input.shots.map((shot) =>
      callFiboApi(shot, env, {
        width: input.renderWidth ?? defaultSize.width,
        height: input.renderHeight ?? defaultSize.height,
      })
    )
  );

  const usedStub = items.some((i) => i.usedStub);
  return {
    items,
    meta: {
      usedStub,
      message: usedStub
        ? "Used placeholder renders. Set FIBO_API_BASE and FIBO_API_KEY for real images."
        : "Rendered with configured FIBO endpoint.",
    },
  };
}

export function buildShotRecipe(shot: Shot) {
  return buildFiboPayload(shot, defaultSize);
}

