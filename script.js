const API_KEY = "YOUR CURRENT API KEY";

const state = {
  units: localStorage.getItem("weather-units") || "metric",
  theme: localStorage.getItem("weather-theme") || "light",
  favorites: JSON.parse(localStorage.getItem("weather-favorites") || "[]"),
  recents: JSON.parse(localStorage.getItem("weather-recents") || "[]"),
  currentCity: "",
  chartMode: "temp",
  map: null,
  marker: null,
  weatherLayer: null,
  currentWeather: null,
  forecast: null,
  oneCall: null,
};

const elements = {
  cityInput: document.getElementById("cityInput"),
  searchBtn: document.getElementById("searchBtn"),
  locationBtn: document.getElementById("locationBtn"),
  refreshBtn: document.getElementById("refreshBtn"),
  shareBtn: document.getElementById("shareBtn"),
  themeToggle: document.getElementById("themeToggle"),
  unitToggle: document.getElementById("unitToggle"),
  statusMessage: document.getElementById("statusMessage"),
  weatherIcon: document.getElementById("weatherIcon"),
  locationName: document.getElementById("locationName"),
  temperature: document.getElementById("temperature"),
  description: document.getElementById("description"),
  feelsLike: document.getElementById("feelsLike"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  pressure: document.getElementById("pressure"),
  visibility: document.getElementById("visibility"),
  uvIndex: document.getElementById("uvIndex"),
  cloudiness: document.getElementById("cloudiness"),
  sunrise: document.getElementById("sunrise"),
  sunset: document.getElementById("sunset"),
  aqi: document.getElementById("aqi"),
  aqiLabel: document.getElementById("aqiLabel"),
  hourlyForecast: document.getElementById("hourlyForecast"),
  forecastGrid: document.getElementById("forecastGrid"),
  chartSvg: document.getElementById("chartSvg"),
  alertsContainer: document.getElementById("alertsContainer"),
  favoritesList: document.getElementById("favoritesList"),
  recentSearches: document.getElementById("recentSearches"),
  liveDate: document.getElementById("liveDate"),
  liveTime: document.getElementById("liveTime"),
  autocompleteList: document.getElementById("autocompleteList"),
  rainChance: document.getElementById("rainChance"),
  moonPhase: document.getElementById("moonPhase"),
  moonRise: document.getElementById("moonRise"),
  moonSet: document.getElementById("moonSet"),
  mapLayer: document.getElementById("mapLayer"),
  lastUpdated: document.getElementById("lastUpdated"),
  backgroundEffects: document.getElementById("backgroundEffects"),
};

function init() {
  bindEvents();
  applyTheme();
  renderFavorites();
  renderRecentSearches();
  updateClock();
  setInterval(updateClock, 1000);
  document.getElementById("liveDate").textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  if (navigator.geolocation) {
    handleLocation();
  } else {
    loadCity("Pune");
  }
}

function bindEvents() {
  elements.searchBtn.addEventListener("click", () => searchCity(elements.cityInput.value));
  elements.cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchCity(elements.cityInput.value);
    }
  });
  elements.cityInput.addEventListener("input", () => autocompleteCity(elements.cityInput.value));
  elements.locationBtn.addEventListener("click", handleLocation);
  elements.refreshBtn.addEventListener("click", () => {
    if (state.currentCity) {
      loadCity(state.currentCity);
    } else {
      handleLocation();
    }
  });
  elements.shareBtn.addEventListener("click", shareWeather);
  elements.themeToggle.addEventListener("click", toggleTheme);
  elements.unitToggle.addEventListener("click", toggleUnits);
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => searchCity(chip.dataset.city));
  });
  document.querySelectorAll(".segment").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".segment").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      state.chartMode = button.dataset.chart;
      renderChart();
    });
  });
  elements.mapLayer.addEventListener("change", () => updateMapLayer(elements.mapLayer.value));
  window.addEventListener("online", () => setStatus("Connection restored. Refreshing weather...", "info"));
  window.addEventListener("offline", () => setStatus("You are offline. Showing the latest cached view.", "warning"));
}

