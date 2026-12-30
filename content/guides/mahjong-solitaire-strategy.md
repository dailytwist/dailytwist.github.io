title: Mahjong solitaire strategy, tested on 16,000 games
desc: We played eight mahjong boards 16,000 times to see what careful play is worth. The results, and four rules that move you from luck to skill.
game: mahjong
img: mahjong1
---
Is mahjong solitaire luck or skill? You can find out by letting two players of very different ability play the same deals. We did that with two simple programs.

The first one takes any pair it can see. The second one looks at every pair and takes the one that leaves the most tiles free. Neither of them plans ahead. Each played a thousand deals on all eight of our boards, and every deal could be cleared.

## What careful play is worth
| Board | Tiles | Any pair | Careful pair |
|---|---|---|---|
| Butterfly | 74 | 90% | 98% |
| Hourglass | 76 | 87% | 96% |
| Fortress | 76 | 83% | 98% |
| Four winds | 86 | 76% | 98% |
| Pyramid | 100 | 73% | 89% |
| Lantern | 120 | 48% | 88% |
| Turtle | 144 | 36% | 60% |
| Steps | 140 | 21% | 78% |

One rule, applied without any planning, lifts the Steps board from 21% to 78%. So there is luck in this game, but there is a good deal more skill.

## Four rules
**1. Ask what a pair opens.** Before you take two tiles, look at what is under them and beside them. A pair that frees three new tiles is worth more than one that frees none. This is the whole difference between our two programs.

**2. Start with height.** Tiles on the upper layers block everything below them. On the Turtle, the single tile on top covers four others.

**3. Watch the ends of long rows.** A row opens only from its ends. In a row of twelve, the two in the middle are out of reach until five tiles have gone from one side.

**4. Be careful with threes.** Each face appears at least four times. If all four are free, take them all, there is no risk. If three are free, two will go and one will stay. Keep the one that blocks the least, which means taking the two that block the most.

## When you are stuck
Undo first and shuffle second. A dead end usually comes from one of the last five choices, and most often from a rule-four moment. If you remember taking two out of three, go back to that point.

You can try all eight boards in [our mahjong](/games/mahjong/). Start with the Butterfly if you are new, and leave the Steps for a day when you feel lucky.
