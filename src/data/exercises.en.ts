import { lang } from '../i18n';
import { type Exercise, type Level } from './exercises';

/** İngilizce içerik: [ad, ekipman, kaslar, adımlar, ipucu] */
type En = [string, string, string, string[], string];

const EN: Record<string, En> = {
  pushup: ['Push-up', 'Bodyweight', 'Chest, front delts, triceps', ['Hands slightly wider than shoulders, body in a straight line.', 'Lower your chest toward the floor, elbows at ~45°.', 'Press the floor away to return.'], 'Don\'t let your hips sag; brace abs and glutes.'],
  'knee-pushup': ['Knee Push-up', 'Bodyweight', 'Chest, triceps', ['Knees down, body straight from knees to head.', 'Lower your chest under control.', 'Press back up.'], 'Great stepping stone to full push-ups.'],
  'decline-pushup': ['Decline Push-up', 'Chair / couch', 'Upper chest, shoulders', ['Feet on a chair, hands on the floor.', 'Keep head neutral and lower your chest.', 'Press up powerfully.'], 'Higher feet = more upper chest and shoulders.'],
  'bench-press': ['Bench Press', 'Barbell, bench', 'Chest, front delts, triceps', ['Lie on the bench, squeeze shoulder blades back and down.', 'Lower the bar to your lower chest.', 'Drive through your feet and press up.'], 'Always use a spotter for heavy sets.'],
  'incline-db-press': ['Incline Dumbbell Press', 'Dumbbells, incline bench', 'Upper chest, front delts', ['Set the bench to 30-45°.', 'Lower the dumbbells to chest level.', 'Press up, bringing them slightly together.'], 'Keep elbows slightly tucked.'],
  'cable-fly': ['Cable Fly', 'Cable station', 'Chest', ['Set pulleys at shoulder height, step forward.', 'Elbows soft, bring hands together in front.', 'Open back up feeling the stretch.'], 'Focus on the squeeze, not the weight.'],
  'dips-chest': ['Chest Dips', 'Parallel bars', 'Lower chest, triceps', ['Arms straight on the bars, lean forward.', 'Descend until shoulders reach elbow level.', 'Push yourself back up.'], 'Leaning forward hits chest; upright hits triceps.'],
  pullup: ['Pull-up', 'Pull-up bar', 'Lats, biceps', ['Grip slightly wider than shoulders, palms forward.', 'Pull your chest toward the bar until chin clears it.', 'Lower all the way under control.'], 'Can\'t do one yet? Start with band-assisted or negatives.'],
  'inverted-row': ['Table Row', 'Sturdy table', 'Mid back, rear delts', ['Lie under a sturdy table and grip the edge.', 'Body straight, pull chest to the table.', 'Lower slowly.'], 'Make sure the table is sturdy!'],
  superman: ['Superman', 'Bodyweight', 'Lower back, glutes', ['Lie face down, arms forward.', 'Lift arms and legs at the same time.', 'Hold 2 s, lower slowly.'], 'Don\'t crank your neck back.'],
  'lat-pulldown': ['Lat Pulldown', 'Lat machine', 'Lats, biceps', ['Wide grip, knees locked under the pad.', 'Pull the bar to your upper chest, elbows down.', 'Let it rise under control.'], 'Don\'t swing; pull with your back.'],
  'barbell-row': ['Barbell Row', 'Barbell', 'Mid back, lats, rear delts', ['Hinge at hips, back flat, bar in front of knees.', 'Row the bar to your belly.', 'Lower under control.'], 'Never round your lower back.'],
  'seated-row': ['Seated Cable Row', 'Cable machine', 'Mid back, rhomboids', ['Sit tall and grab the handle.', 'Squeeze shoulder blades and row to your stomach.', 'Slowly extend the arms.'], 'Chest up, don\'t lean back.'],
  deadlift: ['Deadlift', 'Barbell', 'Lower back, glutes, hamstrings, back', ['Bar over mid-foot, hip-width stance.', 'Flat back, push hips back and grip the bar.', 'Push the floor away, keep the bar close, lock hips.'], 'Nail technique before adding weight.'],
  'db-row': ['One-Arm Dumbbell Row', 'Dumbbell / water jug', 'Lats, mid back', ['One hand and knee on a bench/chair, back flat.', 'Row the weight to your hip.', 'Lower slowly.'], 'At home, use a full water jug or a bag.'],
  'pike-pushup': ['Pike Push-up', 'Bodyweight', 'Front & side delts, triceps', ['Get into an inverted V, hips high.', 'Lower your head between your hands.', 'Press back up.'], 'Builds toward handstand push-ups.'],
  ohp: ['Overhead Press', 'Barbell', 'Shoulders, triceps, core', ['Bar on collarbones, stand tall.', 'Press the bar overhead.', 'Lower under control.'], 'Squeeze glutes and abs; don\'t overarch.'],
  'db-shoulder-press': ['Dumbbell Shoulder Press', 'Dumbbells', 'Front & side delts', ['Seated, dumbbells at ear level.', 'Press overhead.', 'Lower slowly.'], 'Keep your back against the bench.'],
  'lateral-raise': ['Lateral Raise', 'Dumbbells / water bottles', 'Side delts', ['Stand, dumbbells at your sides.', 'Elbows soft, raise arms to shoulder height.', 'Lower slowly.'], 'Light weight + high reps works best.'],
  'face-pull': ['Face Pull', 'Cable + rope', 'Rear delts, rotator cuff', ['Set pulley at face height, grab the rope.', 'Pull toward your face, hands beside ears.', 'Release under control.'], 'Belongs in every program for shoulder health.'],
  'reverse-fly': ['Reverse Fly', 'Dumbbells', 'Rear delts, upper back', ['Hinge forward, back flat.', 'Open arms out, squeeze shoulder blades.', 'Lower slowly.'], 'Light weight, strict form.'],
  'db-curl': ['Dumbbell Curl', 'Dumbbells', 'Biceps', ['Stand, palms forward.', 'Keep elbows fixed and curl to shoulders.', 'Lower slowly.'], 'No swinging.'],
  'hammer-curl': ['Hammer Curl', 'Dumbbells', 'Biceps, brachialis, forearms', ['Palms facing each other.', 'Curl from the elbow.', 'Lower under control.'], 'Great for arm thickness.'],
  'barbell-curl': ['Barbell Curl', 'Barbell / EZ bar', 'Biceps', ['Shoulder-width grip.', 'Elbows close to body, curl up.', 'Lower slowly.'], 'EZ bar is easier on the wrists.'],
  'towel-curl': ['Towel Curl', 'Towel', 'Biceps', ['Loop a towel under your foot, hold both ends.', 'Resist with your foot, curl up.', 'Release under control.'], 'Adjust resistance with your foot.'],
  'bench-dip': ['Chair Dips', 'Chair', 'Triceps', ['Hands on the chair edge, legs out front.', 'Bend elbows to 90°.', 'Press back up.'], 'Bend elbows back, not out.'],
  'diamond-pushup': ['Diamond Push-up', 'Bodyweight', 'Triceps, inner chest', ['Make a diamond with thumbs and index fingers.', 'Lower your chest to your hands.', 'Press up.'], 'Too hard? Do it from your knees.'],
  'triceps-pushdown': ['Triceps Pushdown', 'Cable + rope/bar', 'Triceps', ['Elbows pinned to your sides.', 'Extend arms fully down.', 'Return slowly.'], 'Keep elbows still.'],
  'skull-crusher': ['Skull Crusher', 'EZ bar, bench', 'Triceps (long head)', ['Lie on a bench, bar overhead.', 'Bend elbows, lower bar toward forehead.', 'Extend back up.'], 'Don\'t flare the elbows.'],
  'overhead-ext': ['Overhead Triceps Extension', 'Dumbbell', 'Triceps', ['Hold a dumbbell overhead with both hands.', 'Lower it behind your head.', 'Extend back up.'], 'Elbows point to the ceiling.'],
  'squat-bw': ['Bodyweight Squat', 'Bodyweight', 'Quads, glutes', ['Feet shoulder-width.', 'Push hips back and bend knees.', 'Drive through heels to stand.'], 'Don\'t let knees cave in.'],
  'back-squat': ['Back Squat', 'Barbell, rack', 'Quads, glutes, core', ['Bar on upper back.', 'Descend to parallel or below.', 'Chest up, drive up.'], 'Always set the safety bars.'],
  lunge: ['Lunge', 'Bodyweight / dumbbells', 'Quads, glutes', ['Take a big step forward.', 'Lower until the back knee nears the floor.', 'Push through the front heel to return.'], 'Keep your torso upright.'],
  bulgarian: ['Bulgarian Split Squat', 'Chair / bench', 'Quads, glutes', ['Rear foot on a chair.', 'Lower with the front leg.', 'Drive through the front heel.'], 'One of the best leg moves you can do at home.'],
  'leg-press': ['Leg Press', 'Leg press machine', 'Quads, glutes', ['Feet shoulder-width on the platform.', 'Bend knees to 90°.', 'Press up without locking knees.'], 'Keep your lower back on the pad.'],
  rdl: ['Romanian Deadlift', 'Barbell / dumbbells', 'Hamstrings, glutes', ['Soft knees, weight in front.', 'Push hips back, slide weight down your legs.', 'Feel the hamstring stretch, drive hips forward.'], 'Back stays flat.'],
  'leg-curl': ['Leg Curl', 'Leg curl machine', 'Hamstrings', ['Set up lying/seated on the machine.', 'Curl heels toward glutes.', 'Release slowly.'], 'Keep hips on the pad.'],
  'leg-ext': ['Leg Extension', 'Leg extension machine', 'Quads', ['Pad in front of your ankles.', 'Extend legs fully.', 'Lower under control.'], 'Squeeze for 1 s at the top.'],
  'calf-raise': ['Calf Raise', 'Step / machine', 'Calves', ['Balls of feet on a step.', 'Raise heels as high as possible.', 'Drop heels below the step.'], 'Use full range of motion.'],
  'wall-sit': ['Wall Sit', 'Wall', 'Quads', ['Back against the wall.', 'Slide down until knees are at 90°.', 'Hold the position.'], 'Keep breathing.'],
  'glute-bridge': ['Glute Bridge', 'Bodyweight', 'Glutes, hamstrings', ['Lie on your back, knees bent.', 'Squeeze glutes and lift hips.', 'Hold 2 s at the top, lower.'], 'Push through your heels.'],
  'hip-thrust': ['Hip Thrust', 'Barbell, bench', 'Glutes', ['Upper back on bench, padded bar on hips.', 'Drive hips to the ceiling.', 'Squeeze at the top, lower under control.'], 'Keep your chin tucked.'],
  'donkey-kick': ['Donkey Kick', 'Bodyweight', 'Glutes', ['Get on all fours.', 'Drive one bent leg toward the ceiling.', 'Lower slowly.'], 'Move from the hip, not the lower back.'],
  'cable-kickback': ['Cable Kickback', 'Cable + ankle strap', 'Glutes', ['Attach the strap, face the machine.', 'Kick the leg back.', 'Return under control.'], 'Keep your torso still.'],
  'side-lying-abd': ['Side-Lying Leg Raise', 'Bodyweight', 'Glute medius', ['Lie on your side, legs straight.', 'Lift the top leg.', 'Lower slowly.'], 'Point toes slightly down.'],
  plank: ['Plank', 'Bodyweight', 'Core', ['Elbows under shoulders.', 'Body straight head to heels.', 'Brace and hold.'], 'Hips neither high nor low.'],
  crunch: ['Crunch', 'Bodyweight', 'Upper abs', ['On your back, knees bent.', 'Lift shoulders and crunch your abs.', 'Lower slowly.'], 'Don\'t pull on your neck.'],
  'leg-raise': ['Leg Raise', 'Bodyweight', 'Lower abs', ['Lie flat, legs straight.', 'Raise legs to 90°.', 'Lower slowly without touching the floor.'], 'Keep your lower back down.'],
  'russian-twist': ['Russian Twist', 'Bodyweight / weight', 'Obliques', ['Sit and lean back slightly.', 'Feet up, rotate side to side.', 'Stay controlled.'], 'Rotate from the torso, not the arms.'],
  'mountain-climber': ['Mountain Climber', 'Bodyweight', 'Core, cardio', ['Get into push-up position.', 'Drive knees to chest alternately.', 'Keep the pace.'], 'Keep hips stable.'],
  'hanging-knee': ['Hanging Knee Raise', 'Pull-up bar', 'Lower abs', ['Hang from the bar.', 'Pull knees to chest.', 'Lower without swinging.'], 'Go slow to kill the swing.'],
  'cable-crunch': ['Cable Crunch', 'Cable + rope', 'Abs', ['Kneel, rope beside your head.', 'Crunch elbows toward knees.', 'Return under control.'], 'Flex the spine, not the hips.'],
  'jumping-jack': ['Jumping Jack', 'Bodyweight', 'Full body', ['Stand, arms at sides.', 'Jump feet out, arms overhead.', 'Jump back to start.'], 'Perfect warm-up.'],
  'high-knees': ['High Knees', 'Bodyweight', 'Cardio, hip flexors', ['Run in place.', 'Drive knees to hip height.', 'Pump your arms.'], 'Stay on the balls of your feet.'],
  'jump-rope': ['Jump Rope', 'Jump rope', 'Calves, cardio', ['Turn the rope from your wrists.', 'Bounce lightly on your toes.', 'Keep a rhythm.'], 'Can burn 10-15 kcal per minute.'],
  'treadmill-hiit': ['Treadmill HIIT', 'Treadmill', 'Cardio', ['Warm up 5 min.', 'Run hard for 30 s.', 'Walk 60 s, repeat.'], '2-3 times a week is plenty.'],
  'incline-walk': ['Incline Walk', 'Treadmill', 'Cardio, glutes, calves', ['Set incline to 8-12%.', 'Speed 4.5-6 km/h.', 'Don\'t hold the rails.'], 'Low-impact and effective for fat loss.'],
  rowing: ['Rowing Machine', 'Rower', 'Full body, cardio', ['Drive with the legs first.', 'Then lean the torso back.', 'Finally pull with the arms.'], '60% of the power comes from the legs.'],
  bike: ['Stationary Bike', 'Bike', 'Legs, cardio', ['Set seat at hip height.', 'Pedal at a steady pace.', 'Increase resistance gradually.'], 'Knee-friendly cardio.'],
  burpee: ['Burpee', 'Bodyweight', 'Full body', ['Squat down, hands on the floor.', 'Jump feet back, do a push-up.', 'Jump feet in and leap up.'], 'Tired? Skip the push-up.'],
  'kb-swing': ['Kettlebell Swing', 'Kettlebell', 'Glutes, hamstrings, core, shoulders', ['Hike the kettlebell back between your legs.', 'Snap your hips forward explosively.', 'Let it float to chest height.'], 'Lift with your hips, not your arms.'],
  thruster: ['Thruster', 'Dumbbells / barbell', 'Legs, shoulders', ['Weight at shoulders, squat.', 'As you stand, press overhead.', 'Lower and repeat.'], 'One fluid motion.'],
  'bear-crawl': ['Bear Crawl', 'Bodyweight', 'Core, shoulders, legs', ['All fours, knees 5 cm off the floor.', 'Move opposite hand and foot.', 'Keep hips low.'], 'Imagine a glass of water on your back.'],
  'farmer-walk': ['Farmer Walk', 'Dumbbells / shopping bags', 'Grip, traps, core', ['Hold heavy weights at your sides.', 'Walk tall.', 'Shoulders back.'], 'Great for grip strength.'],
};

const LEVEL_EN: Record<Level, string> = { baslangic: 'Beginner', orta: 'Intermediate', ileri: 'Advanced' };

/** Egzersizi aktif dile göre döndürür */
export function loc(ex: Exercise): Exercise {
  if (lang !== 'en') return ex;
  const e = EN[ex.id];
  if (!e) return ex;
  return { ...ex, name: e[0], equipment: e[1], muscles: e[2], steps: e[3], tip: e[4], scheme: ex.scheme.replace('her kol', 'each arm').replace('her bacak', 'each leg').replace('sn', 's').replace('dk', 'min').replace('toplam', 'total').replace('sprint', 'sprint').replace('yürüyüş', 'walk') };
}

export const levelLabel = (l: Level, tr: string) => (lang === 'en' ? LEVEL_EN[l] : tr);
