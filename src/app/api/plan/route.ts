import { NextResponse } from "next/server";
import { planShots } from "@/lib/planner";
import { GoalRequest } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as GoalRequest;
    if (!body.goal || !body.goal.trim()) {
      return NextResponse.json({ error: "goal is required" }, { status: 400 });
    }
    const plan = planShots(body);
    return NextResponse.json(plan);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to plan shots", detail: (error as Error).message },
      { status: 500 }
    );
  }
}

