import {
  DEFAULT_REP_GOAL,
  DEFAULT_ROTATION,
  DEFAULT_WEEKLY_SET_GOALS,
} from "../constants.js";
import { nowISO } from "../lib/format.js";
import { ensureDraft } from "../logic/draft.js";
import { computeBaselines } from "../logic/medals.js";
import { DEFAULT_PLAN, PLAN_VERSION } from "./exercises.js";

const SEED_LOG = `2026-08-04|Leg Extension|8,45,8,45,8,45
2026-08-04|Inner Thigh|8,40,10,50,10,60
2026-08-04|Leg Press|12,100,12,120,12,140
2026-08-04|Leg Curl|8,50,10,50,8,60
2026-08-04|Rotary Torso|8,65,8,70,6,70
2026-08-04|Diverging Seated Row|8,50,10,60,8,70
2026-08-04|Dumbbell Side Bend|8,45,8,45,6,45
2026-08-04|Outer Thigh|8,50,8,60,12,70
2026-08-04|Abdominal Crunch|8,50,8,50,8,50
2026-08-08|Converging Shoulder Press|10,60,8,60,6,60
2026-08-08|Lateral Raise|10,30,8,30,8,30
2026-08-08|Diverging Seated Row|10,70,10,70,10,70
2026-08-08|Converging Chest Press|8,60,4,60,5,40
2026-08-08|Rotary Torso|8,70,8,70,8,70
2026-08-08|Diverging Lat Pulldown|10,50,10,50,8,50
2026-08-08|Seated Dip|12,50,8,60,6,60
2026-08-08|Abdominal Crunch|6,50,6,50,6,50
2026-08-10|Leg Extension|12,40,12,40,12,40
2026-08-10|Leg Press|12,80,12,80,12,80
2026-08-10|Rotary Torso|8,60,8,60,8,60
2026-08-10|Diverging Seated Row|12,70,12,70,8,70
2026-08-10|Dumbbell Shrug|12,40,10,40,8,40
2026-08-10|Dumbbell Calf Raise|10,40,10,40,10,40
2026-08-10|Converging Shoulder Press|10,50,5,50,5,40
2026-08-10|Leg Curl|12,50,12,50,12,50
2026-08-10|Cable Lat Pulldown|12,40,10,50,8,50
2026-08-10|Glute Extension|10,30,8,30,8,30
2026-08-15|Converging Shoulder Press|8,50,8,50,6,50
2026-08-15|Dumbbell Curl|8,20,7,20,6,15
2026-08-15|Back Extension|12,50,12,60,12,70
2026-08-15|Lateral Raise|12,30,10,30,7,30
2026-08-15|Seated Dip|12,50,12,50,12,50
2026-08-15|Diverging Seated Row|12,70,12,70,9,70
2026-08-15|Abdominal Crunch|12,40,12,40,12,40
2026-08-15|Leg Curl|12,40,12,40,12,40
2026-08-15|Converging Chest Press|10,40,4,40,4,30
2026-08-16|Leg Press|12,90,12,90,12,90
2026-08-16|Leg Extension|12,40,12,40,12,40
2026-08-16|Inner Thigh|12,50,12,60,12,65
2026-08-16|Outer Thigh|12,65,12,75,12,75
2026-08-16|Dumbbell Side Bend|12,40,12,40,12,40
2026-08-19|Converging Chest Press|10,30,10,30,10,30
2026-08-19|Dumbbell Curl|12,15,10,15,10,15
2026-08-19|Converging Shoulder Press|8,40,8,40,8,40
2026-08-19|Abdominal Crunch|12,40,12,40,12,40
2026-08-19|Seated Dip|12,50,12,50,12,50
2026-08-19|Diverging Lat Pulldown|10,60,10,60,10,60
2026-08-19|Lateral Raise|12,25,12,40,12,50
2026-08-19|Barbell Curl|8,30,6,30,6,30
2026-08-21|Leg Press|12,100,12,100,12,100
2026-08-21|Leg Curl|12,45,12,45,12,45
2026-08-21|Leg Extension|12,45,12,45,12,45
2026-08-21|Rotary Torso|10,60,10,60,10,60
2026-08-21|Dumbbell Calf Raise|12,40,12,40,12,40
2026-08-26|Pec Fly|12,60,12,60,12,60
2026-08-26|Seated Dip|12,55,12,70,12,70
2026-08-26|Abdominal Crunch|12,50,12,50,12,50
2026-08-26|Converging Chest Press|12,30,12,30,6,30
2026-08-30|Diverging Low Row|12,70,12,80,12,90
2026-08-30|Diverging Lat Pulldown|12,60,12,60,12,60
2026-08-30|Dumbbell Shrug|12,40,12,40,12,40
2026-08-30|Rotary Torso|10,70,10,70,10,70
2026-08-30|Dumbbell Calf Raise|12,45,12,45,12,45
2026-08-30|Dumbbell Side Bend|12,45,12,45,12,45
2026-09-03|Converging Chest Press|12,30,12,30,12,30
2026-09-03|Seated Dip|12,70,12,70,12,70
2026-09-03|Dumbbell Shoulder Press|5,20,6,15,7,10
2026-09-03|Triceps Extension|12,30,12,40,12,40
2026-09-03|Pec Fly|12,40,12,40,12,40
2026-09-03|Abdominal Crunch|12,55,12,55,12,55
2026-09-05|Leg Press|12,110,12,110,12,110
2026-09-05|Outer Thigh|12,80,12,80,12,80
2026-09-05|Glute Extension|12,30,12,30,12,30
2026-09-05|Inner Thigh|12,70,12,70,12,70
2026-09-05|Leg Curl|12,50,12,50,12,50
2026-09-05|Leg Extension|12,50,12,50,12,50
2026-09-05|Rotary Torso|12,70,12,70,12,70
2026-09-06|Diverging Lat Pulldown|12,70,12,70,12,70
2026-09-06|Back Extension|12,70,12,80,12,90
2026-09-06|Dumbbell Curl|12,15,12,15,5,15
2026-09-06|Dumbbell Side Bend|10,50,12,50,12,50
2026-09-06|Dumbbell Shrug|12,50,12,50,10,50
2026-09-06|Abdominal Crunch|12,60,12,60,8,60
2026-09-06|Diverging Seated Row|12,70,12,70,11,70
2026-09-23|Dumbbell Shrug|12,50,12,50,12,50
2026-09-23|Converging Chest Press|12,35,12,35,12,35
2026-09-23|Seated Dip|12,75,12,75,12,75
2026-09-23|Dumbbell Shoulder Press|12,10,12,10,9,10
2026-09-23|Triceps Extension|10,45,10,45,10,45
2026-09-23|Converging Shoulder Press|8,40,6,40,5,30
2026-09-23|Lateral Raise|10,40,8,40,6,40
2026-09-23|Abdominal Crunch|12,60,12,60,12,60
2026-09-25|Leg Extension|12,55,10,55,10,55
2026-09-25|Leg Press|12,120,12,120,12,120
2026-09-25|Inner Thigh|12,75,12,75,12,75
2026-09-25|Outer Thigh|12,85,12,85,12,85
2026-09-25|Glute Extension|10,35,10,35,8,35
2026-09-25|Rotary Torso|12,75,12,75,8,75
2026-09-25|Dumbbell Calf Raise|12,50,12,50,12,50
2026-09-27|Diverging Low Row|12,70,12,70,12,70
2026-09-27|Diverging Lat Pulldown|8,75,8,75,8,75
2026-09-27|Dumbbell Curl|12,15,12,15,8,15
2026-09-27|Dumbbell Side Bend|12,50,12,50,12,50
2026-09-27|Back Extension|12,90,12,110,12,120
2026-09-27|Dumbbell Chest Press|10,20,10,20,10,20
2026-09-27|Cross Body Hammer Curl|12,10,12,12.5,12,15
2026-09-28|Converging Shoulder Press|12,30,12,30,12,30
2026-09-28|Pec Fly|12,45,12,45,12,45
2026-09-28|Abdominal Crunch|8,65,8,65,8,65
2026-09-28|Seated Dip|12,80,12,80,12,80
2026-09-28|Lateral Raise|8,40,8,40,8,40
2026-09-28|Incline Dumbbell Press|8,20,8,20,8,20
2026-09-28|Dumbbell Shrug|12,50,12,50,12,50
2026-09-28|Dumbbell Shoulder Press|11,10,8,10,8,10
2026-09-30|Leg Press|12,130,12,130,12,130
2026-09-30|Inner Thigh|12,80,12,80,12,80
2026-09-30|Leg Curl|12,55,12,55,12,55
2026-09-30|Leg Extension|12,55,12,55,10,55
2026-09-30|Glute Extension|10,35,10,35,10,35
2026-09-30|Dumbbell Calf Raise|12,50,12,50,12,50
2026-09-30|Rotary Torso|12,75,12,75,12,75
2026-10-02|Diverging Seated Row|10,70,10,70,10,70
2026-10-02|Back Extension|12,120,12,120,12,120
2026-10-02|Dumbbell Curl|12,15,12,15,12,15
2026-10-02|Diverging Lat Pulldown|12,75,12,75,12,75
2026-10-02|Cross Body Hammer Curl|12,15,10,15,10,15
2026-10-02|Dumbbell Side Bend|12,50,12,50,12,50
2026-10-08|Converging Chest Press|12,40,12,40,12,40
2026-10-08|Seated Dip|12,85,12,85,12,85
2026-10-08|Dumbbell Shoulder Press|12,10,12,10,12,10
2026-10-08|Triceps Extension|12,45,8,45,7,45
2026-10-08|Pec Fly|12,50,12,50,12,50
2026-10-08|Lateral Raise|8,40,8,40,8,40
2026-10-08|Incline Dumbbell Press|10,20,8,20,8,20
2026-10-08|Abdominal Crunch|12,65,12,65,12,65
2026-10-09|Leg Press|12,130,12,130,12,130
2026-10-09|Inner Thigh|12,85,12,85,12,85
2026-10-09|Outer Thigh|12,90,12,90,12,90
2026-10-09|Leg Curl|12,60,12,60,10,60
2026-10-09|Leg Extension|12,55,12,55,12,55
2026-10-09|Glute Extension|12,30,12,30,12,30
2026-10-09|Rotary Torso|12,80,12,80,12,80
2026-10-11|Dumbbell Shrug|12,50,12,50,12,50
2026-10-11|Back Extension|12,125,12,135,12,135
2026-10-11|Dumbbell Curl|8,20,8,20,6,20
2026-10-11|Diverging Lat Pulldown|12,80,12,80,10,80
2026-10-11|Diverging Low Row|12,75,12,75,12,75
2026-10-11|Cross Body Hammer Curl|12,15,10,15,10,15
2026-10-11|Dumbbell Side Bend|12,50,12,50,12,50
2026-10-12|Dumbbell Chest Press|12,20,12,20,12,20
2026-10-12|Incline Dumbbell Press|12,20,10,20,10,20
2026-10-12|Dumbbell Shoulder Press|8,15,8,15,8,15
2026-10-12|Dumbbell Lateral Raise|8,10,6,10,7,7.5
2026-10-12|Overhead Dumbbell Extension|12,20,12,20,12,20
2026-10-12|Pec Fly|12,55,12,55,12,55
2026-10-12|Abdominal Crunch|12,70,12,70,12,70
2026-10-12|Seated Dip|12,90,8,90,8,90
2026-10-14|Leg Press|12,140,10,140,10,140
2026-10-14|Leg Extension|12,60,12,60,12,60
2026-10-14|Leg Curl|12,60,12,60,10,60
2026-10-14|Inner Thigh|12,95,12,95,8,90
2026-10-14|Outer Thigh|12,95,12,95,12,95
2026-10-14|Glute Extension|12,35,12,35,10,35
2026-10-14|Dumbbell Calf Raise|12,50,12,50,12,50
2026-10-14|Rotary Torso|12,85,10,85,10,85
2026-10-16|Diverging Lat Pulldown|10,80,10,80,10,80
2026-10-16|Back Extension|12,135,12,135,12,135
2026-10-16|Dumbbell Curl|8,20,8,20,7,20
2026-10-16|Cross Body Hammer Curl|12,15,12,15,12,15
2026-10-16|Diverging Seated Row|12,70,12,70,12,70
2026-10-16|Dumbbell Side Bend|12,50,12,50,12,50
2026-10-18|Dumbbell Chest Press|12,25,12,25,10,25
2026-10-18|Incline Dumbbell Press|12,20,10,20,8,20
2026-10-18|Dumbbell Shoulder Press|12,15,9,15,8,15
2026-10-18|Overhead Dumbbell Extension|12,25,10,25,7,25
2026-10-18|Abdominal Crunch|12,75,12,75,10,75
2026-10-21|Dumbbell Row|8,20,8,20,8,20
2026-10-21|Back Extension|12,140,12,140,12,140
2026-10-21|Dumbbell Curl|8,20,8,20,8,20
2026-10-21|Cross Body Hammer Curl|10,20,8,20,6,20
2026-10-21|Diverging Seated Row|10,75,10,75,10,75
2026-10-21|Dumbbell Side Bend|12,50,12,50,12,50
2026-10-21|Dumbbell Shrug|12,50,12,50,12,50
2026-10-22|Dumbbell Chest Press|12,25,12,25,10,25
2026-10-22|Incline Dumbbell Press|10,20,10,20,10,20
2026-10-22|Dumbbell Shoulder Press|10,15,10,15,10,15
2026-10-22|Dumbbell Lateral Raise|12,7.5,10,7.5,10,7.5
2026-10-22|Overhead Dumbbell Extension|12,25,12,25,8,25
2026-10-22|Pec Fly|12,60,12,60,8,60
2026-10-22|Abdominal Crunch|12,55,12,55,10,55
2026-10-25|Leg Press|12,140,12,140,12,140
2026-10-25|Leg Extension|10,65,10,65,10,65
2026-10-25|Inner Thigh|12,90,12,90,12,90
2026-10-25|Outer Thigh|10,100,10,100,8,100
2026-10-25|Glute Extension|12,35,12,35,12,35
2026-10-25|Dumbbell Calf Raise|12,50,12,50,12,50
2026-10-25|Pallof Press|12,20,12,20,12,20
2026-10-26|Dumbbell Chest Press|12,25,12,25,12,25
2026-10-26|Incline Dumbbell Press|10,20,10,20,10,20
2026-10-26|Dumbbell Shoulder Press|10,15,10,15,10,15
2026-10-26|Lateral Raise|12,40,10,40,8,40
2026-10-26|Overhead Dumbbell Extension|12,25,12,25,10,25
2026-10-26|Pec Fly|12,60,10,60,10,60
2026-10-26|Abdominal Crunch|12,55,12,55,12,55
2026-10-26|Rear Delt Fly|12,30,12,30,12,30
2026-10-28|Dumbbell Row|10,20,8,20,8,20
2026-10-28|Back Extension|12,145,12,145,12,145
2026-10-28|Dumbbell Curl|8,20,8,20,9,20
2026-10-28|Cross Body Hammer Curl|8,20,8,20,8,20
2026-10-28|Diverging Seated Row|12,75,12,75,12,75
2026-10-28|Dumbbell Side Bend|12,50,12,50,12,50
2026-10-28|Dumbbell Shrug|12,50,12,50,12,50
2026-11-02|Dumbbell Chest Press|10,30,10,30,8,30
2026-11-02|Incline Dumbbell Press|12,20,10,20,10,20
2026-11-02|Dumbbell Shoulder Press|8,15,8,15,8,15
2026-11-02|Cable Lateral Raise|8,15,8,15,5,15
2026-11-02|Pec Fly|12,60,12,60,10,60
2026-11-02|Abdominal Crunch|12,60,10,60,10,60
2026-11-02|Rear Delt Fly|12,35,12,35,12,35
2026-11-02|Cable Overhead Tricep Extension|15,30,12,30,12,30
2026-11-03|Dumbbell Row|10,20,10,20,10,20
2026-11-03|Diverging Low Row|10,80,8,80,8,80
2026-11-03|Dumbbell Curl|10,20,8,20,8,20
2026-11-03|Cross Body Hammer Curl|8,20,8,20,8,20
2026-11-03|Diverging Seated Row|10,80,8,80,8,80
2026-11-03|Dumbbell Side Bend|12,50,12,50,12,50
2026-11-03|Dumbbell Shrug|12,50,12,50,12,50
2026-11-03|Run|6,0.5
2026-11-04|Leg Press|12,150,12,150,12,150
2026-11-04|Leg Extension|12,65,10,65,10,65
2026-11-04|Leg Curl|12,60,12,60,10,60
2026-11-04|Inner Thigh|12,95,12,95,10,95
2026-11-04|Outer Thigh|12,100,10,100,10,100
2026-11-04|Dumbbell Calf Raise|12,50,12,50,12,50
2026-11-04|Pallof Press|12,30,12,30,10,30
2026-11-04|Run|6,0.6
2026-11-07|Dumbbell Chest Press|8,30,8,30,7,30
2026-11-07|Incline Dumbbell Press|8,20,8,20,8,20
2026-11-07|Dumbbell Shoulder Press|12,15,12,15,10,15
2026-11-07|Cable Lateral Raise|8,10,8,10,4,10
2026-11-07|Pec Fly|12,60,12,60,12,60
2026-11-07|Abdominal Crunch|12,60,12,60,10,60
2026-11-07|Rear Delt Fly|12,40,12,40,12,40
2026-11-07|Lateral Raise|12,40,10,40,8,40
2026-11-11|Dumbbell Row|12,20,12,20,12,20
2026-11-11|Dumbbell Curl|10,20,8,20,8,20
2026-11-11|Back Extension|12,145,12,145,12,145
2026-11-11|Diverging Low Row|12,80,12,80,12,80
2026-11-11|Reverse Curl|12,10,10,10,10,10
2026-11-11|Diverging Seated Row|10,80,8,80,8,80
2026-11-11|Dumbbell Side Bend|12,50,12,50,12,50
2026-11-11|Dumbbell Shrug|12,50,12,50,12,50
2026-11-12|Run|6,0.75|nmwdmkiqz57vk0
2026-11-12|Leg Press|12,160,10,160,10,160|nmwdmklk0a86q0
2026-11-12|Leg Extension|12,65,10,65,10,65|nmwdmklk0msjd1
2026-11-12|Leg Curl|12,60,12,60,12,60|nmwdmklk04twp2
2026-11-12|Inner Thigh|12,95,12,95,12,95|nmwdmklk031n83
2026-11-12|Outer Thigh|12,100,12,100,10,100|nmwdmklk0sbso4
2026-11-12|Dumbbell Calf Raise|12,50,12,50,12,50|nmwdmklk0kq116
2026-11-12|Pallof Press|12,30,12,30,12,30|nmwdmklk0tuej7`;

