# Weather App

A full-stack Weather Application built with Next.js, React, and Tailwind CSS. It features real-time weather tracking, a responsive UI, and persistent historical data.

## Features
- **Current Weather:** Search for real-time weather conditions in any city.
- **5-Day Forecast:** View upcoming weather patterns.
- **Search History:** Keeps a log of your weather searches.
- **Export Data:** Export your historical search data as a PDF document.

## Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm**, **yarn**, or **pnpm**

## Installation

1. Open your terminal and navigate to the project directory:
 
   cd "weather-app"
   

2. Install the required dependencies:
  
   npm install
   
   *(This will install Next.js, React, Tailwind CSS, Better-SQLite3, MongoDB driver, jsPDF, and other required packages.)*

## Environment Variables

You need to provide API keys and database connection strings to run this app. 
Create a `.env.local` file in the root of your project directory and add the following:

```env
# Get your API key from https://openweathermap.org/
OPENWEATHER_API_KEY=your_openweather_api_key_here

# Your MongoDB connection string
MONGODB_URI=your_mongodb_connection_string_here
```

## Running the Application

To start the development server, run:

```bash
npm run dev
```

Once the server starts, open [http://localhost:3000](http://localhost:3000) in your web browser to use the application.

## Database Note
This application utilizes both **MongoDB** and **SQLite** (`better-sqlite3`):
- Make sure your MongoDB instance is accessible via the URI provided in your `.env.local` file.
- SQLite creates a local database file (e.g., `weather_history.db`) for caching or local data storage depending on the environment.
