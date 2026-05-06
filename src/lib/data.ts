export type Lift = "Incline Press" | "OHP" | "Squat" | "Deadlift";

export interface TrainingMaxes {
  "Incline Press": number;
  OHP: number;
  Squat: number;
  Deadlift: number;
}

export interface ExerciseLog {
  sets: string[];
  reps: string[];
  rir: string;
  notes: string;
  completed: boolean;
}

export interface SessionLog {
  [exerciseName: string]: ExerciseLog;
}

export interface WeekLog {
  sessions: { [sessionName: string]: SessionLog };
  bodyweight: string;
  sleep: string;
  energy: string;
  jointPain: string;
}

export interface AppData {
  trainingMaxes: TrainingMaxes;
  bodyweight: number;
  weekLogs: { [week: number]: WeekLog };
}

export const DEFAULT_DATA: AppData = {
  trainingMaxes: { "Incline Press": 80, OHP: 60, Squat: 120, Deadlift: 150 },
  bodyweight: 93,
  weekLogs: {},
};

export const WEEK_META: Record<number, {
  cycle: number; weekInCycle: number; pcts: [number,number,number];
  fslPct: number | null; fslLabel: string; dlFsl: string;
  isDeload: boolean; accNote: string; cardio: string;
}> = {
  1:  { cycle:1, weekInCycle:1, pcts:[65,75,85], fslPct:65, fslLabel:"3×5",       dlFsl:"2×5",   isDeload:false, accNote:"Minus 1 set on each accessory",       cardio:"8-10k steps, no HIIT" },
  2:  { cycle:1, weekInCycle:2, pcts:[70,80,90], fslPct:70, fslLabel:"3×5",       dlFsl:"2×5",   isDeload:false, accNote:"Minus 1 set on isolations only",      cardio:"9-10k steps, 1-2 LISS" },
  3:  { cycle:1, weekInCycle:3, pcts:[75,85,95], fslPct:75, fslLabel:"3×5",       dlFsl:"2×5",   isDeload:false, accNote:"Full listed sets if recovery good",    cardio:"9-11k steps, 2 LISS" },
  4:  { cycle:1, weekInCycle:4, pcts:[40,50,60], fslPct:null, fslLabel:"Deload",  dlFsl:"Deload", isDeload:true,  accNote:"50-60% of normal sets",               cardio:"9-10k steps, easy LISS" },
  5:  { cycle:2, weekInCycle:1, pcts:[65,75,85], fslPct:65, fslLabel:"5×5",       dlFsl:"2-3×5", isDeload:false, accNote:"Full sets",                           cardio:"10-12k steps, 2 LISS" },
  6:  { cycle:2, weekInCycle:2, pcts:[70,80,90], fslPct:70, fslLabel:"5×5",       dlFsl:"2-3×5", isDeload:false, accNote:"Full sets",                           cardio:"10-12k steps, 2 LISS" },
  7:  { cycle:2, weekInCycle:3, pcts:[75,85,95], fslPct:75, fslLabel:"5×5",       dlFsl:"2-3×5", isDeload:false, accNote:"Full sets; no grinders",              cardio:"10-12k steps, optional HIIT ×1" },
  8:  { cycle:2, weekInCycle:4, pcts:[40,50,60], fslPct:null, fslLabel:"Deload",  dlFsl:"Deload", isDeload:true,  accNote:"50-70% of normal sets",               cardio:"Easy cardio only" },
  9:  { cycle:3, weekInCycle:1, pcts:[65,75,85], fslPct:65, fslLabel:"5×5/3×5",  dlFsl:"2-3×5", isDeload:false, accNote:"Full sets if performance stable",      cardio:"10-12k steps, 2 LISS" },
  10: { cycle:3, weekInCycle:2, pcts:[70,80,90], fslPct:70, fslLabel:"5×5/3×5",  dlFsl:"2-3×5", isDeload:false, accNote:"Full sets",                           cardio:"10-12k steps, 2 LISS" },
  11: { cycle:3, weekInCycle:3, pcts:[75,85,95], fslPct:75, fslLabel:"5×5/3×5",  dlFsl:"2-3×5", isDeload:false, accNote:"0-1 RIR only on safe isolations",     cardio:"Steady cardio, no chaos" },
  12: { cycle:3, weekInCycle:4, pcts:[40,50,60], fslPct:null, fslLabel:"Deload",  dlFsl:"Deload", isDeload:true,  accNote:"40-50% fewer sets",                   cardio:"Easy steps, LISS only" },
};

export const TM_INCREMENTS: Record<Lift, number> = {
  "Incline Press": 2.5, OHP: 2.0, Squat: 5.0, Deadlift: 5.0,
};

export interface Exercise {
  name: string; sets: string; reps: string; rir: string;
  rest: string; notes: string; isMain: boolean; tmLift?: Lift; isFSL?: boolean;
}

