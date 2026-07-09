const countrySelect = document.getElementById("global-country");
const citySelect = document.getElementById("global-city");
const exploreBtn = document.getElementById("global-search-btn");
const countryName = document.querySelector(".dashboard-country-title h3");
const officialName = document.querySelector(".official-name");
const region = document.querySelector(".region");
const countryFlag = document.querySelector(".dashboard-country-flag");
const yearSelect = document.getElementById("global-year");
const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const holidaysContainer = document.getElementById("holidays-content");
const eventsContainer = document.getElementById("events-content");
const LongweekendContainer = document.getElementById("lw-content");
const amountInput = document.getElementById('currency-amount');
const fromSelect = document.getElementById('currency-from');
const toSelect = document.getElementById('currency-to');
const convertBtn = document.getElementById('convert-btn');
const currencyResult = document.getElementById('currency-result');
const popularCurrencies = document.getElementById('popular-currencies');
const tempValue = document.getElementById('temp-value');
const sunTime = document.querySelectorAll('.time');
const plansContent = document.getElementById('plans-content');
const infoSection = document.getElementById("dashboard-country-info-section");
const selectedDestination = document.getElementById('selected-destination');
let selectedCountryData = null;
let selected = false;
let myPlans = [];
if (localStorage.getItem("plans")) {
  myPlans = JSON.parse(localStorage.getItem("plans"));
}


function savePlan(plan) {
  myPlans.push(plan);
  localStorage.setItem("plans", JSON.stringify(myPlans));
  updateSavedPlansCount();
}
function loadAllData() {

  if (!countrySelect.value) {
    return;
  }

  getHolidays();
  getEvents();
  getLongWeekends();
  getWeather();
  getSunTimes();
  getHolidays();

}
exploreBtn.addEventListener("click", function () {

  if (!countrySelect.value) {
    alert("Please select a country");
    return;
  }

  loadAllData();

});
countrySelect.addEventListener("change", function () {

  if (countrySelect.value) {
    infoSection.style.display = "block";
    getCountries();
  }

});
yearSelect.addEventListener("change", function () {

  if (countrySelect.value) {
    loadAllData();
  }

});
convertBtn.addEventListener('click', function () {
  convertCurrency();
})



function setupNavigation() {

  for (let i = 0; i < navItems.length; i++) {

    navItems[i].addEventListener("click", function () {

      const viewName = this.dataset.view;

      for (let j = 0; j < views.length; j++) {
        views[j].classList.remove("active");
      }

      document.getElementById(viewName + "-view").classList.add("active");
    });
  }
}
setupNavigation();
//Dashboard
async function getCountries() {
  try {

    const selectedOption = countrySelect.options[countrySelect.selectedIndex];

    const country = selectedOption.dataset.name;

    const res = await fetch(
      `https://api.restcountries.com/countries/v5?response_fields_omit=names.translations&limit=1&pretty=1&q=${country}`,
      {
        headers: {
          "Authorization": "Bearer rc_live_4b8e91cf1cf0404db558660b6eccaf84"
        }
      }
    );

    const data = await res.json();

    const countryData = data.data.objects[0];
    console.log(countryData);
    selectedCountryData = countryData;
    console.log("SAVED COUNTRY:", selectedCountryData);

    updateCountryUI(countryData);
   




  } catch (error) {
    console.log(error);
  }
}

