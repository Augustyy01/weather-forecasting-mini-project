// TRUE FINAL WHOLE JS
// Stable build: current location + previous weather + hourly + language + pincode + forecast

const API_KEY = "34f0cb4459d68d543eec8ab695184f52";
const GEO_KEY = "877f57022732462cb9788cd02d6b4738";

/* ================= ELEMENTS ================= */
const $ = id => document.getElementById(id);

const cityInput = $("cityInput");
const mainSearchBtn = $("mainSearchBtn");
const sideSearchBtn = $("sideSearchBtn");
const locationBtn = $("locationBtn");

const langBtn = $("langBtn");
const unitBtn = $("unitBtn");
const themeBtn = $("themeBtn");

const topPincodeInput = $("topPincodeInput");
const topPincodeBtn = $("topPincodeBtn");

const pinSearchInput = $("pinSearchInput");
const pinSearchBtn = $("pinSearchBtn");

const prevToggle = $("prevToggle");
const prevSection = $("prevSection");

const pinToggle = $("pinToggle");
const pinSection = $("pinSection");

const hourToggle = $("hourToggle");
const hourSection = $("hourSection");

const prevSlider = $("prevSlider");
const hourSlider = $("hourSlider");
const pincodeList = $("pincodeList");
const historyList = $("historyList");
const forecastContainer = $("forecastContainer");

/* ================= STATE ================= */
let currentUnit = localStorage.getItem("unit") || "metric";
let currentLang = localStorage.getItem("lang") || "en";
let lastWeather = null;

/* ================= LANGUAGE ================= */
const LANG = {
en:{
btn:"EN / ಕನ್ನಡ",
search:"Search",
placeholder:"Search city / place",
useLocation:"Use Current Location",
previous:"Previous Weather",
topPin:"Top Pincode",
hourly:"Hourly Forecast",
forecast:"5 Day Forecast",
alerts:"Alerts",
map:"Weather Map",
today:"Today's Highlights",
air:"Air Quality",
sunrise:"Sunrise",
sunset:"Sunset",
uv:"UV Index",
tap:"Tap to View",
temp:"Temp",
humidity:"Humidity",
wind:"Wind"
},
kn:{
btn:"ಕನ್ನಡ / EN",
search:"ಹುಡುಕಿ",
placeholder:"ನಗರ / ಸ್ಥಳ ಹುಡುಕಿ",
useLocation:"ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ",
previous:"ಹಿಂದಿನ ಹವಾಮಾನ",
topPin:"ಮುಖ್ಯ ಪಿನ್‌ಕೋಡ್",
hourly:"ಪ್ರತಿ 3 ಗಂಟೆ ಹವಾಮಾನ",
forecast:"5 ದಿನ ಮುನ್ಸೂಚನೆ",
alerts:"ಎಚ್ಚರಿಕೆಗಳು",
map:"ಹವಾಮಾನ ನಕ್ಷೆ",
today:"ಇಂದಿನ ಮುಖ್ಯಾಂಶಗಳು",
air:"ಗಾಳಿಯ ಗುಣಮಟ್ಟ",
sunrise:"ಸೂರ್ಯೋದಯ",
sunset:"ಸೂರ್ಯಾಸ್ತ",
uv:"ಯುವಿ ಸೂಚ್ಯಂಕ",
tap:"ತೆರೆಯಲು ಒತ್ತಿರಿ",
temp:"ತಾಪಮಾನ",
humidity:"ಆದ್ರತೆ",
wind:"ಗಾಳಿ"
}
};

function T(k){ return LANG[currentLang][k]; }

/* ================= HELPERS ================= */
function cap(x){ return x.charAt(0).toUpperCase()+x.slice(1); }

function dayName(d){
return new Date(d).toLocaleDateString([], {weekday:"short"});
}

function clock(u){
return new Date(u*1000).toLocaleTimeString([],{
hour:"2-digit",minute:"2-digit"
});
}

function hour(t){
return new Date(t).toLocaleTimeString([],{
hour:"numeric"
});
}

function icon(txt){
txt = txt.toLowerCase();
if(txt.includes("clear")) return "☀";
if(txt.includes("cloud")) return "⛅";
if(txt.includes("rain")) return "🌧";
if(txt.includes("storm")) return "⛈";
if(txt.includes("snow")) return "❄";
return "☁";
}

function pastIcon(c){
if(c===0) return "☀";
if(c<=3) return "⛅";
if(c<=48) return "☁";
if(c<=67) return "🌧";
if(c<=77) return "❄";
return "⛈";
}

function translateDesc(x){

if(currentLang==="en") return x;

x = x.toLowerCase();

if(x.includes("clear")) return "ಸ್ವಚ್ಛ ಆಕಾಶ";
if(x.includes("cloud")) return "ಮೋಡಗಳು";
if(x.includes("rain")) return "ಮಳೆ";
if(x.includes("storm")) return "ಗುಡುಗು ಮಳೆ";
if(x.includes("snow")) return "ಹಿಮ";
return "ಹವಾಮಾನ";
}