async function searchCity(query) {
  const city = query.trim();
  if (!city) {
    setStatus("Enter a city name to start searching.", "warning");
    return;
  }

  try {
    const response = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=5&appid=${API_KEY}`);
    if (!response.ok) throw new Error("Lookup failed");
    const data = await response.json();
    if (!data.length) {
      throw new Error("No matching city found");
    }
    const match = data[0];
    await loadCoordinates(match.lat, match.lon, `${match.name}, ${match.country}`);
    elements.cityInput.value = match.name;
    elements.autocompleteList.innerHTML = "";
  } catch (error) {
    setStatus(error.message || "Unable to find that city. Try another search.", "error");
  }
}

async function autocompleteCity(query) {
  if (query.length < 2) {
    elements.autocompleteList.innerHTML = "";
    return;
  }

  try {
    const response = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=4&appid=${API_KEY}`);
    if (!response.ok) return;
    const data = await response.json();
    elements.autocompleteList.innerHTML = data
      .slice(0, 4)
      .map((item) => `<button data-city="${item.name}, ${item.country}">${item.name}, ${item.country}</button>`)
      .join("");
    elements.autocompleteList.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => searchCity(btn.dataset.city));
    });
  } catch (error) {
    console.warn(error);
  }
}

async function handleLocation() {
  setStatus("Detecting your location...", "info");
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      await loadCoordinates(position.coords.latitude, position.coords.longitude, "Current location");
    },
    () => {
      loadCity("Pune");
      setStatus("Location access was denied. Showing Pune instead.", "warning");
    }
  );
}

