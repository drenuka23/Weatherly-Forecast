# Weatherly Forecast

A modern, responsive weather web app that shows live weather, forecasts, air quality, moon details, alerts, and a weather map.

## Features

- Real-time current weather
- Automatic location detection
- City search with autocomplete
- Hourly and 7-day forecasts
- Temperature, humidity, wind, rain, and pressure insights
- Air quality information
- Sunrise/sunset and moon phase details
- Dark/light theme toggle
- Celsius/Fahrenheit switch
- Favorite cities and recent searches
- Responsive glassmorphism UI

## Tech Stack

- HTML5
- CSS3
- JavaScript
- OpenWeatherMap API
- Leaflet.js for the map

## How to Run

1. Open the project folder.
2. Start a local server, for example:
   ```bash
   python -m http.server 8000
   ```
3. Visit:
   ```text
   http://localhost:8000
   ```

## Project Structure

```text
Weatherly-Forecast/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Notes

- The app uses the OpenWeatherMap API. If you plan to publish it publicly, replace the API key in the script with your own key.
- The UI is designed to be fully responsive for mobile, tablet, and desktop screens.

## Future Improvements

- Add a live animated weather background
- Add more map layers and radar data
- Add multilingual support
- Improve offline fallback behavior