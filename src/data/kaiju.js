// The kaiju roster. Only Chonk, Kettle & Bell, Plato and the three starters
// (Core blob, Arms gibbon, Legs frog) have art so far; the rest are
// placeholders (name, types, rarity) until their sprites are drawn.
//
//   types    muscle groups from the exercise library, or Cardio (runs and other
//            cardio exercises). Sets that work one of
//            them earn this kaiju bonus XP, and training them makes it more
//            likely to show up after a workout.
//   rarity   common | uncommon | rare (how often it shows up)
//   unlock   { ach, label }: joins when that achievement is earned instead of
//            showing up after workouts
//   forms    names by evolution stage (Lv 1, Lv 15, Lv 35); milestone kaiju
//            have one form. Every form gets its own Bestiary number.
//   art      sprite in /kaiju/<art>.png (64 x 64) and <art>-t.png (trimmed)
//            for the first form; artForms: [null, "<art2>", "<art3>"] later
//   tw, th   trimmed sprite size in pixels
//   foot     index of the lowest sprite row in the 64 x 64 image (bbox bottom
//            minus 1), where it stands; float: hovers instead
//   meet     the line shown when it appears
//   anim     idle animation for the first form: { frames: [sprite files], seq:
//            [[frame index, ms], ...] looping, taps: [steps, ...], taking turns
//            (or in tapOrder's order), each played once when tapped } (still under Reduce Motion)
//   dex      Gymdex entry text, one per form

export const KAIJU_TYPES = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Core",
  "Traps",
  "Forearms",
  "Cardio",
];

export const TYPE_COLORS = {
  Chest: "#C9443B",
  Back: "#2F6FA8",
  Shoulders: "#5468B8",
  Biceps: "#3F8F5A",
  Triceps: "#B07A1E",
  Quads: "#D9692E",
  Hamstrings: "#7B52B3",
  Glutes: "#B8507A",
  Calves: "#4E8C9C",
  Core: "#8A6D3B",
  Traps: "#2F7D78",
  Forearms: "#5F7F2E",
  Cardio: "#1F8FB8",
};

export const EVOLVE_AT = [15, 35];

const K = (num, id, name, types, rarity, extra = {}) => ({
  num,
  id,
  name,
  types,
  rarity,
  forms: [name, name + " II", name + " III"],
  meet: "Something stirred over by the racks…",
  ...extra,
});

// Beta: show every kaiju's page and art in the Bestiary, met or not.
export const BETA_REVEAL = true;