/* ================= APPLY LANGUAGE ================= */
function applyLanguage(){

langBtn.innerText = T("btn");
mainSearchBtn.innerText = T("search");
sideSearchBtn.innerText = T("search");
locationBtn.innerText = T("useLocation");

cityInput.placeholder = T("placeholder");
pinSearchInput.placeholder = T("placeholder")+" / pincode";

document.querySelector("#prevToggle h4").innerText = T("previous");
document.querySelector("#prevToggle p").innerText = T("tap");

document.querySelector("#pinToggle h4").innerText = T("topPin");
document.querySelector("#pinToggle p").innerText = T("tap");

document.querySelector("#hourToggle h4").innerText = T("hourly");
document.querySelector("#hourToggle p").innerText = T("tap");

document.querySelector(".forecast-section h3").innerText = T("forecast");
document.querySelector(".map-card h3").innerText = T("map");

document.querySelectorAll(".mini-card h4")[0].innerText = T("air");
document.querySelectorAll(".mini-card h4")[1].innerText = T("sunrise");
document.querySelectorAll(".mini-card h4")[2].innerText = T("sunset");
document.querySelectorAll(".mini-card h4")[3].innerText = T("uv");

localStorage.setItem("lang",currentLang);
}

/* ================= PINCODES ================= */
const pincodes = [
{place:"Madikeri",pin:"571201"},
{place:"Virajpet",pin:"571218"},
{place:"Kushalnagar",pin:"571234"},
{place:"Somwarpet",pin:"571236"},
{place:"Gonikoppal",pin:"571213"},
{place:"Mysuru",pin:"570001"},
{place:"Bengaluru",pin:"560001"},
{place:"Mangaluru",pin:"575001"},
{place:"Hassan",pin:"573201"}
];

/* ================= SEARCH ================= */
mainSearchBtn.onclick = searchCity;
sideSearchBtn.onclick = searchCity;

cityInput.addEventListener("keypress",e=>{
if(e.key==="Enter") searchCity();
});

function searchCity(){
const q = cityInput.value.trim();
if(!q) return;
smartSearch(q);
}

async function smartSearch(q){

try{

const r = await fetch(
`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(q)}&bias=countrycode:in&limit=5&apiKey=${GEO_KEY}`
);

const data = await r.json();

if(!data.features.length){
alert("Place not found");
return;
}

const p = data.features[0].properties;

const place =
p.city || p.town || p.village || p.suburb || p.county || q;

saveHistory(place);
getWeather(place,p.lat,p.lon);

}catch{
alert("Search failed");
}

}

/* ================= CURRENT LOCATION ================= */
locationBtn.onclick = ()=>{

if(!navigator.geolocation){
alert("Geolocation not supported");
return;
}

locationBtn.innerText =
currentLang==="kn" ? "ಲೋಡ್ ಆಗುತ್ತಿದೆ..." : "Loading...";

navigator.geolocation.getCurrentPosition(

async pos=>{

const lat = pos.coords.latitude;
const lon = pos.coords.longitude;

try{

const r = await fetch(
`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${GEO_KEY}`
);

const data = await r.json();

let place = "Current Location";

if(data.features.length){

const p = data.features[0].properties;

place =
p.city || p.town || p.village || p.suburb || p.county || place;
}

saveHistory(place);
getWeather(place,lat,lon);

}catch{
getWeather("Current Location",lat,lon);
}

locationBtn.innerText = T("useLocation");

},

()=>{
alert("Allow location permission");
locationBtn.innerText = T("useLocation");
},

{
enableHighAccuracy:true,
timeout:15000,
maximumAge:0
}

);

};

/* ================= MAIN WEATHER ================= */
function getWeather(city,lat,lon){

lastWeather = {city,lat,lon};

fetch(
`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`
)

.then(r=>r.json())
.then(d=>{

$("dateText").innerText = new Date().toDateString();
$("city-name").innerText = city;

$("temp").innerText =
Math.round(d.main.temp)+(currentUnit==="metric"?"°C":"°F");

$("desc").innerText =
translateDesc(cap(d.weather[0].description));

$("feels").innerText =
Math.round(d.main.feels_like)+"°";

$("wind").innerText = d.wind.speed;
$("humidity").innerText = d.main.humidity+"%";
$("pressure").innerText = d.main.pressure+" hPa";
$("visibility").innerText = (d.visibility/1000).toFixed(1)+" km";

$("sunrise").innerText = clock(d.sys.sunrise);
$("sunset").innerText = clock(d.sys.sunset);

$("sunriseMini").innerText = clock(d.sys.sunrise);
$("sunsetMini").innerText = clock(d.sys.sunset);

$("weather-icon").src =
`https://openweathermap.org/img/wn/${d.weather[0].icon}@4x.png`;

loadAQI(lat,lon);
loadForecast(lat,lon);
loadHourly(lat,lon);
loadPrevious(lat,lon);
loadHighlights(lat,lon,d);
loadAlerts(d);
loadMap(lat,lon);

});

}

