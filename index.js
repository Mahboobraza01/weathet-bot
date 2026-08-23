import 'dotenv/config';
import { Telegraf } from 'telegraf';
import fetch from 'node-fetch';

// Validate required environment variables before starting
if (!process.env.TELEGRAM_TOKEN || !process.env.WEATHER_API_KEY) {
  console.error('Missing TELEGRAM_TOKEN or WEATHER_API_KEY in .env');
  process.exit(1);
}

const bot = new Telegraf(process.env.TELEGRAM_TOKEN);
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';

async function getWeatherInfo(city) {
  const params = new URLSearchParams({
    q: city,
    appid: process.env.WEATHER_API_KEY,
    units: 'metric'
  });

  try {
    const response = await fetch(`${WEATHER_API_URL}?${params}`);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'City not found');
    }

    const jsonResponse = await response.json();
    const result = {
      city: city,
      temp: jsonResponse.main.temp,
      tempMin: jsonResponse.main.temp_min,
      tempMax: jsonResponse.main.temp_max,
      humidity: jsonResponse.main.humidity,
      feelsLike: jsonResponse.main.feels_like,
      weather: jsonResponse.weather[0].description
    };

    let alert = '';
    if (result.weather.includes('rain') || result.weather.includes('shower')) {
      alert += '⚠ Rain Alert: Rain expected! Take an umbrella!\n';
    }
    if (result.weather.includes('thunderstorm')) {
      alert += '🚨 Thunderstorm Alert: Thunderstorm warning! Stay indoors!\n';
    }
    if (result.temp > 35) {
      alert += '🌞 Hot Weather Alert: Hot weather! Stay hydrated and avoid heat exposure!\n';
    }
    if (result.temp < 10) {
      alert += '❄ Cold Weather Alert: Cold weather! Wear warm clothes!\n';
    }

    result.alert = alert || 'No alerts at the moment.';
    return result;
  } catch (err) {
    console.log(err.message);
    return { error: err.message };
  }
}

bot.start((ctx) => ctx.reply('Hi! Bas city ka naam likho, weather mil jayega (e.g., Delhi).'));

async function sendWeather(ctx, city) {
  const weatherData = await getWeatherInfo(city);
  if (weatherData.error) {
    return ctx.reply(`${weatherData.error}`);
  }

  ctx.reply(`Weather in ${weatherData.city}:
Temperature: ${weatherData.temp}°C
Min Temp: ${weatherData.tempMin}°C
Max Temp: ${weatherData.tempMax}°C
Humidity: ${weatherData.humidity}%
Feels Like: ${weatherData.feelsLike}°C
Condition: ${weatherData.weather}

${weatherData.alert}`);
}

// Keep /weather working for backward compatibility (optional)
bot.command('weather', async (ctx) => {
  const args = ctx.message.text.split(' ').slice(1).join(' ');
  if (!args) {
    return ctx.reply('Please provide a city name, e.g., /weather Mumbai');
  }
  await sendWeather(ctx, args);
});

// Handle plain text messages as city names directly
bot.on('text', async (ctx) => {
  const text = ctx.message.text.trim();

  // Ignore commands — they're already handled above
  if (text.startsWith('/')) return;

  if (!text) {
    return ctx.reply('Please send a valid city name.');
  }

  await sendWeather(ctx, text);
});

bot.launch().catch((err) => {
  console.error('Failed to launch bot:', err);
  process.exit(1);
});

// Graceful shutdown
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

console.log('Weather bot running...', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
