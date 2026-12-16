/**
 * OBHAVO.UZ — ZAMONAVIY VA JONLI OB-HAVO ILOVASI
 * Ishlab chiquvchi: Antigravity & Foydalanuvchi hamkorligida
 * Xalqaro meteorologik manbalar: Open-Meteo & OpenStreetMap
 */

// ==========================================
// 1. DASTUR HOLATI (STATE)
// ==========================================
const state = {
  currentCity: {
    name: 'Toshkent',
    region: 'Toshkent Shahri',
    country: 'O‘zbekiston',
    latitude: 41.26465,
    longitude: 69.21627
  },
  weatherData: null,
  unit: 'c', // 'c' yoki 'f'
  favorites: [],
  debounceTimeout: null,
  liveClockInterval: null,
  isDay: true
};

// ==========================================
// 2. WMO OB-HAVO KODLARI VA O'ZBEKCHA TAVSIFLARI
// ==========================================
const WMO_CODES = {
  0: { title: 'Musaffo ochiq osmon', theme: 'clear', icon: 'clear' },
  1: { title: 'Asosan ochiq havo', theme: 'clear', icon: 'partly-cloudy' },
  2: { title: 'Qisman bulutli', theme: 'clouds', icon: 'partly-cloudy' },
  3: { title: 'Bulutli va qorong‘i', theme: 'clouds', icon: 'cloudy' },
  45: { title: 'Tumanli havo', theme: 'clouds', icon: 'fog' },
  48: { title: 'Qirovli quyuq tuman', theme: 'clouds', icon: 'fog' },
  51: { title: 'Yengil mayda yomg‘ir', theme: 'rain', icon: 'drizzle' },
  53: { title: 'O‘rtacha shivalagan yomg‘ir', theme: 'rain', icon: 'drizzle' },
  55: { title: 'Kuchli mayda yomg‘ir', theme: 'rain', icon: 'drizzle' },
  56: { title: 'Muzlaydigan mayda yomg‘ir', theme: 'snow', icon: 'sleet' },
  57: { title: 'Kuchli muzlaydigan mayda yomg‘ir', theme: 'snow', icon: 'sleet' },
  61: { title: 'Yengil yomg‘ir', theme: 'rain', icon: 'rain' },
  63: { title: 'O‘rtacha yomg‘ir', theme: 'rain', icon: 'rain' },
  65: { title: 'Kuchli yomg‘ir yog‘ishi', theme: 'rain', icon: 'heavy-rain' },
  66: { title: 'Yengil muzli yomg‘ir', theme: 'snow', icon: 'sleet' },
  67: { title: 'Kuchli muzli yomg‘ir', theme: 'snow', icon: 'sleet' },
  71: { title: 'Yengil qor yog‘ishi', theme: 'snow', icon: 'snow' },
  73: { title: 'O‘rtacha qor yog‘ishi', theme: 'snow', icon: 'snow' },
  75: { title: 'Kuchli qalin qor', theme: 'snow', icon: 'heavy-snow' },
  77: { title: 'Mayda qor donachalari', theme: 'snow', icon: 'snow' },
  80: { title: 'Qisqa muddatli yomg‘ir', theme: 'rain', icon: 'rain' },
  81: { title: 'O‘rtacha jala yomg‘iri', theme: 'rain', icon: 'rain' },
  82: { title: 'Kuchli shiddatli jala', theme: 'rain', icon: 'heavy-rain' },
  85: { title: 'Yengil qor bo‘roni', theme: 'snow', icon: 'snow' },
  86: { title: 'Kuchli shiddatli qor bo‘roni', theme: 'snow', icon: 'heavy-snow' },
  95: { title: 'Momaqaldiroqli yomg‘ir', theme: 'thunder', icon: 'thunder' },
  96: { title: 'Do‘l va chaqmoq chaqishi', theme: 'thunder', icon: 'thunder-hail' },
  99: { title: 'Kuchli do‘lli momaqaldiroq', theme: 'thunder', icon: 'thunder-hail' }
};

