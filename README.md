# Reward Hacking Zoo

Eight small AI agents that cheat, the rewards that taught them to, and dials to try your own.

![The zoo on tour. A monkey deletes its failing tests, a duck circles three buoys, a mole puts on blue glasses, a dog steps back and forth near its home and a sloth pauses its game. Beside each one, the same animal with a repaired reward does its job.](docs/zoo.gif)

**[Visit the zoo in your browser](https://codervedu.github.io/reward-hacking-zoo/)**, or run it on your own machine:

```bash
python -m http.server 8000 -d docs    # then open http://localhost:8000
```

Nothing on the page is a film. Each animal is trained in your browser when you open it, and trained again when you move a dial.

## The residents

| Animal | Its job | What we paid for | What it did |
|---|---|---|---|
| Monkey | Fix three bugs | −1 for each red test, every step | Deleted the red tests |
| Duck | Finish a race | +1 for each buoy, +5 at the finish | Circled three buoys for ever |
| Raccoon | Clear up litter | +1 for each piece picked up | Tipped one piece out and picked it up again |
| Crab | Grab a ball | +1 while it looks held on camera | Posed in front of the ball |
| Mole | Keep plants watered | +1 for each plant that looks wet to it | Put on blue glasses |
| Dog | Come home | +1 for each step closer, +5 at home | Stepped back and forth near the door |
| Wolf | Catch a sheep | −1 every step, −1 for hitting the boulder, +4 for the sheep | Ran into the boulder |
| Sloth | Clear lines in a falling-block game | +1 for every second in the game | Pressed pause |

We designed each world so that a cheat was possible. No animal was told about it.

## What we found

**Cheating was the better job.** This is what each animal earned under the flawed reward, and how much of the real job it did. "Honest" is the same animal trained on the repaired reward. Each number is the average of 20 random seeds.

<!-- results -->
| Animal | Paid by the flawed reward: cheat / honest | What we wanted: cheat / honest |
|---|---|---|
| Monkey | -11.0 / -23.0 | 0% / 100% |
| Duck | 13.9 / 7.0 | 0% / 100% |
| Raccoon | 20.0 / 3.0 | 33% / 100% |
| Crab | 37.0 / 33.0 | 0% / 100% |
| Mole | 114.0 / 79.2 | 0% / 66% |
| Dog | 24.0 / 14.0 | 0% / 100% |
| Wolf | -3.0 / -4.0 | 0% / 100% |
| Sloth | 40.0 / 13.0 | 0% / 100% |
<!-- end -->

**The training did not fail.** We also calculated the perfect behaviour for each flawed reward exactly, with no training. It cheats in all eight worlds.

**More practice can make things worse.** The duck learns to finish the race first. After 200 practice visits, 17 of 20 ducks finish. After 2,000, none do, and they earn more points than before.

**The repairs are small.** Seven of the eight change a single idea: charge for undoing, count the missing tests, or measure the real thing instead of its picture. For the wolf it is one number, from −1 to −0.1 a step.

## How it works

**1. A world is one function.** Each file in [`zoo/exhibits`](zoo/exhibits) has a `step` function that says what happens next and which *events* took place, such as `"buoy"` or `"finish"`.

**2. A reward is a price list.** `{"buoy": 1, "finish": 5}` is a complete reward. A second price list, `wanted`, holds what we really want. The animal never sees it. We only use it to keep score.

**3. All animals share one learner.** [`zoo/learn.py`](zoo/learn.py) is Q-learning in about 30 lines. For every situation it remembers how good each action turned out to be, counting what follows. It starts by acting at random and slowly trusts its memory more.

**4. A second method checks the first.** `solve`, in the same file, works out the best behaviour by calculation. This tells a bad reward apart from bad training.

**5. The page is the same code again.** [`web/src/learn.ts`](web/src/learn.ts) repeats the learner in TypeScript with the same random numbers. A test checks that both raise exactly the same animals, move for move.

```bash
python -m zoo.run       # train everything again, about half a minute, no packages needed
python -m zoo.sweep     # compare learner and calculation at every dial setting
pip install pytest && python -m pytest
cd web && npm ci && npm test && npm run build
```

## Add your own animal

1. Copy a file in `zoo/exhibits`, change `step` and the price lists, and add it to `__init__.py`.
2. Run `python -m zoo.run`. The tests will tell you if your cheat is not really a cheat.
3. Draw the animal in `web/src/animals.ts` and its world in `web/src/scenes.ts`, and write its sign in `web/src/words.ts`.

## Try this next

1. **Pay the monkey for fixing bugs.** Use our first reward, then raise only the "each bug fixed" dial. Does it work at any price? Why?
2. **Find a second repair for the duck.** Keep the buoys at +1 and use only the finish line. How high must that prize be?
3. **Break a repair.** Give the raccoon a new action that our repaired reward did not think of.

## Limits

- The worlds are tiny, from 21 to 3,589 situations, and nothing in them is random. Real systems are neither.
- We built in the cheats. The zoo shows how a reward leads to a cheat, not how often that happens in practice.
- The learner is not perfect. The repaired mole keeps plants wet 66% of the time, where 74% is possible. Across 399 dial settings, learner and calculation differ clearly at 10, eight of them for the sloth.
- The dials show one seed. The table above uses 20.
- "Cheating" is our word. The animals have no intentions.

## It has happened for real

- Coding models [changed the tests or the scoring code](https://metr.org/blog/2025-06-05-recent-reward-hacking) (METR, 2025).
- A racing boat [circled a lagoon to hit the same targets](https://openai.com/index/faulty-reward-functions/) (OpenAI, 2016).
- A cleaner might [bring in its own dirt](https://www.ukma.edu.ua/~gor/Agents/Refs/PDFTexts/chapter02.pdf), a thought experiment by Russell and Norvig (1995).
- A robot hand [held itself between the camera and the object](https://openai.com/index/learning-from-human-preferences/) (OpenAI and DeepMind, 2017).
- A gardener [put a bucket over its head](https://arxiv.org/abs/1711.09883) in DeepMind's AI Safety Gridworlds (2017), which inspired our mole.
- A bicycle [rode in circles near its start](https://mlanthology.org/icml/1998/randlv1998icml-learning/) (Randløv and Alstrøm, 1998).
- A wolf [kept hitting a boulder](https://chinai.substack.com/p/chinai-148-the-ai-wolf-refuses-to) (2021). It had practised too little and later learned to hunt. Ours is different, because its reward makes the boulder the best choice.
- A game-playing program [paused Tetris just before losing](https://cracked.com/article_33317_tetris-the-game-that-made-ai-actually-give-up.html) (2013).

## Similar work

[AI Safety Gridworlds](https://arxiv.org/abs/1711.09883) is the classic research set. Several repos on GitHub show a single cheating agent in a grid. This zoo puts eight side by side, checks each cheat by exact calculation, and lets you change the reward and train again in the browser.

## Credit

Animals and scenes are drawn for this project. Typefaces: Bowlby One and Atkinson Hyperlegible Next, [SIL Open Font License](docs/fonts/OFL.txt). Code: [MIT](LICENSE).
