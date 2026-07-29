# Weatherly Forecast

Weatherly Forecast is a polished, full-featured weather dashboard built with pure HTML, CSS, and JavaScript. It provides live weather observations, hourly and daily forecasts, air quality status, moon phase details, weather alerts, and an interactive map overlay. The interface is responsive and designed for quick access on desktop, tablet, and mobile devices.

## What This App Does

Weatherly Forecast delivers a clean, modern weather experience by combining multiple OpenWeatherMap APIs and Leaflet map layers. The app automatically detects your location, supports city search with autocomplete, and stores your favorite cities and recent searches in local storage.

Key capabilities include:
- Current weather summary with temperature, conditions, wind, humidity, pressure, visibility, and clouds
- Forecast details for the next hours and the next 7 days
- Air Quality Index (AQI) display with descriptive labels
- Sunrise, sunset, moonrise, moonset, and moon phase information
- Weather alerts display when available
- A themed, responsive UI with light/dark mode
- Temperature unit toggle between Celsius and Fahrenheit
- Interactive map using Leaflet with OpenWeatherMap weather layer overlays
- Clipboard and native share support for quick weather sharing

## Features

- Automatic location detection using browser geolocation
- City search with autocomplete powered by OpenWeatherMap Geocoding API
- Favorites list and recent search history persisted across visits
- Hourly forecast cards with weather icons and temperatures
- 7-day outlook cards with daily summaries and icons
- Responsive glassmorphism UI with animated weather effect accents
- Custom chart visualization for temperature, humidity, wind, and rain chance
- OpenStreetMap base map with OpenWeatherMap overlay layers
- Accessible controls with keyboard and button interactions

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6+)
- OpenWeatherMap APIs:
  - Current Weather Data
  - 5 Day / 3 Hour Forecast
  - One Call API
  - Air Pollution API
  - Geocoding API
  - Weather Map Tile Layers
- Leaflet.js for interactive map rendering
- Font Awesome for icons

## Installation

1. Clone or download the repository to your local machine.
2. Open the project directory in your code editor.
3. Add your OpenWeatherMap API key to `script.js`:

```js
const API_KEY = "YOUR_CURRENT_API_KEY";
```

4. Run a local development server from the project folder. Example using Python:

```bash
python -m http.server 8000
```

5. Open the app in your browser at:

```text
http://localhost:8000
```

## Usage

- Use the search bar to enter a city name and press Enter or click the Search button.
- Pick a suggested city from autocomplete results when available.
- Click the location button to load weather data for your current location.
- Toggle the temperature unit between Celsius and Fahrenheit.
- Switch between light and dark themes.
- Use the favorites panel to store frequently viewed cities.
- Change the weather map overlay layer to view rain, cloud, or temperature data.

## Configuration

The most important configuration item is the OpenWeatherMap API key in `script.js`.

- `API_KEY`: Required for all weather, forecast, AQI, geocoding, and map layer requests.
- `state.units`: Controls default units (`metric` or `imperial`) and persists to local storage.
- `state.theme`: Controls default theme (`light` or `dark`) and persists to local storage.

## Project Structure

```text
Weatherly-Forecast/
├── index.html       # Main application markup
├── style.css        # Site styling, responsive layout, theme variables
├── script.js        # Application logic, API calls, rendering, localStorage
└── README.md        # Project documentation
```

## How It Works

1. On page load, the app initializes UI state, sets the theme, and restores saved favorites and recent searches.
2. The browser attempts to detect the user's location using geolocation.
3. Weather data is fetched from OpenWeatherMap and displayed in the dashboard.
4. The application renders hourly forecast cards, daily forecast cards, and a dynamic SVG chart.
5. The Leaflet map centers on the selected location and loads an OpenWeatherMap overlay layer.
6. User actions such as search, toggle, favorite, and share update the interface immediately.

## Known Limitations

- Requires a valid OpenWeatherMap API key.
- The app depends on browser geolocation permission for automatic location detection.
- Forecast charts are based on the 5-day / 3-hour forecast API and show the next 8 data points.
- Air quality and One Call API data may be unavailable for some locations or API subscription tiers.

## Future Improvements

- Add a dedicated radar overlay and animated weather maps
- Improve offline caching and fallback weather display
- Add additional weather layers such as precipitation, wind, and pressure
- Add support for multiple languages and regional formatting
- Add unit tests and build tooling for production deployment

## Tips for Deployment

- Host the app on any static site service: GitHub Pages, Netlify, Vercel, or your own web server.
- Keep your API key private; use server-side proxying if you want to publish the app publicly.
- Consider using a build step or environment variables if you integrate this into a larger web app.

## Credits

- Built with OpenWeatherMap API and Leaflet.js
- Weather icons provided by OpenWeatherMap
- UI icons provided by Font Awesome

## License

This repository is open for personal use, learning, and modification. Add your own license details as needed.
