/* Gym Log exercise list for the plan builder and program editor. */

window.EXERCISE_LIBRARY = [
  { name: "Bench Press", group: "Chest", category: "Primary", defaultSets: 4, defaultReps: "6-10", muscles: "Chest, Front Delts, Triceps", cues: "Feet planted, bar to mid-chest, press back up over the shoulders." },
  { name: "Incline Dumbbell Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Upper Chest, Front Delts, Triceps", cues: "Set bench 30-45 deg; lower dumbbells with control; keep shoulder blades retracted." },
  { name: "Flat Barbell Bench Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "6-10", muscles: "Chest, Front Delts, Triceps", cues: "Plant feet firmly; lower bar to mid-chest with control and press straight up." },
  { name: "Flat Dumbbell Bench Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Chest, Front Delts, Triceps", cues: "Keep wrists stacked over elbows; full stretch at bottom without flaring elbows." },
  { name: "Machine Chest Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Chest, Triceps, Front Delts", cues: "Set seat so handles align with mid-chest; control the negative." },
  { name: "Single-Arm Cable Flys", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "10-12 / side", muscles: "Chest (Pectorals)", cues: "Maintain slight elbow bend; sweep arm across midline and squeeze chest at peak." },
  { name: "Pec Deck / Machine Fly", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "10-15", muscles: "Chest (Pectorals)", cues: "Keep chest proud; bring handles together smoothly and pause briefly." },
  { name: "Dips (Chest / Triceps)", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "8-12", muscles: "Lower Chest, Triceps, Front Delts", cues: "Lean slightly forward for chest focus; lower to 90 deg elbows with control." },
  { name: "Push-Ups", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "10-20", muscles: "Chest, Triceps, Core", cues: "Keep body in one straight line from head to heels; full range of motion." },

  { name: "Deadlift", group: "Back", category: "Primary", defaultSets: 3, defaultReps: "5-8", muscles: "Back, Glutes, Hamstrings", cues: "Bar over mid-foot, brace, push the floor away, and stand tall." },
  { name: "Pull-Up", group: "Back", category: "Primary", defaultSets: 3, defaultReps: "5-10", muscles: "Lats, Upper Back, Biceps", cues: "Overhand grip. Hang fully, then pull the chest toward the bar." },
  { name: "Chin-Up", group: "Back", category: "Primary", defaultSets: 3, defaultReps: "5-10", muscles: "Lats, Biceps", cues: "Underhand grip. Pull until the chin clears the bar." },
  { name: "Pull-Ups or Lat Pulldowns", group: "Back", category: "Primary", defaultSets: 3, defaultReps: "6-10", muscles: "Lats, Upper Back, Biceps", cues: "Full stretch at top; drive elbows down toward hips without swinging." },
  { name: "Seated Cable Row", group: "Back", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Mid-Back, Rhomboids, Lats", cues: "Keep chest tall; pull handle to lower ribs and squeeze shoulder blades." },
  { name: "Single-Arm Dumbbell Row", group: "Back", category: "Accessory", defaultSets: 3, defaultReps: "8-12 / side", muscles: "Lats, Rear Delts, Core", cues: "Brace torso flat; pull dumbbell toward hip pocket with controlled tempo." },
  { name: "Chest-Supported T-Bar / Machine Row", group: "Back", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Upper Back, Rhomboids, Lats", cues: "Keep chest glued to pad; drive elbows back and squeeze shoulder blades." },
  { name: "Barbell Bent-Over Row", group: "Back", category: "Primary", defaultSets: 3, defaultReps: "6-10", muscles: "Lats, Mid-Back, Lower Back", cues: "Hinge at hips with flat back; pull bar to lower stomach." },
  { name: "Straight-Arm Cable Pulldown", group: "Back", category: "Accessory", defaultSets: 3, defaultReps: "12-15", muscles: "Lats, Teres Major", cues: "Slight bend in elbows; sweep bar down to thighs using your lats." },
  { name: "Face Pulls", group: "Back", category: "Accessory", defaultSets: 3, defaultReps: "12-15", muscles: "Rear Delts, Rotator Cuff, Traps", cues: "Pull rope to forehead/eyes with thumbs back; external rotation at peak." },
  { name: "Dumbbell Shrugs", group: "Back", category: "Optional Extra", defaultSets: 3, defaultReps: "12-15", muscles: "Upper Traps", cues: "Lift shoulders straight up toward ears; pause 1 second at top." },

  { name: "Overhead Shoulder Press", group: "Shoulders", category: "Primary", defaultSets: 3, defaultReps: "8-10", muscles: "Front & Side Delts, Triceps", cues: "Brace core and glutes; press weights overhead without excessive lower-back arch." },
  { name: "Seated Dumbbell Shoulder Press", group: "Shoulders", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Front & Side Delts, Triceps", cues: "Bench slightly reclined (75-80 deg); lower to ear level with elbows slightly forward." },
  { name: "Lateral Raises", group: "Shoulders", category: "Accessory", defaultSets: 3, defaultReps: "12-15", muscles: "Side Delts", cues: "Lead with elbows to shoulder height; control the descent without swinging torso." },
  { name: "Cable Lateral Raises", group: "Shoulders", category: "Accessory", defaultSets: 3, defaultReps: "12-15 / side", muscles: "Side Delts", cues: "Set pulley at wrist height; sweep arm out smoothly with constant tension." },
  { name: "Rear Delt Machine Fly", group: "Shoulders", category: "Accessory", defaultSets: 3, defaultReps: "12-15", muscles: "Rear Delts, Upper Back", cues: "Push handles wide rather than pinching shoulder blades hard together." },

  { name: "Goblet Squat", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Quads, Glutes", cues: "Hold one dumbbell at the chest and sit between the hips." },
  { name: "Walking Lunge", group: "Legs", category: "Accessory", defaultSets: 3, defaultReps: "8-12 / side", muscles: "Quads, Glutes", cues: "Long step, front heel down, back knee toward the floor." },
  { name: "Barbell Back Squat", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "6-10", muscles: "Quads, Glutes, Core", cues: "Brace core; sit between hips to comfortable depth and drive through mid-foot." },
  { name: "Leg Press", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Quads, Glutes", cues: "Feet shoulder-width; stop before lower back rounds; avoid locking knees." },
  { name: "Hack Squat", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Quads, Glutes", cues: "Keep back and hips flat against pad; controlled depth and smooth drive up." },
  { name: "Romanian Deadlift (RDL)", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-10", muscles: "Hamstrings, Glutes, Lower Back", cues: "Soft knee bend; hinge hips straight back keeping bar/dumbbells close to shins." },
  { name: "Bulgarian Split Squat", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-10 / side", muscles: "Quads, Glutes", cues: "Keep torso steady; lower back knee toward floor and push through front foot." },
  { name: "Leg Curls or Glute Bridges", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "10-12", muscles: "Hamstrings, Glutes", cues: "Control the negative; keep hips neutral and squeeze at peak contraction." },
  { name: "Seated Leg Extensions", group: "Legs", category: "Accessory", defaultSets: 3, defaultReps: "10-15", muscles: "Quadriceps", cues: "Smooth controlled reps; adjust pad above ankles; pause briefly at top." },
  { name: "Hip Thrust", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Glutes, Hamstrings", cues: "Upper back on bench; tuck chin and squeeze glutes hard at full hip extension." },
  { name: "Standing Calf Raises", group: "Legs", category: "Accessory", defaultSets: 3, defaultReps: "12-15", muscles: "Gastrocnemius, Soleus", cues: "Full stretch at bottom for 1-2s; drive high onto balls of feet without bounce." },

  { name: "Dumbbell Curl", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "8-12", muscles: "Biceps", cues: "Elbows stay still. Curl up and lower all the way." },
  { name: "Incline Seated Dumbbell Curls", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Biceps (Long Head)", cues: "Set bench 45-60 deg; keep elbows pinned back for full stretch at bottom." },
  { name: "Barbell or EZ-Bar Curls", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "8-12", muscles: "Biceps", cues: "Keep elbows tucked at sides; avoid swinging back on the lift." },
  { name: "Dumbbell Hammer Curls", group: "Arms", category: "Optional Extra", defaultSets: 3, defaultReps: "10-12", muscles: "Brachialis, Forearms, Biceps", cues: "Neutral grip (palms facing); control the eccentric without torso sway." },
  { name: "Preacher Curls", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Biceps (Short Head)", cues: "Full controlled stretch without snapping elbows at bottom." },
  { name: "Cable Tricep Pushdowns", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Triceps (Lateral & Medial Head)", cues: "Pin elbows to sides; extend fully at bottom and control return to 90 deg." },
  { name: "Overhead Cable Tricep Extensions", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Triceps (Long Head)", cues: "Keep elbows tucked and fixed overhead; full stretch behind head each rep." },
  { name: "Skull Crushers (EZ-Bar)", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "8-12", muscles: "Triceps", cues: "Angle upper arms slightly back; lower bar behind forehead for full stretch." },

  { name: "Crunch", group: "Core", category: "Core", defaultSets: 3, defaultReps: "12-20", muscles: "Abs", cues: "Curl the ribs toward the hips. Do not yank the neck." },
  { name: "Dead Bug", group: "Core", category: "Core", defaultSets: 3, defaultReps: "8-10 / side", muscles: "Deep Core", cues: "Low back stays on the floor as the opposite arm and leg reach out." },
  { name: "Hanging Leg Raises", group: "Core", category: "Core", defaultSets: 3, defaultReps: "10-15", muscles: "Lower Abs, Hip Flexors", cues: "Curl pelvis up toward ribs; avoid swinging by controlling the descent." },
  { name: "Cable Crunches", group: "Core", category: "Core", defaultSets: 3, defaultReps: "12-15", muscles: "Upper & Lower Abs", cues: "Keep hips fixed; curl ribs down toward pelvis rather than bowing straight." },
  { name: "Pallof Press", group: "Core", category: "Optional Extra", defaultSets: 3, defaultReps: "10-12 / side", muscles: "Obliques, Deep Core", cues: "Press cable straight out from chest; resist rotation and keep ribs stacked." },
  { name: "Plank", group: "Core", category: "Core", defaultSets: 3, defaultReps: "45-60s", muscles: "Deep Core, Glutes", cues: "Brace abs and glutes; keep hips level without sagging." }
];

window.READY_PLANS = [
  {
    id: "hour-push",
    name: "Hour Push",
    minutes: "About 60 min",
    blurb: "Chest, shoulders, then triceps. Press first, while you are fresh. Mostly 6–12 reps.",
    days: [
      ["Push Day", [
        ["Bench Press", 4, "6-10"],
        ["Incline Dumbbell Press", 3, "8-12"],
        ["Overhead Shoulder Press", 3, "8-10"],
        ["Lateral Raises", 3, "12-15"],
        ["Cable Tricep Pushdowns", 3, "10-12"],
        ["Overhead Cable Tricep Extensions", 2, "10-12"]
      ]]
    ]
  },
  {
    id: "hour-pull",
    name: "Hour Pull",
    minutes: "About 60 min",
    blurb: "A vertical pull, a row, then biceps. That covers back width, back thickness, and arms.",
    days: [
      ["Pull Day", [
        ["Pull-Ups or Lat Pulldowns", 4, "6-10"],
        ["Barbell Bent-Over Row", 4, "6-10"],
        ["Seated Cable Row", 3, "8-12"],
        ["Face Pulls", 3, "12-15"],
        ["Barbell or EZ-Bar Curls", 3, "8-12"],
        ["Dumbbell Hammer Curls", 2, "10-12"]
      ]]
    ]
  },
  {
    id: "hour-legs",
    name: "Hour Legs",
    minutes: "About 60 min",
    blurb: "Squat, then a hip hinge, then quads, hamstrings, and calves on machines.",
    days: [
      ["Leg Day", [
        ["Barbell Back Squat", 4, "6-10"],
        ["Romanian Deadlift (RDL)", 3, "8-10"],
        ["Leg Press", 3, "8-12"],
        ["Seated Leg Extensions", 3, "10-15"],
        ["Leg Curls or Glute Bridges", 3, "10-12"],
        ["Standing Calf Raises", 3, "12-15"]
      ]]
    ]
  },
  {
    id: "back-biceps",
    name: "Back and Biceps",
    minutes: "About 40 min",
    blurb: "A shorter pull day: pulldown, two rows, then curls.",
    days: [
      ["Back and Biceps", [
        ["Pull-Ups or Lat Pulldowns", 3, "8-12"],
        ["Seated Cable Row", 3, "8-12"],
        ["Single-Arm Dumbbell Row", 3, "8-12"],
        ["Face Pulls", 2, "12-15"],
        ["Barbell or EZ-Bar Curls", 3, "8-12"],
        ["Dumbbell Hammer Curls", 2, "10-12"]
      ]]
    ]
  },
  {
    id: "short-core",
    name: "Short Core",
    minutes: "About 20 min",
    blurb: "A short finisher: brace, lower abs, upper abs, then anti-rotation.",
    days: [
      ["Core", [
        ["Plank", 3, "40-60s"],
        ["Hanging Leg Raises", 3, "8-12"],
        ["Cable Crunches", 3, "12-15"],
        ["Pallof Press", 3, "10-12 / side"]
      ]]
    ]
  }
];