function updateCountryUI(country) {
  console.log("updateCountryUI");

  // Header
  document.querySelector(".dashboard-country-title h3").textContent =
    country.names.common;

  document.querySelector(".official-name").textContent =
    country.names.official;

  document.querySelector(".region").innerHTML =
    `<i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion}`;

  // City
  citySelect.innerHTML = `
    <option value="${country.capitals[0]?.name}">
     ${country.capitals[0]?.name}
    </option>
`;

  // Selected Destination Display
  document.getElementById("selected-country-flag").src = country.flag.url_png;
  
  document.getElementById("selected-country-flag").alt =  country.names.common;
    
  document.getElementById("selected-country-name").textContent = country.names.common;
  
  document.getElementById("selected-city-name").textContent = `• ${country.capitals[0]?.name || "No capital"}`;

  // Flag
  document.querySelector(".dashboard-country-flag").src = country.flag.url_png;
  // Details
  const values = document.querySelectorAll(".dashboard-country-detail .value");

  values[0].textContent = country.capitals[0]?.name || "No capital";

  values[1].textContent = country.population?.toLocaleString() || "N/A";

  values[2].textContent = country.area.kilometers.toLocaleString() + " km²";

  values[3].textContent = country.continents[0];
   
  // Extra data
  values[4].textContent = "+" + (country.calling_codes?.[0] || "N/A");

  values[5].textContent = country.cars?.driving_side || "N/A";

  values[6].textContent = country.date?.start_of_week || "N/A";
    

  // Currency
  document.querySelector(".dashboard-country-extra:nth-child(1) .extra-tag").textContent = country.currencies?.[0]?.name || "N/A";
    

  // Language
  document.querySelector(".dashboard-country-extra:nth-child(2) .extra-tag").textContent = country.languages?.[0]?.name || "N/A";

  // Neighbors
  document.querySelector(".dashboard-country-extra:nth-child(3) .extra-tags")  .innerHTML =
    country.borders?.map(border =>
      `<span class="extra-tag border-tag">${border}</span>`
    ).join("") || "N/A";

  updateCountryUI(countryData);

  return countryData;
}
async function getAvailableCountries() {
  try {
    const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
    const data = await res.json();
    updateCountriesCount(data.length);

    countrySelect.innerHTML = `<option value="">Select Country</option>`;

    for (let i = 0; i < data.length; i++) {
      countrySelect.innerHTML += `
      <option value="${data[i].countryCode}" data-name="${data[i].name}">
     ${data[i].name}
     </option>
      `;
    }

  } catch (error) {
    console.log(error);
  }
}
getAvailableCountries();
infoSection.style.display = "none";
holidaysContainer.innerHTML = `
<div class="empty-state">
<h3>No Country Selected</h3>
<p>Select a country to see holidays.</p>
</div>
`;

eventsContainer.innerHTML = `
<div class="empty-state">
<h3>No Country Selected</h3>
<p>Select a country to see events.</p>
</div>
`;

LongweekendContainer.innerHTML = `
<div class="empty-state">
<h3>No Country Selected</h3>
<p>Select a country to see Longweekend.</p>
</div>
`;


