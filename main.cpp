// Number Guessing Game v2.0
// Features: difficulty levels, limited attempts, hot/cold hints,
// scoring, input validation, and persistent stats saved to a file.

#include <algorithm>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <limits>
#include <random>
#include <string>
#include <vector>

using namespace std;

const string STATS_FILE = "stats.txt";

struct Difficulty {
    string name;
    int maxNumber;
    int maxAttempts;
    int multiplier;  // score multiplier
};

struct Stats {
    int played = 0;
    int won = 0;
    int bestAttempts = 0;  // 0 means no win yet
    int bestScore = 0;
};

const vector<Difficulty> DIFFICULTIES = {
    {"Easy", 50, 10, 1},
    {"Medium", 100, 7, 2},
    {"Hard", 500, 10, 3},
};

// ---------- Input helpers ----------

// Keeps asking until the user enters an integer within [low, high].
int readInt(const string& prompt, int low, int high) {
    int value;
    while (true) {
        cout << prompt;
        if (cin >> value && value >= low && value <= high) {
            return value;
        }
        if (cin.eof()) {
            cout << "\nInput closed. Goodbye!\n";
            exit(0);
        }
        cin.clear();
        cin.ignore(numeric_limits<streamsize>::max(), '\n');
        cout << "Please enter a number between " << low << " and " << high << ".\n";
    }
}

// ---------- Random ----------

int randomNumber(int low, int high) {
    static mt19937 engine(random_device{}());
    uniform_int_distribution<int> dist(low, high);
    return dist(engine);
}

// ---------- Stats (file I/O) ----------

vector<Stats> loadStats() {
    vector<Stats> stats(DIFFICULTIES.size());
    ifstream in(STATS_FILE);
    if (!in) return stats;  // first run: no file yet

    for (auto& s : stats) {
        in >> s.played >> s.won >> s.bestAttempts >> s.bestScore;
    }
    return stats;
}

void saveStats(const vector<Stats>& stats) {
    ofstream out(STATS_FILE);
    if (!out) {
        cout << "Warning: could not save stats.\n";
        return;
    }
    for (const auto& s : stats) {
        out << s.played << ' ' << s.won << ' ' << s.bestAttempts << ' ' << s.bestScore << '\n';
    }
}

void showStats(const vector<Stats>& stats) {
    cout << "\n===== YOUR STATS =====\n";
    for (size_t i = 0; i < DIFFICULTIES.size(); i++) {
        const Stats& s = stats[i];
        cout << DIFFICULTIES[i].name << ": played " << s.played << ", won " << s.won;
        if (s.played > 0) {
            cout << " (" << (s.won * 100 / s.played) << "% win rate)";
        }
        if (s.bestAttempts > 0) {
            cout << ", best: " << s.bestAttempts << " attempts, top score " << s.bestScore;
        }
        cout << '\n';
    }
}

// ---------- Game logic ----------

// Graded feedback: 4 levels in each direction, based on distance from the secret.
string feedbackFor(int guess, int secret, int maxNumber) {
    bool high = guess > secret;
    string dir = high ? "high" : "low";
    double ratio = static_cast<double>(abs(guess - secret)) / maxNumber;

    if (ratio <= 0.05) return "Almost there! Just a little " + dir + ".";
    if (ratio <= 0.15) return "Near, but still " + dir + ".";
    if (ratio <= 0.35) return string(high ? "High" : "Low") + ".";
    return "Way too " + dir + ".";
}

// Plays one round. Updates the stats for the chosen difficulty.
void playRound(const Difficulty& diff, Stats& stats) {
    int secret = randomNumber(1, diff.maxNumber);
    int low = 1, high = diff.maxNumber;  // range still possible
    vector<int> guesses;

    cout << "\nI'm thinking of a number between 1 and " << diff.maxNumber << ".\n";
    cout << "You have " << diff.maxAttempts << " attempts.\n";

    bool won = false;
    while (static_cast<int>(guesses.size()) < diff.maxAttempts) {
        int left = diff.maxAttempts - static_cast<int>(guesses.size());
        int guess = readInt("\n[" + to_string(left) + " left] Your guess (" +
                                to_string(low) + "-" + to_string(high) + "): ",
                            1, diff.maxNumber);

        if (find(guesses.begin(), guesses.end(), guess) != guesses.end()) {
            cout << "You already tried " << guess << "! (No attempt used)\n";
            continue;
        }
        guesses.push_back(guess);

        if (guess == secret) {
            won = true;
            break;
        }
        if (guess < secret) low = max(low, guess + 1);
        else high = min(high, guess - 1);
        cout << feedbackFor(guess, secret, diff.maxNumber) << '\n';
    }

    stats.played++;
    if (won) {
        int attempts = static_cast<int>(guesses.size());
        int score = (diff.maxAttempts - attempts + 1) * 100 * diff.multiplier;
        stats.won++;
        cout << "\nCorrect! You got it in " << attempts << " attempts. Score: " << score << '\n';

        if (stats.bestAttempts == 0 || attempts < stats.bestAttempts) {
            stats.bestAttempts = attempts;
            cout << "New personal best for attempts!\n";
        }
        if (score > stats.bestScore) stats.bestScore = score;
    } else {
        cout << "\nOut of attempts! The number was " << secret << ".\n";
    }
}

// ---------- Menu ----------

void printMenu() {
    cout << "\n===== NUMBER GUESSING GAME =====\n"
         << "1. Play\n"
         << "2. View stats\n"
         << "3. Quit\n";
}

int main() {
    vector<Stats> stats = loadStats();

    while (true) {
        printMenu();
        int choice = readInt("Choose: ", 1, 3);

        if (choice == 1) {
            cout << "\nSelect difficulty:\n";
            for (size_t i = 0; i < DIFFICULTIES.size(); i++) {
                cout << i + 1 << ". " << DIFFICULTIES[i].name << " (1-" << DIFFICULTIES[i].maxNumber
                     << ", " << DIFFICULTIES[i].maxAttempts << " attempts)\n";
            }
            int d = readInt("Choose: ", 1, static_cast<int>(DIFFICULTIES.size())) - 1;
            playRound(DIFFICULTIES[d], stats[d]);
            saveStats(stats);
        } else if (choice == 2) {
            showStats(stats);
        } else {
            cout << "Thanks for playing!\n";
            break;
        }
    }
    return 0;
}
