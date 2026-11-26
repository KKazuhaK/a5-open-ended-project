# A5: Open-Ended Web/App Dev Project

- **Due:** Mon Dec 7, 2026 11:59pm
- **Points:** 10 (Ungraded)
- **Available after:** Nov 22, 2026 5:00pm
- **Attempts:** Unlimited
- **Submission:** File upload (ZIP)
- **Canvas:** <https://canvas.eee.uci.edu/courses/85916/assignments/1904217>

## Overview

In A5, you are given the creative freedom to a build an app or website of your own design.

You can build anything you want, as long as it's either (1) a website built in Angular or (2) a mobile app built in Ionic & Angular, and includes all of the features listed under the Requirements below.

*Note: I'm going to call your project an "app" in this assignment for the sake of brevity, even though it could be a website or app. You could consider a website built in these frameworks as a "web app", so the term "app" arguably still applies to your websites. :)*

### Groups

This assignment may be completed in pairs (exactly two students enrolled in the class) or individually. You may choose your own partner or use Slack to help find one. Because the assignment features build on top of one another, it is recommended that you pair program rather than distribute the assignment features. There is no grade benefit or penalty to completing the assignment individually.

**By the end of the day on Monday, Nov 30, please navigate to the "People" tab on Canvas to sign up for an A5 group.** Do correspond with your partner while signing up for groups. If you're the first member to join a group, please sign up for the next group that's empty.

If something happens after you sign up and you decide you're best off working alone (team conflicts, incompatible schedules, etc.), you can disband your group and let the course staff know. However, you will not be able to team up with someone else, even if they do not have a partner. You will need to complete the assignment alone.

### Not permitted: submitting existing work

You MUST create a new and unique website or mobile app for this assignment. It doesn't have to be a new or unique idea to the world, but the project must be new and unique to your body of work.

This means that you are not permitted to submit:

- A re-work of A1, A2, A3, or A4; sorry, that means no portfolios or sleep tracking apps :p!
- An assignment from another class.
- Any other project you've already started building, regardless of whether or not it was for a class.

### Permitted\*: using other frameworks

You are permitted to use an alternative framework for this class. You do not need to ask permission; however, \*we require that you use a web framework that's similar in nature to what's been taught in class, such as React or Vue.