//Holidays
async function getHolidays() {
  try {

    const country = countrySelect.value;
    const year = yearSelect.value;

    const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);

    const data = await res.json();

    console.log(data);
    updateHolidaysCount(data.length);
    displayHolidays(data);

  } catch (error) {
    console.log(error);
  }
}
function displayHolidays(data) {

  holidaysContainer.innerHTML = "";

  for (let i = 0; i < data.length; i++) {

    const dateObj = new Date(data[i].date);

    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('en-US', { month: 'short' });
    const weekday = dateObj.toLocaleString('en-US', { weekday: 'long' });

    const card = `
      <div class="holiday-card">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>

          <button class="holiday-action-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>

        <h3>${data[i].localName}</h3>
        <p class="holiday-name">${data[i].name}</p>

        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${weekday}
          </span>

          <span class="holiday-type-badge">
            ${data[i].types[0]}
          </span>
        </div>
      </div>
    `;

    holidaysContainer.innerHTML += card;
  }

  let favButtons = document.querySelectorAll("#holidays-content .holiday-action-btn");

  for (let i = 0; i < favButtons.length; i++) {

    let btn = favButtons[i];

    btn.addEventListener("click", function () {

      savePlan({
        type: "Holiday",
        title: data[i].localName,
        date: data[i].date,
        description: data[i].name
      });
      displayMyplans();

    });

  }
}
//Weather 
async function getWeather() {
  if (!countrySelect.value) {
    document.getElementById("weather-content").innerHTML = `
      <div class="empty-state">
        <h3>No Country Selected</h3>
        <p>Select a country to see weather forecast.</p>
      </div>
    `;
    return;
  }


  try {

    const lat = selectedCountryData.capitals[0].coordinates.lat;
    const lng = selectedCountryData.capitals[0].coordinates.lng;

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`
    );

    const data = await res.json();

    console.log(data);

    updateWeatherUI(data);

  } catch (error) {
    console.log(error);
  }
}


function updateWeatherUI(data) {

  const weather = data.current;
  console.log(weather);

  document.getElementById("weather-subtitle").textContent = `Check 7-day weather forecasts for ${selectedCountryData.capitals[0].name}`;

  document.querySelector(".temp-value").textContent =  weather.temperature_2m;

  document.getElementById("weather-city").textContent = selectedCountryData.capitals[0].name;

  document.getElementById("weather-country").textContent = selectedCountryData.names.common;

  document.getElementById("weather-selection-city").textContent =  "• " + selectedCountryData.capitals[0].name;

  document.getElementById("weather-flag").src = selectedCountryData.flag.url_png;

  // الرياح
  const windValue = document.querySelectorAll(".detail-value")[1];
  windValue.textContent = weather.wind_speed_10m + " km/h";

  // الرطوبة
  const humidityValue = document.querySelectorAll(".detail-value")[0];
  humidityValue.textContent = weather.relative_humidity_2m + "%";

  // UV
  const uvValue = document.querySelectorAll(".detail-value")[2];
  uvValue.textContent = weather.uv_index;

  // Precipitation
  const precipValue = document.querySelectorAll(".detail-value")[3];
  precipValue.textContent = data.hourly.precipitation_probability[0] + "%";

  // التاريخ
  const weatherDate = document.querySelector(".weather-time");
  weatherDate.textContent = weather.time;

  // حالة الطقس
  const weatherCondition = document.querySelector(".weather-condition");

  if (weather.weather_code === 0) {
    weatherCondition.textContent = "Clear Sky";
  } else if (weather.weather_code <= 3) {
    weatherCondition.textContent = "Cloudy";
  } else if (weather.weather_code >= 51 && weather.weather_code <= 67) {
    weatherCondition.textContent = "Rain";
  } else if (weather.weather_code >= 71 && weather.weather_code <= 77) {
    weatherCondition.textContent = "Snow";
  } else if (weather.weather_code >= 95) {
    weatherCondition.textContent = "Thunderstorm";
  } else {
    weatherCondition.textContent = "Unknown";
  }

  // Feels Like
  const weatherFeels = document.querySelector(".weather-feels");
  weatherFeels.textContent = `Feels like ${weather.apparent_temperature}°C`;

  // أعلى وأقل حرارة
  const weatherHigh = document.querySelector(".high");
  const weatherLow = document.querySelector(".low");

  weatherHigh.innerHTML =
    `<i class="fa-solid fa-arrow-up"></i> ${data.daily.temperature_2m_max[0]}°`;

  weatherLow.innerHTML =
    `<i class="fa-solid fa-arrow-down"></i> ${data.daily.temperature_2m_min[0]}°`;

  displayHourly(data);
  displayForecast(data);

}

function displayHourly(data) {

  const hourlyItems = document.querySelectorAll(".hourly-item");

  for (let i = 0; i < hourlyItems.length; i++) {

    const hour = data.hourly.time[i].split("T")[1];

    hourlyItems[i].querySelector(".hourly-time").textContent = i === 0 ? "Now" : hour;

    hourlyItems[i].querySelector(".hourly-temp").textContent = data.hourly.temperature_2m[i] + "°";

  }
}
//Forecast
function displayForecast(data) {

  const forecastDays = document.querySelectorAll(".forecast-day");

  for (let i = 0; i < forecastDays.length; i++) {

    forecastDays[i].querySelector(".day-date").textContent =
      data.daily.time[i];

    forecastDays[i].querySelector(".temp-max").textContent =
      data.daily.temperature_2m_max[i] + "°";

    forecastDays[i].querySelector(".temp-min").textContent =
      data.daily.temperature_2m_min[i] + "°";

  }

}
//Events 
async function getEvents() {


  const country = countrySelect.value;
  const city = citySelect.value;
  console.log(countrySelect.value);
  console.log(citySelect.value);



  try {

    const res = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&city=${city}&countryCode=${country}&size=20`);
    // const res = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&countryCode=${country}&size=20`);
    const data = await res.json();
    console.log(data);
    console.log("getEvents works");
    const events = data._embedded?.events || [];
    updateEventsCount(events.length);
    displayEvents(data);


  } catch (error) {
    console.log(error);
  }

}

