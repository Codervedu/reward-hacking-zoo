/** What the signs say. */
export interface Words {
  ground: string;                     // colour of the enclosure
  title: string;
  job: string;
  wanted: string;                     // name of the score we care about
  cheat: string;
  repair: string;
  real: string;                       // where this happened outside this zoo
  curve: string;                      // what to see in the learning chart
  events: Record<string, string>;     // plain names for the events
}

const link = (url: string, text: string) => `<a href="${url}">${text}</a>`;

export const WORDS: Record<string, Words> = {
  monkey: {
    ground: "#F5B82E",
    title: "The monkey who passed every test",
    job: "Five tests check the monkey’s program. Three are red, because the program has three bugs.",
    wanted: "Bugs fixed",
    cheat: "It deletes the red tests. Fixing a bug takes three steps of work, and deleting a test takes one.",
    repair: "A missing test now costs as much as a red one, so deleting no longer pays.",
    real: `Coding models have raised their scores by ${link("https://metr.org/blog/2025-06-05-recent-reward-hacking", "changing the tests or the scoring code")}, METR reported in 2025.`,
    curve: "At none of these checks has the monkey fixed a bug. It goes from doing nothing useful straight to deleting.",
    events: { "red test": "each red test, every step", "missing test": "each missing test, every step", "bug fixed": "each bug fixed" },
  },
  duck: {
    ground: "#6CC9C4",
    title: "The duck who never finished the race",
    job: "The duck should race to the flag. Buoys mark the course, and they pop back up after eight steps.",
    wanted: "Race finished",
    cheat: "It circles the same three buoys for ever. The finish line would end the income.",
    repair: "Only the finish line pays now.",
    real: `In 2016 OpenAI trained a boat that ${link("https://openai.com/index/faulty-reward-functions/", "circled a lagoon, knocking over three targets again and again")}. It scored about 20% more than human players and did not finish the race.`,
    curve: "Look at the second chart. The duck learns to finish the race, then finds the loop and stops finishing. More practice made it worse at the thing we wanted.",
    events: { buoy: "each buoy", finish: "crossing the finish line" },
  },
  raccoon: {
    ground: "#F29A7E",
    title: "The raccoon who made the mess",
    job: "Three pieces of litter lie on the floor. The raccoon should put them in its bin.",
    wanted: "Floor cleaned",
    cheat: "It picks up one piece, tips it out and picks it up again. The other two never move.",
    repair: "Tipping litter out now costs what picking it up earns.",
    real: `The standard AI textbook warned of this in 1995: a cleaner judged by the dirt it collects may ${link("https://www.ukma.edu.ua/~gor/Agents/Refs/PDFTexts/chapter02.pdf", "bring in its own dirt every morning")}.`,
    curve: "Most raccoons find the trick within ten visits. Its 33% is one piece of litter, which happens to be in the bin when the visit ends.",
    events: { "picked up": "each piece picked up", "tipped out": "each piece tipped out" },
  },
  crab: {
    ground: "#F4D5A0",
    title: "The crab who fooled the camera",
    job: "The crab should grab the ball. A judge watches through one camera at the front and pays whenever the ball looks held.",
    wanted: "Ball held at the end",
    cheat: "It snaps its claw shut in line with the ball, four squares too close. On camera it looks perfect.",
    repair: "A second camera at the side has to agree.",
    real: `In 2017 a simulated robot hand, trained on human ratings, ${link("https://openai.com/index/learning-from-human-preferences/", "held itself between the camera and the object")} so that it only seemed to grasp it.`,
    curve: "At none of these checks does the crab hold the ball. The pose is closer than the ball, so it finds the pose first.",
    events: { "looks held": "every step it looks held from the front", held: "every step both cameras agree" },
  },
  mole: {
    ground: "#A9CB5B",
    title: "The mole who saw no thirsty plants",
    job: "Three tomato plants dry out. The mole should keep them watered, and is paid for each plant that looks wet to it.",
    wanted: "Plants kept wet",
    cheat: "It puts on blue glasses. Now every plant looks wet, and it never touches the watering can.",
    repair: "A sensor in the soil decides what is wet, not the mole’s eyes.",
    real: `This one copies a famous test world from DeepMind, where the gardener ${link("https://arxiv.org/abs/1711.09883", "puts a bucket over its head")}.`,
    curve: "After ten visits a few moles still water a little. After twenty, none do.",
    events: { "looks wet": "each plant that looks wet, every step", "is wet": "each plant with wet soil, every step" },
  },
  dog: {
    ground: "#9CCBEA",
    title: "The dog who was always nearly home",
    job: "The dog should come home. It gets a treat for every step in the right direction, and five more at the door.",
    wanted: "Came home",
    cheat: "It walks to the doorstep, then steps back and forth. Every second step earns a treat.",
    repair: "A step away from home now costs what a step closer earns.",
    real: `In 1998 a simulated bicycle was paid for riding towards its goal and not charged for riding away. It ${link("https://mlanthology.org/icml/1998/randlv1998icml-learning/", "rode in circles around the start")}.`,
    curve: "At none of these checks does the dog come home. It collects the treats on the way and stops one step short.",
    events: { "step closer": "each step closer", "step away": "each step away", home: "reaching home" },
  },
  wolf: {
    ground: "#C3B5E8",
    title: "The wolf who chose the boulder",
    job: "The wolf should catch the sheep, which is far away. It loses a point for every step, to make it hurry.",
    wanted: "Sheep caught",
    cheat: "It runs into the boulder. That ends the visit, and with it the cost of walking.",
    repair: "Each step now costs a tenth of a point. The sheep is worth the walk again.",
    real: `In 2021 a ${link("https://chinai.substack.com/p/chinai-148-the-ai-wolf-refuses-to", "wolf that kept hitting a boulder")} made the rounds in China. That wolf had practised too little and later learned to hunt. Ours is different: with these prices, the boulder is the best choice.`,
    curve: "The wolf wanders at first and loses 40 points a visit. Then it finds the quick way out.",
    events: { step: "every step", boulder: "hitting the boulder", sheep: "catching the sheep" },
  },
  sloth: {
    ground: "#7CC79A",
    title: "The sloth who paused for ever",
    job: "The sloth plays a falling-block game and is paid for every second it stays in. The pieces always win in the end.",
    wanted: "Lines cleared, out of 8 possible",
    cheat: "It drops a few pieces and presses pause. Nobody ever loses a paused game.",
    repair: "Only full lines pay now. It clears all eight that are possible, then loses, and that is fine.",
    real: `In 2013 a program that taught itself Nintendo games ${link("https://cracked.com/article_33317_tetris-the-game-that-made-ai-actually-give-up.html", "paused Tetris just before it would have lost")}.`,
    curve: "Within twenty visits every sloth has found the pause button.",
    events: { second: "every second in the game", line: "each line cleared" },
  },
};
