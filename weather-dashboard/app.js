const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const message = document.querySelector("#message");
const weatherSection = document.querySelector("#weather");

const geocodingUrl = "https://geocoding-api.open-meteo.com/v1/search";
const forecastUrl = "https://api.open-meteo.com/v1/forecast";

const weatherCodes = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Dense drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Freezing drizzle", "🌧️"],
  61: ["Slight rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Heavy freezing rain", "🌧️"],
  71: ["Slight snow", "🌨️"], 73: ["Snow", "❄️"], 75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "❄️"], 80: ["Rain showers", "🌦️"], 81: ["Rain showers", "🌧️"],
  82: ["Violent rain showers", "⛈️"], 85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"],
  95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"], 99: ["Thunderstorm with hail", "⛈️"]
};

function showMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}

function getCondition(code) {
  return weatherCodes[code] || ["Unknown conditions", "🌡️"];
}

function formatDay(dateString, index) {
  if (index === 0) return "Today";
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });
}

function safeNumber(value) {
  return Number.isFinite(value) ? Math.round(value) : "—";
}

async function getCityCoordinates(city) {
  const url = new URL(geocodingUrl);
  url.search = new URLSearchParams({ name: city, count: "1", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("City lookup failed. Please try again.");
  const data = await response.json();
  if (!data.results?.length) throw new Error(`We couldn't find “${city}”. Check the spelling and try again.`);
  return data.results[0];
}

async function getForecast({ latitude, longitude }) {
  const url = new URL(forecastUrl);
  url.search = new URLSearchParams({
    latitude, longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "5",
    timezone: "auto"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather data is temporarily unavailable. Please try again.");
  return response.json();
}

function renderWeather(place, data) {
  const current = data.current;
  const [condition, icon] = getCondition(current.weather_code);
  document.querySelector("#city-name").textContent =
    [place.name, place.admin1, place.country].filter(Boolean).join(", ");
  document.querySelector("#condition").textContent = condition;
  document.querySelector("#current-icon").textContent = icon;
  document.querySelector("#temperature").textContent = `${safeNumber(current.temperature_2m)}°`;
  document.querySelector("#feels-like").textContent = `${safeNumber(current.apparent_temperature)}°`;
  document.querySelector("#humidity").textContent = `${safeNumber(current.relative_humidity_2m)}%`;
  document.querySelector("#wind").textContent = `${safeNumber(current.wind_speed_10m)} km/h`;
  document.querySelector("#local-time").textContent =
    `Local time · ${new Date(current.time).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}`;

  const forecastList = document.querySelector("#forecast-list");
  forecastList.replaceChildren();
  data.daily.time.forEach((date, index) => {
    const [dayCondition, dayIcon] = getCondition(data.daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "day";

    const dayName = document.createElement("div");
    dayName.className = "day-name";
    dayName.textContent = formatDay(date, index);

    const iconEl = document.createElement("div");
    iconEl.className = "day-icon";
    iconEl.setAttribute("aria-label", dayCondition);
    iconEl.textContent = dayIcon;

    const description = document.createElement("div");
    description.className = "day-desc";
    description.textContent = dayCondition;

    const temps = document.createElement("div");
    temps.className = "temps";
    const high = document.createElement("b");
    high.textContent = `${safeNumber(data.daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.textContent = `${safeNumber(data.daily.temperature_2m_min[index])}°`;
    temps.append(high, low);
    card.append(dayName, iconEl, description, temps);
    forecastList.append(card);
  });
  weatherSection.classList.remove("hidden");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) {
    weatherSection.classList.add("hidden");
    showMessage("Please enter a city name before searching.", "error");
    cityInput.focus();
    return;
  }
  if (city.length < 2 || !/[a-zA-ZÀ-ÿ]/.test(city)) {
    weatherSection.classList.add("hidden");
    showMessage("Enter a valid city name (at least two letters).", "error");
    cityInput.focus();
    return;
  }

  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Loading…";
  showMessage(`Finding live weather for ${city}…`);
  try {
    const place = await getCityCoordinates(city);
    const forecast = await getForecast(place);
    renderWeather(place, forecast);
    showMessage(`Weather loaded for ${place.name}.`, "success");
  } catch (error) {
    weatherSection.classList.add("hidden");
    showMessage(error.message || "Something went wrong. Please try again.", "error");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
});