const ID_FIXES = {
  s0252: ["2026-11-12", "Run", "nmwdmkiqz57vk0"],
  s0253: ["2026-11-12", "Leg Press", "nmwdmklk0a86q0"],
  s0254: ["2026-11-12", "Leg Extension", "nmwdmklk0msjd1"],
  s0255: ["2026-11-12", "Leg Curl", "nmwdmklk04twp2"],
  s0256: ["2026-11-12", "Inner Thigh", "nmwdmklk031n83"],
  s0257: ["2026-11-12", "Outer Thigh", "nmwdmklk0sbso4"],
  s0258: ["2026-11-12", "Dumbbell Calf Raise", "nmwdmklk0kq116"],
  s0259: ["2026-11-12", "Pallof Press", "nmwdmklk0tuej7"],
};

export function applyIdFixes(t) {
  if (t.idFix === 1) {
    return t;
  }
  let s = new Set(t.log.map((l) => l.id));
  let n = [];
  let a = [];
  t.log.forEach((l) => {
    let o = ID_FIXES[l.id];
    if (o && l.date === o[0] && l.ex === o[1]) {
      if (s.has(o[2])) {
        n.push({
          id: l.id,
          at: nowISO(),
        });
      } else {
        a.push({
          ...l,
          id: o[2],
        });
      }
      return;
    }
    a.push(l);
  });
  return {
    ...t,
    log: a,
    idFix: 1,
    deleted: [...(t.deleted || []), ...n],
  };
}