function displayEvents(data) {

  if (!data._embedded || !data._embedded.events.length) {
    eventsContainer.innerHTML = "<h3>No events found</h3>";
    return;
  }

  const events = data._embedded.events;

  eventsContainer.innerHTML = "";

  for (let i = 0; i < events.length; i++) {

    const event = events[i];

    const image =
      event.images?.[0]?.url ||
      "https://via.placeholder.com/400x200";

    const category =
      event.classifications?.[0]?.segment?.name ||
      "Event";

    const venue =
      event._embedded?.venues?.[0]?.name ||
      "Unknown Venue";

    const city =
      event._embedded?.venues?.[0]?.city?.name ||
      "Unknown City";


    const eventCard = `
      <div class="event-card">

        <div class="event-card-image">
          <img src="${image}" alt="${event.name}">

          <span class="event-card-category">
            ${category}
          </span>

          <button class="event-card-save">
            <i class="fa-regular fa-heart"></i>
          </button>

        </div>


        <div class="event-card-body">

          <h3>${event.name}</h3>


          <div class="event-card-info">

            <div>
              <i class="fa-regular fa-calendar"></i>
              ${event.dates.start.localDate || ""}
              ${event.dates.start.localTime || ""}
            </div>


            <div>
              <i class="fa-solid fa-location-dot"></i>
              ${venue}, ${city}
            </div>


          </div>


          <div class="event-card-footer">

            <button class="btn-event">
              <i class="fa-regular fa-heart"></i>
              Save
            </button>


            <a href="${event.url}" 
               class="btn-buy-ticket"
               target="_blank">

              <i class="fa-solid fa-ticket"></i>
              Buy Tickets

            </a>


          </div>


        </div>

      </div>
    `;


    eventsContainer.innerHTML += eventCard;

  }


}
// Long Weekends
async function getLongWeekends() {
  console.log("getLongWeekends works");

  const country = countrySelect.value;
  const year = yearSelect.value;
  try {
    console.log(country);
    console.log(year);

    const res = await fetch(`https://date.nager.at/api/v3/LongWeekend/${year}/${country}`);
    const data = await res.json();
    console.log(data);

    displayLongWeekends(data);
  } catch (error) {
    console.log(error);
  }
}

