// Справочники локаций, геокодирование и курсы валют для VitaLife
(() => {
  const CACHE_PREFIX = "vitalife-cache-v1:";
  const FALLBACK_COUNTRIES = [
    { name: "Австралия", englishName: "Australia", code: "AU", flag: "🇦🇺", currency: "AUD", dial: "+61", capital: "Сидней", lat: -33.8688, lon: 151.2093, cities: ["Adelaide", "Brisbane", "Melbourne", "Perth", "Sydney"] },
    { name: "Австрия", englishName: "Austria", code: "AT", flag: "🇦🇹", currency: "EUR", dial: "+43", capital: "Вена", lat: 48.2082, lon: 16.3738, cities: ["Graz", "Linz", "Salzburg", "Vienna"] },
    { name: "Аргентина", englishName: "Argentina", code: "AR", flag: "🇦🇷", currency: "ARS", dial: "+54", capital: "Буэнос-Айрес", lat: -34.6037, lon: -58.3816, cities: ["Buenos Aires", "Cordoba", "Mendoza", "Rosario"] },
    { name: "Беларусь", englishName: "Belarus", code: "BY", flag: "🇧🇾", currency: "BYN", dial: "+375", capital: "Минск", lat: 53.9, lon: 27.5667, cities: ["Brest", "Gomel", "Grodno", "Minsk"] },
    { name: "Бразилия", englishName: "Brazil", code: "BR", flag: "🇧🇷", currency: "BRL", dial: "+55", capital: "Сан-Паулу", lat: -23.5505, lon: -46.6333, cities: ["Brasilia", "Rio de Janeiro", "Salvador", "Sao Paulo"] },
    { name: "Великобритания", englishName: "United Kingdom", code: "GB", flag: "🇬🇧", currency: "GBP", dial: "+44", capital: "Лондон", lat: 51.5072, lon: -0.1276, cities: ["Birmingham", "Bristol", "Edinburgh", "Glasgow", "Leeds", "Liverpool", "London", "Manchester"] },
    { name: "Германия", englishName: "Germany", code: "DE", flag: "🇩🇪", currency: "EUR", dial: "+49", capital: "Берлин", lat: 52.52, lon: 13.405, cities: ["Berlin", "Bremen", "Cologne", "Dortmund", "Dresden", "Dusseldorf", "Frankfurt", "Hamburg", "Leipzig", "Munich", "Stuttgart"] },
    { name: "Грузия", englishName: "Georgia", code: "GE", flag: "🇬🇪", currency: "GEL", dial: "+995", capital: "Тбилиси", lat: 41.7151, lon: 44.8271, cities: ["Batumi", "Kutaisi", "Tbilisi"] },
    { name: "Египет", englishName: "Egypt", code: "EG", flag: "🇪🇬", currency: "EGP", dial: "+20", capital: "Каир", lat: 30.0444, lon: 31.2357, cities: ["Alexandria", "Cairo", "Giza", "Hurghada"] },
    { name: "Индия", englishName: "India", code: "IN", flag: "🇮🇳", currency: "INR", dial: "+91", capital: "Дели", lat: 28.6139, lon: 77.209, cities: ["Bangalore", "Delhi", "Hyderabad", "Mumbai"] },
    { name: "Испания", englishName: "Spain", code: "ES", flag: "🇪🇸", currency: "EUR", dial: "+34", capital: "Мадрид", lat: 40.4168, lon: -3.7038, cities: ["Alicante", "Barcelona", "Bilbao", "Madrid", "Malaga", "Seville", "Valencia", "Zaragoza"] },
    { name: "Италия", englishName: "Italy", code: "IT", flag: "🇮🇹", currency: "EUR", dial: "+39", capital: "Рим", lat: 41.9028, lon: 12.4964, cities: ["Milan", "Naples", "Rome", "Turin"] },
    { name: "Казахстан", englishName: "Kazakhstan", code: "KZ", flag: "🇰🇿", currency: "KZT", dial: "+7", capital: "Алматы", lat: 43.2389, lon: 76.8897, cities: ["Aktobe", "Almaty", "Astana", "Atyrau", "Karaganda", "Pavlodar", "Shymkent", "Taraz", "Oskemen"] },
    { name: "Канада", englishName: "Canada", code: "CA", flag: "🇨🇦", currency: "CAD", dial: "+1", capital: "Торонто", lat: 43.6532, lon: -79.3832, cities: ["Montreal", "Ottawa", "Toronto", "Vancouver"] },
    { name: "Китай", englishName: "China", code: "CN", flag: "🇨🇳", currency: "CNY", dial: "+86", capital: "Пекин", lat: 39.9042, lon: 116.4074, cities: ["Beijing", "Chengdu", "Chongqing", "Guangzhou", "Hangzhou", "Nanjing", "Shanghai", "Shenzhen", "Tianjin", "Wuhan"] },
    { name: "Мексика", englishName: "Mexico", code: "MX", flag: "🇲🇽", currency: "MXN", dial: "+52", capital: "Мехико", lat: 19.4326, lon: -99.1332, cities: ["Cancun", "Guadalajara", "Mexico City", "Monterrey"] },
    { name: "ОАЭ", englishName: "United Arab Emirates", code: "AE", flag: "🇦🇪", currency: "AED", dial: "+971", capital: "Дубай", lat: 25.2048, lon: 55.2708, cities: ["Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah"] },
    { name: "Россия", englishName: "Russia", code: "RU", flag: "🇷🇺", currency: "RUB", dial: "+7", capital: "Москва", lat: 55.7558, lon: 37.6173, cities: ["Chelyabinsk", "Kazan", "Krasnoyarsk", "Moscow", "Nizhny Novgorod", "Novosibirsk", "Omsk", "Rostov-on-Don", "Saint Petersburg", "Samara", "Ufa", "Yekaterinburg"] },
    { name: "США", englishName: "United States", code: "US", flag: "🇺🇸", currency: "USD", dial: "+1", capital: "Нью-Йорк", lat: 40.7128, lon: -74.006, cities: ["Austin", "Chicago", "Dallas", "Houston", "Jacksonville", "Los Angeles", "Miami", "New York", "Philadelphia", "Phoenix", "San Antonio", "San Diego", "San Jose"] },
    { name: "Турция", englishName: "Turkey", code: "TR", flag: "🇹🇷", currency: "TRY", dial: "+90", capital: "Стамбул", lat: 41.0082, lon: 28.9784, cities: ["Adana", "Ankara", "Antalya", "Bursa", "Gaziantep", "Istanbul", "Izmir", "Konya", "Mersin"] },
    { name: "Узбекистан", englishName: "Uzbekistan", code: "UZ", flag: "🇺🇿", currency: "UZS", dial: "+998", capital: "Ташкент", lat: 41.2995, lon: 69.2401, cities: ["Andijan", "Bukhara", "Fergana", "Namangan", "Nukus", "Samarkand", "Tashkent", "Termez", "Urgench"] },
    { name: "Франция", englishName: "France", code: "FR", flag: "🇫🇷", currency: "EUR", dial: "+33", capital: "Париж", lat: 48.8566, lon: 2.3522, cities: ["Bordeaux", "Lille", "Lyon", "Marseille", "Montpellier", "Nantes", "Nice", "Paris", "Strasbourg", "Toulouse"] },
    { name: "ЮАР", englishName: "South Africa", code: "ZA", flag: "🇿🇦", currency: "ZAR", dial: "+27", capital: "Йоханнесбург", lat: -26.2041, lon: 28.0473, cities: ["Cape Town", "Durban", "Johannesburg"] },
    { name: "Япония", englishName: "Japan", code: "JP", flag: "🇯🇵", currency: "JPY", dial: "+81", capital: "Токио", lat: 35.6762, lon: 139.6503, cities: ["Kyoto", "Osaka", "Tokyo", "Yokohama"] },
  ];

  const LEGACY_CITY_NAMES = {
    "Сидней": "Sydney", "Мельбурн": "Melbourne", "Брисбен": "Brisbane", "Перт": "Perth", "Аделаида": "Adelaide",
    "Вена": "Vienna", "Грац": "Graz", "Линц": "Linz", "Зальцбург": "Salzburg",
    "Буэнос-Айрес": "Buenos Aires", "Кордова": "Cordoba", "Росарио": "Rosario", "Мендоса": "Mendoza",
    "Минск": "Minsk", "Гомель": "Gomel", "Гродно": "Grodno", "Брест": "Brest",
    "Сан-Паулу": "Sao Paulo", "Рио-де-Жанейро": "Rio de Janeiro", "Бразилиа": "Brasilia", "Салвадор": "Salvador",
    "Лондон": "London", "Манчестер": "Manchester", "Бирмингем": "Birmingham", "Эдинбург": "Edinburgh",
    "Берлин": "Berlin", "Гамбург": "Hamburg", "Мюнхен": "Munich", "Кёльн": "Cologne", "Франкфурт": "Frankfurt",
    "Тбилиси": "Tbilisi", "Батуми": "Batumi", "Кутаиси": "Kutaisi",
    "Каир": "Cairo", "Александрия": "Alexandria", "Гиза": "Giza", "Хургада": "Hurghada",
    "Дели": "Delhi", "Мумбаи": "Mumbai", "Бангалор": "Bangalore", "Хайдарабад": "Hyderabad",
    "Мадрид": "Madrid", "Барселона": "Barcelona", "Валенсия": "Valencia", "Севилья": "Seville",
    "Рим": "Rome", "Милан": "Milan", "Неаполь": "Naples", "Турин": "Turin",
    "Алматы": "Almaty", "Астана": "Astana", "Шымкент": "Shymkent", "Караганда": "Karaganda",
    "Торонто": "Toronto", "Монреаль": "Montreal", "Ванкувер": "Vancouver", "Оттава": "Ottawa",
    "Пекин": "Beijing", "Шанхай": "Shanghai", "Гуанчжоу": "Guangzhou", "Шэньчжэнь": "Shenzhen",
    "Мехико": "Mexico City", "Гвадалахара": "Guadalajara", "Монтеррей": "Monterrey", "Канкун": "Cancun",
    "Дубай": "Dubai", "Абу-Даби": "Abu Dhabi", "Шарджа": "Sharjah",
    "Москва": "Moscow", "Санкт-Петербург": "Saint Petersburg", "Казань": "Kazan", "Новосибирск": "Novosibirsk", "Екатеринбург": "Yekaterinburg",
    "Нью-Йорк": "New York", "Лос-Анджелес": "Los Angeles", "Чикаго": "Chicago", "Майами": "Miami",
    "Стамбул": "Istanbul", "Анкара": "Ankara", "Измир": "Izmir", "Анталья": "Antalya",
    "Париж": "Paris", "Лион": "Lyon", "Марсель": "Marseille", "Тулуза": "Toulouse",
    "Йоханнесбург": "Johannesburg", "Кейптаун": "Cape Town", "Дурбан": "Durban",
    "Токио": "Tokyo", "Осака": "Osaka", "Киото": "Kyoto", "Йокогама": "Yokohama",
  };
  const normalizeCity = (city) => LEGACY_CITY_NAMES[city] || city;

  const FALLBACK_RATES = {
    AED: 3.67, ARS: 1000, AUD: 1.52, BRL: 5.7, BYN: 3.25, CAD: 1.38, CNY: 7.25, EGP: 49,
    EUR: 0.92, GBP: 0.79, GEL: 2.7, INR: 83, JPY: 150, KZT: 500, MXN: 17, RUB: 90, TRY: 33, ZAR: 18.5,
  };
  const readCache = (key) => {
    try {
      const item = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${key}`) || "null");
      return item && item.expiresAt > Date.now() ? item.value : null;
    } catch {
      return null;
    }
  };
  const writeCache = (key, value, maxAge) => {
    try {
      localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({ value, expiresAt: Date.now() + maxAge }));
    } catch {
      // Хранилище может быть недоступно в приватном режиме — сетевой режим продолжит работать.
    }
  };
  const requestJson = async (url, options = {}) => {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Сервис данных ответил: ${response.status}`);
    return response.json();
  };
  const namesMatch = (left, right) => left.trim().toLocaleLowerCase() === right.trim().toLocaleLowerCase();

  async function loadCountries() {
    const cached = readCache("countries");
    if (cached) return { countries: cached, offline: false };
    try {
      const result = await Promise.allSettled([
        requestJson("https://countriesnow.space/api/v0.1/countries/flag/unicode"),
        requestJson("https://country.io/currency.json"),
        requestJson("https://country.io/phone.json"),
        requestJson("https://countriesnow.space/api/v0.1/countries/positions"),
      ]);
      const countriesResult = result[0].status === "fulfilled" && result[0].value.error === false
        ? result[0].value.data
        : null;
      if (!Array.isArray(countriesResult) || !countriesResult.length) throw new Error("Список стран недоступен.");
      const currencies = result[1].status === "fulfilled" ? result[1].value : {};
      const callingCodes = result[2].status === "fulfilled" ? result[2].value : {};
      const positionsResult = result[3].status === "fulfilled" && result[3].value.error === false
        ? result[3].value.data
        : [];
      const positions = Array.isArray(positionsResult) ? positionsResult : [];
      const displayNames = typeof Intl.DisplayNames === "function"
        ? new Intl.DisplayNames(["ru"], { type: "region" })
        : null;
      const seenCodes = new Set();
      const normalized = countriesResult.map((item) => {
        const englishName = item.country || item.name?.common || item.name;
        const code = item.code || item.iso2 || "";
        const position = positions.find((entry) => entry.iso2 === code);
        const knownCountry = FALLBACK_COUNTRIES.find((entry) => entry.code === code);
        const localizedName = code && displayNames ? displayNames.of(code) : null;
        return {
          name: knownCountry?.name || localizedName || englishName,
          englishName,
          code,
          flag: item.flag || item.unicodeFlag || "🌍",
          currency: currencies[code] || knownCountry?.currency || "USD",
          dial: callingCodes[code] ? `+${callingCodes[code]}` : knownCountry?.dial || "+1",
          capital: knownCountry?.capital || "",
          lat: knownCountry?.lat ?? Number(position?.lat),
          lon: knownCountry?.lon ?? Number(position?.long),
        };
      }).filter((country) => {
        if (!country.name || !country.englishName || (country.code && seenCodes.has(country.code))) return false;
        if (country.code) seenCodes.add(country.code);
        return true;
      });
      normalized.sort((a, b) => a.name.localeCompare(b.name, "ru"));
      writeCache("countries", normalized, 30 * 24 * 60 * 60 * 1000);
      return { countries: normalized, offline: false };
    } catch (error) {
      console.warn("Не удалось загрузить список стран, используется резервный список.", error);
      return { countries: FALLBACK_COUNTRIES, offline: true };
    }
  }

  async function loadCities(country) {
    const cacheKey = `cities:${country.englishName.toLocaleLowerCase()}`;
    const cached = readCache(cacheKey);
    if (Array.isArray(cached) && cached.length) return { cities: cached, offline: false };
    try {
      const payload = await requestJson("https://countriesnow.space/api/v0.1/countries/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: country.englishName }),
      });
      if (payload.error || !Array.isArray(payload.data) || !payload.data.length) throw new Error("Города страны недоступны.");
      const cities = [...new Set(payload.data
        .filter((city) => typeof city === "string" && city.trim())
        .map((city) => city.trim()))]
        .sort((a, b) => a.localeCompare(b, "ru"));
      if (!cities.length) throw new Error("Список городов пуст.");
      writeCache(cacheKey, cities, 14 * 24 * 60 * 60 * 1000);
      return { cities, offline: false };
    } catch (error) {
      console.warn(`Не удалось загрузить города страны «${country.name}».`, error);
      const fallbackCountry = FALLBACK_COUNTRIES.find((item) => item.code === country.code || namesMatch(item.englishName, country.englishName));
      if (fallbackCountry) {
        const cities = [...fallbackCountry.cities].sort((left, right) => left.localeCompare(right, "ru"));
        return { cities, offline: true };
      }
      return { cities: [], offline: true };
    }
  }

  let geocodeQueue = Promise.resolve();
  let lastGeocodeAt = 0;
  const pendingGeocodes = new Map();
  const waitForGeocodeSlot = async () => {
    const delay = Math.max(0, 1100 - (Date.now() - lastGeocodeAt));
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    lastGeocodeAt = Date.now();
  };
  async function geocodeCity(city, country) {
    const cacheKey = `geocode:${country.code}:${city.trim().toLocaleLowerCase()}`;
    const cached = readCache(cacheKey);
    if (cached) return cached;
    if (pendingGeocodes.has(cacheKey)) return pendingGeocodes.get(cacheKey);
    const task = geocodeQueue.then(async () => {
      await waitForGeocodeSlot();
      const params = new URLSearchParams({ city, country: country.englishName, format: "jsonv2", limit: "1", addressdetails: "1", email: "hello@vitalife.global" });
      const result = await requestJson(`https://nominatim.openstreetmap.org/search?${params}`);
      if (!Array.isArray(result) || !result.length) return null;
      const coordinates = { lat: Number(result[0].lat), lon: Number(result[0].lon), displayName: result[0].display_name };
      if (!Number.isFinite(coordinates.lat) || !Number.isFinite(coordinates.lon)) return null;
      writeCache(cacheKey, coordinates, 30 * 24 * 60 * 60 * 1000);
      return coordinates;
    });
    geocodeQueue = task.catch(() => undefined);
    pendingGeocodes.set(cacheKey, task);
    try {
      return await task;
    } finally {
      pendingGeocodes.delete(cacheKey);
    }
  }
  async function reverseGeocode(lat, lon) {
    const cacheKey = `reverse:${lat.toFixed(2)}:${lon.toFixed(2)}`;
    const cached = readCache(cacheKey);
    if (cached) return cached;
    const task = geocodeQueue.then(async () => {
      await waitForGeocodeSlot();
      const params = new URLSearchParams({ lat: String(lat), lon: String(lon), format: "jsonv2", addressdetails: "1", "accept-language": "en", email: "hello@vitalife.global" });
      const result = await requestJson(`https://nominatim.openstreetmap.org/reverse?${params}`);
      const address = result.address || {};
      const country = address.country || "";
      const city = address.city || address.town || address.village || address.municipality || address.county || "";
      if (!country || !city) throw new Error("Не получилось определить город по координатам.");
      const location = { country, city, lat, lon };
      writeCache(cacheKey, location, 30 * 24 * 60 * 60 * 1000);
      return location;
    });
    geocodeQueue = task.catch(() => undefined);
    return task;
  }

  async function loadExchangeRates() {
    const cached = readCache("exchange-rates");
    if (cached) return { rates: cached, offline: false };
    try {
      const response = await requestJson("https://open.er-api.com/v6/latest/USD");
      if (response.result !== "success" || !response.rates) throw new Error("Курсы валют недоступны.");
      writeCache("exchange-rates", response.rates, 24 * 60 * 60 * 1000);
      return { rates: response.rates, offline: false };
    } catch (error) {
      console.warn("Не удалось обновить курсы валют, используются ориентировочные значения.", error);
      return { rates: { USD: 1, ...FALLBACK_RATES }, offline: true };
    }
  }

  window.VitaGeo = { loadCountries, loadCities, geocodeCity, reverseGeocode, loadExchangeRates, namesMatch, normalizeCity };
})();
