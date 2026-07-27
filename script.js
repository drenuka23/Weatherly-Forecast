const API_KEY = "YOUR_API_KEY";

async function getWeather() {
  const city = document.getElementById("city").value;
  if (!city) return alert("Enter city name");

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.cod !== 200) return alert("City not found");

  document.getElementById("title").innerText = `Weather for ${data.name}`;
  document.getElementById("temp").innerText = data.main.temp + "°C";
  document.getElementById("feels").innerText = data.main.feels_like;
  document.getElementById("min").innerText = data.main.temp_min;
  document.getElementById("max").innerText = data.main.temp_max;
  document.getElementById("humidity").innerText = data.main.humidity;
  document.getElementById("desc").innerText = data.weather[0].description;
  document.getElementById("wind").innerText = data.wind.speed;
  document.getElementById("degree").innerText = data.wind.deg;
}

const cities = ["Mumbai", "Delhi", "Kolkata", "Chennai"];

cities.forEach(city => loadCity(city));

async function loadCity(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
  );
  const data = await res.json();

  document.getElementById(city.toLowerCase()).innerText = data.main.temp;
  document.getElementById(city.toLowerCase() + "-h").innerText = data.main.humidity;
  document.getElementById(city.toLowerCase() + "-w").innerText = data.wind.speed;
}
