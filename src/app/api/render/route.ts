import { NextResponse } from "next/server";
import { renderShots } from "@/lib/fibo";
import { RenderInput } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RenderInput;
    if (!body.shots || !Array.isArray(body.shots) || body.shots.length === 0) {
      return NextResponse.json({ error: "shots are required" }, { status: 400 });
    }
    const result = await renderShots(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to render shots", detail: (error as Error).message },
      { status: 500 }
    );
  }
}