// ==========================================
// 3. JONLI SVG OB-HAVO IKONKALARI GENERATORI
// ==========================================
function getWeatherIconSvg(iconType, isDay = true) {
  switch (iconType) {
    case 'clear':
      if (isDay) {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
            <g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">
              <line x1="32" y1="6" x2="32" y2="12"/>
              <line x1="32" y1="52" x2="32" y2="58"/>
              <line x1="6" y1="32" x2="12" y2="32"/>
              <line x1="52" y1="32" x2="58" y2="32"/>
              <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/>
              <line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
              <line x1="13.6" y1="50.4" x2="17.8" y2="46.2"/>
              <line x1="46.2" y1="17.8" x2="50.4" y2="13.6"/>
            </g>
          </svg>`;
      } else {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <path d="M42 36C42 47.0457 33.0457 56 22 56C19.1678 56 16.4862 55.4121 14.0583 54.354C19.8277 50.8402 23.75 44.4754 23.75 37.1875C23.75 25.8672 14.5078 16.625 3.1875 16.625C2.78768 16.625 2.39239 16.6373 2 16.6617C5.10912 9.0763 12.6358 3.75 21.4375 3.75C32.7937 3.75 42 12.9563 42 24.3125V36Z" fill="#E2E8F0" transform="translate(10, 4)"/>
            <circle cx="50" cy="16" r="2" fill="#F8FAFC"/>
            <circle cx="44" cy="46" r="1.5" fill="#F8FAFC"/>
          </svg>`;
      }

    case 'partly-cloudy':
      if (isDay) {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <circle cx="26" cy="24" r="10" fill="#FBBF24"/>
            <path d="M46 48H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 25.1 11 11 0 0 1 46 48Z" fill="#E2E8F0" opacity="0.95"/>
          </svg>`;
      } else {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <path d="M30 20a9 9 0 0 0 9-9 9 9 0 0 1-9 9Z" fill="#FDE047"/>
            <path d="M46 48H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 25.1 11 11 0 0 1 46 48Z" fill="#CBD5E1" opacity="0.95"/>
          </svg>`;
      }

    case 'cloudy':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 48H20a12 12 0 0 1-2.2-23.8A16 16 0 0 1 47.4 22.2 13 13 0 0 1 48 48Z" fill="#94A3B8"/>
        </svg>`;

    case 'fog':
      return `
        <svg viewBox="0 0 64 64" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round">
          <line x1="16" y1="24" x2="48" y2="24"/>
          <line x1="12" y1="32" x2="52" y2="32"/>
          <line x1="18" y1="40" x2="46" y2="40"/>
          <line x1="22" y1="48" x2="42" y2="48"/>
        </svg>`;

    case 'drizzle':
    case 'rain':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M46 38H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 15.1 11 11 0 0 1 46 38Z" fill="#64748B"/>
          <g stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round">
            <line x1="22" y1="44" x2="19" y2="52"/>
            <line x1="32" y1="44" x2="29" y2="52"/>
            <line x1="42" y1="44" x2="39" y2="52"/>
          </g>
        </svg>`;

    case 'heavy-rain':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 36H20a11 11 0 0 1-2-21.8A15 15 0 0 1 47 13.5 12 12 0 0 1 48 36Z" fill="#475569"/>
          <g stroke="#0284C7" stroke-width="3" stroke-linecap="round">
            <line x1="18" y1="42" x2="14" y2="54"/>
            <line x1="28" y1="42" x2="24" y2="54"/>
            <line x1="38" y1="42" x2="34" y2="54"/>
            <line x1="48" y1="42" x2="44" y2="54"/>
          </g>
        </svg>`;

    case 'snow':
    case 'heavy-snow':
    case 'sleet':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M46 38H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 15.1 11 11 0 0 1 46 38Z" fill="#64748B"/>
          <g fill="#BAE6FD">
            <circle cx="22" cy="46" r="2.5"/>
            <circle cx="32" cy="52" r="2.5"/>
            <circle cx="42" cy="46" r="2.5"/>
            <circle cx="26" cy="56" r="2"/>
            <circle cx="38" cy="56" r="2"/>
          </g>
        </svg>`;

    case 'thunder':
    case 'thunder-hail':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 36H20a11 11 0 0 1-2-21.8A15 15 0 0 1 47 13.5 12 12 0 0 1 48 36Z" fill="#334155"/>
          <polygon points="32 36 24 47 31 47 28 58 40 45 33 45" fill="#FBBF24"/>
        </svg>`;

    default:
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
        </svg>`;
  }
}

