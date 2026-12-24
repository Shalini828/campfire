const activities = [
  {
    name: "Walk in place",
    amount: "At your own pace",
    tip: "Move comfortably and take breaks.",
  },
  {
    name: "Shoulder rolls",
    amount: "Optional",
    tip: "Keep your shoulders relaxed.",
  },
  {
    name: "Gentle arm stretches",
    amount: "Optional",
    tip: "Avoid forcing any movement.",
  },
];

export async function POST(req: Request) {
  try {
    const answers = await req.json();

    const exercises =
      answers.goal === "Improve mobility"
        ? [activities[1], activities[2]]
        : activities;

    return Response.json({
      title: "Your movement suggestions",
      exercises,
      source: "basic",
    });
  } catch {
    return Response.json({
      title: "Gentle movement options",
      exercises: activities,
      source: "basic",
    });
  }
}