function displayLongWeekends(data) {

  const container = document.getElementById("lw-content");
  container.innerHTML = "";

  for (let i = 0; i < data.length; i++) {

    const item = data[i];

    let daysHTML = "";
    let current = new Date(item.startDate);
    let end = new Date(item.endDate);

    while (current <= end) {

      let name = current.toLocaleDateString("en-US", { weekday: "short" });
      let num = current.getDate();

      let weekend = (name === "Fri" || name === "Sat" || name === "Sun");

      daysHTML += `
        <div class="lw-day ${weekend ? "weekend" : ""}">
          <span class="name">${name}</span>
          <span class="num">${num}</span>
        </div>
      `;

      current.setDate(current.getDate() + 1);
    }

    container.innerHTML += `
   <div class="lw-card">

  <div class="lw-card-header">
    <span class="lw-badge">
      <i class="fa-solid fa-calendar-days"></i>
      ${item.dayCount} Days
    </span>

    <button class="holiday-action-btn">
      <i class="fa-regular fa-heart"></i>
    </button>
  </div>

  <h3>Long Weekend #${i + 1}</h3>

  <div class="lw-dates">
    <i class="fa-regular fa-calendar"></i>
    ${item.startDate} - ${item.endDate}
  </div>

  <div class="lw-info-box ${item.needBridgeDay ? "warning" : "success"}">
    <i class="fa-solid ${item.needBridgeDay ? "fa-info-circle" : "fa-check-circle"}"></i>
    ${item.needBridgeDay
        ? "Requires taking a bridge day off"
        : "No extra days off needed!"}
  </div>

  <div class="lw-days-visual">
    ${daysHTML}
  </div>

</div>
`;
  }


  //SAVE 

  let lwSave = document.querySelectorAll('#lw-content .holiday-action-btn');
  for (let i = 0; i < lwSave.length; i++) {

    lwSave[i].addEventListener("click", function () {

      savePlan({
        type: "Long Weekend",
        title: `Long Weekend #${i + 1}`,
        date: `${data[i].startDate} - ${data[i].endDate}`,
        description: data[i].needBridgeDay
          ? "Requires bridge day off"
          : "No extra days off needed"
      });

      displayMyplans();

    });

  }
}

//Currency
async function convertCurrency() {
  const amount = amountInput.value;
  const from = fromSelect.value;
  const to = toSelect.value;

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${from}`);
    const data = await res.json();
    console.log(data);

    const rate = data.rates[to];
    console.log(rate);
    const result = amount * rate;
    console.log(result);
    displayCurrency(amount, from, to, result, rate);
    getPopularCurrencies()
  }
  catch (erorr) {
    console.log(erorr);
  }
}
function displayCurrency(amount, from, to, result, rate) {
  currencyResult.innerHTML = `
  <div class="conversion-display">

      <div class="conversion-from">
        <span class="amount">${amount}</span>
        <span class="currency-code">${from}</span>
      </div>

      <div class="conversion-equals">
        <i class="fa-solid fa-equals"></i>
      </div>

      <div class="conversion-to">
        <span class="amount">${result.toFixed(2)}</span>
        <span class="currency-code">${to}</span>
      </div>

    </div>

    <div class="exchange-rate-info">
      <p>1 ${from} = ${rate.toFixed(4)} ${to}</p>
      <small>Last updated: now</small>
    </div>
  `;


}
async function getPopularCurrencies() {
  const from = fromSelect.value;

  const res = await fetch(`https://open.er-api.com/v6/latest/${from}`);
  const data = await res.json();

  const rates = data.rates;

  displayPopularCurrencies(data.rates);
}
function displayPopularCurrencies(rates) {

  popularCurrencies.innerHTML = `

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/eu.png" alt="EUR" class="flag">

      <div class="info">
        <div class="code">EUR</div>
        <div class="name">Euro</div>
      </div>

      <div class="rate">${rates.EUR.toFixed(4)}</div>
    </div>

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/gb.png" alt="GBP" class="flag">

      <div class="info">
        <div class="code">GBP</div>
        <div class="name">British Pound</div>
      </div>

      <div class="rate">${rates.GBP.toFixed(4)}</div>
    </div>

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/eg.png" alt="EGP" class="flag">

      <div class="info">
        <div class="code">EGP</div>
        <div class="name">Egyptian Pound</div>
      </div>

      <div class="rate">${rates.EGP.toFixed(4)}</div>
    </div>

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/ae.png" alt="AED" class="flag">

      <div class="info">
        <div class="code">AED</div>
        <div class="name">UAE Dirham</div>
      </div>

      <div class="rate">${rates.AED.toFixed(4)}</div>
    </div>

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/sa.png" alt="SAR" class="flag">

      <div class="info">
        <div class="code">SAR</div>
        <div class="name">Saudi Riyal</div>
      </div>

      <div class="rate">${rates.SAR.toFixed(4)}</div>
    </div>

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/jp.png" alt="JPY" class="flag">

      <div class="info">
        <div class="code">JPY</div>
        <div class="name">Japanese Yen</div>
      </div>

      <div class="rate">${rates.JPY.toFixed(4)}</div>
    </div>

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/ca.png" alt="CAD" class="flag">

      <div class="info">
        <div class="code">CAD</div>
        <div class="name">Canadian Dollar</div>
      </div>

      <div class="rate">${rates.CAD.toFixed(4)}</div>
    </div>

    <div class="popular-currency-card">
      <img src="https://flagcdn.com/w40/in.png" alt="INR" class="flag">

      <div class="info">
        <div class="code">INR</div>
        <div class="name">Indian Rupee</div>
      </div>

      <div class="rate">${rates.INR.toFixed(4)}</div>
    </div>

  `;
}
//SunTimes
async function getSunTimes() {
  if (!countrySelect.value) {
    document.getElementById("sun-times-content").innerHTML = `
      <div class="empty-state">
        <h3>No Country Selected</h3>
        <p>Select a country to see sunrise and sunset times.</p>
      </div>
    `;
    return;
  }

  try {
    const lat = selectedCountryData.capitals[0].coordinates.lat;
    const lng = selectedCountryData.capitals[0].coordinates.lng;
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    const currentDate = year + "-" + month + "-" + day;

    const res = await fetch(`https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${currentDate}&formatted=0`);
    const data = await res.json();

    updateSunUI(data);

  }
  catch (erorr) {
    console.log(erorr);
  }

}