// ==========================================
// 4. FORMATLASH VA YORDAMCHI FUNKSIYALAR
// ==========================================
function formatTemp(celsius) {
  if (celsius === null || celsius === undefined || isNaN(celsius)) return '--';
  if (state.unit === 'f') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

function getWindDirection(deg) {
  const directions = [
    'Shimoliy', 'Shimoli-Sharqiy', 'Sharqiy', 'Janubi-Sharqiy',
    'Janubiy', 'Janubi-G‘arbiy', 'G‘arbiy', 'Shimoli-G‘arbiy'
  ];
  const index = Math.round(((deg % 360) / 45)) % 8;
  return directions[index];
}

function getUzbekDayName(dateObj) {
  const days = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  return days[dateObj.getDay()];
}

function getUzbekMonthName(monthIndex) {
  const months = [
    'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
    'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'
  ];
  return months[monthIndex];
}

// ==========================================
// 5. API TALABALARI (OPEN-METEO)
// ==========================================
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Ob-havo serveridan xatolik qaytdi (HTTP ${response.status})`);
  }
  return await response.json();
}

async function searchCities(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=uz&format=json`;
  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    return data.results || [];
  } catch (err) {
    console.error('Qidiruvda xatolik:', err);
    return [];
  }
}

async function reverseGeocode(lat, lon) {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=uz`);
    if (response.ok) {
      const data = await response.json();
      const addr = data.address || {};
      const name = addr.city || addr.town || addr.village || addr.county || 'Mening Joylashuvim';
      const region = addr.state || addr.region || addr.suburb || 'Aniqlandi';
      const country = addr.country || 'O‘zbekiston';
      return { name, region, country };
    }
  } catch (e) {
    console.warn('Reverse geocoding xatoligi:', e);
  }
  return {
    name: 'Mening Joylashuvim',
    region: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    country: 'Koordinatalar'
  };
}

// ==========================================
// 6. ASOSIY INTERFEYSNI YANGILASH (RENDER)
// ==========================================
function updateWeatherTheme(weatherCode, isDay) {
  const body = document.body;
  const config = WMO_CODES[weatherCode] || { theme: 'clear' };
  
  // Eskilarini tozalash
  body.classList.remove('theme-clear-day', 'theme-clear-night', 'theme-clouds', 'theme-rain', 'theme-snow', 'theme-thunder');

  if (config.theme === 'clear') {
    body.classList.add(isDay ? 'theme-clear-day' : 'theme-clear-night');
  } else {
    body.classList.add(`theme-${config.theme}`);
  }
}

function renderUI() {
  const data = state.weatherData;
  if (!data || !data.current) return;

  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;
  const isDay = current.is_day === 1;
  state.isDay = isDay;

  const weatherInfo = WMO_CODES[current.weather_code] || {
    title: 'Noma‘lum holat',
    icon: 'clear'
  };

  // 1. Dinamik fon temasini o'rnatish
  updateWeatherTheme(current.weather_code, isDay);

  // 2. Shahar ma'lumotlari
  document.getElementById('cityName').textContent = state.currentCity.name;
  document.getElementById('cityRegion').textContent = `${state.currentCity.region}, ${state.currentCity.country}`;

  // 3. Jonli soat va sana
  updateLiveDate();

  // 4. Asosiy Harorat va Katta karta
  document.getElementById('currentTemp').textContent = formatTemp(current.temperature_2m);
  document.getElementById('currentTempUnit').textContent = `°${state.unit.toUpperCase()}`;
  document.getElementById('weatherConditionTitle').textContent = weatherInfo.title;

  // Jonli SVG san'ati
  const artContainer = document.getElementById('weatherArtContainer');
  artContainer.innerHTML = getWeatherIconSvg(weatherInfo.icon, isDay);

  // Min / Max bugungi haroratlar
  if (daily && daily.temperature_2m_max && daily.temperature_2m_max.length > 0) {
    document.getElementById('todayMaxTemp').textContent = `${formatTemp(daily.temperature_2m_max[0])}°`;
    document.getElementById('todayMinTemp').textContent = `${formatTemp(daily.temperature_2m_min[0])}°`;
  }
  document.getElementById('apparentTemp').textContent = `${formatTemp(current.apparent_temperature)}°`;

  // Hero pastki tezkor statistikalar
  const precipProb = (daily && daily.precipitation_probability_max) ? daily.precipitation_probability_max[0] : 0;
  document.getElementById('precipProbVal').textContent = `${precipProb || 0}%`;
  document.getElementById('heroWindVal').textContent = `${Math.round(current.wind_speed_10m)} km/s`;
  
  const todayUv = (daily && daily.uv_index_max) ? Math.round(daily.uv_index_max[0]) : 0;
  document.getElementById('heroUvVal').textContent = `${todayUv} (${getUvLabel(todayUv)})`;
  document.getElementById('heroHumidityVal').textContent = `${current.relative_humidity_2m}%`;

  // 5. 24 SOATLIK PROGNOZ KARTALARI (User alohida so'ragan muhim qism)
  renderHourlyForecast(hourly);

  // 6. Kengaytirilgan 6 ta ko'rsatkichlar
  renderDetailedMetrics(current, daily);

  // 7. 7 Kunlik Prognoz
  renderWeeklyForecast(daily);

  // 8. Sevimli shahar tugmasi holati
  updateFavoriteButtonState();
}

// 24 Soatlik Prognoz Kartalarini generatsiya qilish
function renderHourlyForecast(hourly) {
  const container = document.getElementById('hourlyCardsWrapper');
  container.innerHTML = '';

  if (!hourly || !hourly.time) return;

  const now = new Date();
  const currentHour = now.getHours();

  // Kelgusi 24 soatni aniqlash
  // Open-meteo hourly vaqtlari ISO formatida: "2026-11-14T14:00"
  let startIndex = 0;
  const currentIsoPrefix = now.toISOString().slice(0, 13); // "2026-11-14T14"
  
  for (let i = 0; i < hourly.time.length; i++) {
    if (hourly.time[i].startsWith(currentIsoPrefix)) {
      startIndex = i;
      break;
    }
  }

  const hoursToShow = 24;
  for (let i = startIndex; i < startIndex + hoursToShow && i < hourly.time.length; i++) {
    const timeStr = hourly.time[i];
    const hourDate = new Date(timeStr);
    const hourNum = hourDate.getHours();
    const formattedHour = `${hourNum < 10 ? '0' : ''}${hourNum}:00`;
    
    const isCurrentHour = (i === startIndex);
    const temp = formatTemp(hourly.temperature_2m[i]);
    const code = hourly.weather_code[i];
    const isHourDay = hourly.is_day[i] === 1;
    const precip = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;
    
    const wInfo = WMO_CODES[code] || { icon: 'clear', title: 'Ochiq' };

    const card = document.createElement('div');
    card.className = `hour-card ${isCurrentHour ? 'active-hour' : ''}`;
    card.innerHTML = `
      <span class="hour-time">${formattedHour}</span>
      ${isCurrentHour ? '<span class="hour-badge-now">Hozir</span>' : ''}
      <div class="hour-icon-box" title="${wInfo.title}">
        ${getWeatherIconSvg(wInfo.icon, isHourDay)}
      </div>
      <span class="hour-temp">${temp}°</span>
      <div class="hour-precip" title="Yog'in ehtimoli">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
        </svg>
        <span>${precip}%</span>
      </div>
    `;

    container.appendChild(card);
  }
}

// 6 ta Kengaytirilgan Tafsilotlar
function renderDetailedMetrics(current, daily) {
  // 1. Shamol
  const speed = Math.round(current.wind_speed_10m);
  const deg = current.wind_direction_10m || 0;
  document.getElementById('windSpeedVal').textContent = speed;
  document.getElementById('compassPointer').style.transform = `rotate(${deg}deg)`;
  document.getElementById('windDirectionLabel').textContent = getWindDirection(deg);
  document.getElementById('windDirectionDeg').textContent = `(${deg}°)`;
  
  let windText = 'Yengil shabada';
  if (speed > 30) windText = 'Kuchli xavfli shamol!';
  else if (speed > 15) windText = 'O‘rtacha esayotgan shamol';
  else if (speed > 5) windText = 'Yoqimli mayin shabada';
  else windText = 'Deyarli shamolsiz sokin havo';
  document.getElementById('windComfortText').textContent = windText;

  // 2. Namlik
  const hum = current.relative_humidity_2m;
  document.getElementById('humidityVal').textContent = hum;
  document.getElementById('humidityBar').style.width = `${hum}%`;
  
  let humDesc = "Me'yorda va qulay";
  if (hum < 30) humDesc = 'Quruq havo (namlash tavsiya etiladi)';
  else if (hum > 75) humDesc = 'Yuqori namlik (bug‘lanish past)';
  document.getElementById('humidityStatusText').textContent = humDesc;

  // 3. UV Indeks
  const uv = daily && daily.uv_index_max ? Math.round(daily.uv_index_max[0]) : 0;
  document.getElementById('uvIndexVal').textContent = uv;
  const uvLabel = getUvLabel(uv);
  document.getElementById('uvIndexBadge').textContent = uvLabel;
  const uvPercent = Math.min((uv / 11) * 100, 100);
  document.getElementById('uvGaugeIndicator').style.left = `${uvPercent}%`;
  
  let uvAdvice = 'Quyoshdan himoyalanish shart emas';
  if (uv >= 8) uvAdvice = 'Kunning o‘rtasida soyada qoling!';
  else if (uv >= 6) uvAdvice = 'Quyosh ko‘zoynagi va krem tavsiya etiladi';
  else if (uv >= 3) uvAdvice = 'Biroz quyosh faolligi bor';
  document.getElementById('uvAdviceText').textContent = uvAdvice;

  // 4. His etilishi
  document.getElementById('feelsLikeDetail').textContent = formatTemp(current.apparent_temperature);
  document.querySelector('.unit-symbol').textContent = `°${state.unit.toUpperCase()}`;
  const diff = current.apparent_temperature - current.temperature_2m;
  let feelsDesc = 'Haqiqiy harorat bilan bir xil seziladi';
  if (diff < -2) feelsDesc = 'Shamol sababli sovuqroq sezilmoqda';
  else if (diff > 2) feelsDesc = 'Namlik sababli iliqroq sezilmoqda';
  document.getElementById('feelsLikeDesc').textContent = feelsDesc;

  // 5. Bosim
  const pressure = Math.round(current.surface_pressure);
  document.getElementById('pressureVal').textContent = pressure;
  const mmRtSt = Math.round(pressure * 0.750062);
  document.getElementById('pressureMmVal').textContent = `≈ ${mmRtSt} mm simob ustuni`;
  let pressStatus = 'Normal atmosfera bosimi';
  if (pressure < 1000) pressStatus = 'Past bosim (yomg‘ir ehtimoli yuqori)';
  else if (pressure > 1025) pressStatus = 'Yuqori antitsiklonik bosim';
  document.getElementById('pressureStatus').textContent = pressStatus;

  // 6. Quyosh Harakati
  if (daily && daily.sunrise && daily.sunset) {
    const sunriseDate = new Date(daily.sunrise[0]);
    const sunsetDate = new Date(daily.sunset[0]);

    const srHours = sunriseDate.getHours().toString().padStart(2, '0');
    const srMins = sunriseDate.getMinutes().toString().padStart(2, '0');
    const ssHours = sunsetDate.getHours().toString().padStart(2, '0');
    const ssMins = sunsetDate.getMinutes().toString().padStart(2, '0');

    document.getElementById('sunriseTime').textContent = `${srHours}:${srMins}`;
    document.getElementById('sunsetTime').textContent = `${ssHours}:${ssMins}`;

    // Kun uzunligini hisoblash
    const diffMs = sunsetDate - sunriseDate;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    document.getElementById('dayLengthText').textContent = `Kun uzunligi: ${diffHours} soat ${diffMins} daqiqa`;
  }
}

function getUvLabel(uv) {
  if (uv <= 2) return 'Past';
  if (uv <= 5) return 'O‘rtacha';
  if (uv <= 7) return 'Yuqori';
  if (uv <= 10) return 'Juda yuqori';
  return 'Ekstremal';
}

// 7 Kunlik Prognoz
function renderWeeklyForecast(daily) {
  const container = document.getElementById('weeklyList');
  container.innerHTML = '';

  if (!daily || !daily.time) return;

  const count = Math.min(daily.time.length, 7);
  for (let i = 0; i < count; i++) {
    const date = new Date(daily.time[i]);
    const isToday = (i === 0);
    const dayName = isToday ? 'Bugun' : getUzbekDayName(date);
    const dateStr = `${date.getDate()}-${getUzbekMonthName(date.getMonth())}`;
    
    const code = daily.weather_code[i];
    const wInfo = WMO_CODES[code] || { icon: 'clear', title: 'Ochiq' };
    const maxTemp = formatTemp(daily.temperature_2m_max[i]);
    const minTemp = formatTemp(daily.temperature_2m_min[i]);
    const precip = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0;

    const row = document.createElement('div');
    row.className = 'weekly-item';
    row.innerHTML = `
      <div class="weekly-day-col">
        <span class="weekly-day-name">${dayName}</span>
        <span class="weekly-date-str">${dateStr}</span>
      </div>
      <div class="weekly-icon-col" title="${wInfo.title}">
        ${getWeatherIconSvg(wInfo.icon, true)}
      </div>
      <div class="weekly-condition-col">
        <span>${wInfo.title}</span>
        ${precip > 15 ? `<small style="color: #38bdf8; margin-left: 6px;">💧 ${precip}%</small>` : ''}
      </div>
      <div class="weekly-temp-col">
        <span class="weekly-min-temp">${minTemp}°</span>
        <div class="weekly-bar-wrapper">
          <div class="weekly-bar-fill" style="width: 100%;"></div>
        </div>
        <span class="weekly-max-temp">${maxTemp}°</span>
      </div>
    `;

    container.appendChild(row);
  }
}

// ==========================================
// 7. JONLI SOAT VA SANA
// ==========================================
function updateLiveDate() {
  const now = new Date();
  const dateStr = `Bugun, ${now.getDate()}-${getUzbekMonthName(now.getMonth())}`;
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const clockStr = `${hours}:${minutes}`;

  const dateEl = document.getElementById('currentDateStr');
  const clockEl = document.getElementById('liveClockStr');
  if (dateEl) dateEl.textContent = dateStr;
  if (clockEl) clockEl.textContent = clockStr;
}

function startLiveClock() {
  if (state.liveClockInterval) clearInterval(state.liveClockInterval);
  state.liveClockInterval = setInterval(updateLiveDate, 1000);
}

// ==========================================
// 8. SHAHARNI YUKLASH TIZIMI
// ==========================================
async function loadCityWeather(cityObj, sourceLabel = 'Tanlangan shahar') {
  showLoader(true);
  hideError();

  try {
    const data = await fetchWeather(cityObj.latitude, cityObj.longitude);
    state.weatherData = data;
    state.currentCity = { ...cityObj };

    document.getElementById('locationSourceText').textContent = sourceLabel;
    renderUI();
    updateQuickChipsActiveState(cityObj.name);

  } catch (err) {
    console.error('Ob-havoni yuklashda xatolik:', err);
    showError('Ob-havo ma‘lumotlarini olib bo‘lmadi', 'Internet aloqasini tekshiring yoki boshqa shaharni tanlab ko‘ring.');
  } finally {
    showLoader(false);
  }
}

function showLoader(isLoading) {
  const loader = document.getElementById('loaderState');
  const dashboard = document.getElementById('dashboard');
  if (loader && dashboard) {
    loader.style.display = isLoading ? 'flex' : 'none';
    dashboard.style.opacity = isLoading ? '0.4' : '1';
  }
}

function showError(title, message) {
  const banner = document.getElementById('errorBanner');
  if (banner) {
    document.getElementById('errorTitle').textContent = title;
    document.getElementById('errorMessage').textContent = message;
    banner.style.display = 'flex';
  }
}

function hideError() {
  const banner = document.getElementById('errorBanner');
  if (banner) banner.style.display = 'none';
}

// ==========================================
// 9. GEOLOKATSIYA (MENING JOYLASHUVIM)
// ==========================================
async function detectUserLocation() {
  const geoBtn = document.getElementById('geoBtn');
  if (!navigator.geolocation) {
    alert('Kechirasiz, brauzeringiz geolokatsiyani qo‘llab-quvvatlamaydi.');
    return;
  }

  geoBtn.classList.add('loading');
  const originalText = geoBtn.querySelector('.geo-btn-text').textContent;
  geoBtn.querySelector('.geo-btn-text').textContent = 'Aniqlanmoqda...';

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      
      try {
        const place = await reverseGeocode(lat, lon);
        await loadCityWeather({
          name: place.name,
          region: place.region,
          country: place.country,
          latitude: lat,
          longitude: lon
        }, '📍 Sizning joylashuvingiz');
      } catch (e) {
        await loadCityWeather({
          name: 'Mening Joylashuvim',
          region: 'Aniq koordinata',
          country: 'O‘zbekiston',
          latitude: lat,
          longitude: lon
        }, '📍 Sizning joylashuvingiz');
      } finally {
        geoBtn.classList.remove('loading');
        geoBtn.querySelector('.geo-btn-text').textContent = originalText;
      }
    },
    (err) => {
      geoBtn.classList.remove('loading');
      geoBtn.querySelector('.geo-btn-text').textContent = originalText;
      
      let msg = 'Joylashuvni aniqlab bo‘lmadi.';
      if (err.code === 1) {
        msg = 'Joylashuvga ruxsat berilmadi. Iltimos, brauzer sozlamalarida ruxsat bering.';
      } else if (err.code === 2) {
        msg = 'Joylashuv tarmog‘i mavjud emas.';
      }
      alert(msg);
    },
    { timeout: 10000, enableHighAccuracy: true }
  );
}

// ==========================================
// 10. QIDIRUV VA AUTOCOMPLETE
// ==========================================
function initSearch() {
  const input = document.getElementById('searchInput');
  const dropdown = document.getElementById('searchDropdown');
  const clearBtn = document.getElementById('clearSearchBtn');

  input.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    clearBtn.style.display = val.length > 0 ? 'flex' : 'none';

    clearTimeout(state.debounceTimeout);
    if (val.length < 2) {
      dropdown.style.display = 'none';
      dropdown.innerHTML = '';
      return;
    }

    state.debounceTimeout = setTimeout(async () => {
      const results = await searchCities(val);
      renderSearchDropdown(results);
    }, 300);
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.style.display = 'none';
    dropdown.style.display = 'none';
    input.focus();
  });

  // Tashqariga bosganda dropdownni yopish
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-section')) {
      dropdown.style.display = 'none';
    }
  });

  // Enter bosilganda
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const firstItem = dropdown.querySelector('.search-item');
      if (firstItem) {
        firstItem.click();
      }
    }
  });
}

function renderSearchDropdown(cities) {
  const dropdown = document.getElementById('searchDropdown');
  dropdown.innerHTML = '';

  if (!cities || cities.length === 0) {
    dropdown.innerHTML = `<div class="search-dropdown-empty">Afsuski, shahar topilmadi. Qaytadan tekshiring.</div>`;
    dropdown.style.display = 'block';
    return;
  }

  cities.forEach(item => {
    const div = document.createElement('div');
    div.className = 'search-item';
    div.innerHTML = `
      <div class="search-item-left">
        <span class="search-item-name">${item.name}</span>
        <span class="search-item-admin">${item.admin1 || item.country || ''}</span>
      </div>
      <span class="search-item-country">${item.country_code || item.country || ''}</span>
    `;

    div.addEventListener('click', () => {
      document.getElementById('searchInput').value = item.name;
      dropdown.style.display = 'none';
      loadCityWeather({
        name: item.name,
        region: item.admin1 || item.name,
        country: item.country || 'Dunyo',
        latitude: item.latitude,
        longitude: item.longitude
      }, 'Qidiruv natijasi');
    });

    dropdown.appendChild(div);
  });

  dropdown.style.display = 'block';
}

// ==========================================
// 11. TEZKOR VILOYATLAR (CHIPS)
// ==========================================
function initQuickChips() {
  const chips = document.querySelectorAll('.city-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const name = chip.getAttribute('data-city');
      const lat = parseFloat(chip.getAttribute('data-lat'));
      const lon = parseFloat(chip.getAttribute('data-lon'));

      loadCityWeather({
        name: name,
        region: `${name} Viloyati`,
        country: 'O‘zbekiston',
        latitude: lat,
        longitude: lon
      }, 'Tezkor viloyat');
    });
  });
}

function updateQuickChipsActiveState(cityName) {
  const chips = document.querySelectorAll('.city-chip');
  chips.forEach(c => {
    if (c.getAttribute('data-city').toLowerCase() === cityName.toLowerCase()) {
      c.classList.add('active');
    } else {
      c.classList.remove('active');
    }
  });
}

// ==========================================
// 12. SEVIMLILAR TIZIMI (FAVORITES)
// ==========================================
function loadFavoritesFromStorage() {
  try {
    const raw = localStorage.getItem('obhavo_favorites');
    state.favorites = raw ? JSON.parse(raw) : [];
  } catch (e) {
    state.favorites = [];
  }
  updateFavoritesBadge();
}

function saveFavoritesToStorage() {
  try {
    localStorage.setItem('obhavo_favorites', JSON.stringify(state.favorites));
  } catch (e) {
    console.error('Storage xatoligi:', e);
  }
  updateFavoritesBadge();
}

function updateFavoritesBadge() {
  const badge = document.getElementById('favCountBadge');
  if (badge) {
    if (state.favorites.length > 0) {
      badge.textContent = state.favorites.length;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }
}

function isCurrentCityFavorited() {
  return state.favorites.some(f => 
    Math.abs(f.latitude - state.currentCity.latitude) < 0.05 &&
    Math.abs(f.longitude - state.currentCity.longitude) < 0.05
  );
}

function updateFavoriteButtonState() {
  const btn = document.getElementById('saveCityBtn');
  if (!btn) return;
  if (isCurrentCityFavorited()) {
    btn.classList.add('saved');
    btn.title = 'Sevimlilardan o‘chirish';
  } else {
    btn.classList.remove('saved');
    btn.title = 'Sevimlilarga saqlash';
  }
}

function toggleFavoriteCity() {
  const isFav = isCurrentCityFavorited();
  if (isFav) {
    state.favorites = state.favorites.filter(f => 
      !(Math.abs(f.latitude - state.currentCity.latitude) < 0.05 &&
        Math.abs(f.longitude - state.currentCity.longitude) < 0.05)
    );
  } else {
    const curTemp = state.weatherData ? formatTemp(state.weatherData.current.temperature_2m) : '--';
    state.favorites.push({
      name: state.currentCity.name,
      region: state.currentCity.region,
      country: state.currentCity.country,
      latitude: state.currentCity.latitude,
      longitude: state.currentCity.longitude,
      lastTemp: curTemp
    });
  }
  saveFavoritesToStorage();
  updateFavoriteButtonState();
  renderFavoritesList();
}

function renderFavoritesList() {
  const listEl = document.getElementById('favoritesList');
  listEl.innerHTML = '';

  if (state.favorites.length === 0) {
    listEl.innerHTML = `<p class="empty-fav-msg">Hozircha saqlangan shaharlar yo'q. Biror shaharni saqlash uchun karta ustidagi yurakcha tugmasini bosing.</p>`;
    return;
  }

  state.favorites.forEach((fav, index) => {
    const item = document.createElement('div');
    item.className = 'fav-item';
    item.innerHTML = `
      <div class="fav-item-info">
        <span class="fav-item-city">${fav.name}</span>
        <span class="fav-item-region">${fav.region || fav.country}</span>
      </div>
      <div class="fav-item-actions">
        <span class="fav-item-temp">${fav.lastTemp || ''}°</span>
        <button class="remove-fav-btn" title="O‘chirish" data-index="${index}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `;

    // Tanlash
    item.addEventListener('click', (e) => {
      if (e.target.closest('.remove-fav-btn')) return;
      loadCityWeather(fav, 'Saqlangan shahar');
      toggleFavoritesDrawer(false);
    });

    // O'chirish
    const delBtn = item.querySelector('.remove-fav-btn');
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.favorites.splice(index, 1);
      saveFavoritesToStorage();
      updateFavoriteButtonState();
      renderFavoritesList();
    });

    listEl.appendChild(item);
  });
}

