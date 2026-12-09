# NutriTrack — Calorie & Water Tracker

A responsive daily wellness dashboard built with **HTML, CSS and vanilla JavaScript**. Track food calories, water intake, and personal daily targets.

## Features
- Add food entries with name, calories, protein, carbs, fiber and meal type
- Track daily protein, carbohydrate and fiber totals against your own targets
- Keep the last 7 days of data with a weekly chart, table and averages (older days are removed automatically)
- Automatically calculate calories consumed and remaining
- Set custom daily calorie and water goals
- Log water in 250 ml, 500 ml, 750 ml or 1 litre portions
- Visual progress bars and hydration cups
- Estimate a calorie maintenance target using the Mifflin–St Jeor equation and activity level
- Save data in browser Local Storage
- Start a fresh daily log when the date changes; the previous 6 days are kept in history
- Responsive design for desktop, tablet and mobile

## Tech Stack
HTML5 · CSS3 · JavaScript (ES6) · Local Storage API

## Run Locally
1. Download or clone this repository.
2. Open the folder in Visual Studio Code.
3. Open `index.html` with the Live Server extension, or open it directly in a browser.
4. No packages or build tools are required.

## Project Files
- `index.html` — app structure
- `style.css` — responsive design
- `script.js` — calculations, interactions and local storage

## Notes
- Macro targets (protein 60 g, carbs 250 g, fiber 30 g) are editable starting points, not medical advice.
- Food calories and macros are entered manually; this app does not include a food database.
- The calorie estimate is a general estimate, not medical or dietetic advice. Individual energy needs vary.
- The water goal is customizable; hydration needs vary with climate, activity, diet and health. The default is not a medical recommendation.
- Data is stored locally in the browser and is not synced across devices.
- This project is for general wellness tracking, not diagnosis or treatment.

## Future Improvements
Food database, longer history,  CSV export, editing entries and optional cloud sync.

## Author
Mohammad Amodi