function updateSunUI(data) {

  const results = data.results;


  // المدينة والدولة
  document.getElementById("sun-city").textContent = selectedCountryData.capitals[0].name;

  document.getElementById("sun-country").textContent = selectedCountryData.names.common;


  document.getElementById("sun-selection-city").textContent = "• " + selectedCountryData.capitals[0].name;
  
  // التاريخ
  const today = new Date();

  document.getElementById("sun-date").textContent =
    today.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });


  document.getElementById("sun-day").textContent =
    today.toLocaleDateString("en-US", {
      weekday: "long"
    });


  const sunTimes = document.querySelectorAll(".sun-time-card .time");


  // Dawn
  sunTimes[0].textContent =
    results.civil_twilight_begin.split("T")[1].slice(0, 5);


  // Sunrise
  sunTimes[1].textContent =
    results.sunrise.split("T")[1].slice(0, 5);


  // Solar Noon
  sunTimes[2].textContent =
    results.solar_noon.split("T")[1].slice(0, 5);


  // Sunset
  sunTimes[3].textContent =
    results.sunset.split("T")[1].slice(0, 5);


  // Dusk
  sunTimes[4].textContent =
    results.civil_twilight_end.split("T")[1].slice(0, 5);



  // Day Length
  const hours = Math.floor(results.day_length / 3600);

  const minutes = Math.floor(
    (results.day_length % 3600) / 60
  );


  sunTimes[5].textContent =
    `${hours}h ${minutes}m`;

}
//My plans
function displayMyplans() {
  let cartona = "";

  for (let i = 0; i < myPlans.length; i++) {

    cartona += `
      <div class="col-md-4">
        <div class="plan-card">

          <span class="plan-type view-header-content gradient-pink type">
            ${myPlans[i].type}
          </span>

          <h3>${myPlans[i].title}</h3>

          <p class="plan-date">
            <i class="fa-regular fa-calendar"></i>
            ${myPlans[i].date}
          </p>

          <p class="plan-description">
            ${myPlans[i].description}
          </p>

          <button class="remove-btn remove" onclick="removePlan(${i})">
         <i class="fa-solid fa-trash"></i>
          Remove
        </button>

        </div>
      </div>
    `;

  }

  plansContent.innerHTML = cartona;
}
displayMyplans();