const SEED_BASELINES = {
  "Leg Extension|vol": 2063.33,
  "Inner Thigh|vol": 3156.67,
  "Leg Press|vol": 4973.33,
  "Leg Curl|vol": 2040,
  "Rotary Torso|vol": 2766.67,
  "Diverging Seated Row|vol": 2286.67,
  "Dumbbell Side Bend|vol": 1800,
  "Outer Thigh|vol": 3140,
  "Abdominal Crunch|vol": 1980,
  "Converging Shoulder Press|vol": 916.67,
  "Lateral Raise|vol": 1120,
  "Converging Chest Press|vol": 1260,
  "Diverging Lat Pulldown|vol": 2606.67,
  "Seated Dip|vol": 2820,
  "Dumbbell Shrug|vol": 1800,
  "Dumbbell Calf Raise|vol": 1800,
  "Glute Extension|vol": 1176.67,
  "Dumbbell Curl|vol": 513.33,
  "Back Extension|vol": 5160,
  "Pec Fly|vol": 2040,
  "Diverging Low Row|vol": 2553.33,
  "Dumbbell Shoulder Press|vol": 440,
  "Triceps Extension|vol": 1295,
  "Dumbbell Chest Press|vol": 810,
  "Cross Body Hammer Curl|vol": 480,
  "Incline Dumbbell Press|vol": 573.33,
  "Overhead Dumbbell Extension|vol": 791.67,
  "Dumbbell Row|vol": 613.33,
  "Rear Delt Fly|vol": 1260,
  "Run|vol": 0.62,
  "Pallof Press|vol": 940,
};

