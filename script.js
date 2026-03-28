const API_KEY = "85258edea7fc3d1bff625a24eeba1450";

const weatherBox = document.getElementById("weather");
const historyBox = document.getElementById("history");
const cityInput = document.getElementById("cityInput");

let map, chart;

/* ---------- FETCH ---------- */
async function getWeather(city) {
    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    return res.json();
}

async function getWeekly(lat, lon) {
    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    return res.json();
}

async function getAQI(lat, lon) {
    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );
    return res.json();
}

/* ---------- RENDER ---------- */
function renderWeather(d) {
    weatherBox.innerHTML = `
        <div class="weather-item"><label>City</label><span>${d.name}</span></div>
        <div class="weather-item"><label>Temp</label><span>${d.main.temp}°C</span></div>
        <div class="weather-item"><label>Weather</label><span>${d.weather[0].main}</span></div>
        <div class="weather-item"><label>Humidity</label><span>${d.main.humidity}%</span></div>
    `;
}

/* ---------- AQI ---------- */
function renderAQI(data) {
    const aqi = data.list[0].main.aqi;

    let status = ["Good","Fair","Moderate","Poor","Very Poor"][aqi-1];

    document.getElementById("aqi").innerHTML = `
        <div class="weather-item">
            <img src="https://cdn-icons-png.flaticon.com/512/869/869869.png" width="20">
            <span>${status}</span>
        </div>
    `;
}

/* ---------- WEEK ---------- */
function renderWeek(data) {
    const box = document.getElementById("weekly");
    box.innerHTML = "";

    for (let i = 0; i < data.list.length; i += 8) {
        let d = data.list[i];
        box.innerHTML += `
            <div class="week-card">
                <span>${d.dt_txt.split(" ")[0]}</span>
                <span>${d.main.temp}°C</span>
                <span>${d.main.humidity}%</span>
            </div>
        `;
    }
}

/* ---------- MAP ---------- */
function loadMap(lat, lon) {
    if (map) map.remove();

    map = L.map('map').setView([lat, lon], 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

    L.marker([lat, lon]).addTo(map);
}

/* ---------- GRAPH ---------- */
function loadChart(data) {
    const ctx = document.getElementById("weatherChart");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ["Temp","Humidity","Wind"],
            datasets: [{
                data: [data.main.temp, data.main.humidity, data.wind.speed]
            }]
        }
    });
}

/* ---------- HISTORY ---------- */
function saveHistory(city) {
    let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];

    if (!history.includes(city)) history.unshift(city);

    history = history.slice(0, 5);

    localStorage.setItem("weatherHistory", JSON.stringify(history));
    showHistory();
}

function showHistory() {
    let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
    historyBox.innerHTML = "";

    history.forEach((city, index) => {
        let div = document.createElement("div");

        div.innerHTML = `
            <span>${city}</span>
            <button class="small-btn" onclick="deleteCity(${index})">❌</button>
        `;

        div.onclick = () => search(city);

        historyBox.appendChild(div);
    });
}

function deleteCity(i) {
    let history = JSON.parse(localStorage.getItem("weatherHistory"));
    history.splice(i, 1);
    localStorage.setItem("weatherHistory", JSON.stringify(history));
    showHistory();
}

document.getElementById("clearAll").onclick = () => {
    localStorage.removeItem("weatherHistory");
    showHistory();
};

/* ---------- SEARCH ---------- */
async function search(city) {
    weatherBox.innerHTML = "Loading...";

    let data = await getWeather(city);

    renderWeather(data);
    loadMap(data.coord.lat, data.coord.lon);
    loadChart(data);

    let week = await getWeekly(data.coord.lat, data.coord.lon);
    renderWeek(week);

    let aqi = await getAQI(data.coord.lat, data.coord.lon);
    renderAQI(aqi);

    saveHistory(data.name);
}

/* ---------- BUTTONS ---------- */
document.getElementById("searchBtn").onclick = () => {
    if (cityInput.value) search(cityInput.value);
};

document.getElementById("clearInput").onclick = () => {
    cityInput.value = "";
};

cityInput.addEventListener("keydown", e => {
    if (e.key === "Enter") search(cityInput.value);
});

showHistory();