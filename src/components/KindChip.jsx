import React from "react";
import {
  ArrowDown,
  ArrowUp,
  Dumbbell,
  Lock,
  Minus,
  Pause,
  Plus,
  RotateCcw,
} from "../ui/icons.jsx";

const KIND_META = {
  up: {
    label: "Add Weight",
    Icon: ArrowUp,
  },
  upweight: {
    label: "Add Weight",
    Icon: ArrowUp,
  },
  hold: {
    label: "Build Reps",
    Icon: Minus,
  },
  down: {
    label: "Back Off",
    Icon: ArrowDown,
  },
  ease: {
    label: "Ease Back In",
    Icon: ArrowDown,
  },
  new: {
    label: "New",
    Icon: Plus,
  },
  stall: {
    label: "Stalled",
    Icon: Pause,
  },
  maxdb: {
    label: "Max Dumbbell",
    Icon: Dumbbell,
  },
  deload: {
    label: "Deload",
    Icon: RotateCcw,
  },
  frozen: {
    label: "Frozen",
    Icon: Lock,
  },
};

const TIMED_KIND_LABELS = {
  up: "Add Time",
  hold: "Build Time",
};

const REPS_KIND_LABELS = {
  up: "Add Reps",
};

export const kindLabel = (kind, timed, repsOnly) =>
  (timed && TIMED_KIND_LABELS[kind]) ||
  (repsOnly && REPS_KIND_LABELS[kind]) ||
  KIND_META[kind].label;

export const KindChip = ({ kind, timed, repsOnly }) => {
  let n = KIND_META[kind];
  let Icon = n.Icon;
  return (
    <span className={"chip k-" + kind}>
      <Icon size={13} aria-hidden="true" />
      {(timed && TIMED_KIND_LABELS[kind]) ||
        (repsOnly && REPS_KIND_LABELS[kind]) ||
        n.label}
    </span>
  );
};
