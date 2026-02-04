const apiKey = 'd6e6ddaba3586f4fa691095e7bf3655e'; // Replace with your OpenWeatherMap API key
const apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
const forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMsg = document.getElementById('errorMsg');

const weatherIcons = {
    '01d': '☀️',
    '01n': '🌙',
    '02d': '🌤️',
    '02n': '🌤️',
    '03d': '☁️',
    '03n': '☁️',
    '04d': '☁️',
    '04n': '☁️',
    '09d': '🌧️',
    '09n': '🌧️',
    '10d': '🌦️',
    '10n': '🌦️',
    '11d': '⛈️',
    '11n': '⛈️',
    '13d': '❄️',
    '13n': '❄️',
    '50d': '🌫️',
    '50n': '🌫️',
};

searchBtn.addEventListener('click', searchWeather);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchWeather();
});

async function searchWeather() {
    const city = cityInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    hideError();
    try {
        const weatherData = await fetchWeather(city);
        const forecastData = await fetchForecast(city);
        displayWeather(weatherData, forecastData);
    } catch (error) {
        showError('City not found. Please check the spelling and try again.');
        weatherCard.classList.add('hidden');
    }
}

async function fetchWeather(city) {
    const response = await fetch(`${apiUrl}?q=${city}&units=metric&appid=${apiKey}`);
    if (!response.ok) throw new Error('City not found');
    return await response.json();
}

async function fetchForecast(city) {
    const response = await fetch(`${forecastUrl}?q=${city}&units=metric&appid=${apiKey}`);
    if (!response.ok) throw new Error('Forecast not found');
    return await response.json();
}

function displayWeather(data, forecastData) {
    // Display current weather
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('temp').textContent = Math.round(data.main.temp);
    document.getElementById('feelsLike').textContent = Math.round(data.main.feels_like) + '°C';
    document.getElementById('humidity').textContent = data.main.humidity + '%';
    document.getElementById('windSpeed').textContent = Math.round(data.wind.speed) + ' km/h';
    document.getElementById('visibility').textContent = (data.visibility / 1000).toFixed(1) + ' km';
    document.getElementById('weatherDesc').textContent = capitalizeFirst(data.weather[0].main);

    // Set weather icon
    const iconCode = data.weather[0].icon;
    const icon = weatherIcons[iconCode] || '🌤️';
    document.getElementById('weatherIcon').textContent = icon;

    // Display forecast
    displayForecast(forecastData);

    weatherCard.classList.remove('hidden');
}

function displayForecast(data) {
    const forecastContainer = document.getElementById('forecast');
    forecastContainer.innerHTML = '';

    const dailyForecasts = {};

    // Group forecasts by day
    data.list.forEach((item) => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        if (!dailyForecasts[day]) {
            dailyForecasts[day] = {
                temps: [],
                icon: item.weather[0].icon,
                dateStr: dateStr,
            };
        }
        dailyForecasts[day].temps.push(item.main.temp);
    });

    // Display first 3 days
    let count = 0;
    for (let day in dailyForecasts) {
        if (count >= 3) break;

        const forecast = dailyForecasts[day];
        const avgTemp = Math.round(
            forecast.temps.reduce((a, b) => a + b) / forecast.temps.length
        );
        const icon = weatherIcons[forecast.icon] || '🌤️';

        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${day}</div>
            <div class="forecast-icon">${icon}</div>
            <div class="forecast-temp">${avgTemp}°C</div>
        `;
        forecastContainer.appendChild(forecastItem);
        count++;
    }
}

function showError(message) {
    errorMsg.textContent = '✕ ' + message;
    errorMsg.classList.add('show');
}

function hideError() {
    errorMsg.classList.remove('show');
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
