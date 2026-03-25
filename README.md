# Insta Clone

A photo sharing app like Instagram. It has two parts:

- **Backend** (`backend`) — API server built with NestJS and PostgreSQL
- **Frontend** (`frontend`) — Web app built with React and Vite

More detailed documentation and setup can be found in respective folders' Readme file.

  
What You Need

- Node.js 20 or newer
- Docker (for the database)
- npm

## Setup

### 1. Start the Database & the backend

Go to the backend folder and start backend with PostgreSQL using Docker:

```bash
cd backend
docker compose up -d --build
```

This starts a PostgreSQL database on port 5432 and the backend server on port 3000. The API runs at **[http://localhost:3000](http://localhost:3000)** by default.

### 2. Setup the Frontend

Open a new terminal. Go to the frontend folder:

```bash
cd frontend
npm install
```

Copy the example env file:

```bash
cp .env.example .env
```

Update the .env file according to your setup

Start the app:

```bash
npm run dev
```

The app runs at **[http://localhost:5173](http://localhost:5173)**.

## Features

- Upload photos with title and tags
- Browse posts with infinite scroll
- Filter posts by tags
- Live updates when new posts are added (using WebSockets)
- Crop images before uploading

## API

The backend has two main routes:


| Method | Route    | What it does                                   |
| ------ | -------- | ---------------------------------------------- |
| POST   | /uploads | Upload a new post with images                  |
| GET    | /posts   | Get all posts (with pagination and tag filter) |


