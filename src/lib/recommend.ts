export type DayMode = "busy" | "rest" | "social" | "open";

export type Suggestion =
  | "pause"
  | "movement"
  | "connect"
  | "journal";

export type History = Record<
  string,
  { liked: number; skipped: number }
>;

export const suggestions = {
  pause: {
    title: "Take a pause",
    description: "Make space for rest and relaxation.",
    href: "/workout",
  },
  movement: {
    title: "Gentle movement",
    description: "Explore a comfortable movement session.",
    href: "/workout",
  },
  connect: {
    title: "Connect with your squad",
    description: "Share some encouragement with friends.",
    href: "/squad",
  },
  journal: {
    title: "Explore meal inspiration",
    description: "Save a favourite recipe or food photo.",
    href: "/food",
  },
};

const options: Record<DayMode, Suggestion[]> = {
  busy: ["pause", "connect", "journal"],
  rest: ["pause", "journal", "connect"],
  social: ["connect", "journal", "pause"],
  open: ["movement", "connect", "pause", "journal"],
};

export function recommend(
  mode: DayMode,
  history: History,
  exclude?: Suggestion
): Suggestion {
  return options[mode]
    .filter((item) => item !== exclude)
    .sort((a, b) => {
      return score(mode, b, history) -
        score(mode, a, history);
    })[0];
}

function score(
  mode: DayMode,
  suggestion: Suggestion,
  history: History
) {
  const feedback = history[`${mode}:${suggestion}`] || {
    liked: 0,
    skipped: 0,
  };

  return (
    (feedback.liked + 1) /
    (feedback.liked + feedback.skipped + 2)
  );
}

export function recordFeedback(
  history: History,
  mode: DayMode,
  suggestion: Suggestion,
  liked: boolean
): History {
  const key = `${mode}:${suggestion}`;

  const previous = history[key] || {
    liked: 0,
    skipped: 0,
  };

  return {
    ...history,
    [key]: {
      liked: previous.liked + (liked ? 1 : 0),
      skipped: previous.skipped + (liked ? 0 : 1),
    },
  };
}