const API_KEY = "34f0cb4459d68d543eec8ab695184f52";

const cityInput = document.querySelector(".city-input");
const searchBtn = document.querySelector(".search-btn");
const locationBtn = document.querySelector(".location-btn");

const forecastContainer = document.querySelector(".forecast");
const historyList = document.querySelector(".history-list");

const themeToggle = document.getElementById("themeToggle");
const unitToggle = document.getElementById("unitToggle");

let historyCities = JSON.parse(localStorage.getItem("weatherHistory")) || [];

let isCelsius = true;
let currentTemp = 0;

/* ✅ NEW: store forecast data */
let forecastData = [];

/* CLOCK */
function updateClock() {
    const now = new Date();
    document.getElementById("clock").innerText = now.toLocaleTimeString();
}
setInterval(updateClock, 1000);

/* ICON */
function iconURL(icon) {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

/* TEMP CONVERT */
function convertTemp(temp) {
    return isCelsius ? temp : (temp * 9/5) + 32;
}

/* ✅ RENDER FORECAST (UPDATED) */
function renderForecast() {
    forecastContainer.innerHTML = "";
    const days = [];

    forecastData.forEach(item => {
        const date = item.dt_txt.split(" ")[0];

        if (!days.includes(date)) {
            days.push(date);

            if (days.length <= 5) {
                forecastContainer.innerHTML += `
                <div class="forecast-card">
                    <h4>${date}</h4>
                    <img src="${iconURL(item.weather[0].icon)}">
                    <p>${Math.round(convertTemp(item.main.temp))}${isCelsius ? "°C" : "°F"}</p>
                    <p>${item.wind.speed} m/s</p>
                    <p>${item.main.humidity}%</p>
                </div>`;
            }
        }
    });
}

/* WEATHER */
function getWeather(city, lat, lon) {

    fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
    .then(res => res.json())
    .then(data => {

        const today = data.list[0];

        currentTemp = today.main.temp;

        document.getElementById("city-name").innerText = city;

        document.getElementById("temp").innerText =
            Math.round(convertTemp(currentTemp)) + (isCelsius ? "°C" : "°F");

        document.getElementById("wind").innerText = today.wind.speed + " m/s";
        document.getElementById("humidity").innerText = today.main.humidity + "%";

        document.getElementById("weather-icon").src =
            iconURL(today.weather[0].icon);

        /* ✅ STORE forecast data */
        forecastData = data.list;

        /* ✅ RENDER forecast */
        renderForecast();

        /* AQI */
        fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
        .then(res => res.json())
        .then(aqi => {

            const val = aqi.list[0].main.aqi;

            const desc = [
                "Air is clean and safe 😊",
                "Fair air, minor sensitivity possible",
                "Moderate air, sensitive people take care",
                "Poor air, reduce outdoor activity ⚠️",
                "Very unhealthy air 🚨 stay indoors"
            ];

            document.getElementById("aqi").innerText =
                val + " - " + desc[val - 1];
        });

    });
}

/* SEARCH */
function searchCity() {

    const city = cityInput.value.trim();

    if (!city) {
        alert("Please enter a city name");
        return;
    }

    fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`)
    .then(res => res.json())
    .then(data => {

        /* 🔥 ADD THIS CHECK */
        if (!data || data.length === 0) {
            alert("❌ City not found. Please enter a valid city.");
            return;
        }

        const { lat, lon, name } = data[0];

        addHistory(name);
        getWeather(name, lat, lon);

    })
    .catch(() => {
        alert("⚠️ Error fetching city data");
    });
}
/* LOCATION */
function getLocation() {
    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`)
        .then(res => res.json())
        .then(data => {
            getWeather(data[0].name, lat, lon);
        });
    });
}

/* HISTORY */
function renderHistory() {
    historyList.innerHTML = "";

    historyCities.forEach(city => {
        const li = document.createElement("li");

        li.innerHTML = `
        <span>${city}</span>
        <button class="clear-btn">×</button>
        `;

        li.querySelector("span").onclick = () => {
            cityInput.value = city;
            searchCity();
        };

        li.querySelector(".clear-btn").onclick = () => {
            historyCities = historyCities.filter(c => c !== city);
            localStorage.setItem("weatherHistory", JSON.stringify(historyCities));
            renderHistory();
        };

        historyList.appendChild(li);
    });
}

function addHistory(city) {
    if (historyCities.includes(city)) return;

    historyCities.push(city);
    localStorage.setItem("weatherHistory", JSON.stringify(historyCities));
    renderHistory();
}

/* THEME */
themeToggle.onclick = () => {
    document.body.classList.toggle("dark");
};

/* ✅ UNIT TOGGLE (FIXED) */
unitToggle.onclick = () => {
    isCelsius = !isCelsius;
    unitToggle.innerText = isCelsius ? "°C" : "°F";

    document.getElementById("temp").innerText =
        Math.round(convertTemp(currentTemp)) + (isCelsius ? "°C" : "°F");

    /* 🔥 THIS FIXES FORECAST */
    renderForecast();
};

/* PRELOAD */
function preloadUI() {
    forecastContainer.innerHTML = "";

    for (let i = 0; i < 5; i++) {
        forecastContainer.innerHTML += `
        <div class="forecast-card">
            <h4>Day ${i + 1}</h4>
            <p>Temp</p>
            <p>Wind</p>
            <p>Humidity</p>
        </div>`;
    }
}

/* INIT */
searchBtn.onclick = searchCity;
locationBtn.onclick = getLocation;

renderHistory();
preloadUI();