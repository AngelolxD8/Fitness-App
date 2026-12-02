/* ==========================================================================
   Gym Log — Exercise Library & Optional Starter Preset
   Exposes:
     window.EXERCISE_LIBRARY  — categorized exercises for Plan Builder & Program editor
     window.STARTER_PPL_PLAN  — optional secondary Push / Pull / Legs template
   ========================================================================== */

window.EXERCISE_LIBRARY = [
  { name: "Incline Dumbbell Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Upper Chest, Front Delts, Triceps", cues: "Set bench 30-45 deg; lower dumbbells with control; keep shoulder blades retracted." },
  { name: "Flat Barbell Bench Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "6-10", muscles: "Chest, Front Delts, Triceps", cues: "Plant feet firmly; lower bar to mid-chest with control and press straight up." },
  { name: "Flat Dumbbell Bench Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Chest, Front Delts, Triceps", cues: "Keep wrists stacked over elbows; full stretch at bottom without flaring elbows." },
  { name: "Machine Chest Press", group: "Chest", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Chest, Triceps, Front Delts", cues: "Set seat so handles align with mid-chest; control the negative." },
  { name: "Single-Arm Cable Flys", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "10-12 / side", muscles: "Chest (Pectorals)", cues: "Maintain slight elbow bend; sweep arm across midline and squeeze chest at peak." },
  { name: "Pec Deck / Machine Fly", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "10-15", muscles: "Chest (Pectorals)", cues: "Keep chest proud; bring handles together smoothly and pause briefly." },
  { name: "Dips (Chest / Triceps)", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "8-12", muscles: "Lower Chest, Triceps, Front Delts", cues: "Lean slightly forward for chest focus; lower to 90 deg elbows with control." },
  { name: "Push-Ups", group: "Chest", category: "Accessory", defaultSets: 3, defaultReps: "10-20", muscles: "Chest, Triceps, Core", cues: "Keep body in one straight line from head to heels; full range of motion." },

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

  { name: "Barbell Back Squat", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "6-10", muscles: "Quads, Glutes, Core", cues: "Brace core; sit between hips to comfortable depth and drive through mid-foot." },
  { name: "Leg Press", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Quads, Glutes", cues: "Feet shoulder-width; stop before lower back rounds; avoid locking knees." },
  { name: "Hack Squat", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Quads, Glutes", cues: "Keep back and hips flat against pad; controlled depth and smooth drive up." },
  { name: "Romanian Deadlift (RDL)", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-10", muscles: "Hamstrings, Glutes, Lower Back", cues: "Soft knee bend; hinge hips straight back keeping bar/dumbbells close to shins." },
  { name: "Bulgarian Split Squat", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-10 / side", muscles: "Quads, Glutes", cues: "Keep torso steady; lower back knee toward floor and push through front foot." },
  { name: "Leg Curls or Glute Bridges", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "10-12", muscles: "Hamstrings, Glutes", cues: "Control the negative; keep hips neutral and squeeze at peak contraction." },
  { name: "Seated Leg Extensions", group: "Legs", category: "Accessory", defaultSets: 3, defaultReps: "10-15", muscles: "Quadriceps", cues: "Smooth controlled reps; adjust pad above ankles; pause briefly at top." },
  { name: "Hip Thrust", group: "Legs", category: "Primary", defaultSets: 3, defaultReps: "8-12", muscles: "Glutes, Hamstrings", cues: "Upper back on bench; tuck chin and squeeze glutes hard at full hip extension." },
  { name: "Standing Calf Raises", group: "Legs", category: "Accessory", defaultSets: 3, defaultReps: "12-15", muscles: "Gastrocnemius, Soleus", cues: "Full stretch at bottom for 1-2s; drive high onto balls of feet without bounce." },

  { name: "Incline Seated Dumbbell Curls", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Biceps (Long Head)", cues: "Set bench 45-60 deg; keep elbows pinned back for full stretch at bottom." },
  { name: "Barbell or EZ-Bar Curls", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "8-12", muscles: "Biceps", cues: "Keep elbows tucked at sides; avoid swinging back on the lift." },
  { name: "Dumbbell Hammer Curls", group: "Arms", category: "Optional Extra", defaultSets: 3, defaultReps: "10-12", muscles: "Brachialis, Forearms, Biceps", cues: "Neutral grip (palms facing); control the eccentric without torso sway." },
  { name: "Preacher Curls", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Biceps (Short Head)", cues: "Full controlled stretch without snapping elbows at bottom." },
  { name: "Cable Tricep Pushdowns", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Triceps (Lateral & Medial Head)", cues: "Pin elbows to sides; extend fully at bottom and control return to 90 deg." },
  { name: "Overhead Cable Tricep Extensions", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "10-12", muscles: "Triceps (Long Head)", cues: "Keep elbows tucked and fixed overhead; full stretch behind head each rep." },
  { name: "Skull Crushers (EZ-Bar)", group: "Arms", category: "Accessory", defaultSets: 3, defaultReps: "8-12", muscles: "Triceps", cues: "Angle upper arms slightly back; lower bar behind forehead for full stretch." },

  { name: "Hanging Leg Raises", group: "Core", category: "Core", defaultSets: 3, defaultReps: "10-15", muscles: "Lower Abs, Hip Flexors", cues: "Curl pelvis up toward ribs; avoid swinging by controlling the descent." },
  { name: "Cable Crunches", group: "Core", category: "Core", defaultSets: 3, defaultReps: "12-15", muscles: "Upper & Lower Abs", cues: "Keep hips fixed; curl ribs down toward pelvis rather than bowing straight." },
  { name: "Pallof Press", group: "Core", category: "Optional Extra", defaultSets: 3, defaultReps: "10-12 / side", muscles: "Obliques, Deep Core", cues: "Press cable straight out from chest; resist rotation and keep ribs stacked." },
  { name: "Plank", group: "Core", category: "Core", defaultSets: 3, defaultReps: "45-60s", muscles: "Deep Core, Glutes", cues: "Brace abs and glutes; keep hips level without sagging." }
];

window.STARTER_PPL_PLAN = {
  "Push Day": [
    { name: "Incline Dumbbell Press", category: "Primary", target: "3 × 8-12", muscles: "Upper Chest, Front Delts, Triceps", cues: "Set bench 30-45 deg; lower dumbbells with control; keep shoulder blades retracted." },
    { name: "Overhead Shoulder Press", category: "Primary", target: "3 × 8-10", muscles: "Front & Side Delts, Triceps", cues: "Brace core and glutes; press weights overhead without excessive lower-back arch." },
    { name: "Single-Arm Cable Flys", category: "Accessory", target: "3 × 10-12 / side", muscles: "Chest (Pectorals)", cues: "Maintain slight elbow bend; sweep arm across midline and squeeze chest at peak." },
    { name: "Lateral Raises", category: "Accessory", target: "3 × 12-15", muscles: "Side Delts", cues: "Lead with elbows to shoulder height; control the descent without swinging torso." },
    { name: "Cable Tricep Pushdowns", category: "Accessory", target: "3 × 10-12", muscles: "Triceps (Lateral & Medial Head)", cues: "Pin elbows to sides; extend fully at bottom and control return to 90 deg." },
    { name: "Overhead Cable Tricep Extensions", category: "Accessory", target: "3 × 10-12", muscles: "Triceps (Long Head)", cues: "Keep elbows tucked and fixed overhead; full stretch behind head each rep." }
  ],
  "Pull Day": [
    { name: "Pull-Ups or Lat Pulldowns", category: "Primary", target: "3 × 6-10", muscles: "Lats, Upper Back, Biceps", cues: "Full stretch at top; drive elbows down toward hips without swinging." },
    { name: "Seated Cable Row", category: "Primary", target: "3 × 8-12", muscles: "Mid-Back, Rhomboids, Lats", cues: "Keep chest tall; pull handle to lower ribs and squeeze shoulder blades." },
    { name: "Single-Arm Dumbbell Row", category: "Accessory", target: "3 × 8-12 / side", muscles: "Lats, Rear Delts, Core", cues: "Brace torso flat; pull dumbbell toward hip pocket with controlled tempo." },
    { name: "Face Pulls", category: "Accessory", target: "3 × 12-15", muscles: "Rear Delts, Rotator Cuff, Traps", cues: "Pull rope to forehead/eyes with thumbs back; external rotation at peak." },
    { name: "Incline Seated Dumbbell Curls", category: "Accessory", target: "3 × 10-12", muscles: "Biceps (Long Head)", cues: "Set bench 45-60 deg; keep elbows pinned back for full stretch at bottom." },
    { name: "Dumbbell Hammer Curls", category: "Optional Extra", target: "3 × 10-12", muscles: "Brachialis, Forearms, Biceps", cues: "Neutral grip (palms facing); control the eccentric without torso sway." }
  ],
  "Leg Day": [
    { name: "Leg Press", category: "Primary", target: "3 × 8-12", muscles: "Quads, Glutes", cues: "Feet shoulder-width; stop before lower back rounds; avoid locking knees." },
    { name: "Leg Curls or Glute Bridges", category: "Primary", target: "3 × 10-12", muscles: "Hamstrings, Glutes", cues: "Control the negative; keep hips neutral and squeeze at peak contraction." },
    { name: "Seated Leg Extensions", category: "Accessory", target: "3 × 10-15", muscles: "Quadriceps", cues: "Smooth controlled reps; adjust pad above ankles; pause briefly at top." },
    { name: "Standing Calf Raises", category: "Accessory", target: "3 × 12-15", muscles: "Gastrocnemius, Soleus", cues: "Full stretch at bottom for 1-2s; drive high onto balls of feet without bounce." },
    { name: "Hanging Leg Raises", category: "Core", target: "3 × 10-15", muscles: "Lower Abs, Hip Flexors", cues: "Curl pelvis up toward ribs; avoid swinging by controlling the descent." },
    { name: "Pallof Press", category: "Optional Extra", target: "3 × 10-12 / side", muscles: "Obliques, Deep Core", cues: "Press cable straight out from chest; resist rotation and keep ribs stacked." }
  ]
};