export const KAIJU = [
  // Starters (a pick screen for arms, legs and core comes once the legs
  // starter is drawn; until then the first one listed starts new accounts).
  // The ab blob: a fat, dopey blob with a gut that gains abs at each stage
  K(1, "pudgemallow", "Pudgemallow", ["Core"], "common", {
    starter: true,
    forms: ["Pudgemallow", "Strugoo", "Goolympian"],
    art: "core1",
    tw: 36,
    th: 41, // the trimmed frames share one box (the squash and stretch reach out)
    foot: 60,
    shadow: 42, // the goo spreads at the base
    shadowH: 8,
    shadowLift: 2, // mostly behind the body, one row in front
    // Idle: one slow squash (easing through a half squash, `sag`), a pause, a content blink with the mouth
    // closing. Taps (taking turns): it stretches up thin and holds at the top,
    // eyes squeezed shut and mouth open; or it melts down into a wide puddle,
    // eyes closed and content.
    // `box`: where the trimmed (-t) box sits on the 64 px frame; the tall
    // frame reaches above it, by `reach` rows.
    anim: {
      frames: [
        "core1",
        "core1-squash",
        "core1-thin",
        "core1-tall",
        "core1-half",
        "core1-shut",
        "core1-tall-face",
        "core1-sag",
        "core1-melt",
      ],
      // The shadow widens with frames that spread at the base.
      shadows: { "core1-sag": 46, "core1-squash": 48, "core1-melt": 56 },
      box: [10, 20, 44],
      reach: 6,
      seq: [
        [0, 2600],
        [7, 160],
        [1, 650],
        [7, 160],
        [0, 2600],
        [4, 70],
        [5, 160],
        [4, 70],
      ],
      taps: [
        [
          [2, 110],
          [6, 650],
          [2, 110],
          [0, 150],
        ],
        [
          [7, 130],
          [1, 130],
          [8, 750],
          [1, 130],
          [7, 130],
          [0, 150],
        ],
      ],
    },
    artForms: [null, "core2", "core3"],
    // Strugoo's idle: sweat keeps running down his body (each drop slides
    // down and vanishes, staggered), and every few seconds he winces hard,
    // eyes clenched and teeth bared, while it keeps dripping.
    formAnims: [
      null,
      {
        frames: [
          "core2-d0",
          "core2-d1",
          "core2-d2",
          "core2-d3",
          "core2-d4",
          "core2-d5",
          "core2-ds0",
          "core2-ds1",
          "core2-ds2",
          "core2-ds3",
          "core2-ds4",
          "core2-ds5",
          "core2-heave-d0",
          "core2-heave-d1",
          "core2-heave-d2",
          "core2-heave-d3",
          "core2-heave-d4",
          "core2-heave-d5",
          "core2-sag1-d0",
          "core2-sag1-d1",
          "core2-sag1-d2",
          "core2-sag1-d3",
          "core2-sag1-d4",
          "core2-sag1-d5",
          "core2-sag2-d0",
          "core2-sag2-d1",
          "core2-sag2-d2",
          "core2-sag2-d3",
          "core2-sag2-d4",
          "core2-sag2-d5",
          "core2-collapse-d0",
          "core2-collapse-d1",
          "core2-collapse-d2",
          "core2-collapse-d3",
          "core2-collapse-d4",
          "core2-collapse-d5",
          "core2-up2-d0",
          "core2-up2-d1",
          "core2-up2-d2",
          "core2-up2-d3",
          "core2-up2-d4",
          "core2-up2-d5",
          "core2-up1-d0",
          "core2-up1-d1",
          "core2-up1-d2",
          "core2-up1-d3",
          "core2-up1-d4",
          "core2-up1-d5",
          "core2-wake-d0",
          "core2-wake-d1",
          "core2-wake-d2",
          "core2-wake-d3",
          "core2-wake-d4",
          "core2-wake-d5",
          "core2-rise-d0",
          "core2-rise-d1",
          "core2-rise-d2",
          "core2-rise-d3",
          "core2-rise-d4",
          "core2-rise-d5",
        ],
        box: [4, 8, 54],
        reach: 5,
        shadows: {
          "core2-collapse-d0": 62,
          "core2-collapse-d1": 62,
          "core2-collapse-d2": 62,
          "core2-collapse-d3": 62,
          "core2-collapse-d4": 62,
          "core2-collapse-d5": 62,
        },
        seq: [
          [0, 180],
          [1, 180],
          [2, 180],
          [3, 180],
          [4, 180],
          [5, 180],
          [0, 180],
          [1, 180],
          [2, 180],
          [3, 180],
          [4, 180],
          [5, 180],
          [0, 180],
          [1, 180],
          [2, 180],
          [3, 180],
          [4, 180],
          [5, 180],
          [6, 180],
          [7, 180],
          [8, 180],
          [9, 180],
          [10, 180],
          [11, 180],
          [6, 180],
          [7, 180],
          [8, 180],
          [9, 180],
          [10, 180],
          [11, 180],
        ],
        // Taps. The sweat keeps running down his body through both.
        // The big heave: he grits his teeth and shoves himself up tall.
        // The collapse: he gives up and sags into a dizzy puddle, tongue out,
        // then comes to (groggy) and hauls himself back up, teeth gritted.
        taps: [
          [
            [6, 120],
            [13, 166],
            [14, 166],
            [15, 166],
            [16, 166],
            [17, 166],
            [12, 170],
            [7, 160],
            [2, 150],
          ],
          [
            [18, 130],
            [25, 130],
            [32, 166],
            [33, 166],
            [34, 166],
            [35, 166],
            [30, 166],
            [31, 170],
            [38, 170],
            [57, 150],
            [52, 160],
            [5, 200],
          ],
        ],
      },
    ],
    formSizes: [
      null,
      { tw: 54, th: 53, foot: 60, shadow: 46, shadowH: 5, shadowLift: 0 },
      { tw: 39, th: 63, foot: 63, shadow: 30, shadowH: 5, shadowLift: 0 },
    ],
    meet: "A wobbly blob in a sweatband bounced in from the ab mats…",
    dex: [
      "A soft, squishy blob that lives on the ab mats. It wobbles for minutes after every crunch.",
      "Halfway between goo and gains. It strains so hard to hold its shape that sweat drips off its brow.",
      "Its goo has set as hard as marble. It holds a pose like a museum statue, flexing for no one in particular.",
    ],
    intro:
      "A soft, squishy blob that lives on the ab mats. Every core set firms it up, until one day it looks carved from marble.",
  }),
  // The arms starter: a teal gibbon whose arms grow until it walks on them
  // (lanky leaper → knuckle-walking bruiser → bearded sage on anchor arms).
  K(19, "scrawnee", "Scrawnee", ["Biceps", "Triceps"], "common", {
    starter: true,
    forms: ["Scrawnee", "Pumpanzee", "Gurugutan"],
    art: "arms1",
    tw: 31,
    th: 38,
    foot: 60,
    contacts: [[18.5, 10, 60]], // the knuckles on the ground
    // Idle: a rest, then he glances up as he notices an itch and scratches
    // (his fingers rake and curl on his head), looks back down; later a blink.
    anim: {
      frames: [
        "arms1",
        "arms1-scratch",
        "arms1-up",
        "arms1-scratch-up",
        "arms1-half",
        "arms1-shut",
        "arms1-knee",
        "arms1-tilt",
        "arms1-tilt2",
        "arms1-drum",
        "arms1-drum-mid",
        "arms1-drum-hit",
        "arms1-rake",
        "arms1-claw",
      ],
      // The knuckle shadow shrinks under the raised fist.
      contactsBy: {
        "arms1-drum": [[13, 8, 60, 3]],
        "arms1-drum-mid": [[14, 9, 60, 4]],
      },
      // The hand-on-knee frames reach 1 px past the trimmed box.
      box: [16, 23, 32],
      seq: [
        [0, 2200],
        [2, 450],
        [12, 140],
        [13, 140],
        [12, 140],
        [13, 140],
        [12, 140],
        [13, 140],
        [2, 350],
        [0, 2600],
        [4, 60],
        [5, 130],
        [4, 60],
      ],
      // Tap: the hand comes down to his knee and he tilts his head at you,
      // then further, like a very confused puppy.
      taps: [
        [
          [6, 140],
          [7, 130],
          [8, 1000],
          [7, 130],
          [6, 140],
        ],
        // Or he drums the ground with his knuckles, watching his fist with a
        // scrunched, focused mouth.
        [
          [10, 90],
          [9, 200],
          [10, 70],
          [11, 130],
          [10, 90],
          [9, 200],
          [10, 70],
          [11, 160],
          [0, 200],
        ],
      ],
    },
    artForms: [null, "arms2", "arms3"],
    // Later forms' own idles. Pumpanzee pumps his flexed bicep, keeping his
    // mouth closed through the pumps; a blink while he rests.
    formAnims: [
      null,
      {
        frames: [
          "arms2",
          "arms2-closed",
          "arms2-pump",
          "arms2-pump-closed",
          "arms2-blink",
          "arms2-pound",
          "arms2-up",
          "arms2-upl",
          "arms2-upr",
          "arms2-crab",
          "arms2-crab-veins",
        ],
        // Tap: a big gorilla chest pound: as one fist slams his chest the
        // other swings up high, back and forth. His right arm's "up" is his
        // own flex pose, so the pound ends right in it.
        taps: [
          [
            [7, 125],
            [8, 125],
            [7, 125],
            [8, 125],
            [7, 125],
            [8, 160],
          ],
          // Or a bodybuilder's "most muscular" crab flex, gritting his teeth;
          // the veins pop as he holds it.
          [
            [5, 130],
            [9, 350],
            [10, 750],
            [5, 140],
          ],
        ],
        seq: [
          [0, 1200],
          [4, 140],
          [0, 1000],
          [3, 280],
          [1, 220],
          [3, 280],
          [1, 220],
        ],
      },
      // Gurugutan sleeps: a snot bubble slowly swells and shrinks with
      // each breath.
      {
        frames: [
          "arms3",
          "arms3-bub1",
          "arms3-bub2",
          "arms3-bub15",
          "arms3-tired",
          "arms3-tired-blink",
          "arms3-drowsy",
          "arms3-shut",
          "arms3-angry",
          "arms3-angry-shut",
          "arms3-pop",
          "arms3-surprise",
          "arms3-surprise2",
          "arms3-surprise-blink",
          "arms3-bristle1",
          "arms3-bristle2",
          "arms3-bristle3",
          "arms3-bristle1-shut",
          "arms3-bristle2-v",
          "arms3-bristle3-v",
          "arms3-bristle1-v",
          "arms3-bristle1-shut-v",
          "arms3-bristle1-shut-vv",
          "arms3-angry-shut-v",
          "arms3-angry-shut-calm",
          "arms3-relax",
          "arms3-tendril1",
          "arms3-tendril2",
          "arms3-spike1",
          "arms3-spike2",
          "arms3-puff1",
          "arms3-puff0",
          "arms3-puff2",
          "arms3-spike-puff0",
          "arms3-spike-puff1",
          "arms3-spike-puff2",
          "arms3-drowsy-nn",
        ],
        // Two groggy stirs, the bubble pop, two more stirs, then he's really
        // angry: he's fed up with being poked.
        tapOrder: [0, 0, 1, 0, 0, 2],
        // The stirs only start while there's no bubble; the angry one only
        // once the bubble is full (its pop wakes him). A tap at another
        // moment waits for its turn.
        tapWhen: [[0], [3], [0]],
        // Tap: he barely stirs, cracking his eyes half open, groggy, then
        // blinks twice and drifts back off.
        taps: [
          [
            [4, 1000],
            [5, 130],
            [4, 150],
            [5, 130],
            [4, 900],
            [6, 220],
            [0, 600],
          ],
          // Tapped again once his bubble is full, it pops: he's startled,
          // blinks a few times, and drifts back off.
          [
            [2, 400],
            [10, 130],
            [11, 380],
            [12, 300],
            [13, 120],
            [12, 160],
            [13, 120],
            [12, 1000],
            [36, 60],
            [0, 300],
          ],
          // Then he gets really angry: his beard bristles up, spikes rising,
          // then flares into big beard spikes; at the peak he snorts smoke, then
          // it settles; veins pop on
          // his arms
          // and fade a beat after the rest of him calms down.
          [
            [14, 70],
            [20, 110],
            [18, 110],
            [28, 700],
            [33, 90],
            [34, 160],
            [35, 160],
            [28, 600],
            [18, 110],
            [22, 110],
            [23, 110],
            [0, 300],
          ],
        ],
        seq: [
          [0, 1400],
          [1, 180],
          [3, 180],
          [2, 1400],
          [3, 180],
          [1, 180],
        ],
      },
    ],
    formSizes: [
      null,
      { tw: 48, th: 54, foot: 60 },
      {
        tw: 64,
        th: 64,
        foot: 63,
        shadow: 40,
        contacts: [
          [8.5, 18, 60],
          [53.5, 20, 63],
        ],
      },
    ],
    meet: "Something swung down from the pull-up bar…",
    dex: [
      "A skinny, hyper gibbon that never stops swinging from the pull-up bar. Its arms are too thin to hang on for long.",
      "Its arms have outgrown its body, so it walks on its knuckles. It picks a fight with anything that has a handle.",
      "A bearded old master with arms as thick as tree trunks. It speaks rarely, and only between sets.",
    ],
    intro:
      "A skinny, hyper gibbon that never stops swinging. Arm days build it into a powerhouse, and then a wise old master.",
  }),
  // The legs starter: an orange frog whose legs grow from none to huge
  // (legless tadpole → springy young frog that can't stop hopping → thick-thighed frog in leg wraps).
  K(20, "tadojo", "Tadojo", ["Quads", "Hamstrings"], "common", {
    starter: true,
    forms: ["Tadojo", "Hopitsu", "Ribbitsu"],
    art: "legs1",
    tw: 36,
    th: 28, // the trimmed frames share one box (the rocking frames reach higher)
    foot: 60,
    // Idle animation: frames (sprite files) and [frame, ms] steps, looping:
    // a pause, a tail wag, a pause, a blink.
    anim: {
      frames: [
        "legs1",
        "legs1-tail",
        "legs1-half",
        "legs1-shut",
        "legs1-rockb",
        "legs1-wagf",
        "legs1-wagb",
        "legs1-rockf",
      ],
      // Tapped: these take turns. Raises its head with
      // happy closed eyes, wags its tail and settles back down; or rocks back
      // and forth with happy eyes.
      taps: [
        [
          [3, 80],
          [4, 160],
          [5, 110],
          [4, 110],
          [6, 110],
          [4, 110],
          [5, 110],
          [4, 110],
          [6, 110],
          [4, 120],
          [3, 100],
        ],
        [
          [3, 80],
          [4, 140],
          [3, 80],
          [7, 140],
          [3, 80],
          [4, 140],
          [3, 120],
        ],
      ],
      seq: [
        [0, 2500],
        [1, 120],
        [0, 120],
        [1, 120],
        [0, 2500],
        [2, 60],
        [3, 120],
        [2, 60],
      ],
    },
    artForms: [null, "legs2", "legs3"],
    // Hopitsu's idle: crouched (his base pose), he blinks and now and then
    // licks his eyeball like a real frog. Tapped, he hops.
    formAnims: [
      null,
      {
        frames: [
          "legs2-leap",
          "legs2",
          "legs2-spring",
          "legs2-crouch-blink",
          "legs2-lick",
          "legs2-lick1",
          "legs2-leap2",
          "legs2-land",
        ],
        seq: [
          [1, 1800],
          [3, 130],
          [1, 1600],
          [5, 100],
          [4, 260],
          [5, 100],
          [1, 1300],
        ],
        // Tapped: he hops, his left foot up, then his right, then his left again, and back down. It waits
        // until he isn't mid-blink or mid-lick.
        taps: [
          [
            [1, 120],
            [2, 110],
            [0, 240],
            [6, 240],
            [0, 240],
            [7, 80],
            [1, 200],
          ],
        ],
        tapWhen: [[0, 2, 6]],
        box: [3, 9, 60],
        contactsBy: {
          "legs2-spring": [[54, 12, 56]],
          "legs2-leap": [[22.5, 14, 56]],
          "legs2-leap2": [[47, 12, 56]],
          "legs2-land": [
            [20.5, 12, 54],
            [53, 12, 56],
          ],
          legs2: [
            [20.5, 12, 53],
            [35.5, 8, 56],
            [49.5, 12, 54],
          ],
          "legs2-crouch-blink": [
            [20.5, 12, 53],
            [35.5, 8, 56],
            [49.5, 12, 54],
          ],
          "legs2-lick": [
            [20.5, 12, 53],
            [35.5, 8, 56],
            [49.5, 12, 54],
          ],
          "legs2-lick1": [
            [20.5, 12, 53],
            [35.5, 8, 56],
            [49.5, 12, 54],
          ],
        },
      },
      // Ribbitsu holds his sumo squat. Tapped, he does a sumo leg raise
      // (shiko): his leg swings up, holds at the top, and slams back down in a
      // puff of dust, holds the glare while the dust settles, then relaxes.
      {
        frames: [
          "legs3",
          "legs3-lift",
          "legs3-shiko",
          "legs3-slam",
          "legs3-dust",
          "legs3-relax",
          "legs3-rise",
          "legs3-shiko-calm",
        ],
        seq: [[0, 4000]],
        taps: [
          [
            [1, 120],
            [6, 110],
            [7, 900],
            [2, 250],
            [6, 50],
            [3, 300],
            [4, 180],
            [5, 80],
            [0, 200],
          ],
        ],
        box: [0, 4, 59],
        contactsBy: {
          "legs3-lift": [[46, 16, 63]],
          "legs3-shiko": [[46, 16, 63]],
          "legs3-rise": [[46, 16, 63]],
          "legs3-shiko-calm": [[46, 16, 63]],
        },
      },
    ],
    formSizes: [
      null,
      // Crouched: both feet and a hand on the ground (the leap frames set
      // their own shadows).
      {
        tw: 60,
        th: 48,
        foot: 56,
        shadow: 0,
        contacts: [
          [20.5, 12, 53],
          [35.5, 8, 56],
          [49.5, 12, 54],
        ],
      },
      // Sumo squat in a mawashi, feet planted wide (the box also fits the
      // leg-raise frames).
      {
        tw: 59,
        th: 60,
        foot: 63,
        shadow: 0,
        contacts: [
          [17.5, 14, 62],
          [46, 16, 63],
        ],
      },
    ],
    meet: "Something wriggled out of the water fountain…",
    dex: [
      "A tadpole with no legs yet, fresh in the dojo. It trains anyway, wriggling through every drill.",
      "Its new legs are thin but springy. It can't stop hopping, even when it's meant to be resting.",
      "A martial-arts master with thighs like tree stumps. One kick from it can tip over a squat rack.",
    ],
    intro:
      "A tadpole with no legs yet, fresh in the dojo. Leg days grow it into a martial-arts master with legs of steel.",
  }),
  // Chonk is a Core type you can meet after workouts: his round belly plates
  // firm up into abs as he evolves (Chonk → Chonkhorn → Chonkaiju).
  K(9, "chonk", "Chonk", ["Core"], "common", {
    forms: ["Chonk", "Chonkhorn", "Chonkaiju"],
    art: "chonk",
    tw: 60,
    th: 61,
    foot: 61,
    contacts: [[56, 10, 58]], // the tail
    meet: "A little kaiju rolled off an ab mat…",
    dex: [
      "A round little kaiju that rolls between the ab mats. Its belly plates are still soft.",
      "A horn has sprouted, and its belly plates are starting to firm up.",
      "Fully grown, with belly plates as hard as armor.",
    ],
  }),
  // Two forms only: the pair fuses into one stone kettlebell at Lv 15.
  K(2, "kettle-bell", "Kettle & Bell", ["Forearms", "Traps"], "common", {
    forms: ["Kettle & Bell", "Kettle & Bell II"],
    art: "kettlebells",
    artForms: [null, "kettlebells2"],
    formSizes: [null, { tw: 32, th: 58, foot: 60, shadow: 40 }],
    tw: 64,
    th: 41,
    foot: 60,
    meet: "Two kettlebells clanked across the floor…",
    dex: [
      "Two kettlebells that never leave each other's side. They clank across the gym looking for someone to swing them.",
      "The pair has fused into one stone kettlebell, ancient and heavy as an island statue.",
    ],
  }),
  K(3, "plato", "Plato", ["Hamstrings", "Back"], "uncommon", {
    art: "plato",
    tw: 43,
    th: 42,
    foot: 54,
    float: true,
    meet: "Something floated up from the deadlift platform…",
    dex: [
      "A weight plate that floats above the deadlift platform. It drifts toward anyone working their hamstrings.",
    ],
  }),
  // Placeholders: names and types only for now.
  K(4, "pecktide", "Pecktide", ["Chest"], "common"),
  K(5, "tricerack", "Tricerack", ["Triceps"], "common"),
  K(6, "delterra", "Delterra", ["Shoulders"], "common"),
  K(7, "calfin", "Calfin", ["Calves"], "common"),
  K(8, "biceptor", "Biceptor", ["Biceps"], "common"),
  K(10, "gluttonox", "Gluttonox", ["Glutes"], "uncommon"),
  K(11, "hamstorm", "Hamstorm", ["Hamstrings"], "uncommon"),
  K(12, "latlas", "Latlas", ["Back"], "uncommon"),
  K(13, "trapdoor", "Trapdoor", ["Traps", "Shoulders"], "uncommon"),
  K(14, "gripjaw", "Gripjaw", ["Forearms", "Biceps"], "rare"),
  K(15, "quadrillo", "Quadrillo", ["Quads"], "rare"),
  K(16, "streakor", "Streakor", ["Core"], "rare", {
    forms: ["Streakor"],
    unlock: {
      ach: "four-week",
      label: "Hit your weekly goal 4 weeks in a row",
    },
  }),
  K(17, "megaton", "Megaton", ["Back", "Glutes"], "rare", {
    forms: ["Megaton"],
    unlock: { ach: "million-pound", label: "Lift 1,000,000 lb in total" },
  }),
  K(18, "recordon", "Recordon", ["Chest", "Quads"], "rare", {
    forms: ["Recordon"],
    unlock: {
      ach: "record-breaker",
      label: "Earn the Record Breaker achievement",
    },
  }),
  // Cardio: a goggled chick that grows into a roadrunner; shows up only
  // after cardio (runs).
  // Placeholder name.
  K(21, "marathon", "Marathon", ["Cardio"], "uncommon", {
    art: "cardio1",
    tw: 34,
    th: 40,
    foot: 62,
    shadow: 34, // both feet, wide apart
    shadowH: 5,
    artForms: [null, "cardio2"],
    formSizes: [null, { tw: 64, th: 48, foot: 62, shadow: 50 }],
    meet: "Something jogged up beside you on the track…",
  }),
];

