export const APP_VERSION = "v0.72";

export const STATE_KEY = "liftlog-state-v2";

export const LEGACY_STATE_KEY = "liftlog-state-v1";

export const DEFAULT_ROTATION = ["Push", "Pull", "Legs"];

export const MUSCLES = [
  "Chest",
  "Back",
  "Traps",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Forearms",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Hips",
  "Calves",
  "Core",
];

export const SET_MEDAL_TIERS = [12, 36, 75, 150];

export const RUN_COUNT_MEDAL_TIERS = [4, 12, 25, 50];

export const VOLUME_MEDAL_MULTIPLIERS = [4, 12, 25, 50];

export const MAX_WEIGHT_GAIN_STEPS = [0.1, 0.25, 0.5, 1];

export const DEFAULT_WEEKLY_SET_GOALS = {
  Chest: [6, 12],
  Back: [9, 18],
  Shoulders: [6, 12],
  Biceps: [3, 9],
  Triceps: [3, 9],
  Traps: [3, 9],
  Forearms: [3, 9],
  Quads: [6, 12],
  Hamstrings: [3, 9],
  Glutes: [3, 9],
  Hips: [3, 6],
  Calves: [3, 6],
  Core: [3, 9],
};

// Weekly set ranges by experience (sets per week per body part for
// optimal gains). Hips isn't in the guide, so presets leave it alone.
export const SET_GOAL_PRESETS = {
  Beginner: {
    Chest: [8, 10],
    Back: [10, 10],
    Shoulders: [10, 10],
    Biceps: [3, 6],
    Triceps: [3, 6],
    Traps: [0, 6],
    Forearms: [0, 6],
    Quads: [8, 10],
    Hamstrings: [6, 10],
    Glutes: [10, 10],
    Calves: [3, 10],
    Core: [3, 10],
  },
  Intermediate: {
    Chest: [8, 15],
    Back: [10, 20],
    Shoulders: [10, 20],
    Biceps: [6, 10],
    Triceps: [6, 10],
    Traps: [3, 10],
    Forearms: [3, 8],
    Quads: [10, 15],
    Hamstrings: [8, 12],
    Glutes: [10, 20],
    Calves: [6, 10],
    Core: [6, 10],
  },
  Advanced: {
    Chest: [10, 20],
    Back: [10, 30],
    Shoulders: [10, 25],
    Biceps: [8, 20],
    Triceps: [8, 20],
    Traps: [3, 10],
    Forearms: [3, 10],
    Quads: [10, 20],
    Hamstrings: [8, 15],
    Glutes: [10, 30],
    Calves: [6, 15],
    Core: [6, 15],
  },
};

export const DEFAULT_REP_GOAL = 12;

export const MEDAL_TIERS = ["Bronze", "Silver", "Gold", "Platinum"];