const SEED_FROZEN = {
  "Dumbbell Side Bend": true,
  "Dumbbell Shrug": true,
  "Dumbbell Calf Raise": true,
};

const SEED_WEIGHTS = [
  {
    id: "w0000",
    date: "2026-11-12",
    w: 153.8,
  },
];

const SEED_WORKOUTS = [
  {
    date: "2026-11-12",
    day: "Legs",
    deload: false,
  },
];

export function seedState() {
  let t = SEED_LOG.trim()
    .split(
      `
`,
    )
    .map((n, a) => {
      let [l, o, u, i] = n.split("|");
      let r = u.split(",").map(Number);
      let f = [];
      for (let h = 0; h < r.length; h += 2) {
        f.push({
          r: r[h],
          w: r[h + 1],
        });
      }
      return {
        id: i || "s" + String(a).padStart(4, "0"),
        date: l,
        ex: o,
        sets: f,
      };
    });
  let s = {
    v: 2,
    planV: PLAN_VERSION,
    rotation: [...DEFAULT_ROTATION],
    weights: JSON.parse(JSON.stringify(SEED_WEIGHTS)),
    notes: {},
    deleted: [],
    log: t,
    plan: JSON.parse(JSON.stringify(DEFAULT_PLAN)),
    settings: {
      maxDumbbell: 50,
      rest: 90,
      restOn: false,
      restV: 2,
      appIcon: "tape",
      theme: "system",
      medalSort: "closest",
      weightLook: "plain",
      tapeColor: "#F4C20D",
      lookV: 2,
      weeklyGoal: 3,
      goalsV: 2,
      goals: JSON.parse(JSON.stringify(DEFAULT_WEEKLY_SET_GOALS)),
    },
    custom: {},
    overrides: {},
    frozen: JSON.parse(JSON.stringify(SEED_FROZEN)),
    baselines: {},
    workouts: JSON.parse(JSON.stringify(SEED_WORKOUTS)),
    lastDay: "Legs",
    lastDeload: "2026-09-23",
    draft: null,
  };
  s.baselines = computeBaselines({
    ...s,
    baselines: JSON.parse(JSON.stringify(SEED_BASELINES)),
  });
  return ensureDraft(s);
}

export function migrateFromV1(t, s) {
  let n = new Set(t.log.map((i) => i.date + "|" + i.ex));
  let a = (s.log || []).filter(
    (i) => String(i.id).startsWith("n") && !n.has(i.date + "|" + i.ex),
  );
  let l = {};
  Object.entries(s.custom || {}).forEach(([i, r]) => {
    l[i] = {
      muscles: r.muscles || [],
      type: r.type || "Dumbbell",
      sets: r.sets || 3,
      goal: DEFAULT_REP_GOAL,
      inc: r.inc || 5,
    };
  });
  let o = s.settings || {};
  let u = {
    ...t,
    log: [...t.log, ...a],
    custom: l,
    frozen: {},
    workouts: s.workouts || [],
    settings: {
      ...t.settings,
      maxDumbbell: o.maxDumbbell == null ? 50 : o.maxDumbbell,
      rest: o.rest == null ? 90 : o.rest,
    },
  };
  u.baselines = computeBaselines(u);
  return ensureDraft(u);
}