export const SESSION_EXERCISES: Record<string, Exercise[]> = {
  "Push A": [
    { name:"Incline Barbell Press — 5's PRO", sets:"3",   reps:"5 each",  rir:"2-4", rest:"3-4 min",    notes:"Main strength anchor. No AMRAP.", isMain:true, tmLift:"Incline Press" },
    { name:"Incline Barbell Press — FSL",     sets:"3-5", reps:"5",       rir:"2-4", rest:"2-3 min",    notes:"Cycle 1: 3×5. Later: 5×5.",       isMain:true, tmLift:"Incline Press", isFSL:true },
    { name:"DB Incline Press",      sets:"2",   reps:"8-12",  rir:"1-2", rest:"2 min",     notes:"Reduced; FSL adds pressing volume.", isMain:false },
    { name:"Low-to-High Cable Fly", sets:"2",   reps:"12-15", rir:"1-2", rest:"90 sec",    notes:"Controlled stretch; no ego loading.", isMain:false },
    { name:"Cable Lateral Raise",   sets:"3",   reps:"12-20", rir:"1-2", rest:"60-90 sec", notes:"Side delt; low systemic fatigue.", isMain:false },
    { name:"OH Cable Triceps Ext",  sets:"3",   reps:"10-15", rir:"1-2", rest:"90 sec",    notes:"Long-head triceps bias.", isMain:false },
    { name:"Cable Pushdown",        sets:"2",   reps:"12-20", rir:"0-2", rest:"60-90 sec", notes:"Shortened triceps.", isMain:false },
  ],
  "Legs A": [
    { name:"Back Squat — 5's PRO", sets:"3",   reps:"5 each", rir:"2-4", rest:"3-4 min", notes:"Main lower-body anchor.", isMain:true, tmLift:"Squat" },
    { name:"Back Squat — FSL",     sets:"3-5", reps:"5",      rir:"2-4", rest:"2-3 min", notes:"Cycle 1: 3×5. Later: 5×5.", isMain:true, tmLift:"Squat", isFSL:true },
    { name:"Romanian Deadlift",    sets:"2",   reps:"6-10",   rir:"2",   rest:"3 min",   notes:"Reduced; squat FSL adds fatigue.", isMain:false },
    { name:"Leg Extension",        sets:"3",   reps:"12-15",  rir:"1-2", rest:"90 sec",  notes:"Direct quad; no extra spinal fatigue.", isMain:false },
    { name:"Seated Leg Curl",      sets:"3",   reps:"10-15",  rir:"1-2", rest:"90 sec",  notes:"Seated preferred if available.", isMain:false },
    { name:"Calf Raise",           sets:"4",   reps:"10-20",  rir:"1-2", rest:"60-90 sec", notes:"Full stretch, controlled reps.", isMain:false },
    { name:"Nordic Curl",          sets:"1-2", reps:"4-6",    rir:"2-3", rest:"2 min",   notes:"Submaximal. Do not chase failure.", isMain:false },
  ],
  "Pull A": [
    { name:"Strict Barbell Row",    sets:"3",   reps:"5-8",   rir:"2",   rest:"2-3 min",   notes:"Not 5/3/1. Keep torso strict.", isMain:false },
    { name:"Lat Pulldown",          sets:"3",   reps:"8-12",  rir:"1-2", rest:"2 min",     notes:"Vertical pull volume.", isMain:false },
    { name:"Chest-Supported Row",   sets:"3",   reps:"8-12",  rir:"1-2", rest:"2 min",     notes:"Back volume; no lower-back tax.", isMain:false },
    { name:"Straight-Arm Pulldown", sets:"2",   reps:"12-15", rir:"1-2", rest:"90 sec",    notes:"Lat isolation.", isMain:false },
    { name:"Reverse Pec Deck",      sets:"3",   reps:"15-20", rir:"1",   rest:"60-90 sec", notes:"Rear delts & scapular balance.", isMain:false },
    { name:"Incline DB Curl",       sets:"3",   reps:"8-12",  rir:"1-2", rest:"90 sec",    notes:"Biceps in lengthened position.", isMain:false },
    { name:"Reverse EZ Curl",       sets:"2-3", reps:"10-15", rir:"1-2", rest:"90 sec",    notes:"Brachioradialis/forearm bias.", isMain:false },
    { name:"Wrist Curl",            sets:"2",   reps:"15-25", rir:"1",   rest:"60 sec",    notes:"Forearm flexors.", isMain:false },
    { name:"Reverse Wrist Curl",    sets:"2",   reps:"15-25", rir:"1",   rest:"60 sec",    notes:"Forearm extensors.", isMain:false },
    { name:"Shrugs",                sets:"2",   reps:"10-15", rir:"1-2", rest:"90 sec",    notes:"Controlled, no bouncing.", isMain:false },
  ],
  "Push B": [
    { name:"Overhead Press — 5's PRO", sets:"3",   reps:"5 each", rir:"2-4", rest:"3-4 min",    notes:"Shoulder strength anchor.", isMain:true, tmLift:"OHP" },
    { name:"Overhead Press — FSL",     sets:"3-5", reps:"5",      rir:"2-4", rest:"2-3 min",    notes:"Cycle 1: 3×5. Later: 5×5.", isMain:true, tmLift:"OHP", isFSL:true },
    { name:"Smith/Incline Press",   sets:"2",   reps:"8-12",  rir:"1-2", rest:"2 min",     notes:"Pick ONE. Not both.", isMain:false },
    { name:"Pec Fly",               sets:"2",   reps:"12-20", rir:"1-2", rest:"90 sec",    notes:"Chest hypertrophy, lower joint stress.", isMain:false },
    { name:"Cable Lateral Raise",   sets:"4",   reps:"12-20", rir:"0-2", rest:"60-90 sec", notes:"Side delt priority.", isMain:false },
    { name:"OH Triceps Ext",        sets:"2",   reps:"10-15", rir:"1-2", rest:"90 sec",    notes:"Long-head triceps.", isMain:false },
    { name:"Cable Pushdown",        sets:"2",   reps:"12-20", rir:"0-2", rest:"60-90 sec", notes:"Finish triceps.", isMain:false },
  ],
  "Legs B": [
    { name:"Heavy Leg Press",       sets:"4",   reps:"8-12",      rir:"1-2",   rest:"2-3 min",   notes:"Controlled heavy hypertrophy. No 5/3/1.", isMain:false },
    { name:"Bulgarian Split Squat", sets:"2-3", reps:"8-12/leg",  rir:"2",     rest:"2 min",     notes:"Unilateral or machine.", isMain:false },
    { name:"Leg Extension",         sets:"3",   reps:"12-15",     rir:"1",     rest:"90 sec",    notes:"Quad isolation.", isMain:false },
    { name:"Leg Curl",              sets:"3",   reps:"10-15",     rir:"1-2",   rest:"90 sec",    notes:"Second hamstring exposure.", isMain:false },
    { name:"Calf Raise",            sets:"4",   reps:"10-20",     rir:"1",     rest:"60-90 sec", notes:"Calves twice weekly.", isMain:false },
    { name:"Nordic Hold",           sets:"2-3", reps:"10-20 sec", rir:"Clean", rest:"90 sec",    notes:"Controlled isometric.", isMain:false },
  ],
  "Pull B": [
    { name:"Deadlift — 5's PRO",  sets:"3",   reps:"5 each", rir:"2-4", rest:"3-5 min",   notes:"Main hinge anchor. No AMRAP Cycle 1.", isMain:true, tmLift:"Deadlift" },
    { name:"Deadlift — FSL",      sets:"2-3", reps:"5",      rir:"2-4", rest:"3 min",     notes:"Cycle 1: 2×5. Later: max 3×5.",       isMain:true, tmLift:"Deadlift", isFSL:true },
    { name:"Weighted Pull-Up",    sets:"3",   reps:"5-8",    rir:"1-2", rest:"2-3 min",   notes:"Heavy vertical pull.", isMain:false },
    { name:"Chest-Supported Row", sets:"3",   reps:"8-12",   rir:"1-2", rest:"2 min",     notes:"Back volume; no spinal fatigue.", isMain:false },
    { name:"Reverse Pec Deck",    sets:"2",   reps:"15-20",  rir:"1",   rest:"60-90 sec", notes:"Reduce if shoulders beaten up.", isMain:false },
    { name:"Incline DB Curl",     sets:"2",   reps:"8-12",   rir:"1-2", rest:"90 sec",    notes:"Second biceps exposure.", isMain:false },
    { name:"Reverse EZ Curl",     sets:"2",   reps:"10-15",  rir:"1-2", rest:"90 sec",    notes:"Forearms/brachioradialis.", isMain:false },
    { name:"Wrist Curl",          sets:"2",   reps:"15-25",  rir:"1",   rest:"60 sec",    notes:"Forearms.", isMain:false },
    { name:"Reverse Wrist Curl",  sets:"2",   reps:"15-25",  rir:"1",   rest:"60 sec",    notes:"Forearm extensors.", isMain:false },
    { name:"Shrugs",              sets:"1-2", reps:"10-15",  rir:"1-2", rest:"90 sec",    notes:"Optional if deadlifts/rows crush traps.", isMain:false },
  ],
};

export const SESSIONS = ["Push A","Legs A","Pull A","Push B","Legs B","Pull B"] as const;

export function calcWeight(tm: number, pct: number): number {
  return Math.round(tm * pct / 100 / 2.5) * 2.5;
}
