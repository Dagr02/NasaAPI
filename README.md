# NASA API Project

A web application that shows data from NASA: the Astronomy Picture of the Day, Mars rover photos and near earth objects.

## Project Structure

```
.
├── client/      # React / Vite Front-end
└── server/      # Express / Node Back-end
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm package manager

### Client Setup
1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. In `client/.env`, set the back-end url:
   ```bash
   VITE_BACK_END_API_URL=http://localhost:3001
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Server Setup
1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Get a NASA Api Key at `https://api.nasa.gov/`. 
4. In `server/.env`, enter your NASA API key. Don't commit it:
   ```bash
   NASA_API_KEY=your-key
   ```
   When you host the app, also set `CLIENT_ORIGIN` to the address of the client. It defaults to `http://localhost:5173`.
5. Start the server:
   ```bash
   npm start
   ```

## Local Development:
- The client application runs on `http://localhost:5173` by default
- The server runs on `http://localhost:3001` by default

## Tests
Run `npm test` in `/client` and `/server`. GitHub Actions runs both on every pull request.

## Project Details
The server calls three NASA services, so the browser never sees the API key:
- Astronomy Picture of the Day (APOD)
- Near Earth Object Web Service (NeoWs)
- NASA Image and Video Library, for the Mars rover photos. The Mars Rover Photos API used before has been retired.
