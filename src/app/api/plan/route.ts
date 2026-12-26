import { buildMovementPlan } from "@/lib/movement";

export async function POST(req: Request) {
  try {
    const preferences = await req.json();

    return Response.json(
      buildMovementPlan(preferences)
    );
  } catch {
    return Response.json(
      buildMovementPlan({})
    );
  }
}