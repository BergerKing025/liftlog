import React from "react";
import { navigate } from "../lib/router.js";
import { TEAM_SIZE, displayName, speciesOf, stageFor } from "../logic/kaiju.js";
import { formArt } from "../data/kaiju.js";
import { KaijuThumb } from "../screens/kaiju/KaijuArt.jsx";
import { kaijuPickHref, setBrowse } from "../screens/kaiju/KaijuHome.jsx";

// Your kaiju team as small pixel tiles, with open slots that lead to the picker.
export function TeamRow({ S, box = 44, label = true, center }) {
  const kj = S.kaiju;
  if (!kj || kj.picked === false) return null;
  const team = (kj.team || [])
    .filter((id) => kj.owned[id])
    .map((id) => ({ id, sp: speciesOf(kj, id), o: kj.owned[id] }))
    .filter((m) => m.sp);
  const open = (id) => (ev) => {
    ev.preventDefault();
    setBrowse(team.map((m) => "#/kaiju/" + m.id));
    navigate("#/kaiju/" + id);
  };
  return (
    <div
      className={"me-card-team" + (center ? " center" : "")}
      aria-label="Your team"
    >
      {label && <span className="me-card-lbl">TEAM</span>}
      {team.map(({ id, sp, o }) => (
        <a
          key={id}
          className="me-card-mate"
          href={"#/kaiju/" + id}
          title={displayName(sp, o)}
          aria-label={displayName(sp, o)}
          onClick={open(id)}
        >
          <KaijuThumb sp={formArt(sp, stageFor(sp, o.xp))} box={box} />
        </a>
      ))}
      {Array.from({ length: Math.max(0, TEAM_SIZE - team.length) }, (_, i) => (
        <a
          key={"open" + i}
          className="me-card-open"
          href={kaijuPickHref}
          aria-label="Open team slot: add a kaiju"
          onClick={(ev) => {
            ev.preventDefault();
            navigate(kaijuPickHref);
          }}
        >
          +
        </a>
      ))}
    </div>
  );
}
