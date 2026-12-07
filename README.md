# A5
## Authors
Names: Kazuha Mo (32722706) and Wanke Hou (56389780)

Emails: kazuhak@uci.edu, wankeh@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

Ionic 9 with Angular 22 (standalone components and signals) and Capacitor 8. Data comes from the TheMealDB API; user data is stored in IndexedDB through Dexie, and settings in Capacitor Preferences. Device features use the Capacitor Haptics and Local Notifications plugins and the community Keep Awake plugin.

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

From the project folder, run `npm install` and then `npx ionic serve`, and open the local URL Ionic prints. Everything except the native device features works in the browser (Dexie storage included). No API key is needed: the app uses TheMealDB's public test key `1`.

To run it as an iOS app (needed for the timer notifications): `npx ionic build`, `npx cap sync ios`, `npx cap open ios`, then press Run in Xcode with an iPhone simulator selected. Our demo was recorded in the iOS Simulator. Keep Awake and Haptics also run there, but the simulator never dims its screen and cannot vibrate, so those two can only be seen on a physical iPhone (pick a signing team in Xcode and run on the device).

3. How long, in hours, did it take you to complete this assignment?

About 14 hours in total.

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

- TheMealDB API documentation and endpoints: https://www.themealdb.com/api.php
- Ionic components and theming: https://ionicframework.com/docs, https://ionicframework.com/docs/theming/basics
- Angular (standalone components, signals, control flow): https://angular.dev
- Capacitor plugins: https://capacitorjs.com/docs/apis/haptics, https://capacitorjs.com/docs/apis/local-notifications, https://capacitorjs.com/docs/apis/preferences, https://github.com/capacitor-community/keep-awake
- Dexie: https://dexie.org/docs/
- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
- Web Audio API and Screen Wake Lock API on MDN: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API, https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API
- Fraunces font: https://fonts.google.com/specimen/Fraunces

AI tools: We used Claude to plan the project and split the work between us, to set up Xcode and the iOS Simulator for the demo, and to help debug and review code. Example queries:

- "Split this assignment's requirements into two parts we can build separately, with shared data interfaces"
- "How do I run a Capacitor app in the iOS Simulator and get local notifications working?"
- "The progress bar on the cooking page stops short of the right edge — why?"

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

No one outside our pair. Kazuha Mo and Wanke Hou agreed on the shared data interfaces, routes and feature boundaries, and reviewed each other's work.

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

12/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 2/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

The app replaces Ionic's default blue look with a kitchen palette set globally in `src/theme/variables.scss`: basil green (`#2f7d4f`) for primary actions, tomato red (`#d9502f`) for timers, missing ingredients and destructive actions, and a warm cream background (`#fdf8f0`), with a matching dark palette. Titles, card titles and the timer clock use Fraunces, a cookbook-style serif loaded from Google Fonts, while body text stays on the system font so long instructions are easy to read. Beyond colour and font, `src/global.scss` reshapes the stock components: large border radii (10/18/26 px) and soft shadows on cards, buttons and chips, 56 px minimum tap targets on main buttons and list items, at least 44 px on every smaller control (chips, search fields, toolbar and segment buttons), a taller tab bar, and a visible tomato-red focus outline on every control.

### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

`RecipeCardComponent` shows a recipe summary (photo, title and an optional "matched 3/4" badge) and is reused in Fridge results, Discover search and category lists, and both sections of Mine. `IngredientChipComponent` has available, missing and removable states and appears on the Fridge page and on recipe detail. `EmptyStateComponent` gives the same guidance layout for an empty fridge, no search results and nothing saved yet. `AppHeaderComponent` is the shared title bar (with back button and settings entry) on every page, and `StepTimerComponent` is the countdown ring reused on every cooking step that mentions a duration.

9. pages.

The app has seven pages. Three tabs: **Fridge** (enter what you have, find recipes), **Discover** (search by name, browse by category) and **Mine** (favourites and your improved recipes). From any recipe card you reach **Recipe detail**, which leads to **Cook mode** (one step per screen) and the **Improved-recipe editor**. **Settings** is reached from the gear icon in the header.

10. interactive feature(s).

Users add ingredients to their fridge through an autocomplete limited to TheMealDB's ingredient list and remove them with a tap, then find recipes that use them. They can search recipes by name, browse categories, open a recipe to see which ingredients they have or are missing, mark favourites, and create or edit an improved version with changed ingredients, steps, notes and a 1–5 star rating. In Cook mode they move between steps with large Back / Next buttons or a swipe, and start, pause or reset a timer for any step that mentions a time. Settings switches large text, high contrast, sound and vibration on and off.

### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

We implemented all three advanced features, each around one question: "what can I cook with what I have, and can I cook it without touching my phone?"

**Public API.** The app uses the live TheMealDB API for ingredient lookup, name search, category browsing and recipe details. TheMealDB can only filter by one ingredient at a time, so the Fridge search calls it once per ingredient in parallel, counts how many of your ingredients each recipe uses, and shows two groups: recipes that use everything you have, and recipes missing exactly one ingredient. Full details are only fetched when a recipe is opened.

**Device storage.** Opened recipes are cached in IndexedDB (Dexie) next to the fridge, favourites and improved recipes, so saved data survives a full restart and a recipe you have opened once can still be read and cooked offline. Settings are stored with Capacitor Preferences and applied before the first screen appears.

**Native device resources.** Cook mode is built for a phone propped up on the counter while your hands are dirty. While it is open, the Keep Awake plugin stops the screen from sleeping, so the current step stays visible. Starting a step timer schedules a local notification for the moment it ends, so the alert still arrives when the app is in the background or the phone is locked (permission is asked on the first timer, not at launch). If the timer ends while the app is open, the notification is cancelled and the app alerts in three ways at once: Haptics vibration, a chime synthesised with the Web Audio API, and a full-screen colour flash. On the web, the app falls back to the Screen Wake Lock and Vibration APIs.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

We built for two principles.

**User experience design (Apple HIG).** A cooking app is used in the worst conditions for a phone: wet or greasy hands, the phone a metre away on the counter, and attention on the stove. Following the HIG guidance on hit targets and focus, main buttons and list rows are at least 56 px tall and every smaller control is at least 44 px (the HIG minimum). Cook mode shows one step at a time in large type, and Back / Next are full-width buttons at the bottom of the screen where a thumb or knuckle can reach them. The page itself never scrolls, so the timer can't be pushed off screen by a long instruction, and the screen is kept awake so you never need to unlock it mid-recipe. Notification permission is asked only when the first timer starts, when the reason is obvious.

**Accessibility (screen readers and low vision).** Cook mode is designed to work with screen readers, and we tested it with macOS VoiceOver in Safari (`ionic serve`), since the iOS Simulator has no VoiceOver. The current step is a polite live region, so moving to the next step reads "Step 3 of 8: …" without the user searching for it. The timer announces only when it starts, pauses, has one minute left and finishes (assertively); it never reads the clock every second, which would talk over everything else. Swiping is only a shortcut: VoiceOver uses single-finger swipes to move focus, so the visible Back / Next buttons are always the main control. All icon buttons have labels and decorative icons are hidden from screen readers. A finished timer is signalled by sound, vibration and a visual flash together, so deaf or hard-of-hearing users, and anyone whose ringer switch is off, still get the alert. Settings offers a large-text mode (scales every rem-based size from the root) and a high-contrast mode (black-on-white text, borders on every surface and thicker focus outlines), stored with Preferences, and the app respects the system dark mode and reduce-motion settings.
