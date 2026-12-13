# Assignment 1: BMI Calculator with Node.js

**Student:** Kaldar Serzhan  
**Group:** SE-2511  
**Course:** WEB Technologies 2 (Back End)

## Objective

Build an Express web service that receives weight and height through an HTML form, validates the input on the server, calculates BMI, and returns a styled result page. The project demonstrates GET and POST routes, form parsing, server-side validation, and serving HTML and CSS files.

## How to run

Install Node.js before running the project. In a terminal, open the project folder and run:

```bash
npm install
npm start
```

Open **http://localhost:3000** in a browser. Keep the terminal running. Press **Ctrl + C** to stop the server.

During development, use this command instead of `npm start` to restart automatically when the server code changes:

```bash
node --watch server.js
```

Run only one server on port 3000 at a time. If `EADDRINUSE` appears, stop the existing server or use the instance that is already running.

## Project structure

```text
my-project/
├── server.js          # Express routes, validation and calculation
├── package.json       # Project dependencies and start command
├── package-lock.json  # Exact dependency versions
├── public/
│   ├── index.html     # Input form
│   └── style.css      # Layout and result colors
├── views/
│   └── result.html    # Result page template
├── screenshots/      # Report evidence
└── README.md          # Project report
```

The `node_modules` folder is recreated by `npm install` and should not be uploaded to GitHub.

## Step 1 — Project setup

The project was initialized with `npm init -y`, and Express was installed with `npm install express`. The `start` script runs `node server.js`. The screenshot below shows the project structure and HTML source in VS Code. It documents the files, not an active server session; the terminal shown has returned to its prompt.

![Step 1: HTML form and project structure in VS Code](screenshots/01-project-structure.png)

## Step 2 — Express server, middleware and routes

`express()` creates the application. `app.listen(3000, '127.0.0.1', ...)` starts a local server on port 3000.

`express.urlencoded({ extended: true })` parses URL-encoded form submissions and places the fields in `req.body`. `express.static(...)` serves files from `public`, including the stylesheet. Its `index: false` option leaves the home page to the explicit GET route.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Send `public/index.html` to the browser |
| POST | `/calculate-bmi` | Validate input, calculate BMI, and return the result |
| GET | `/calculate-bmi` | Redirect direct browser visits to the input form |

![Step 2: Current middleware and routing source](screenshots/02-routing.png)

## Step 3 — HTML input form

The home page contains labeled number fields for weight in kilograms and height in meters. For example, a height of 175 cm must be entered as `1.75`.

The form uses `action="/calculate-bmi"` and `method="POST"`. The field names `weight` and `height` match the names read by the server. `required`, `min="0.01"`, and `step="any"` provide browser-side input checks and allow decimal values. The server also performs its own checks because browser validation can be bypassed.

![Step 3: Weight and height input form](screenshots/03-form.png)

## Step 4 — BMI calculation and result categories

The server converts the form strings to numbers and calculates:

```js
const bmi = weight / (height * height);
```

An `if / else` chain chooses the category and CSS color class. The category is determined using the original value; `toFixed(2)` is used only to display two decimal places.

| BMI range implemented | Category | Result color |
| --- | --- | --- |
| BMI < 18.5 | Underweight | Blue |
| 18.5 ≤ BMI < 25 | Normal weight | Green |
| 25 ≤ BMI < 30 | Overweight | Yellow |
| BMI ≥ 30 | Obese | Red |

**Assignment boundary clarification:** The assignment states `18.5 ≤ BMI < 24.9` and `25 ≤ BMI < 29.9`, leaving the intervals `[24.9, 25)` and `[29.9, 30)` undefined. This implementation uses continuous boundaries at 18.5, 25, and 30 so every valid result has a category. This interpretation should be confirmed with the instructor.

The following values are synthetic software test cases. This calculator is an educational example, not a diagnosis. Its adult categories should not be used to assess adolescent health.

### Step 4a — Underweight result

Test input: weight `50` kg, height `1.75` m. Expected display: `BMI: 16.33`, blue background.

![Step 4a: Underweight test result](screenshots/04-underweight.png)

### Step 4b — Normal weight result

Test input: weight `70` kg, height `1.75` m. Expected display: `BMI: 22.86`, green background.

![Step 4b: Normal weight test result](screenshots/05-normal.png)