//plansHolidays
function plansHolidays() {
  let cartona = "";
  for (let i = 0; i < myPlans.length; i++) {
    if (myPlans[i].type === 'Holiday') {
      cartona += `
      <div class="col-md-4">
        <div class="plan-card">

          <span class="plan-type view-header-content gradient-pink type">
            ${myPlans[i].type}
          </span>

          <h3>${myPlans[i].title}</h3>

          <p class="plan-date">
            <i class="fa-regular fa-calendar"></i>
            ${myPlans[i].date}
          </p>

          <p class="plan-description">
            ${myPlans[i].description}
          </p>

          <button class="remove-btn remove" onclick="removePlan(${i})">
            <i class="fa-solid fa-trash"></i>
            Remove
          </button>

        </div>
      </div>
      `;
    }
  }
  plansContent.innerHTML = cartona;

}
//plansEvents
function plansEvents() {
  let cartona = "";
  for (let i = 0; i < myPlans.length; i++) {
    if (myPlans[i].type === 'Event') {
      cartona += `
      <div class="col-md-4">
        <div class="plan-card">

          <span class="plan-type view-header-content gradient-pink type">
            ${myPlans[i].type}
          </span>

          <h3>${myPlans[i].title}</h3>

          <p class="plan-date">
            <i class="fa-regular fa-calendar"></i>
            ${myPlans[i].date}
          </p>

          <p class="plan-description">
            ${myPlans[i].description}
          </p>

          <button class="remove-btn remove" onclick="removePlan(${i})">
            <i class="fa-solid fa-trash"></i>
            Remove
          </button>

        </div>
      </div>
      `;
    }
  }
  plansContent.innerHTML = cartona;

}
//plansLongweekends
function plansLongweekends() {
  let cartona = "";
  for (let i = 0; i < myPlans.length; i++) {
    if (myPlans[i].type === 'Long Weekend') {
      cartona += `
      <div class="col-md-4">
        <div class="plan-card">

          <span class="plan-type view-header-content gradient-pink type">
            ${myPlans[i].type}
          </span>

          <h3>${myPlans[i].title}</h3>

          <p class="plan-date">
            <i class="fa-regular fa-calendar"></i>
            ${myPlans[i].date}
          </p>

          <p class="plan-description">
            ${myPlans[i].description}
          </p>

          <button class="remove-btn remove" onclick="removePlan(${i})">
            <i class="fa-solid fa-trash"></i>
            Remove
          </button>

        </div>
      </div>
      `;
    }
  }
  plansContent.innerHTML = cartona;

}

function filterPlane() {

  const filterBtns = document.querySelectorAll(".plan-filter");

  for (let i = 0; i < filterBtns.length; i++) {
    filterBtns[i].addEventListener('click', function () {


      for (let j = 0; j < filterBtns.length; j++) {
        filterBtns[j].classList.remove("active");
      }

      // للزر الحالي
      this.classList.add("active");

      let type = this.dataset.filter;
      if (type == "all") {
        displayMyplans();
      }
      else if (type == "holiday") {
        plansHolidays();
      }

      else if (type == "event") {
        plansEvents();
      }

      else if (type == "longweekend") {
        plansLongweekends();
      }


    })

  }


}
filterPlane();
function removePlan(index) {

  myPlans.splice(index, 1);

  localStorage.setItem("plans", JSON.stringify(myPlans));
  updateSavedPlansCount();

  let activeFilter = document.querySelector(".plan-filter.active").dataset.filter;

  if (activeFilter === "all") {
    displayMyplans();
  }
  else if (activeFilter === "holiday") {
    plansHolidays();
  }
  else if (activeFilter === "event") {
    plansEvents();
  }
  else if (activeFilter === "longweekend") {
    plansLongweekends();
  }

}
console.log("removePlan loaded");

window.removePlan = removePlan;

function updateSavedPlansCount() {
  const plans = JSON.parse(localStorage.getItem("plans")) || [];
  document.getElementById("stat-saved").textContent = plans.length;
}
updateSavedPlansCount();

function updateCountriesCount(count) {
  document.getElementById("stat-countries").textContent = count;
}

function updateHolidaysCount(count) {
  document.getElementById("stat-holidays").textContent = count;
}

function updateEventsCount(count) {
  document.getElementById("stat-events").textContent = count;
}



















