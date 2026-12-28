// ==========================================
// SKYCAST - WEATHER DASHBOARD
// ==========================================

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");

const weatherContainer = document.getElementById("weather-container");
const emptyState = document.getElementById("empty-state");
const loadingIndicator = document.getElementById("loading-indicator");
const errorMessage = document.getElementById("error-message");

// ==========================================
// WEATHER CONDITION MAPPING
// ==========================================

const weatherConditions = {
    0: { description: "Clear sky", icon: "☀" },
    1: { description: "Mainly clear", icon: "🌤" },
    2: { description: "Partly cloudy", icon: "⛅" },
    3: { description: "Overcast", icon: "☁" },
    45: { description: "Foggy", icon: "🌫" },
    48: { description: "Depositing rime fog", icon: "🌫" },
    51: { description: "Light drizzle", icon: "🌦" },
    53: { description: "Moderate drizzle", icon: "🌦" },
    55: { description: "Dense drizzle", icon: "🌧" },
    56: { description: "Freezing drizzle", icon: "🌧" },
    57: { description: "Heavy freezing drizzle", icon: "🌧" },
    61: { description: "Slight rain", icon: "🌧" },
    63: { description: "Moderate rain", icon: "🌧" },
    65: { description: "Heavy rain", icon: "🌧" },
    66: { description: "Freezing rain", icon: "🌧" },
    67: { description: "Heavy freezing rain", icon: "🌧" },
    71: { description: "Slight snowfall", icon: "🌨" },
    73: { description: "Moderate snowfall", icon: "🌨" },
    75: { description: "Heavy snowfall", icon: "❄" },
    77: { description: "Snow grains", icon: "❄" },
    80: { description: "Slight rain showers", icon: "🌦" },
    81: { description: "Moderate rain showers", icon: "🌧" },
    82: { description: "Violent rain showers", icon: "⛈" },
    85: { description: "Slight snow showers", icon: "🌨" },
    86: { description: "Heavy snow showers", icon: "❄" },
    95: { description: "Thunderstorm", icon: "⛈" },
    96: { description: "Thunderstorm with hail", icon: "⛈" },
    99: { description: "Severe thunderstorm with hail", icon: "⛈" }
};

// ==========================================
// FETCH CITY COORDINATES
// ==========================================

async function getCityCoordinates(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please check the spelling.");
    }

    return data.results[0];
}

// ==========================================
// FETCH WEATHER DATA
// ==========================================

async function getWeather(latitude, longitude) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=1`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve weather information.");
    }

    return await response.json();
}

// ==========================================
// FORMAT DATE
// ==========================================

function formatWeatherDate(dateString) {

    const date = new Date(dateString);

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

// ==========================================
// GET WIND DIRECTION
// ==========================================

function getWindDirection(degrees) {

    const directions = [
        "N", "NE", "E", "SE",
        "S", "SW", "W", "NW"
    ];

    const index = Math.round(degrees / 45) % 8;

    return directions[index];
}

// ==========================================
// DISPLAY WEATHER
// ==========================================

function displayWeather(city, weather) {

    const current = weather.current;
    const daily = weather.daily;

    const condition = weatherConditions[current.weather_code] || {
        description: "Unknown conditions",
        icon: "🌡"
    };

    // Location
    document.getElementById("city-name").textContent =
        `${city.name}, ${city.country}`;

    // Date
    document.getElementById("weather-date").textContent =
        formatWeatherDate(current.time.split("T")[0]);

    // Temperature
    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m);

    // Weather condition
    document.getElementById("weather-description").textContent =
        condition.description;

    // Weather icon
    const weatherIcon = document.getElementById("weather-icon");

    weatherIcon.textContent = condition.icon;

    // Weather details
    document.getElementById("feels-like").textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind-speed").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("wind-direction").textContent =
        getWindDirection(current.wind_direction_10m);

    // Daily overview
    document.getElementById("max-temperature").textContent =
        `${Math.round(daily.temperature_2m_max[0])}°C`;

    document.getElementById("min-temperature").textContent =
        `${Math.round(daily.temperature_2m_min[0])}°C`;

    document.getElementById("precipitation").textContent =
        `${daily.precipitation_sum[0]} mm`;

    document.getElementById("cloud-cover").textContent =
        `${current.cloud_cover}%`;

    // Show weather results
    weatherContainer.style.display = "grid";
    emptyState.style.display = "none";
}

// ==========================================
// LOADING STATE
// ==========================================

function setLoading(isLoading) {

    loadingIndicator.hidden = !isLoading;

    searchButton.disabled = isLoading;

    searchButton.textContent = isLoading
        ? "Searching..."
        : "Search";
}

// ==========================================
// SEARCH WEATHER
// ==========================================

async function searchWeather(city) {

    errorMessage.textContent = "";

    setLoading(true);

    try {

        // Step 1: Find city coordinates
        const cityData = await getCityCoordinates(city);

        // Step 2: Fetch weather information
        const weatherData = await getWeather(
            cityData.latitude,
            cityData.longitude
        );

        // Step 3: Display weather
        displayWeather(cityData, weatherData);

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        setLoading(false);

    }
}

// ==========================================
// FORM SUBMISSION
// ==========================================

weatherForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {

        errorMessage.textContent =
            "Please enter a city name.";

        return;
    }

    searchWeather(city);

});

// ==========================================
// INITIALIZATION
// ==========================================

weatherContainer.style.display = "none";
emptyState.style.display = "block";
loadingIndicator.hidden = true;