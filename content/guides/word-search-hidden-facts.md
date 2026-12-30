title: How we hide a fact in every word search
desc: The leftover letters in our word search spell a true sentence. Here is how the puzzle is built, and four ways to find words faster.
game: word-search
img: words2
---
In a normal word search, someone places the words and fills the holes with random letters. We wanted the holes to say something. That turns a simple job into a tricky one, because now the number of holes has to be exactly right.

## The problem
Take the ocean puzzle. The fact is "An octopus has three hearts and blue blood", which has 35 letters. The grid must therefore have exactly 35 empty squares when all fourteen sea words are in place. Not 34 and not 36.

Words can cross, and every crossing saves a square. So the program places the long words first and counts how many crossings it still needs. If the last word does not leave exactly the right number of holes, it throws the grid away and starts again. That sounds slow, but a computer needs only a few thousandths of a second for it.

Then it checks two more things. Every word must appear exactly once, in any direction. And no unfriendly word may appear by accident.

## Where the facts come from
There are 78 themes, and each has one fact. We chose facts that are well documented, short enough to hide, and a little surprising. Three of our favorites, without the answers to your next puzzles:

- A day on one of the planets is longer than its year.
- The first bicycles were missing something you would expect.
- One capital city has a whole country inside it.

If you think we got one wrong, [tell us](/contact/). We would rather change a fact than hide a mistake.

## Finding words faster
**Look for the rare letter.** In JELLYFISH the J does the work. There may be only one on the whole grid.

**Look for pairs.** Doubled letters stand out: the LL in JELLYFISH, the RR in CHERRY.

**Read the edges.** Long words need room. In a grid that is ten wide, a nine-letter word that runs across has to start in the first or second column.

**Use the crossings.** Letters that are already colored can belong to a second word. Beginners skip them, and that is where the last word usually hides.

**Guess the fact.** Once half of the words are found, the free letters at the top begin to read like a sentence. If you can finish it, you know which squares are not part of a word.
