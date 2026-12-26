export const activities = {
  shoulders: {
    id: "shoulders",
    name: "Gentle shoulder rolls",
    tip: "Relax your shoulders and move comfortably.",
  },
  walking: {
    id: "walking",
    name: "Walk in place",
    tip: "Move at a comfortable pace.",
  },
  arms: {
    id: "arms",
    name: "Gentle arm stretches",
    tip: "Avoid forcing the movement.",
  },
  hands: {
    id: "hands",
    name: "Gentle hand movements",
    tip: "Open and relax your hands comfortably.",
  },
} as const;

export type ActivityId = keyof typeof activities;

export type MovementPreferences = {
  goal?: string;
  setting?: string;
  variety?: string;
};

export function buildMovementPlan(
  preferences: MovementPreferences = {}
) {
  let ids: ActivityId[];

  if (preferences.goal === "Mobility") {
    ids = ["arms", "shoulders", "hands"];
  } else if (preferences.goal === "Relax and reset") {
    ids = ["shoulders", "hands", "arms"];
  } else {
    ids = ["walking", "shoulders", "arms"];
  }

  if (preferences.setting === "Seated") {
    ids = ids.filter((id) => id !== "walking");

    if (ids.length === 0) {
      ids = ["hands", "shoulders"];
    }
  }

  if (preferences.variety === "One activity") {
    ids = ids.slice(0, 1);
  }

  return {
    title: "Your movement options",
    exercises: ids.map((id) => activities[id]),
    source: "basic",
  };
}

export function validateActivities(ids: unknown[]) {
  return ids
    .filter(
      (id): id is ActivityId =>
        typeof id === "string" &&
        Object.prototype.hasOwnProperty.call(activities, id)
    )
    .map((id) => activities[id]);
}