function toggleFavoritesDrawer(open) {
  const drawer = document.getElementById('favoritesDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  if (open) {
    renderFavoritesList();
    drawer.classList.add('open');
    backdrop.classList.add('open');
  } else {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
  }
}

// ==========================================
// 13. HARORAT BIRLIGINI ALMASHTIRISH (°C / °F)
// ==========================================
function initUnitToggle() {
  const toggle = document.getElementById('unitToggle');
  const btns = toggle.querySelectorAll('.unit-btn');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const unit = btn.getAttribute('data-unit');
      if (unit === state.unit) return;

      state.unit = unit;
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (state.weatherData) {
        renderUI();
      }
    });
  });
}

// ==========================================
// 14. HOURLY SKROLL TUGMALARI
// ==========================================
function initHourlyScrollButtons() {
  const wrapper = document.getElementById('hourlyCardsWrapper');
  const leftBtn = document.getElementById('hourlyScrollLeft');
  const rightBtn = document.getElementById('hourlyScrollRight');

  if (leftBtn && wrapper) {
    leftBtn.addEventListener('click', () => {
      wrapper.scrollBy({ left: -260, behavior: 'smooth' });
    });
  }

  if (rightBtn && wrapper) {
    rightBtn.addEventListener('click', () => {
      wrapper.scrollBy({ left: 260, behavior: 'smooth' });
    });
  }
}