### Step 4c — Overweight result

Test input: weight `80` kg, height `1.75` m. Expected display: `BMI: 26.12`, yellow background.

![Step 4c: Overweight test result](screenshots/06-overweight.png)

### Step 4d — Obese result

Test input: weight `100` kg, height `1.75` m. Expected display: `BMI: 32.65`, red background.

![Step 4d: Obese test result](screenshots/07-obese.png)

## Step 5 — Input validation

The server requires both submitted fields to be strings, converts them using `Number(...)`, and checks that both numbers are finite and greater than zero. Missing values, blank strings, non-numeric text, zero, negative numbers, and infinity are rejected. A second check rejects an invalid calculation result caused by extreme inputs.

Invalid input returns HTTP **400** with an explanatory message and a link back to the form. Valid input returns HTTP **200**.

### Step 5a — Browser validation

The screenshot shows the browser rejecting an empty required field before submitting the form. The native prompt is displayed in Russian because of the browser's language settings; the application's labels are in English. This image demonstrates browser validation, not an HTTP 400 server response.

![Step 5a: Browser requests a value for the empty required field](screenshots/08-browser-validation.png)

### Step 5b — Server validation

Browser validation was temporarily disabled with the form's `novalidate` attribute to submit invalid data to the server. The screenshot below shows the server's English error message. Separate HTTP checks confirmed that invalid input returns HTTP 400. After the screenshot was captured, `novalidate` was removed to restore browser validation.

![Step 5b: Server rejects invalid input](screenshots/09-server-validation.png)

## Step 6 — Styling and responsive layout

`public/style.css` defines the page background, centered container, input spacing, button styling, focus outlines, and four result colors. The HTML viewport setting, flexible input widths, and container maximum width support smaller screens.

A separate automated check at a viewport width of **390 pixels** found no horizontal page overflow. The screenshot below shows a manually narrowed Safari window; its exact viewport width was not measured.

The heading, both input fields, and the Calculate button remain fully visible in the narrower window.

![Step 6: Complete form in a narrowed Safari window](screenshots/10-narrow-window.png)

## How the result template works

The `resultPage(title, message, colorClass)` function reads `views/result.html` using Node.js `fs`. It replaces `{{title}}`, `{{message}}`, and `{{colorClass}}` with trusted messages and calculated values. The completed HTML is sent through `res.send(...)`.

`path.join(__dirname, ...)` builds file paths relative to the project, so the files can be found regardless of the terminal's current folder. The template is outside `public` because it must be filled by the server before being displayed.

The template uses synchronous reading for simplicity in this small assignment. A larger application could cache the template or use a template engine. Raw user input is not inserted into the result HTML.

## Verification

The application was checked using HTTP requests and browser interaction:

| Check | Observed result |
| --- | --- |
| GET `/` and stylesheet request | HTTP 200 |
| GET `/calculate-bmi` | HTTP 302 redirect to `/` |
| Four category examples above | Correct BMI text, category and color |
| Boundaries 18.5, 24.9, 25, 29.9, 30 | Assigned using the documented continuous intervals |
| Missing, blank, zero, negative and non-numeric fields | HTTP 400 |
| Infinite or extreme values; duplicate weight fields | HTTP 400 |
| Result template placeholders | Replaced in the response |
| Mobile form at 390 px | No horizontal page overflow |

These checks were run separately from the project's default `npm test` script. That script is still the placeholder created by `npm init`; it is not an automated test suite.

## Work process and reflection

The work started with a basic Express server and a GET route. The form and POST route were then added, followed by validation, BMI calculation, result categories, and CSS. HTML and CSS were separated from the server logic to make each file easier to read. The report includes user-captured screenshots of the application, the HTML source, and server routing in VS Code.

The main concept demonstrated is the request-response cycle: the browser sends form data, Node.js processes it on the server, and Express sends back the result HTML. Understanding the difference between browser validation and server validation is also important for explaining this project.

## Submission and defense

Upload the source files, this README, and the `screenshots` folder to a **public GitHub repository**. Submit its URL on LMS before the stated deadline. The local `localhost:3000` URL is not the submission link.

Before the defense, be able to explain GET versus POST, `req.body`, middleware, validation, the BMI formula, the category conditions, and how the template is filled. Be prepared to modify or debug the server code live.
