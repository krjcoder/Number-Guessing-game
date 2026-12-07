# Number Guessing Game (C++)

A terminal-based number guessing game written in C++17. This is an upgraded version of the
classic beginner project, with extra features to practice core C++ concepts.

## Features
- 3 difficulty levels (Easy, Medium, Hard) with different ranges and attempt limits
- 4-level graded feedback in each direction (Almost there / Near / High-Low / Way too high-low) plus a live "possible range" that narrows as you guess
- Scoring system with a difficulty multiplier
- Duplicate guess detection (doesn't waste an attempt)
- Robust input validation (handles letters, out-of-range numbers, EOF)
- Persistent stats (games played, win rate, best attempts, top score) saved to `stats.txt`

## Concepts Used
`struct`, `vector`, functions, `const`, references, `<random>` (`mt19937`),
file I/O (`ifstream` / `ofstream`), input validation, `<algorithm>`.

## Build & Run
```bash
g++ -std=c++17 -Wall -Wextra -o guessing_game main.cpp
./guessing_game
```
On Windows: `guessing_game.exe`

## Sample Gameplay
```
I'm thinking of a number between 1 and 100.
You have 7 attempts.

[7 left] Your guess (1-100): 50
Near, but still high.

[6 left] Your guess (1-49): 25
Way too low.
```

## Future Improvements
- Split code into header/source files (`game.h`, `stats.cpp`)
- Two-player mode
- Convert the game logic into a `Game` class
- Add unit tests

## Author
Your Name, 2nd Year CS Student