/* ================= AQI ================= */
function loadAQI(lat,lon){

fetch(
`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
)
.then(r=>r.json())
.then(a=>{

const n = a.list[0].main.aqi;
const txt = ["Good","Fair","Moderate","Poor","Very Poor"][n-1];

$("aqi").innerText = `${n} - ${txt}`;
$("uvIndex").innerText =
n<=2 ? "Low" : n<=3 ? "Moderate" : "High";

});

}

/* ================= FORECAST ================= */
function loadForecast(lat,lon){

fetch(
`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`
)

.then(r=>r.json())
.then(data=>{

forecastContainer.innerHTML = "";

const group = {};

data.list.forEach(x=>{
const d = x.dt_txt.split(" ")[0];
if(!group[d]) group[d]=[];
group[d].push(x);
});

Object.keys(group).slice(1,6).forEach(day=>{

const arr = group[day];

let max=-999,min=999;

arr.forEach(i=>{
if(i.main.temp_max>max) max=i.main.temp_max;
if(i.main.temp_min<min) min=i.main.temp_min;
});

forecastContainer.innerHTML += `
<div class="forecast-card">
<h4>${dayName(day)}</h4>
<div style="font-size:36px">${icon(arr[0].weather[0].main)}</div>
<p>${Math.round(max)}° / ${Math.round(min)}°</p>
<small>${T("temp")}</small>
<small>${T("humidity")} ${arr[0].main.humidity}%</small>
<small>${T("wind")} ${arr[0].wind.speed}</small>
</div>
`;

});

});

}

/* ================= HOURLY ================= */
function loadHourly(lat,lon){

fetch(
`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`
)

.then(r=>r.json())
.then(data=>{

hourSlider.innerHTML = "";

data.list.slice(0,8).forEach(i=>{

hourSlider.innerHTML += `
<div class="hour-item">
<h4>${hour(i.dt_txt)}</h4>
<div style="font-size:34px">${icon(i.weather[0].main)}</div>
<p>${Math.round(i.main.temp)}°</p>
<small>${T("temp")}</small>
</div>
`;

});

});

}

/* ================= PREVIOUS WEATHER ================= */
function loadPrevious(lat,lon){

const end = new Date();
end.setDate(end.getDate()-1);

const start = new Date();
start.setDate(start.getDate()-5);

const startDate = start.toISOString().split("T")[0];
const endDate = end.toISOString().split("T")[0];

prevSlider.innerHTML =
`<div class="prev-item">Loading...</div>`;

fetch(
`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${startDate}&end_date=${endDate}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`
)

.then(r=>r.json())
.then(data=>{

if(!data.daily){
prevSlider.innerHTML =
`<div class="prev-item">No Data</div>`;
return;
}

prevSlider.innerHTML = "";

for(let i=0;i<data.daily.time.length;i++){

prevSlider.innerHTML += `
<div class="prev-item">
<h4>${dayName(data.daily.time[i])}</h4>
<div style="font-size:34px">${pastIcon(data.daily.weathercode[i])}</div>
<p>${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°</p>
<small>${T("temp")}</small>
</div>
`;

}

})
.catch(()=>{
prevSlider.innerHTML =
`<div class="prev-item">Failed</div>`;
});

}

/* ================= HIGHLIGHTS ================= */
function loadHighlights(lat,lon,d){

fetch(
`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`
)

.then(r=>r.json())
.then(data=>{

const today = new Date().toISOString().split("T")[0];

const arr = data.list.filter(x=>x.dt_txt.startsWith(today));

let max=-999,min=999;

arr.forEach(i=>{
if(i.main.temp_max>max) max=i.main.temp_max;
if(i.main.temp_min<min) min=i.main.temp_min;
});

$("highlightsBox").innerHTML = `
<h3>${T("today")}</h3>
<p>🌡 Max Temp: ${Math.round(max)}°</p>
<p>❄ Min Temp: ${Math.round(min)}°</p>
<p>💧 ${T("humidity")}: ${d.main.humidity}%</p>
<p>🌬 ${T("wind")}: ${d.wind.speed}</p>
<p>🌅 ${T("sunrise")}: ${clock(d.sys.sunrise)}</p>
<p>🌇 ${T("sunset")}: ${clock(d.sys.sunset)}</p>
`;

});

}

/* ================= ALERTS ================= */
function loadAlerts(d){

let arr=[];

if(d.weather[0].main.toLowerCase().includes("rain")){
arr = currentLang==="en"
? ["🌧 Rain likely","☔ Carry umbrella","🌱 Reduce watering"]
: ["🌧 ಮಳೆ ಸಾಧ್ಯತೆ","☔ ಛತ್ರಿ ತೆಗೆದುಕೊಳ್ಳಿ","🌱 ನೀರು ಕಡಿಮೆ ಹಾಕಿ"];

}else if(d.main.temp>34){
arr = currentLang==="en"
? ["🔥 Hot weather","💧 Drink water","🌱 Water crops evening"]
: ["🔥 ಬಿಸಿ ಹವಾಮಾನ","💧 ನೀರು ಕುಡಿ","🌱 ಸಂಜೆ ನೀರು ಹಾಕಿ"];

}else{
arr = currentLang==="en"
? ["✅ Pleasant weather","🌤 Good outdoor day","🌱 Normal farming"]
: ["✅ ಸುಂದರ ಹವಾಮಾನ","🌤 ಹೊರಗೆ ಒಳ್ಳೆಯ ದಿನ","🌱 ಸಾಮಾನ್ಯ ಕೃಷಿ"];
}

$("alertsBox").innerHTML =
`<h3>${T("alerts")}</h3>` +
arr.map(x=>`<p>${x}</p>`).join("");

}

/* ================= MAP ================= */
function loadMap(lat,lon){

$("mapBox").innerHTML = `
<iframe
width="100%"
height="245"
style="border:0;border-radius:16px"
loading="lazy"
src="https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.02}%2C${lat-0.02}%2C${lon+0.02}%2C${lat+0.02}&layer=mapnik&marker=${lat}%2C${lon}">
</iframe>
`;

}

/* ================= HISTORY ================= */
function saveHistory(city){

let arr = JSON.parse(localStorage.getItem("history")) || [];

arr = arr.filter(x=>x!==city);
arr.unshift(city);

if(arr.length>6) arr.pop();

localStorage.setItem("history",JSON.stringify(arr));
loadHistory();

}

function loadHistory(){

let arr = JSON.parse(localStorage.getItem("history")) || [];

historyList.innerHTML = "";

arr.forEach(city=>{

historyList.innerHTML += `
<div class="history-row">
<span onclick="smartSearch('${city}')">${city}</span>
<button onclick="removeHistory('${city}')">✕</button>
</div>
`;

});

}

function removeHistory(city){

let arr = JSON.parse(localStorage.getItem("history")) || [];
arr = arr.filter(x=>x!==city);

localStorage.setItem("history",JSON.stringify(arr));
loadHistory();

}

/* ================= PINCODES ================= */
function renderPincodes(list){

pincodeList.innerHTML = "";

list.forEach(i=>{

pincodeList.innerHTML += `
<div class="pin-row">
<span>${i.place} - ${i.pin}</span>
<button onclick="navigator.clipboard.writeText('${i.pin}')">Copy</button>
</div>
`;

});

}

pinSearchBtn.onclick = ()=>{

const q = pinSearchInput.value.toLowerCase();

if(!q) return renderPincodes(pincodes);

renderPincodes(
pincodes.filter(x=>
x.place.toLowerCase().includes(q) ||
x.pin.includes(q)
)
);

};

topPincodeBtn.onclick = ()=>{

const pin = topPincodeInput.value.trim();

const found = pincodes.find(x=>x.pin===pin);

if(found) smartSearch(found.place);
else alert("Pincode not found");

};

/* ================= TOGGLES ================= */
prevToggle.onclick = ()=>prevSection.classList.toggle("hidden");
pinToggle.onclick = ()=>pinSection.classList.toggle("hidden");
hourToggle.onclick = ()=>hourSection.classList.toggle("hidden");

langBtn.onclick = ()=>{

currentLang = currentLang==="en" ? "kn" : "en";
applyLanguage();

if(lastWeather){
getWeather(lastWeather.city,lastWeather.lat,lastWeather.lon);
}

};

unitBtn.onclick = ()=>{

currentUnit = currentUnit==="metric" ? "imperial" : "metric";

unitBtn.innerText =
currentUnit==="metric" ? "°C" : "°F";

localStorage.setItem("unit",currentUnit);

if(lastWeather){
getWeather(lastWeather.city,lastWeather.lat,lastWeather.lon);
}

};

themeBtn.onclick = ()=>{

document.body.classList.toggle("dark");

localStorage.setItem(
"theme",
document.body.classList.contains("dark")
? "dark"
: "light"
);

};

/* ================= START ================= */
applyLanguage();
renderPincodes(pincodes);
loadHistory();

if(localStorage.getItem("theme")==="dark"){
document.body.classList.add("dark");
}

unitBtn.innerText =
currentUnit==="metric" ? "°C" : "°F";

locationBtn.click();