# SpendWise — Expense Tracker

A personal finance tracker built with HTML, CSS, and vanilla JavaScript,
featuring a doughnut chart drawn from scratch with SVG (no chart library).

## Features
- Add income and expense transactions with a description and category
- Live balance, total income, and total expense summary
- Doughnut chart showing spending broken down by category, with a legend
- Delete any transaction
- Input validation (no empty or invalid amounts)
- Data is saved in the browser (localStorage), so it stays after a refresh

## How the chart works
The doughnut chart is built using SVG circles. Each category is one circle, and
the `stroke-dasharray` and `stroke-dashoffset` properties are used to show only
a slice of each circle's outline, positioned so the slices sit side by side
around the ring. The sizes are calculated from each category's share of the
total spending.

## How to run
1. Download this folder.
2. Open `index.html` in any web browser.

## Files
- `index.html` — page structure
- `style.css` — styling and layout
- `script.js` — app logic, totals, the SVG chart, and data saving