Use of libraries, such as [Bootstrap](https://getbootstrap.com/), [Moment.js](https://momentjs.com/), or [Math.js](https://mathjs.org/) is also permitted and encouraged, regardless of the framework you choose.

Game engines like Unity and Godot are NOT permitted, and toolsets or frameworks that are not primarily used as web dev frameworks are also not permitted (such as coding an app from scratch in C++).

If you are not sure if your framework of choice would be permitted, contact the professor ASAP. Please also note: your project will be graded against the same standards as everyone else's regardless of whatever extra challenges this choice may cause for you. The class staff might have less expertise and ability to help you with the alternative framework you choose, so make this choice at your own risk.

### Starter repository

Fork the [starter repository from Github here](https://github.com/travislindenreid/a5).

This repo only contains a `.gitignore` (which should have what you need to ignore for Angular and Ionic projects) and the README file template.

### Project setup

You will need to generate your project from scratch in [Ionic](https://ionicframework.com/docs/cli/commands/start) or [Angular](https://v17.angular.io/tutorial/tour-of-heroes/toh-pt0); see links for tutorials on how to do so. Both of these frameworks give you starter code that makes beginning your project super easy!

I also highly recommend checking out our updated [Resources page](https://canvas.eee.uci.edu/courses/85916/pages/resources), which lists all of the documentation and tutorials we've shared throughout the quarter to help you with HTML, CSS, Angular, Ionic, Capacitor, and more. You can also attend any of the remaining [office hours and Discussion sections](https://canvas.eee.uci.edu/courses/85916/pages/discussion-and-office-hours-updates) for help!

If you're working in a pair, don't forget to add your teammate to your repository, pull every time you sit down to work, and make & push small commits of working code frequently.

## Requirements

### Part 1: Styling

Utilize HTML and CSS to give your app a unique look. You are encouraged to use the built-in components from Bootstrap, Angular, and/or Ionic to quickly create UI elements, but you must override default styling to create your own look for your app.

In particular, we would like to see your app use:

- at least one unique font
- a unique color scheme, AND
- at least one other CSS property

pervasively throughout the app to replace the default styling for UI elements.

It's probably best if your basic paragraph text is a safe, readable choice of font and color, for which the defaults are fine. The rest of your app should have some kind of consistent styling applied to remove that default-Bootstrap/Ionic/Angular look to it.

Your other CSS property could be anything: the background color of a button; table borders; utilizing the box model for layout (margin, padding, borders); font decoration like underlines or italicizing... it's up to you and the needs of your app!

### Part 2: Basic features

Implement all of the following basic features:

- **At least 1 re-used Component**
  Include at least one Component that is re-used in the app, such as a header or footer applied to every page of a website or a list item card displayed repeatedly in a search result.
- **Multiple Pages**
  Whether Ionic pages in an app or HTML pages in a website, the user should be able to navigate to multiple different pages of your app.
- **Interactivity**
  Your app should respond to user input in a meaningful way, such as a search or filter function or a way to log data like journal entries or a grocery list.

### Part 3: Advanced feature

Implement at least one advanced feature from the following options:

- **Fetch data from a public API**, like how A3 used Spotify data- but with a real live server instead of a dummy one!
  - See a [list of public APIs here](https://github.com/public-apis/public-apis#index) or a [searchable one here](https://www.getfreeapis.com/browse) for inspiration!
  - APIs that need authorization will require you to register your app with the service and authorize your access before querying the API. This is not too difficult, and we had a lecture on it.
  - APIs that say 'No' in the CORS column unfortunately do not allow "Cross-Origin Resource Sharing", which means you will need a Node.js (or other) backend for your app in order to query the API. We have not learned how to do that in this class, so if you don't know what that means, pick an API that says "Yes" in the "CORS" column (or filter for ones with "CORS support" checked on the searchable site).
  - Consider the [Anteater API](https://anteaterapi.com/reference#description/introduction), which has information about UCI.
- **Use a native device resource** in a way that meaningfully impacts the user experience, as we did in A4.
  - The same requirements apply as [A4](https://canvas.eee.uci.edu/courses/85916/assignments/1904215)'s native device resource requirements.
  - Yes, it's ok if you use the same device resource that you did in A4, but you need to use it in a new user experience context. If you could copy/paste all of the same code from A4 and the code would still work, you're not changing enough.
  - Keep in mind which device resources will require deploying for a real mobile device or not!
- **Back up logged data to device storage**, as we did in A4.
  - The same requirements apply as [A4](https://canvas.eee.uci.edu/courses/85916/assignments/1904215)'s logged data requirements.
  - It's okay if you use the same data logging technique that you did in A4 (either Preferences or an IndexedDB), but you must use it in a new user experience context. If you could copy/paste all of the same code from A4 and the code would still work, you're not changing enough.
  - Saving a single piece of data to Preferences will not earn all of the points possible because of how simple it is to implement compared to using a native device resource or querying an API. I would recommend you use an IndexedDB to save user-made data, or save multiple pieces of data to Preferences in a way that also meaningfully impacts the user experience of your app, like a light mode/ dark mode switch.

### Part 4: Design & accessibility

Your app must demonstrate at least one of the three following design principles:

- **User experience design**, as discussed in class and applied to A4.
  - You should be able to describe how your site follows principles of good mobile design, such as ones from the Apple or Google HIGs.
- **Responsive site design**, as discussed & applied to A1.
  - Your site should look good on a variety of resolutions; for example, perhaps it responds well to viewing on both a laptop and mobile browser.
- **Accessible site features**, as discussed & applied to A1.
  - You should be able to describe an accessibility feature of your site that supports a user with a disability. Please go beyond "my table headers are formatted correctly" and describe something that goes above and beyond to support a particular disability or ability device, like a screen reader.
  - You don't need to submit screenshots of accessibility checkers like we did for A1, as your feature should be more advanced than passing basic standards.

Make sure to thoroughly describe which principle you prioritized for your app, why you chose to prioritize that principle for this app, and how we can see these choices in action in your app in your README file.

You also have the option to build & describe two design principles to earn a bonus point.

## Submission

Submit a `.zip` file containing your project files, a demo video, and any other supporting material here on Canvas. Only one team member needs to submit per team.

Any late uploads are subject to the course's [late policy](https://inf133-wi26.depstein.net/syllabus#duedates).

Because many people will complete this assignment in pairs, you are also required to complete a short evaluation on Canvas signifying how work was distributed. This will be published soon.

### README

Please update your `readme.txt` with thorough answers to every question in the template.

As with A4, the README for this assignment is critical, as it provides you an opportunity to explain why you made your design choices for each feature.

### Demo

Please record a demo video (`demo.mp4` or a different file extension) which shows the demo features of your app. For your native device resource, you must show the use of that resource on either an emulator or a physical device. For the data backup, you can refresh your page to demonstrate data persistence. For responsiveness, you will want to use your browser tools to view the app at different resolutions. Yes, you still need to submit a demo video even if you created a website.

If you need, you can annotate the timestamps within the video where you demonstrate different features in your `readme.txt`.

We would prefer a single video walking through each of the different parts of your app, but you may instead find it useful to make separate videos for different parts. If you do record multiple videos, give each a descriptive file name (like `demo_sleepiness.mp4`). This video does not need to be polished. It is intended to help us understand the interface you have designed or developed and how it operates, but it's not intended to be a marketing pitch. We expect most videos can be 1 minute or less.

## Grading

This assignment will be graded on a scale of 10 points, broken down as follows:

- Styling (1 point)
- Re-used component (1 point)
- Multiple pages (1 point)
- Interactivity (2 points)
- Advanced feature (3 points)
  - Apps which implement this feature in a simple way will earn 2 points.
  - Apps which implement the advanced feature in an interesting or more challenging way (e.g. deploying to device, making multiple API calls with parameters, saving strings that represent json) will earn 3 points.
- Use of design/ accessibility principle (1 base point + 1 extra credit)
- Overall compelling submission (1 base point + 1 extra credit)
  - Apps which meet minimum requirements, but show no extra effort, will earn 0.5 points.
  - Apps which apply requirements above the bare minimum in ways that benefit the site's aesthetics and usability will earn 1 point.
  - Apps which go above and beyond and stand out apart from peers will earn 2 points.

This means there are 10 base points and 2 potential extra credit points. Our methodology for grading the advanced feature and overall compelling submission point may also mean that apps which meet bare requirements, but do not make an effort to apply these concepts above minimum standards, will earn a B.

Similar to A1 and A4, we will additionally give one point of extra credit to the most compelling apps submitted (about the top 10% of submissions). The maximum grade for this assignment is therefore 12/10.

The course staff reserves the right to redistribute, penalize, or award bonus points to one or both students in situations where work was not distributed equitably among partnerships.

## Examples

### Website using Angular & the iNaturalist API

This is the first time we've assigned this exact project in this course; so we do not have prior examples. However, Prof Reid has built [this SoCal bird tracking site](https://travislindenreid.github.io/recentBirds) to give an example of the kind of work we're looking for in this project.

Note how this page implements all of the following required features:

- **Styling:** the page header uses a font named "Frigg Cafe", a blue & orange color scheme to emphasize links and important content, and dotted borders and background colors to give personality to content and visually communicate interactivity.
- **Re-used component:** the page header and footer are Components used on both pages, and both pages contain a list of repeated items (the bird sighting details and the bird photos).
- **Multiple pages:** There are 2 pages, linked in the navigation at the top-right corner.
- **Interactivity:** The user can select other kinds of birds (the peregrine falcon, Western grebe, etc links) to display new results.
- **Advanced feature:** The site queries the iNaturalist API for recent sightings of a specific bird ID and within a radius of a specific location. This data is used to fill the bird sighting list and bird photos list.
- **Use of design/ accessibility principle:** My wife can often be found scrolling through bird photos on her laptop during boring meetings, or on her phone on the couch after a hard day's work. Because I wanted her to be able to view this site on her laptop or phone, I used Bootstrap to create a responsive layout that looks good in a PC or phone browser. When the view is narrow, such as on a phone browser, the site removes the padding from the left and right sides of the layout, and layers the navigation under the page title instead of adjacent to it.
  - This would earn 1 point because implemented and justified the responsive design principle well; it would not earn the extra credit point because I only used 1 principle.
- **Overall compelling submission:** In addition to meeting all of the above base requirements, the site uses multiple style choices meaningfully (including borders, colors, round box edges, image sizing and placement, and margins and padding), has a map that places bird icons in the spot they were actually observed in SoCal, uses the API beyond a single simple query (by including two different fetch requests that both use multiple parameters), has multiple re-used components, and has meaningful interactivity on both pages. This would probably earn 1-2 points depending on how it compared to the rest of the apps in the class.

Overall, this site would earn an 11-12, depending on how it compared to the rest of the class.

## Rubric: A5

| Criteria | Ratings | Points |
| --- | --- | --- |
| Styling | All features present: 1 · 2 features: 0.66 · 1 feature: 0.33 · No Evidence: 0 | /1 |
| Re-used Component | Present: 1 · No Evidence: 0 | /1 |
| Multiple pages | >= 2 pages: 1 · < 2 pages: 0 | /1 |
| Interactivity | Present: 2 · No Evidence: 0 | /2 |
| Advanced feature | High-effort: 3 · Basic: 2 · No Evidence: 0 | /3 |
| Use of design/accessibility principle | 2 principles: 2 · 1 principle: 1 · No Evidence: 0 | /2 |
| Overall compelling submission | Top 10%: 2 · Above minimum: 1 · Minimum or below: 0 | /2 |