async function loadCity(city) {
  const query = city.trim();
  if (!query) return;
  try {
    const response = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=1&appid=${API_KEY}`);
    if (!response.ok) throw new Error("City lookup failed");
    const data = await response.json();
    if (!data.length) throw new Error("City not found");
    await loadCoordinates(data[0].lat, data[0].lon, `${data[0].name}, ${data[0].country}`);
  } catch (error) {
    setStatus(error.message || "Unable to load that city.", "error");
  }
}

async function loadCoordinates(lat, lon, label) {
  setStatus("Fetching live weather data...", "info");

  try {
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${state.units}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${state.units}`;
    const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
    const oneCallUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely&appid=${API_KEY}&units=${state.units}`;

    const [weatherRes, forecastRes, aqiRes, oneCallRes] = await Promise.allSettled([
      fetch(weatherUrl),
      fetch(forecastUrl),
      fetch(aqiUrl),
      fetch(oneCallUrl),
    ]);

    if (weatherRes.status !== "fulfilled" || !weatherRes.value.ok) throw new Error("Weather request failed");
    if (forecastRes.status !== "fulfilled" || !forecastRes.value.ok) throw new Error("Forecast request failed");

    const weatherData = await weatherRes.value.json();
    const forecastData = await forecastRes.value.json();
    const aqiData = aqiRes.status === "fulfilled" && aqiRes.value.ok ? await aqiRes.value.json() : null;
    const oneCallData = oneCallRes.status === "fulfilled" && oneCallRes.value.ok ? await oneCallRes.value.json() : null;

    state.currentWeather = weatherData;
    state.forecast = forecastData;
    state.oneCall = oneCallData;
    state.currentCity = label;

    addFavorite(label);
    addRecentSearch(label);
    renderFavorites();
    renderRecentSearches();
    displayWeather(weatherData, forecastData, aqiData, oneCallData);
    setStatus(`Weather updated for ${weatherData.name}.`, "success");
  } catch (error) {
    setStatus(error.message || "Weather data could not be loaded.", "error");
  }
}

function displayWeather(weatherData, forecastData, aqiData, oneCallData) {
  const tempUnit = state.units === "metric" ? "°C" : "°F";
  const speedUnit = state.units === "metric" ? "km/h" : "mph";
  const windSpeed = state.units === "metric" ? weatherData.wind.speed * 3.6 : weatherData.wind.speed * 2.23694;

  elements.locationName.textContent = `${weatherData.name}, ${weatherData.sys.country}`;
  elements.temperature.textContent = `${Math.round(convertTemp(weatherData.main.temp))}${tempUnit}`;
  elements.description.textContent = capitalize(weatherData.weather[0].description);
  elements.feelsLike.textContent = `Feels like ${Math.round(convertTemp(weatherData.main.feels_like))}${tempUnit}`;
  elements.humidity.textContent = `${weatherData.main.humidity}%`;
  elements.wind.textContent = `${windSpeed.toFixed(1)} ${speedUnit}`;
  elements.pressure.textContent = `${weatherData.main.pressure} hPa`;
  elements.visibility.textContent = `${(weatherData.visibility / 1000).toFixed(1)} km`;
  elements.uvIndex.textContent = oneCallData?.current?.uvi != null ? oneCallData.current.uvi.toFixed(1) : "--";
  elements.cloudiness.textContent = `${weatherData.clouds.all}%`;
  elements.sunrise.textContent = formatTime(weatherData.sys.sunrise);
  elements.sunset.textContent = formatTime(weatherData.sys.sunset);
  elements.weatherIcon.src = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`;
  elements.lastUpdated.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

  if (aqiData) {
    const aqiValue = aqiData.list[0].main.aqi;
    const label = ["Good", "Fair", "Moderate", "Poor", "Very Poor"][aqiValue - 1] || "Unknown";
    elements.aqi.textContent = `AQI ${aqiValue}`;
    elements.aqiLabel.textContent = label;
  } else {
    elements.aqi.textContent = "AQI --";
    elements.aqiLabel.textContent = "Unavailable";
  }

  if (oneCallData?.daily?.[0]) {
    const daily = oneCallData.daily[0];
    elements.rainChance.textContent = `${Math.round((daily.pop || 0) * 100)}%`;
    elements.moonPhase.textContent = formatMoonPhase(daily.moon_phase);
    elements.moonRise.textContent = formatTime(daily.moonrise);
    elements.moonSet.textContent = formatTime(daily.moonset);
  } else {
    elements.rainChance.textContent = "--";
    elements.moonPhase.textContent = "--";
    elements.moonRise.textContent = "--";
    elements.moonSet.textContent = "--";
  }

  renderHourlyForecast(forecastData.list.slice(0, 8));
  renderDailyForecast(oneCallData?.daily?.slice(0, 7) || forecastData.list.slice(0, 7));
  renderChart();
  updateBackground(weatherData.weather[0].main);
  updateMap(weatherData.coord.lat, weatherData.coord.lon, weatherData.name);
  updateMapLayer(elements.mapLayer.value);
}

function renderHourlyForecast(items) {
  elements.hourlyForecast.innerHTML = items
    .map((item) => {
      const time = new Date(item.dt * 1000);
      const temp = Math.round(convertTemp(item.main.temp));
      return `
        <div class="hour-card">
          <p>${time.toLocaleTimeString([], { hour: "numeric" })}</p>
          <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="${item.weather[0].description}" />
          <strong>${temp}${state.units === "metric" ? "°C" : "°F"}</strong>
        </div>
      `;
    })
    .join("");
}

function renderDailyForecast(days) {
  const cards = days.map((day, index) => {
    const date = new Date(day.dt * 1000);
    const temp = day.main?.temp ?? day.temp?.day ?? day.temp?.max;
    const description = day.weather?.[0]?.description || day.weather?.[0]?.main || "Climate";
    const icon = day.weather?.[0]?.icon || "01d";
    return `
      <div class="forecast-card">
        <p>${index === 0 ? "Today" : date.toLocaleDateString("en-US", { weekday: "short" })}</p>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}" />
        <strong>${Math.round(convertTemp(temp))}${state.units === "metric" ? "°C" : "°F"}</strong>
        <p>${capitalize(description)}</p>
      </div>
    `;
  });
  elements.forecastGrid.innerHTML = cards.join("");
}

function renderChart() {
  const items = state.forecast?.list?.slice(0, 8) || [];
  if (!items.length) return;

  const width = 560;
  const height = 220;
  const padding = 30;
  const values = items.map((item) => {
    switch (state.chartMode) {
      case "humidity":
        return item.main.humidity;
      case "wind":
        return state.units === "metric" ? item.wind.speed * 3.6 : item.wind.speed * 2.23694;
      case "rain":
        return (item.pop || 0) * 100;
      default:
        return convertTemp(item.main.temp);
    }
  });

  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const points = values.map((value, index) => {
    const x = padding + (index / (values.length - 1 || 1)) * (width - padding * 2);
    const normalized = (value - minValue) / (maxValue - minValue || 1);
    const y = height - padding - normalized * (height - padding * 2);
    return `${x},${y}`;
  });

  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${point}`).join(" ");
  const areaPath = `${path} L ${width - padding},${height - padding} L ${padding},${height - padding} Z`;

  elements.chartSvg.innerHTML = `
    <rect x="0" y="0" width="${width}" height="${height}" rx="20" fill="rgba(255,255,255,0.18)"></rect>
    <path d="${areaPath}" fill="rgba(37, 99, 235, 0.18)"></path>
    <path d="${path}" fill="none" stroke="#2563eb" stroke-width="3"></path>
    ${points
      .map((point, index) => {
        const [x, y] = point.split(",");
        return `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#2563eb" stroke-width="2"></circle>`;
      })
      .join("")}
  `;
}

function updateBackground(main) {
  const weatherKey = (main || "clear").toLowerCase();
  const effectMap = {
    clear: "☀️",
    clouds: "☁️",
    rain: "🌧️",
    drizzle: "🌦️",
    snow: "❄️",
    thunderstorm: "⛈️",
    fog: "🌫️",
    mist: "🌫️",
  };
  elements.backgroundEffects.innerHTML = `<div style="position:absolute;right:24px;bottom:16px;font-size:3rem;opacity:0.28;">${effectMap[weatherKey] || "🌤️"}</div>`;
}

function updateMap(lat, lon, name) {
  if (!state.map) {
    state.map = L.map("weatherMap").setView([lat, lon], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(state.map);
  }

  state.map.setView([lat, lon], 7);
  if (state.marker) {
    state.marker.remove();
  }
  state.marker = L.marker([lat, lon]).addTo(state.map).bindPopup(name);
}

function updateMapLayer(layer) {
  if (!state.map) return;
  if (state.weatherLayer) {
    state.weatherLayer.remove();
  }
  state.weatherLayer = L.tileLayer(`https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=${API_KEY}`, {
    opacity: 0.7,
    attribution: "&copy; OpenWeatherMap",
  }).addTo(state.map);
}

function addFavorite(label) {
  if (!state.favorites.includes(label)) {
    state.favorites.unshift(label);
    state.favorites = state.favorites.slice(0, 6);
    localStorage.setItem("weather-favorites", JSON.stringify(state.favorites));
  }
}

function addRecentSearch(label) {
  state.recents = [label, ...state.recents.filter((item) => item !== label)].slice(0, 6);
  localStorage.setItem("weather-recents", JSON.stringify(state.recents));
}

function renderFavorites() {
  elements.favoritesList.innerHTML = state.favorites.length
    ? state.favorites.map((item) => `<button>${item}</button>`).join("")
    : "<p>No favorites yet.</p>";
  elements.favoritesList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => loadCity(button.textContent));
  });
}

function renderRecentSearches() {
  elements.recentSearches.innerHTML = state.recents.length
    ? state.recents.map((item) => `<button>${item}</button>`).join("")
    : "<p>No recent searches.</p>";
  elements.recentSearches.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => loadCity(button.textContent));
  });
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  localStorage.setItem("weather-theme", state.theme);
  applyTheme();
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
  elements.themeToggle.innerHTML = state.theme === "light" ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
}

function toggleUnits() {
  state.units = state.units === "metric" ? "imperial" : "metric";
  localStorage.setItem("weather-units", state.units);
  elements.unitToggle.textContent = state.units === "metric" ? "°C" : "°F";
  if (state.currentWeather) {
    loadCoordinates(state.currentWeather.coord.lat, state.currentWeather.coord.lon, state.currentCity);
  }
}

function shareWeather() {
  const shareText = `${elements.locationName.textContent}\n${elements.temperature.textContent}\n${elements.description.textContent}`;
  if (navigator.share) {
    navigator.share({ title: "Weatherly Forecast", text: shareText }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(shareText).then(() => setStatus("Weather summary copied to clipboard.", "success"));
  }
}

function updateClock() {
  const date = new Date();
  elements.liveTime.textContent = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  elements.liveDate.textContent = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function setStatus(message, type = "info") {
  elements.statusMessage.textContent = message;
  elements.statusMessage.style.color = type === "error" ? "#dc2626" : type === "warning" ? "#d97706" : type === "success" ? "#16a34a" : "var(--muted)";
}

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

function convertTemp(value) {
  return state.units === "metric" ? value : (value * 9) / 5 + 32;
}

function formatTime(timestamp) {
  if (!timestamp) return "--";
  return new Date(timestamp * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatMoonPhase(value) {
  if (value == null) return "--";
  const phases = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
  const index = Math.round((value / 360) * 7) % 8;
  return phases[index];
}

init();