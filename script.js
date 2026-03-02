const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-search');
const cityNameDisplay = document.getElementById('city-name');
const tempDisplay = document.getElementById('temperature');
const descDisplay = document.getElementById('description');
const weatherIcon = document.getElementById('weather-icon');

const apiKey = "4ec918c01707d85d2872d8d59a52a8af"; 

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    } else {
        alert("Please enter a city name first!");
    }
});

async function getWeather(city) {
    //console.log("Fetching current weather for:", city);
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        //console.log("Current Weather Response:", data);

        if (data.cod === 200) {
            updateUI(data);
            getForecast(city); 
            localStorage.setItem('lastCity', city);
        } else {
            alert("Current Weather Error: " + data.message);
        }
    } catch (error) {
        console.error("Fetch failed:", error);
        alert("Network error: Could not connect to API.");
    }
}

function updateUI(data) {
    cityNameDisplay.innerHTML = data.name;
    tempDisplay.innerHTML = `${Math.round(data.main.temp)}°C`;
    descDisplay.innerHTML = data.weather[0].description;
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    changeBackground(data.weather[0].main);
}

function changeBackground(condition) {
    if (condition === "Clear") {
        document.body.style.background = "linear-gradient(to bottom, #f7b733, #fc4a1a)";
    } else if (condition === "Clouds") {
        document.body.style.background = "linear-gradient(to bottom, #bdc3c7, #2c3e50)";
    } else if (condition === "Rain") {
        document.body.style.background = "linear-gradient(to bottom, #4b6cb7, #182848)";
    } else {
        document.body.style.background = "linear-gradient(to bottom, #7cf38c, #044e0b)";
    }
}

async function getForecast(city) {
    console.log("Fetching forecast for:", city);
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;
    
    try {
        const response = await fetch(forecastUrl);
        const data = await response.json();
        console.log("Forecast Response Data:", data);

        if (data.cod == 200) {
            const forecastGrid = document.getElementById('forecast-grid');
            if (!forecastGrid) {
                alert("Error: HTML element 'forecast-grid' not found!");
                return;
            }
            forecastGrid.innerHTML = ""; 

            const dailyData = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);

            dailyData.forEach(day => {
                const date = new Date(day.dt * 1000).toLocaleDateString('en', {weekday: 'short'});
                const temp = Math.round(day.main.temp);
                const icon = day.weather[0].icon;

                forecastGrid.innerHTML += `
                    <div class="forecast-item">
                        <p>${date}</p>
                        <img src="https://openweathermap.org/img/wn/${icon}.png">
                        <p>${temp}°C</p>
                    </div>
                `;
            });
            console.log("Forecast items injected successfully.");
        } else {
            console.warn("Forecast API Error:", data.message);
        }
    } catch (error) {
        console.error("Forecast Exception:", error);
    }
}

window.onload = () => {
    const saved = localStorage.getItem('lastCity');
    if (saved) {
        getWeather(saved);
    }
};