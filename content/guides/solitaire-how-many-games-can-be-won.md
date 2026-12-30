title: How many solitaire games can be won? We played 10,000
desc: We let a computer play 10,000 Klondike deals. At least 77.5% of draw-one and 66.3% of draw-three games can be won. Here is what that means for you.
game: solitaire
img: solitaire1
---
Everybody who plays solitaire has blamed the cards. Sometimes that is fair. To find out how often, we wrote a program that plays Klondike and gave it 10,000 deals: 5,000 with one card turned at a time and 5,000 with three.

## The result
| | Draw one | Draw three |
|---|---|---|
| Deals played | 5,000 | 5,000 |
| Won by the program | 3,876 | 3,315 |
| Share | 77.5% | 66.3% |
| Typical number of card moves | 86 | 89 |

These are minimum numbers. The program knows where every card is, tries many paths, and gives up after 30,000 positions. Some of the deals it gave up on can surely be won too. So the honest answer is: at least three out of four draw-one games can be won, and at least two out of three with draw three.

## Why you win less often than that
The program sees the face-down cards. You do not. When you must choose which of two red sevens to move, it knows which one hides the ace. You are making a good guess.

That is also why undo is not cheating in our version. It gives you a little of what the program has: the chance to look, and choose again.

## What the winning games had in common
**They opened the long columns early.** The last column starts with six hidden cards. A game where those stay hidden is nearly always lost.

**They kept the pile for later.** The cards in the pile are always reachable in draw one. The face-down cards are not. If a move in the columns turns over a card, make it before you touch the pile.

**They did not rush cards to the top.** Aces and twos can go up at once. A five may still be needed to hold a black or red four. A safe rule: send a card up when both cards of the other color that are one lower are already up.

**They did not empty a column without a plan.** An empty column is only useful if a king is waiting for it.

## What we did with it
We kept 1,000 winnable deals for each rule and threw the others away. Every game you start in [our solitaire](/games/solitaire/) comes from that list. If you get stuck, there was a way, and undo will take you back to it.
