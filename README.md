# Schlaufuchs 🦊

An interactive learning app for mathematics and time-telling, built with Angular and TypeScript.

**🌐 Live Demo:** [https://xman-berlin.github.io/mathe-trainer/](https://xman-berlin.github.io/mathe-trainer/)

## 📖 About the Project

Schlaufuchs is a web-based application that helps elementary school students improve their mathematical skills and learn to read the clock. The project was created with [Angular CLI](https://github.com/angular/angular-cli) version 20.3.4 and uses modern web technologies.

### ✨ Features

- **Math Exercises**: Addition, Subtraction, Multiplication, Division, Word Problems (including multi-step stories mixed with classic one-step templates; answer via keypad), Zahlenreihen (fill missing numbers; constant +/− levels 1–3, alternating +/− from level 4, ×/÷ patterns from level 5 / Löwe)
- **Time Learning**: Analog and digital clock exercises with detailed minute tick marks on the interactive clock face; Zeiger-Setzen now includes 7 exercise types (full hour, half, quarter, 5-min, minutes-after, minutes-before, vor/nach-halb) with auto-positioned hour hand for the three new types; type selection persists across sessions- **Deutsch / Rechtschreibung**: German spelling exercises — TTS speaks a word in a short German sentence and repeats it more slowly, pupils type it on a QWERTZ keyboard; full streak, daily stats, and goal tracking; smart session phases prioritise the active vocab list until mastered (weight cap 5)
- **Sachkunde**: Wiener Gemeindebezirke (Nummer ↔ Name) und Bundesland ↔ Landeshauptstadt, jeweils mit gemischter Fragerichtung und 5 Optionen. Bitcoin-Grundlagen für die 3. Klasse (Höchstmenge, Satoshi, Wallet) als Multiple Choice. Die offene Aufgabe bleibt beim Verlassen erhalten. Wochentage, Monate und Alphabet liegen ebenfalls hier (bisher Deutsch). Statistik-Keys der Sequence-Übungen bleiben `deutsch-wochentage` / `deutsch-monate` / `deutsch-alphabet`.
- **Deutsch / Wörter Raten**: Word guessing game (hangman-style) — guess letters to reveal words from vocab lists; caterpillar figure shows remaining guesses; word weights unaffected by hangman results
- **Englisch / Übersetzung**: EN see+hear (`en-GB` TTS) → type German meaning; admin-configurable thematic lists (pairs with optional context line); own home tile, daily goal, and weight-based sessions
- **Home**: Five practice tiles (Mathe, Uhrzeit, Sachkunde, Deutsch, Englisch); compact streak bar with coins links to Erfolge (no separate Erfolge tile; streak removed from hero profile)
- **Zahlenraum**: Mathe-Übung takes the number range from the current difficulty level (no separate overview setting). Sachaufgaben, Zahlenreihen, and Wechselgeld likewise follow their own levels.
- **Per-exercise daily goals**: Each practice tile has its own Tagesziel (e.g. Mathe Übung 15 + Sachaufgaben 5). Configure on the category overview; home/category cards use a gray border while open and turn green with a check when that goal (or every tile in the category on home) is reached. Category tiles sort by current daily goal (higher first); tiles with goal 0 stay at the bottom. The order updates after saving new goals.
- **Back button**: Practice and category pages share one placement — top-left on landscape/desktop, bottom-left in portrait. Games keep the control in the header; admin pages keep the toolbar link.
- **Adaptive Difficulty**: Per-type difficulty levels (🐭 Maus → 🐉 Drache) for Mathe ops, Zahlenreihen, and Sachaufgaben. Practice auto-mixes types (no type selector); unified Übungs-Status card shows Stufe + Serie/Beste + Heute. Addition/Subtraction max at 🦁 Löwe; Multiplication/Division go to Drache. Level up after 5 correct in a row, level down after 3 of last 5 wrong. Answers ≤ 999.
- **Gamification**: Badge system with 34+ badges, coin collection, streak tracking, bronze lock (exercise types become permanent once ≥100 lifetime correct answers reached)
- **Mini-Games**: Flappy Fox, Dino Run, Breakout, Balloon Pop
- **Achievements**: Medal system, personal best times, streak milestones
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Offline Support**: localStorage for statistics and progress
- **Supabase Integration**: Cloud sync for user data, badges, and scores

## 🚀 Quick Start

### Prerequisites

- Node.js (Version 18.x or 20.x)
- npm (comes with Node.js)
- Angular CLI: `npm install -g @angular/cli`

### Installation

```bash
# Clone repository
git clone https://github.com/xman-berlin/mathe-trainer.git
cd schlaufuchs

# Install dependencies
npm install

# Start development server
ng serve
```

The application will be available at `http://localhost:4200/`.

## 💻 Development

### Development Server

```bash
ng serve
```

The server starts at `http://localhost:4200/` and automatically reloads when files change.

### Code Scaffolding

Create a new component:
```bash
ng generate component components/component-name
```

Create a new service:
```bash
ng generate service services/service-name
```

Show all available schematics:
```bash
ng generate --help
```

### Build

Create production build:
```bash
ng build
```

Build artifacts will be stored in the `dist/` directory.

### Tests

Run unit tests:
```bash
ng test
```

Tests with code coverage:
```bash
ng test --code-coverage
```

Run E2E tests (Playwright):
```bash
npx playwright test
```

### Linting

Check code quality:
```bash
ng lint
```

## 📁 Project Structure

```
schlaufuchs/
├── src/
│   ├── app/
│   │   ├── components/     # UI components
│   │   ├── services/       # Business logic and data services
│   │   ├── utils/          # Helper functions
│   │   ├── app.ts          # Main component
│   │   ├── app.config.ts   # App configuration
│   │   └── app.routes.ts   # Routing configuration
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── public/                 # Static assets
├── .github/
│   └── workflows/          # CI/CD Workflows
└── angular.json            # Angular configuration
```

## 🚀 GitHub Actions & CI/CD

This project uses GitHub Actions for Continuous Integration and Deployment:

### CI Workflow
- **Trigger**: On every push or pull request to `main` or `develop`
- **Node.js Versions**: 18.x and 20.x
- **Steps**:
  - Install dependencies (`npm ci`)
  - Linting (`npm run lint`)
  - Build (`npm run build`)
  - Unit tests (`npm test -- --watch=false --browsers=ChromeHeadless`)
  - Code coverage upload to Codecov (optional)

### Deployment Workflow
- **Trigger**: On every push to `main` (or manually)
- **Target**: GitHub Pages
- **Features**:
  - Automatic build with correct `base-href`
  - Deployment via `peaceiris/actions-gh-pages`
  - Production URL: [https://xman-berlin.github.io/mathe-trainer/](https://xman-berlin.github.io/mathe-trainer/)

### Dependabot
- **Updates**: Weekly on Mondays at 09:00
- **Grouping**: Angular packages and development dependencies are grouped
- **Labels**: Automatic addition of `dependencies` label

## 🛠️ Technology Stack

- **Framework**: Angular 20.3.4 (zoneless)
- **Language**: TypeScript
- **Styling**: CSS
- **Testing**: Karma + Jasmine (Unit), Playwright (E2E)
- **Build Tool**: Angular CLI
- **CI/CD**: GitHub Actions
- **Hosting**: GitHub Pages

## 📚 Resources

- [Angular Documentation](https://angular.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Angular CLI Command Reference](https://angular.dev/tools/cli)
- [GitHub Actions Workflows](.github/workflows/)

## 🤝 Contributing

Contributions are welcome! Please create a pull request or open an issue for suggestions.

## 📝 License

This project is created for educational purposes.