// ==========================================
// 15. DASTURNI BOSHLASH (INIT)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  startLiveClock();
  initSearch();
  initQuickChips();
  initUnitToggle();
  initHourlyScrollButtons();
  loadFavoritesFromStorage();

  // Geolocation tugmasi
  const geoBtn = document.getElementById('geoBtn');
  if (geoBtn) {
    geoBtn.addEventListener('click', detectUserLocation);
  }

  // Sevimlilar tugmasi va drawer
  const favBtn = document.getElementById('favoritesToggleBtn');
  const closeDrawer = document.getElementById('closeDrawerBtn');
  const backdrop = document.getElementById('drawerBackdrop');
  const saveCityBtn = document.getElementById('saveCityBtn');

  if (favBtn) favBtn.addEventListener('click', () => toggleFavoritesDrawer(true));
  if (closeDrawer) closeDrawer.addEventListener('click', () => toggleFavoritesDrawer(false));
  if (backdrop) backdrop.addEventListener('click', () => toggleFavoritesDrawer(false));
  if (saveCityBtn) saveCityBtn.addEventListener('click', toggleFavoriteCity);

  // Xatolikda qayta urinish tugmasi
  const retryBtn = document.getElementById('errorRetryBtn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => loadCityWeather(state.currentCity));
  }

  // Boshlang'ich shahar: Toshkent
  loadCityWeather(state.currentCity, 'Standart joylashuv');
});
