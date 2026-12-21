// Exercise library. Photos and step-by-step text: free-exercise-db (public domain, github.com/yuhonas/free-exercise-db).
// Cues are written for this app.
export interface ExInfo { id: string; name: string; muscles: string; equipment: string; cues: string[]; steps: string[]; img: boolean }

export const LIBRARY: Record<string, ExInfo> = {
 "Side_Laterals_to_Front_Raise": {
  "id": "Side_Laterals_to_Front_Raise",
  "name": "Dumbbell front + lateral raise",
  "muscles": "Shoulders, Traps",
  "equipment": "Dumbbell",
  "cues": [
   "Soft bend in the elbows, wrists neutral",
   "Raise to shoulder height — no higher",
   "Lower slowly for 2–3 seconds, no swinging"
  ],
  "steps": [
   "In a standing position, hold a pair of dumbbells at your side. This will be your starting position.",
   "Keeping your elbows slightly bent, raise the weights directly in front of you to shoulder height, avoiding any swinging or cheating.",
   "At the top of the exercise move the weights out in front of you, keeping your arms extended.",
   "Lower the weights with a controlled motion.",
   "On the next repetition, raise the weights in front of you to shoulder height before moving the weights laterally to your sides."
  ],
  "img": true
 },
 "Face_Pull": {
  "id": "Face_Pull",
  "name": "Cable rope face pull",
  "muscles": "Shoulders, Middle Back",
  "equipment": "Cable",
  "cues": [
   "Rope at eye level, thumbs pointing back",
   "Pull to your forehead, elbows high and wide",
   "Squeeze shoulder blades, pause 1 second"
  ],
  "steps": [
   "Facing a high pulley with a rope or dual handles attached, pull the weight directly towards your face, separating your hands as you do so. Keep your upper arms parallel to the ground."
  ],
  "img": true
 },
 "Dumbbell_Shrug": {
  "id": "Dumbbell_Shrug",
  "name": "Dumbbell shrugs",
  "muscles": "Traps",
  "equipment": "Dumbbell",
  "cues": [
   "Arms straight, dumbbells at your sides",
   "Lift shoulders straight up toward ears",
   "Hold 1 second at the top — no rolling"
  ],
  "steps": [
   "Stand erect with a dumbbell on each hand (palms facing your torso), arms extended on the sides.",
   "Lift the dumbbells by elevating the shoulders as high as possible while you exhale. Hold the contraction at the top for a second. Tip: The arms should remain extended at all times. Refrain from using the biceps to help lift the dumbbells. Only the shoulders should be moving up and down.",
   "Lower the dumbbells back to the original position."
  ],
  "img": true
 },
 "Seated_Barbell_Military_Press": {
  "id": "Seated_Barbell_Military_Press",
  "name": "Seated barbell overhead press",
  "muscles": "Shoulders, Triceps",
  "equipment": "Barbell",
  "cues": [
   "Back flat against the pad, core braced",
   "Press straight up, finish with bar over head",
   "Lower to chin level under control"
  ],
  "steps": [
   "Sit on a Military Press Bench with a bar behind your head and either have a spotter give you the bar (better on the rotator cuff this way) or pick it up yourself carefully with a pronated grip (palms facing forward). Tip: Your grip should be wider than shoulder width and it should create a 90-degree angle between the forearm and the upper arm as the barbell goes down.",
   "Once you pick up the barbell with the correct grip length, lift the bar up over your head by locking your arms. Hold at about shoulder level and slightly in front of your head. This is your starting position.",
   "Lower the bar down to the collarbone slowly as you inhale.",
   "Lift the bar back up to the starting position as you exhale."
  ],
  "img": true
 },
 "Incline_Dumbbell_Press": {
  "id": "Incline_Dumbbell_Press",
  "name": "Incline dumbbell press",
  "muscles": "Chest, Shoulders, Triceps",
  "equipment": "Dumbbell",
  "cues": [
   "Bench at 30–45°, feet flat",
   "Elbows at about 45° from your body",
   "Press up and slightly in, lower to chest level"
  ],
  "steps": [
   "Lie back on an incline bench with a dumbbell in each hand atop your thighs. The palms of your hands will be facing each other.",
   "Then, using your thighs to help push the dumbbells up, lift the dumbbells one at a time so that you can hold them at shoulder width.",
   "Once you have the dumbbells raised to shoulder width, rotate your wrists forward so that the palms of your hands are facing away from you. This will be your starting position.",
   "Be sure to keep full control of the dumbbells at all times. Then breathe out and push the dumbbells up with your chest.",
   "Lock your arms at the top, hold for a second, and then start slowly lowering the weight. Tip Ideally, lowering the weights should take about twice as long as raising them."
  ],
  "img": true
 },
 "Incline_Dumbbell_Curl": {
  "id": "Incline_Dumbbell_Curl",
  "name": "Incline dumbbell curl",
  "muscles": "Biceps",
  "equipment": "Dumbbell",
  "cues": [
   "Lie back on a 45° bench, arms hanging",
   "Keep upper arms still, curl with palms up",
   "Lower all the way down slowly"
  ],
  "steps": [
   "Sit back on an incline bench with a dumbbell in each hand held at arms length. Keep your elbows close to your torso and rotate the palms of your hands until they are facing forward. This will be your starting position.",
   "While holding the upper arm stationary, curl the weights forward while contracting the biceps as you breathe out. Only the forearms should move. Continue the movement until your biceps are fully contracted and the dumbbells are at shoulder level. Hold the contracted position for a second.",
   "Slowly begin to bring the dumbbells back to starting position as your breathe in."
  ],
  "img": true
 },
 "Barbell_Curl": {
  "id": "Barbell_Curl",
  "name": "Barbell curl",
  "muscles": "Biceps, Forearms",
  "equipment": "Barbell",
  "cues": [
   "Shoulder-width grip, elbows pinned to sides",
   "Curl without leaning back",
   "Lower slowly to full arm extension"
  ],
  "steps": [
   "Stand up with your torso upright while holding a barbell at a shoulder-width grip. The palm of your hands should be facing forward and the elbows should be close to the torso. This will be your starting position.",
   "While holding the upper arms stationary, curl the weights forward while contracting the biceps as you breathe out. Tip: Only the forearms should move.",
   "Continue the movement until your biceps are fully contracted and the bar is at shoulder level. Hold the contracted position for a second and squeeze the biceps hard.",
   "Slowly begin to bring the bar back to starting position as your breathe in."
  ],
  "img": true
 },
 "Bench_Dips": {
  "id": "Bench_Dips",
  "name": "Bench dips",
  "muscles": "Triceps, Chest, Shoulders",
  "equipment": "Body Only",
  "cues": [
   "Hands on bench edge, fingers forward",
   "Lower until elbows reach 90°",
   "Keep hips close to the bench, push up through palms"
  ],
  "steps": [
   "For this exercise you will need to place a bench behind your back. With the bench perpendicular to your body, and while looking away from it, hold on to the bench on its edge with the hands fully extended, separated at shoulder width. The legs will be extended forward, bent at the waist and perpendicular to your torso. This will be your starting position.",
   "Slowly lower your body as you inhale by bending at the elbows until you lower yourself far enough to where there is an angle slightly smaller than 90 degrees between the upper arm and the forearm. Tip: Keep the elbows as close as possible throughout the movement. Forearms should always be pointing down.",
   "Using your triceps to bring your torso up again, lift yourself back to the starting position."
  ],
  "img": true
 },
 "Standing_Dumbbell_Triceps_Extension": {
  "id": "Standing_Dumbbell_Triceps_Extension",
  "name": "Overhead dumbbell tricep extension",
  "muscles": "Triceps",
  "equipment": "Dumbbell",
  "cues": [
   "Hold one dumbbell overhead with both hands",
   "Elbows point up and stay close to your head",
   "Lower behind head, extend fully"
  ],
  "steps": [
   "To begin, stand up with a dumbbell held by both hands. Your feet should be about shoulder width apart from each other. Slowly use both hands to grab the dumbbell and lift it over your head until both arms are fully extended.",
   "The resistance should be resting in the palms of your hands with your thumbs around it. The palm of the hands should be facing up towards the ceiling. This will be your starting position.",
   "Keeping your upper arms close to your head with elbows in and perpendicular to the floor, lower the resistance in a semicircular motion behind your head until your forearms touch your biceps. Tip: The upper arms should remain stationary and only the forearms should move. Breathe in as you perform this step.",
   "Go back to the starting position by using the triceps to raise the dumbbell. Breathe out as you perform this step."
  ],
  "img": true
 },
 "Plank": {
  "id": "Plank",
  "name": "Plank",
  "muscles": "Abdominals",
  "equipment": "Body Only",
  "cues": [
   "Elbows under shoulders",
   "Straight line from head to heels",
   "Squeeze glutes and abs, breathe steadily"
  ],
  "steps": [
   "Get into a prone position on the floor, supporting your weight on your toes and your forearms. Your arms are bent and directly below the shoulder.",
   "Keep your body straight at all times, and hold this position as long as possible. To increase difficulty, an arm or leg can be raised."
  ],
  "img": true
 },
 "Dead_Bug": {
  "id": "Dead_Bug",
  "name": "Dead bug",
  "muscles": "Abdominals",
  "equipment": "Body Only",
  "cues": [
   "Lower back pressed into the floor",
   "Extend opposite arm and leg slowly",
   "Return and switch sides — move with control"
  ],
  "steps": [
   "Begin lying on your back with your hands extended above you toward the ceiling.",
   "Bring your feet, knees, and hips up to 90 degrees.",
   "Exhale hard to bring your ribcage down and flatten your back onto the floor, rotating your pelvis up and squeezing your glutes. Hold this position throughout the movement. This will be your starting position.",
   "Initiate the exercise by extending one leg, straightening the knee and hip to bring the leg just above the ground.",
   "Maintain the position of your lumbar and pelvis as you perform the movement, as your back is going to want to arch."
  ],
  "img": true
 },
 "Reverse_Crunch": {
  "id": "Reverse_Crunch",
  "name": "Reverse crunch",
  "muscles": "Abdominals",
  "equipment": "Body Only",
  "cues": [
   "Knees bent at 90°, hands by your sides",
   "Curl hips off the floor toward your chest",
   "Lower slowly — no swinging"
  ],
  "steps": [
   "Lie down on the floor with your legs fully extended and arms to the side of your torso with the palms on the floor. Your arms should be stationary for the entire exercise.",
   "Move your legs up so that your thighs are perpendicular to the floor and feet are together and parallel to the floor. This is the starting position.",
   "While inhaling, move your legs towards the torso as you roll your pelvis backwards and you raise your hips off the floor. At the end of this movement your knees will be touching your chest.",
   "Hold the contraction for a second and move your legs back to the starting position while exhaling."
  ],
  "img": true
 },
 "Flat_Bench_Lying_Leg_Raise": {
  "id": "Flat_Bench_Lying_Leg_Raise",
  "name": "Leg raises",
  "muscles": "Abdominals",
  "equipment": "Body Only",
  "cues": [
   "Lie flat, hands under hips for support",
   "Raise straight legs to vertical",
   "Lower slowly, stop before feet touch the floor"
  ],
  "steps": [
   "Lie with your back flat on a bench and your legs extended in front of you off the end.",
   "Place your hands either under your glutes with your palms down or by the sides holding on to the bench. This will be your starting position.",
   "As you keep your legs extended, straight as possible with your knees slightly bent but locked raise your legs until they make a 90-degree angle with the floor. Exhale as you perform this portion of the movement and hold the contraction at the top for a second.",
   "Now, as you inhale, slowly lower your legs back down to the starting position."
  ],
  "img": true
 },
 "Barbell_Squat": {
  "id": "Barbell_Squat",
  "name": "Squats",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Barbell",
  "cues": [
   "Feet shoulder-width, toes slightly out",
   "Sit back and down, chest up, knees track toes",
   "Go to parallel, drive up through heels"
  ],
  "steps": [
   "This exercise is best performed inside a squat rack for safety purposes. To begin, first set the bar on a rack to just below shoulder level. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
   "Hold on to the bar using both arms at each side and lift it off the rack by first pushing with your legs and at the same time straightening your torso.",
   "Step away from the rack and position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times and also maintain a straight back. This will be your starting position. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances discussed in the foot stances section).",
   "Begin to slowly lower the bar by bending the knees and hips as you maintain a straight posture with the head up. Continue down until the angle between the upper leg and the calves becomes slightly less than 90-degrees. Inhale as you perform this portion of the movement. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
   "Begin to raise the bar as you exhale by pushing the floor with the heel of your foot as you straighten the legs again and go back to the starting position."
  ],
  "img": true
 },
 "Dumbbell_Lunges": {
  "id": "Dumbbell_Lunges",
  "name": "Dumbbell walking lunges",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Dumbbell",
  "cues": [
   "Long step forward, torso upright",
   "Back knee nearly touches the floor",
   "Push through front heel into the next step"
  ],
  "steps": [
   "Stand with your torso upright holding two dumbbells in your hands by your sides. This will be your starting position.",
   "Step forward with your right leg around 2 feet or so from the foot being left stationary behind and lower your upper body down, while keeping the torso upright and maintaining balance. Inhale as you go down. Note: As in the other exercises, do not allow your knee to go forward beyond your toes as you come down, as this will put undue stress on the knee joint. Make sure that you keep your front shin perpendicular to the ground.",
   "Using mainly the heel of your foot, push up and go back to the starting position as you exhale.",
   "Repeat the movement for the recommended amount of repetitions and then perform with the left leg."
  ],
  "img": true
 },
 "Goblet_Squat": {
  "id": "Goblet_Squat",
  "name": "Goblet squat",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Kettlebells",
  "cues": [
   "Hold a dumbbell at your chest, elbows down",
   "Squat between your knees, chest tall",
   "Elbows brush the inside of your knees"
  ],
  "steps": [
   "Stand holding a light kettlebell by the horns close to your chest. This will be your starting position.",
   "Squat down between your legs until your hamstrings are on your calves. Keep your chest and head up and your back straight.",
   "At the bottom position, pause and use your elbows to push your knees out. Return to the starting position, and repeat for 10-20 repetitions."
  ],
  "img": true
 },
 "Plie_Dumbbell_Squat": {
  "id": "Plie_Dumbbell_Squat",
  "name": "Sumo squat",
  "muscles": "Quadriceps, Abdominals, Calves",
  "equipment": "Dumbbell",
  "cues": [
   "Wide stance, toes turned out 45°",
   "Dumbbell hangs between your legs",
   "Push knees out as you squat down"
  ],
  "steps": [
   "Hold a dumbbell at the base with both hands and stand straight up. Move your legs so that they are wider than shoulder width apart from each other with your knees slightly bent.",
   "Your toes should be facing out. Note: Your arms should be stationary while performing the exercise. This is the starting position.",
   "Slowly bend the knees and lower your legs until your thighs are parallel to the floor. Make sure to inhale as this is the eccentric part of the exercise.",
   "Press mainly with the heel of the foot to bring the body back to the starting position while exhaling."
  ],
  "img": true
 },
 "Dumbbell_Squat": {
  "id": "Dumbbell_Squat",
  "name": "Dumbbell squat",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Dumbbell",
  "cues": [
   "Dumbbells at your sides, arms straight",
   "Sit back as if onto a chair",
   "Keep heels down and chest up"
  ],
  "steps": [
   "Stand up straight while holding a dumbbell on each hand (palms facing the side of your legs).",
   "Position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times as looking down will get you off balance and also maintain a straight back. This will be your starting position. Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances discussed in the foot stances section.",
   "Begin to slowly lower your torso by bending the knees as you maintain a straight posture with the head up. Continue down until your thighs are parallel to the floor. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
   "Begin to raise your torso as you exhale by pushing the floor with the heel of your foot mainly as you straighten the legs again and go back to the starting position."
  ],
  "img": true
 },
 "Lying_Leg_Curls": {
  "id": "Lying_Leg_Curls",
  "name": "Lying leg curl",
  "muscles": "Hamstrings",
  "equipment": "Machine",
  "cues": [
   "Pad sits just above your heels",
   "Curl heels toward glutes, hips stay down",
   "Lower slowly for 2–3 seconds"
  ],
  "steps": [
   "Adjust the machine lever to fit your height and lie face down on the leg curl machine with the pad of the lever on the back of your legs (just a few inches under the calves). Tip: Preferably use a leg curl machine that is angled as opposed to flat since an angled position is more favorable for hamstrings recruitment.",
   "Keeping the torso flat on the bench, ensure your legs are fully stretched and grab the side handles of the machine. Position your toes straight (or you can also use any of the other two stances described on the foot positioning section). This will be your starting position.",
   "As you exhale, curl your legs up as far as possible without lifting the upper legs from the pad. Once you hit the fully contracted position, hold it for a second.",
   "As you inhale, bring the legs back to the initial position. Repeat for the recommended amount of repetitions."
  ],
  "img": true
 },
 "Leg_Extensions": {
  "id": "Leg_Extensions",
  "name": "Seated leg extension",
  "muscles": "Quadriceps",
  "equipment": "Machine",
  "cues": [
   "Knee lined up with the machine pivot",
   "Straighten legs fully, squeeze quads 1 second",
   "Lower under control"
  ],
  "steps": [
   "For this exercise you will need to use a leg extension machine. First choose your weight and sit on the machine with your legs under the pad (feet pointed forward) and the hands holding the side bars. This will be your starting position. Tip: You will need to adjust the pad so that it falls on top of your lower leg (just above your feet). Also, make sure that your legs form a 90-degree angle between the lower and upper leg. If the angle is less than 90-degrees then that means the knee is over the toes which in turn creates undue stress at the knee joint. If the machine is designed that way, either look for another machine or just make sure that when you start executing the exercise you stop going down once you hit the 90-degree angle.",
   "Using your quadriceps, extend your legs to the maximum as you exhale. Ensure that the rest of the body remains stationary on the seat. Pause a second on the contracted position.",
   "Slowly lower the weight back to the original position as you inhale, ensuring that you do not go past the 90-degree angle limit."
  ],
  "img": true
 },
 "Standing_Calf_Raises": {
  "id": "Standing_Calf_Raises",
  "name": "Calf raises",
  "muscles": "Calves",
  "equipment": "Machine",
  "cues": [
   "Balls of feet on a step, heels hanging",
   "Rise as high as you can, pause",
   "Lower heels below the step for a full stretch"
  ],
  "steps": [
   "Adjust the padded lever of the calf raise machine to fit your height.",
   "Place your shoulders under the pads provided and position your toes facing forward (or using any of the two other positions described at the beginning of the chapter). The balls of your feet should be secured on top of the calf block with the heels extending off it. Push the lever up by extending your hips and knees until your torso is standing erect. The knees should be kept with a slight bend; never locked. Toes should be facing forward, outwards or inwards as described at the beginning of the chapter. This will be your starting position.",
   "Raise your heels as you breathe out by extending your ankles as high as possible and flexing your calf. Ensure that the knee is kept stationary at all times. There should be no bending at any time. Hold the contracted position by a second before you start to go back down.",
   "Go back slowly to the starting position as you breathe in by lowering your heels as you bend the ankles until calves are stretched."
  ],
  "img": true
 },
 "Dumbbell_Bench_Press": {
  "id": "Dumbbell_Bench_Press",
  "name": "Flat dumbbell bench press",
  "muscles": "Chest, Shoulders, Triceps",
  "equipment": "Dumbbell",
  "cues": [
   "Shoulder blades squeezed together on the bench",
   "Lower dumbbells to chest level, elbows at 45°",
   "Press up until arms are straight"
  ],
  "steps": [
   "Lie down on a flat bench with a dumbbell in each hand resting on top of your thighs. The palms of your hands will be facing each other.",
   "Then, using your thighs to help raise the dumbbells up, lift the dumbbells one at a time so that you can hold them in front of you at shoulder width.",
   "Once at shoulder width, rotate your wrists forward so that the palms of your hands are facing away from you. The dumbbells should be just to the sides of your chest, with your upper arm and forearm creating a 90 degree angle. Be sure to maintain full control of the dumbbells at all times. This will be your starting position.",
   "Then, as you breathe out, use your chest to push the dumbbells up. Lock your arms at the top of the lift and squeeze your chest, hold for a second and then begin coming down slowly. Tip: Ideally, lowering the weight should take about twice as long as raising it.",
   "Repeat the movement for the prescribed amount of repetitions of your training program."
  ],
  "img": true
 },
 "Incline_Dumbbell_Flyes": {
  "id": "Incline_Dumbbell_Flyes",
  "name": "Incline dumbbell fly",
  "muscles": "Chest, Shoulders",
  "equipment": "Dumbbell",
  "cues": [
   "Bench at 30°, slight bend in elbows",
   "Open arms wide like hugging a tree",
   "Stop at chest level, squeeze back up"
  ],
  "steps": [
   "Hold a dumbbell on each hand and lie on an incline bench that is set to an incline angle of no more than 30 degrees.",
   "Extend your arms above you with a slight bend at the elbows.",
   "Now rotate the wrists so that the palms of your hands are facing you. Tip: The pinky fingers should be next to each other. This will be your starting position.",
   "As you breathe in, start to slowly lower the arms to the side while keeping the arms extended and while rotating the wrists until the palms of the hand are facing each other. Tip: At the end of the movement the arms will be by your side with the palms facing the ceiling.",
   "As you exhale start to bring the dumbbells back up to the starting position by reversing the motion and rotating the hands so that the pinky fingers are next to each other again. Tip: Keep in mind that the movement will only happen at the shoulder joint and at the wrist. There is no motion that happens at the elbow joint."
  ],
  "img": true
 },
 "Dumbbell_Bicep_Curl": {
  "id": "Dumbbell_Bicep_Curl",
  "name": "Dumbbell bicep curl",
  "muscles": "Biceps, Forearms",
  "equipment": "Dumbbell",
  "cues": [
   "Stand tall, palms forward",
   "Elbows stay at your sides",
   "Squeeze at the top, lower slowly"
  ],
  "steps": [
   "Stand up straight with a dumbbell in each hand at arm's length. Keep your elbows close to your torso and rotate the palms of your hands until they are facing forward. This will be your starting position.",
   "Now, keeping the upper arms stationary, exhale and curl the weights while contracting your biceps. Continue to raise the weights until your biceps are fully contracted and the dumbbells are at shoulder level. Hold the contracted position for a brief pause as you squeeze your biceps.",
   "Then, inhale and slowly begin to lower the dumbbells back to the starting position."
  ],
  "img": true
 },
 "Butterfly": {
  "id": "Butterfly",
  "name": "Pec deck",
  "muscles": "Chest",
  "equipment": "Machine",
  "cues": [
   "Seat so handles are at chest height",
   "Bring handles together in front, squeeze chest",
   "Return slowly until you feel a stretch"
  ],
  "steps": [
   "Sit on the machine with your back flat on the pad.",
   "Take hold of the handles. Tip: Your upper arms should be positioned parallel to the floor; adjust the machine accordingly. This will be your starting position.",
   "Push the handles together slowly as you squeeze your chest in the middle. Breathe out during this part of the motion and hold the contraction for a second.",
   "Return back to the starting position slowly as you inhale until your chest muscles are fully stretched."
  ],
  "img": true
 },
 "Reverse_Machine_Flyes": {
  "id": "Reverse_Machine_Flyes",
  "name": "Reverse pec deck",
  "muscles": "Shoulders",
  "equipment": "Machine",
  "cues": [
   "Face the pad, arms straight in front",
   "Open arms wide, squeeze shoulder blades",
   "Return slowly — don't let the weights crash"
  ],
  "steps": [
   "Adjust the handles so that they are fully to the rear. Make an appropriate weight selection and adjust the seat height so the handles are at shoulder level. Grasp the handles with your hands facing inwards. This will be your starting position.",
   "In a semicircular motion, pull your hands out to your side and back, contracting your rear delts.",
   "Keep your arms slightly bent throughout the movement, with all of the motion occurring at the shoulder joint.",
   "Pause at the rear of the movement, and slowly return the weight to the starting position."
  ],
  "img": true
 },
 "Seated_Cable_Rows": {
  "id": "Seated_Cable_Rows",
  "name": "Seated cable row",
  "muscles": "Middle Back, Biceps, Lats",
  "equipment": "Cable",
  "cues": [
   "Sit tall, slight bend in knees",
   "Pull handle to your belly button",
   "Squeeze shoulder blades, don't rock back"
  ],
  "steps": [
   "For this exercise you will need access to a low pulley row machine with a V-bar. Note: The V-bar will enable you to have a neutral grip where the palms of your hands face each other. To get into the starting position, first sit down on the machine and place your feet on the front platform or crossbar provided making sure that your knees are slightly bent and not locked.",
   "Lean over as you keep the natural alignment of your back and grab the V-bar handles.",
   "With your arms extended pull back until your torso is at a 90-degree angle from your legs. Your back should be slightly arched and your chest should be sticking out. You should be feeling a nice stretch on your lats as you hold the bar in front of you. This is the starting position of the exercise.",
   "Keeping the torso stationary, pull the handles back towards your torso while keeping the arms close to it until you touch the abdominals. Breathe out as you perform that movement. At that point you should be squeezing your back muscles hard. Hold that contraction for a second and slowly go back to the original position while breathing in."
  ],
  "img": true
 },
 "Wide-Grip_Lat_Pulldown": {
  "id": "Wide-Grip_Lat_Pulldown",
  "name": "Wide grip lat pulldown",
  "muscles": "Lats, Biceps, Middle Back",
  "equipment": "Cable",
  "cues": [
   "Grip wider than shoulders",
   "Lean back slightly, pull bar to upper chest",
   "Lead with elbows, control the bar up"
  ],
  "steps": [
   "Sit down on a pull-down machine with a wide bar attached to the top pulley. Make sure that you adjust the knee pad of the machine to fit your height. These pads will prevent your body from being raised by the resistance attached to the bar.",
   "Grab the bar with the palms facing forward using the prescribed grip. Note on grips: For a wide grip, your hands need to be spaced out at a distance wider than shoulder width. For a medium grip, your hands need to be spaced out at a distance equal to your shoulder width and for a close grip at a distance smaller than your shoulder width.",
   "As you have both arms extended in front of you holding the bar at the chosen grip width, bring your torso back around 30 degrees or so while creating a curvature on your lower back and sticking your chest out. This is your starting position.",
   "As you breathe out, bring the bar down until it touches your upper chest by drawing the shoulders and the upper arms down and back. Tip: Concentrate on squeezing the back muscles once you reach the full contracted position. The upper torso should remain stationary and only the arms should move. The forearms should do no other work except for holding the bar; therefore do not try to pull down the bar using the forearms.",
   "After a second at the contracted position squeezing your shoulder blades together, slowly raise the bar back to the starting position when your arms are fully extended and the lats are fully stretched. Inhale during this portion of the movement."
  ],
  "img": true
 },
 "Underhand_Cable_Pulldowns": {
  "id": "Underhand_Cable_Pulldowns",
  "name": "Reverse grip lat pulldown",
  "muscles": "Lats, Biceps, Middle Back",
  "equipment": "Cable",
  "cues": [
   "Palms facing you, shoulder-width grip",
   "Pull to upper chest, elbows down and back",
   "Let arms straighten fully at the top"
  ],
  "steps": [
   "Sit down on a pull-down machine with a wide bar attached to the top pulley. Adjust the knee pad of the machine to fit your height. These pads will prevent your body from being raised by the resistance attached to the bar.",
   "Grab the pull-down bar with the palms facing your torso (a supinated grip). Make sure that the hands are placed closer than the shoulder width.",
   "As you have both arms extended in front of you holding the bar at the chosen grip width, bring your torso back around 30 degrees or so while creating a curvature on your lower back and sticking your chest out. This is your starting position.",
   "As you breathe out, pull the bar down until it touches your upper chest by drawing the shoulders and the upper arms down and back. Tip: Concentrate on squeezing the back muscles once you reach the fully contracted position and keep the elbows close to your body. The upper torso should remain stationary as your bring the bar to you and only the arms should move. The forearms should do no other work other than hold the bar.",
   "After a second on the contracted position, while breathing in, slowly bring the bar back to the starting position when your arms are fully extended and the lats are fully stretched."
  ],
  "img": true
 },
 "Bent_Over_Barbell_Row": {
  "id": "Bent_Over_Barbell_Row",
  "name": "Barbell bent-over row",
  "muscles": "Middle Back, Biceps, Lats",
  "equipment": "Barbell",
  "cues": [
   "Hinge at hips, back flat, torso near 45°",
   "Pull the bar to your lower ribs",
   "Lower with control — keep your back still"
  ],
  "steps": [
   "Holding a barbell with a pronated grip (palms facing down), bend your knees slightly and bring your torso forward, by bending at the waist, while keeping the back straight until it is almost parallel to the floor. Tip: Make sure that you keep the head up. The barbell should hang directly in front of you as your arms hang perpendicular to the floor and your torso. This is your starting position.",
   "Now, while keeping the torso stationary, breathe out and lift the barbell to you. Keep the elbows close to the body and only use the forearms to hold the weight. At the top contracted position, squeeze the back muscles and hold for a brief pause.",
   "Then inhale and slowly lower the barbell back to the starting position."
  ],
  "img": true
 },
 "Romanian_Deadlift": {
  "id": "Romanian_Deadlift",
  "name": "Romanian deadlift",
  "muscles": "Hamstrings, Calves, Glutes",
  "equipment": "Barbell",
  "cues": [
   "Soft knees, push hips back",
   "Bar slides down your thighs, back flat",
   "Feel hamstrings stretch, then squeeze glutes up"
  ],
  "steps": [
   "Put a barbell in front of you on the ground and grab it using a pronated (palms facing down) grip that a little wider than shoulder width. Tip: Depending on the weight used, you may need wrist wraps to perform the exercise and also a raised platform in order to allow for better range of motion.",
   "Bend the knees slightly and keep the shins vertical, hips back and back straight. This will be your starting position.",
   "Keeping your back and arms completely straight at all times, use your hips to lift the bar as you exhale. Tip: The movement should not be fast but steady and under control.",
   "Once you are standing completely straight up, lower the bar by pushing the hips back, only slightly bending the knees, unlike when squatting. Tip: Take a deep breath at the start of the movement and keep your chest up. Hold your breath as you lower and exhale as you complete the movement."
  ],
  "img": true
 },
 "Barbell_Hip_Thrust": {
  "id": "Barbell_Hip_Thrust",
  "name": "Hip thrust",
  "muscles": "Glutes, Calves, Hamstrings",
  "equipment": "Barbell",
  "cues": [
   "Upper back on bench, bar over hips (use a pad)",
   "Drive hips up until body is flat",
   "Chin tucked, squeeze glutes 1 second at top"
  ],
  "steps": [
   "Begin seated on the ground with a bench directly behind you. Have a loaded barbell over your legs. Using a fat bar or having a pad on the bar can greatly reduce the discomfort caused by this exercise.",
   "Roll the bar so that it is directly above your hips, and lean back against the bench so that your shoulder blades are near the top of it.",
   "Begin the movement by driving through your feet, extending your hips vertically through the bar. Your weight should be supported by your shoulder blades and your feet. Extend as far as possible, then reverse the motion to return to the starting position."
  ],
  "img": true
 },
 "Split_Squat_with_Dumbbells": {
  "id": "Split_Squat_with_Dumbbells",
  "name": "Bulgarian split squat",
  "muscles": "Quadriceps, Glutes, Hamstrings",
  "equipment": "Dumbbell",
  "cues": [
   "Back foot on a bench, front foot well forward",
   "Drop straight down, front knee over ankle",
   "Push through the front heel"
  ],
  "steps": [
   "Position yourself into a staggered stance with the rear foot elevated and front foot forward.",
   "Hold a dumbbell in each hand, letting them hang at the sides. This will be your starting position.",
   "Begin by descending, flexing your knee and hip to lower your body down. Maintain good posture throughout the movement. Keep the front knee in line with the foot as you perform the exercise.",
   "At the bottom of the movement, drive through the heel to extend the knee and hip to return to the starting position."
  ],
  "img": true
 },
 "Leg_Press": {
  "id": "Leg_Press",
  "name": "Leg press",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Machine",
  "cues": [
   "Feet shoulder-width in the middle of the plate",
   "Lower until knees reach 90°",
   "Press up without locking your knees"
  ],
  "steps": [
   "Using a leg press machine, sit down on the machine and place your legs on the platform directly in front of you at a medium (shoulder width) foot stance. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances described in the foot positioning section).",
   "Lower the safety bars holding the weighted platform in place and press the platform all the way up until your legs are fully extended in front of you. Tip: Make sure that you do not lock your knees. Your torso and the legs should make a perfect 90-degree angle. This will be your starting position.",
   "As you inhale, slowly lower the platform until your upper and lower legs make a 90-degree angle.",
   "Pushing mainly with the heels of your feet and using the quadriceps go back to the starting position as you exhale."
  ],
  "img": true
 },
 "Dumbbell_Step_Ups": {
  "id": "Dumbbell_Step_Ups",
  "name": "Dumbbell step-ups",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Dumbbell",
  "cues": [
   "Whole foot on a knee-height box",
   "Drive through the front heel to stand up",
   "Step down slowly, then switch legs"
  ],
  "steps": [
   "Stand up straight while holding a dumbbell on each hand (palms facing the side of your legs).",
   "Place the right foot on the elevated platform. Step on the platform by extending the hip and the knee of your right leg. Use the heel mainly to lift the rest of your body up and place the foot of the left leg on the platform as well. Breathe out as you execute the force required to come up.",
   "Step down with the left leg by flexing the hip and knee of the right leg as you inhale. Return to the original standing position by placing the right foot of to next to the left foot on the initial position.",
   "Repeat with the right leg for the recommended amount of repetitions and then perform with the left leg."
  ],
  "img": true
 },
 "Seated_Calf_Raise": {
  "id": "Seated_Calf_Raise",
  "name": "Seated calf raise",
  "muscles": "Calves",
  "equipment": "Machine",
  "cues": [
   "Pad snug on your lower thighs",
   "Raise heels as high as possible",
   "Lower for a deep stretch"
  ],
  "steps": [
   "Sit on the machine and place your toes on the lower portion of the platform provided with the heels extending off. Choose the toe positioning of your choice (forward, in, or out) as per the beginning of this chapter.",
   "Place your lower thighs under the lever pad, which will need to be adjusted according to the height of your thighs. Now place your hands on top of the lever pad in order to prevent it from slipping forward.",
   "Lift the lever slightly by pushing your heels up and release the safety bar. This will be your starting position.",
   "Slowly lower your heels by bending at the ankles until the calves are fully stretched. Inhale as you perform this movement.",
   "Raise the heels by extending the ankles as high as possible as you contract the calves and breathe out. Hold the top contraction for a second."
  ],
  "img": true
 },
 "Side_Bridge": {
  "id": "Side_Bridge",
  "name": "Side plank",
  "muscles": "Abdominals, Shoulders",
  "equipment": "Body Only",
  "cues": [
   "Elbow under shoulder, feet stacked",
   "Lift hips into a straight line",
   "Don't let hips sag — hold and breathe"
  ],
  "steps": [
   "Lie on one side with the legs extended and the feet stacked or staggered for balance.",
   "Place the lower forearm on the floor with the elbow beneath the shoulder.",
   "Lift the hips until the body forms a straight line, then hold without letting the hips sag or the trunk rotate.",
   "Lower the hips with control and repeat on the other side."
  ],
  "img": true
 },
 "Russian_Twist": {
  "id": "Russian_Twist",
  "name": "Russian twist",
  "muscles": "Abdominals, Lower Back",
  "equipment": "Body Only",
  "cues": [
   "Sit back at 45°, chest up",
   "Rotate shoulders side to side",
   "Move slowly, feet down if needed"
  ],
  "steps": [
   "Lie down on the floor placing your feet either under something that will not move or by having a partner hold them. Your legs should be bent at the knees.",
   "Elevate your upper body so that it creates an imaginary V-shape with your thighs. Your arms should be fully extended in front of you perpendicular to your torso and with the hands clasped. This is the starting position.",
   "Twist your torso to the right side until your arms are parallel with the floor while breathing out.",
   "Hold the contraction for a second and move back to the starting position while breathing out. Now move to the opposite side performing the same techniques you applied to the right side."
  ],
  "img": true
 },
 "One-Arm_Kettlebell_Swings": {
  "id": "One-Arm_Kettlebell_Swings",
  "name": "Kettlebell swings",
  "muscles": "Hamstrings, Calves, Glutes",
  "equipment": "Kettlebells",
  "cues": [
   "Hinge at the hips, not a squat",
   "Snap hips forward to swing to chest height",
   "Arms are just hooks — power comes from hips"
  ],
  "steps": [
   "Stand with feet about shoulder-width apart and place a kettlebell on the floor slightly ahead of you. Hinge at the hips, keep your back neutral, and grasp the handle with one hand.",
   "Hike the kettlebell back between your legs, then drive through your feet and extend your hips to send it forward. Keep the working arm long and let the bell rise to about chest height without lifting it with your shoulder.",
   "As the bell falls, hinge at the hips and guide it back between your legs. Repeat with control, then switch hands after the set."
  ],
  "img": true
 },
 "Mountain_Climbers": {
  "id": "Mountain_Climbers",
  "name": "Mountain climbers",
  "muscles": "Quadriceps, Chest, Hamstrings",
  "equipment": "Body Only",
  "cues": [
   "Start in a high plank, hands under shoulders",
   "Drive knees toward chest one at a time",
   "Keep hips low and core tight"
  ],
  "steps": [
   "Begin in a pushup position, with your weight supported by your hands and toes. Flexing the knee and hip, bring one leg until the knee is approximately under the hip. This will be your starting position.",
   "Explosively reverse the positions of your legs, extending the bent leg until the leg is straight and supported by the toe, and bringing the other foot up with the hip and knee flexed. Repeat in an alternating fashion for 20-30 seconds."
  ],
  "img": true
 },
 "Walking_Treadmill": {
  "id": "Walking_Treadmill",
  "name": "Incline walk",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Machine",
  "cues": [
   "Incline 8–12%, speed 4.5–5.5 km/h",
   "Don't hold the handrails",
   "Upright posture, steady breathing"
  ],
  "steps": [
   "To begin, step onto the treadmill and select the desired option from the menu. Most treadmills have a manual setting, or you can select a program to run. Typically, you can enter your age and weight to estimate the amount of calories burned during exercise. Elevation can be adjusted to change the intensity of the workout.",
   "Treadmills offer convenience, cardiovascular benefits, and usually have less impact than walking outside. When walking, you should move at a moderate to fast pace, not a leisurely one. Being an activity of lower intensity, walking doesn't burn as many calories as some other activities, but still provides great benefit. A 150 lb person will burn about 175 calories walking 4 miles per hour for 30 minutes, compared to 450 calories running twice as fast. Maintain proper posture as you walk, and only hold onto the handles when necessary, such as when dismounting or checking your heart rate."
  ],
  "img": true
 },
 "Running_Treadmill": {
  "id": "Running_Treadmill",
  "name": "Intervals: 1 min fast / 1 min easy",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Machine",
  "cues": [
   "Fast minute: hard but controlled (8/10 effort)",
   "Easy minute: walk or slow jog",
   "Repeat 10 rounds — about 20 minutes"
  ],
  "steps": [
   "To begin, step onto the treadmill and select the desired option from the menu. Most treadmills have a manual setting, or you can select a program to run. Typically, you can enter your age and weight to estimate the amount of calories burned during exercise. Elevation can be adjusted to change the intensity of the workout.",
   "Treadmills offer convenience, cardiovascular benefits, and usually have less impact than running outside. A 150 lb person will burn over 450 calories running 8 miles per hour for 30 minutes. Maintain proper posture as you run, and only hold onto the handles when necessary, such as when dismounting or checking your heart rate."
  ],
  "img": true
 },
 "Bicycling_Stationary": {
  "id": "Bicycling_Stationary",
  "name": "Easy bike or brisk walk",
  "muscles": "Quadriceps, Calves, Glutes",
  "equipment": "Machine",
  "cues": [
   "5 minutes at an easy pace",
   "Warm, slightly out of breath",
   "Gradually increase pace"
  ],
  "steps": [
   "To begin, seat yourself on the bike and adjust the seat to your height.",
   "Select the desired option from the menu. You may have to start pedaling to turn it on. You can use the manual setting, or you can select a program to use. Typically, you can enter your age and weight to estimate the amount of calories burned during exercise. The level of resistance can be changed throughout the workout. The handles can be used to monitor your heart rate to help you stay at an appropriate intensity."
  ],
  "img": true
 },
 "Arm_Circles": {
  "id": "Arm_Circles",
  "name": "Arm circles",
  "muscles": "Shoulders, Traps",
  "equipment": "Body Only",
  "cues": [
   "Arms out to the sides",
   "Small circles growing bigger",
   "15 forward, 15 backward"
  ],
  "steps": [
   "Stand up and extend your arms straight out by the sides. The arms should be parallel to the floor and perpendicular (90-degree angle) to your torso. This will be your starting position.",
   "Slowly start to make circles of about 1 foot in diameter with each outstretched arm. Breathe normally as you perform the movement.",
   "Continue the circular motion of the outstretched arms for about ten seconds. Then reverse the movement, going the opposite direction."
  ],
  "img": true
 },
 "Standing_Hip_Circles": {
  "id": "Standing_Hip_Circles",
  "name": "Hip circles",
  "muscles": "Abductors, Adductors",
  "equipment": "Body Only",
  "cues": [
   "Hands on hips, feet hip-width",
   "Make big circles with your hips",
   "10 each direction"
  ],
  "steps": [
   "Begin standing on one leg, holding to a vertical support.",
   "Raise the unsupported knee to 90 degrees. This will be your starting position.",
   "Open the hip as far as possible, attempting to make a big circle with your knee.",
   "Perform this movement slowly for a number of repetitions, and repeat on the other side."
  ],
  "img": true
 },
 "Bodyweight_Squat": {
  "id": "Bodyweight_Squat",
  "name": "Bodyweight squats",
  "muscles": "Quadriceps, Glutes, Hamstrings",
  "equipment": "Body Only",
  "cues": [
   "Arms forward for balance",
   "Sit back and down, chest up",
   "Smooth and controlled"
  ],
  "steps": [
   "Stand with your feet shoulder width apart. You can place your hands behind your head. This will be your starting position.",
   "Begin the movement by flexing your knees and hips, sitting back with your hips.",
   "Continue down to full depth if you are able,and quickly reverse the motion until you return to the starting position. As you squat, keep your head and chest up and push your knees out."
  ],
  "img": true
 },
 "Standing_Hamstring_and_Calf_Stretch": {
  "id": "Standing_Hamstring_and_Calf_Stretch",
  "name": "Hamstring stretch",
  "muscles": "Hamstrings",
  "equipment": "Other",
  "cues": [
   "Heel forward, toes up, leg straight",
   "Hinge forward from hips",
   "Hold, breathe, then switch legs"
  ],
  "steps": [
   "Being by looping a belt, band, or rope around one foot. While standing, place that foot forward.",
   "Bend your back leg, while keeping the front one straight. Now raise the toes of your front foot off of the ground and lean forward.",
   "Using the belt, pull on the top of the foot to increase the stretch in the calf. Hold for 10-20 seconds and repeat with the other foot."
  ],
  "img": true
 },
 "Quad_Stretch": {
  "id": "Quad_Stretch",
  "name": "Quad stretch",
  "muscles": "Quadriceps",
  "equipment": "Other",
  "cues": [
   "Hold a wall for balance",
   "Pull heel toward glute, knees together",
   "Hold, then switch legs"
  ],
  "steps": [
   "Lay on your side. Loop a belt, rope, or band around your top foot. Flex the knee and extend your hip, attempting to touch your glutes with your foot, and holding the belt with your hands. This will be your starting position.",
   "With the belt being held over the shoulder or overhead, gently pull to increase the stretch in the quadriceps. Hold for 10-20 seconds, and then switch sides."
  ],
  "img": true
 },
 "Chest_And_Front_Of_Shoulder_Stretch": {
  "id": "Chest_And_Front_Of_Shoulder_Stretch",
  "name": "Chest & shoulder stretch",
  "muscles": "Chest, Shoulders",
  "equipment": "Other",
  "cues": [
   "Hands clasped behind your back",
   "Lift arms slightly, open the chest",
   "Hold and breathe slowly"
  ],
  "steps": [
   "Start off by standing with your legs together, holding a bodybar or a broomstick.",
   "Take a slightly wider than shoulder width grip on the pole and hold it in front of you with your palms facing down.",
   "Carefully lift the pole up and behind your head."
  ],
  "img": true
 },
 "Childs_Pose": {
  "id": "Childs_Pose",
  "name": "Child's pose",
  "muscles": "Lower Back, Glutes, Middle Back",
  "equipment": "Body Only",
  "cues": [
   "Knees wide, sit back on heels",
   "Reach arms forward, forehead down",
   "Breathe into your lower back"
  ],
  "steps": [
   "Get on your hands and knees, walk your hands in front of you.",
   "Lower your buttocks down to sit on your heels. Let your arms drag along the floor as you sit back to stretch your entire spine.",
   "Once you settle onto your heels, bring your hands next to your feet and relax. \"breathe\" into your back. Rest your forehead on the floor. Avoid this position if you have knee problems."
  ],
  "img": true
 },
 "Cat_Stretch": {
  "id": "Cat_Stretch",
  "name": "Cat-cow",
  "muscles": "Lower Back, Middle Back, Traps",
  "equipment": "Body Only",
  "cues": [
   "On hands and knees",
   "Round your back up, then let it dip",
   "Move slowly with your breath"
  ],
  "steps": [
   "Position yourself on the floor on your hands and knees.",
   "Pull your belly in and round your spine, lower back, shoulders, and neck, letting your head drop.",
   "Hold for 15 seconds."
  ],
  "img": true
 },
 "Intermediate_Hip_Flexor_and_Quad_Stretch": {
  "id": "Intermediate_Hip_Flexor_and_Quad_Stretch",
  "name": "Hip flexor stretch",
  "muscles": "Quadriceps",
  "equipment": "Other",
  "cues": [
   "Kneel in a lunge position",
   "Tuck pelvis, shift hips forward",
   "Hold, then switch sides"
  ],
  "steps": [
   "Lie face down on the floor, with a rope, belt, or band looped around one foot.",
   "Flex the knee and extend the hip of the leg to be stretched, using both hands to pull on the belt. Your knee and your hip should come off of the floor, creating tension in the hip flexors and quadriceps. Hold the stretch for 10-20 seconds, and repeat on the other leg."
  ],
  "img": true
 },
 "Triceps_Stretch": {
  "id": "Triceps_Stretch",
  "name": "Triceps stretch",
  "muscles": "Triceps, Lats",
  "equipment": "Body Only",
  "cues": [
   "Reach one hand down your back",
   "Gently push elbow with other hand",
   "Hold, then switch"
  ],
  "steps": [
   "Reach your hand behind your head, grasp your elbow and gently pull. Hold for 10 to 20 seconds, then switch sides."
  ],
  "img": true
 },
 "Bird_Dog": {
  "id": "Bird_Dog",
  "name": "Bird dog",
  "muscles": "Core, lower back",
  "equipment": "Body only",
  "cues": [
   "On hands and knees, back flat",
   "Reach opposite arm and leg out long",
   "Hold 2 seconds, return, switch sides"
  ],
  "steps": [
   "Start on hands and knees, hands under shoulders and knees under hips.",
   "Brace your core so your back stays flat.",
   "Reach your right arm forward and left leg back until both are level with your body.",
   "Hold for 2 seconds, return, then switch sides."
  ],
  "img": false
 }
};
