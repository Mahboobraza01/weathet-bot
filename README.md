# Telegram Weather Bot 🌦️

A simple Telegram bot built with Node.js and Telegraf that fetches real-time weather data for any city using the OpenWeatherMap API, and warns users about rain, thunderstorms, extreme heat, or cold.

## Features

- 🔍 Get live weather info for any city via a simple `/weather` command
- 🌡️ Displays temperature, min/max temperature, humidity, and "feels like" temperature
- ⚠️ Automatic weather alerts:
  - Rain / rain shower warning
  - Thunderstorm warning
  - Hot weather alert (temp > 35°C)
  - Cold weather alert (temp < 10°C)
- 🚨 Graceful error handling for invalid city names or API failures

## Tech Stack

- **[Node.js](https://nodejs.org/)** — runtime
- **[Telegraf](https://telegraf.js.org/)** — Telegram Bot API framework
- **[node-fetch](https://www.npmjs.com/package/node-fetch)** — HTTP client for calling the weather API
- **[OpenWeatherMap API](https://openweathermap.org/api)** — weather data source
- **[dotenv](https://www.npmjs.com/package/dotenv)** — environment variable management

## Project Structure

```
weather-bot/
├── index.js          # Main bot logic
├── .env              # Environment variables (not committed)
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

- Node.js v16 or higher
- A Telegram account
- A [Telegram Bot Token](https://core.telegram.org/bots#how-do-i-create-a-bot) (via [@BotFather](https://t.me/BotFather))
- An [OpenWeatherMap API key](https://home.openweathermap.org/api_keys) (free tier works)

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/weather-bot.git
   cd weather-bot
   ```

2. **Install dependencies**
   ```bash
   npm install dotenv telegraf node-fetch
   ```

3. **Create a `.env` file** in the project root:
   ```env
   TELEGRAM_TOKEN=your_telegram_bot_token_here
   WEATHER_API_KEY=your_openweathermap_api_key_here
   ```

4. **Run the bot**
   ```bash
   node index.js
   ```

   You should see:
   ```
   Weather bot running... <current IST timestamp>
   ```

## Usage

1. Open Telegram and search for your bot by its username.
2. Send `/start` to see the welcome message.
3. Send `/weather <city_name>` to get the current weather, e.g.:
   ```
   /weather Delhi
   /weather New York
   ```

### Example Output

```
No alerts at the moment in Delhi:
Temperature: 32°C
Min Temp: 30°C
Max Temp: 34°C
Humidity: 45%
Feels Like: 34°C
Condition: clear sky
```

If conditions are severe, an alert is prepended, e.g.:

```
⚠ Rain Alert: Rain expected! Take an umbrella!
in Mumbai:
Temperature: 27°C
...
```

## How It Works

1. User sends `/weather <city>` to the bot.
2. The bot calls the OpenWeatherMap `/data/2.5/weather` endpoint with the city name and API key.
3. The response is parsed into a simplified object (`temp`, `humidity`, `weather`, etc.).
4. The bot checks the weather description and temperature against alert conditions (rain, thunderstorm, heat, cold).
5. A formatted reply is sent back to the user with the weather details and any active alerts.

## Environment Variables

| Variable | Description |
|---|---|
| `TELEGRAM_TOKEN` | Bot token obtained from BotFather |
| `WEATHER_API_KEY` | API key from OpenWeatherMap |

## Known Limitations / Future Improvements

- No caching — every request hits the OpenWeatherMap API directly.
- No support for location-based weather (GPS coordinates) yet.
- No multi-language support for alert messages.
- No persistent logging or user analytics.
- Could add a scheduled/subscription feature to send daily weather updates automatically.

## License

This project is open source and available under the [MIT License](LICENSE).
