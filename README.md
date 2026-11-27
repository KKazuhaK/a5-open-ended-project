# A5
## Authors
Names: Kazuha Mo (32722706) and Wanke Hou (56389780)

Emails: kazuhak@uci.edu, wankeh@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

Ionic, Angular standalone patterns, Capacitor, Dexie/IndexedDB, and the TheMealDB API.

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

From the project folder, run `npm install` and then `npx ionic serve`. Open the local URL shown by Ionic. Dexie storage works in the browser; no API key is needed because the app uses the TheMealDB test key `1`.

3. How long, in hours, did it take you to complete this assignment?

TBD

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

TheMealDB documentation and live endpoints: https://www.themealdb.com/api.php. Ionic and Angular component documentation: https://ionicframework.com/docs and https://angular.dev. Dexie documentation: https://dexie.org/docs/.

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

Kazuha Mo and Wanke Hou coordinated the shared data interfaces, routes, and team feature boundaries.

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

*/10
- */1 Styling
- */1 Re-used Component
- */1 Multiple pages
- */2 Interactivity
- */3 Advanced feature
- */2 Use of design/ accessibility principle (1 base + 1 bonus)
- */2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.



### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

`RecipeCardComponent` displays search, fridge, and saved-recipe summaries consistently. `IngredientChipComponent` supports available, missing, and removable ingredient states. `EmptyStateComponent` gives consistent guidance for an empty fridge, no search results, and no saved recipes.

9. pages.

Wanke's browser-work includes the three tabs (Fridge, Discover, and Mine), recipe detail, and improved-recipe editing. The Fridge tab has ingredient autocomplete and two result groups; Discover has name search and category browsing; Mine separates favorites and saved improved recipes.

10. interactive feature(s).

Users add and remove fridge ingredients, search by ingredient or recipe name, browse categories, open recipe details, mark favorites, and create or edit improved recipes. The recipe detail view compares each ingredient against the saved fridge and the improved-recipe editor supports editing ingredients, steps, notes, and rating.

### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

The app uses the live TheMealDB API for ingredient lookup, name search, category browsing, and recipe details. Fridge search calls TheMealDB separately for every ingredient, intersects the returned recipe IDs, ranks exact matches first, and identifies recipes missing exactly one ingredient. It only loads full recipe details when the user opens a recipe. Those details are stored in Dexie alongside the fridge, favorites, and improved recipes, so cached recipes remain available offline and saved data survives a full app restart.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.
