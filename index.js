import'dotenv/config';
import { Telegraf } from'telegraf';
import fetch from 'node-fetch';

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
    let alert ="";
   if (result.weather.includes('rain') || result.weather.includes('shower')) {
      alert += '⚠ Rain Alert: Rain expected! Take an umbrella!\n';
    }
    if (result.weather.includes('thunderstorm') || result.weather.includes('storm')) {
      alert += '🚨 Thunderstorm Alert: Thunderstorm warning! Stay indoors!\n';
    }
    if (result.temp > 35) {
      alert += '🌞 Hot Weather Alert: Hot weather! Stay hydrated and avoid heat exposure!\n';
    }
    if (result.temp < 10) {
      alert += '❄ Cold Weather Alert: Cold weather! Wear warm clothes!\n';
    }
   result.alert=alert || "No alerts at the moment";
  // console.log(result);
    return result;
  } catch (err) {
    console.log(err.message);
    return { error: err.message };
  }
}

bot.start((ctx) => ctx.reply('Hi! /weather city_name likh ke weather check karo (e.g., /weather Delhi).'));

bot.command('weather', async (ctx) => {
  const args = ctx.message.text.split(' ').slice(1).join(' ');
  if (!args) {
    return ctx.reply('Please provide a city name, e.g., /weather Mumbai');
  }

  const weatherData = await getWeatherInfo(args);
  if (weatherData.error) {
    return ctx.reply(`${weatherData.error}`);
  }
  // Use raw alert with preserved HTML formatting
  const formattedAlert = weatherData.alert !== 'No alerts at the moment.' 
    ? weatherData.alert 
    : 'No alerts at the moment.';

  ctx.reply(`${formattedAlert} in ${weatherData.city}:
Temperature: ${weatherData.temp}°C
Min Temp: ${weatherData.tempMin}°C
Max Temp: ${weatherData.tempMax}°C
Humidity: ${weatherData.humidity}%
Feels Like: ${weatherData.feelsLike}°C
Condition: ${weatherData.weather}`);
});

bot.launch();

console.log('Weather bot running...', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
