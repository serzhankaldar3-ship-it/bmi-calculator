// 1. Load libraries
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const app = express();

// 2. Parse form data and serve CSS files
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

// Fill in the result page placeholders.
// Only trusted messages and the calculated number are passed here.
function resultPage(title, message, colorClass) {
  const template = fs.readFileSync(path.join(__dirname, 'views', 'result.html'), 'utf8');
  return template
    .replace('{{title}}', title)
    .replace('{{message}}', message)
    .replace('{{colorClass}}', colorClass);
}

// 3. Home page: send the HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/calculate-bmi', (req, res) => {
  res.redirect('/');
});

// 4. Validate input and calculate BMI
app.post('/calculate-bmi', (req, res) => {
  const data = req.body || {};
  const weight = Number(data.weight);
  const height = Number(data.height);

  if (
    typeof data.weight !== 'string' ||
    typeof data.height !== 'string' ||
    !Number.isFinite(weight) || !Number.isFinite(height) ||
    weight <= 0 || height <= 0
  ) {
    return res.status(400).send(resultPage(
      'Invalid input', 'Enter positive numbers for weight and height.', 'red'
    ));
  }

  const bmi = weight / (height * height);

  if (!Number.isFinite(bmi) || bmi <= 0) {
    return res.status(400).send(resultPage(
      'Invalid input', 'The values are too large or too small. Please check them.', 'red'
    ));
  }

  let category;
  let color;

  // Use boundaries of 18.5, 25 and 30 to avoid gaps between categories.
  if (bmi < 18.5) {
    category = 'Underweight';
    color = 'blue';
  } else if (bmi < 25) {
    category = 'Normal weight';
    color = 'green';
  } else if (bmi < 30) {
    category = 'Overweight';
    color = 'yellow';
  } else {
    category = 'Obese';
    color = 'red';
  }

  res.send(resultPage('BMI: ' + bmi.toFixed(2), category, color));
});

// 5. Start the server
app.listen(3000, '127.0.0.1', () => {
  console.log('Server running at: http://localhost:3000');
});
 