export const kaijuById = (id) => KAIJU.find((k) => k.id === id);

// Kinds renamed once they got real names (old id → new id). Saved data and
// old links are moved over (see renameKinds in logic/kaiju.js).
export const RENAMED_KINDS = {
  coregon: "pudgemallow",
  armsgon: "scrawnee",
  legsgon: "tadojo",
  kettlebells: "kettle-bell",
};

// Each form's name in links: "Kettle & Bell II" → "kettle-bell-ii".
export const formSlug = (sp, stage) =>
  String(sp.forms[stage] || sp.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
// The kind and form a link names, or null.
export function formBySlug(slug) {
  for (let sp of KAIJU)
    for (let i = 0; i < sp.forms.length; i++)
      if (formSlug(sp, i) === slug) return { sp, stage: i };
  return null;
}

// Bestiary entries: one per form, numbered in order (Chonk #001,
// Chonkhorn #002, Chonkaiju #003, Kettle & Bell #004...).
export const DEX = (() => {
  let n = 0;
  let out = [];
  KAIJU.forEach((sp) =>
    sp.forms.forEach((name, stage) => out.push({ sp, stage, name, num: ++n })),
  );
  return out;
})();
export const dexNum = (id, stage) => {
  let e = DEX.find((d) => d.sp.id === id && d.stage === stage);
  return e ? e.num : 0;
};
export const fmtDex = (n) => "#" + String(n).padStart(3, "0");

// The sprite for a form: its own art if drawn, else (when `fallback`) the
// first form's art, else none (a placeholder).
export function formArt(sp, stage, fallback = true) {
  let art = stage ? (sp.artForms || [])[stage] : sp.art;
  // An idle animation belongs to the form it was drawn for.
  if (art)
    return {
      ...sp,
      art,
      anim: stage ? (sp.formAnims || [])[stage] : sp.anim,
      ...((sp.formSizes || [])[stage] || {}),
    };
  return fallback ? sp : { ...sp, art: null };
}
