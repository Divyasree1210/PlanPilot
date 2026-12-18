# PlanPilot

Hi, this is PlanPilot, a task management app I built as a learning project. I wanted to practice building a React frontend, an Express backend, and connecting them to MongoDB.

## What the app can do

- Create an account and log in
- Add, edit, complete, and delete tasks
- Set a task’s category, priority, status, and due date
- Search, filter, and sort tasks
- See task counts and overall progress
- Get suggested task steps from a mock AI feature

## Technologies I used

React, Vite, Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, and Axios.

## Run it on your computer

You’ll need Node.js and a MongoDB connection string.

1. Open a terminal in the project folder and install the server packages:

   ```bash
   cd server
   npm install
   ```

2. Create a `server/.env` file:

   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_private_secret
   ```

3. Open another terminal and install the client packages:

   ```bash
   cd client
   npm install
   ```

4. Create a `client/.env` file:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

5. Start the server:

   ```bash
   cd server
   npm run dev
   ```

6. Start the client in a separate terminal:

   ```bash
   cd client
   npm run dev
   ```

Open the local address Vite shows in the terminal. It is usually `http://localhost:5173`.

Keep your real `.env` files private. The `.env.example` file shows which settings are needed, without containing real secrets.

## API routes

The task routes require a login token.

| Method | Route | What it does |
|---|---|---|
| POST | `/api/auth/register` | Creates an account |
| POST | `/api/auth/login` | Logs in |
| GET | `/api/tasks` | Lists the signed-in user’s tasks |
| POST | `/api/tasks` | Creates a task |
| GET | `/api/tasks/stats` | Gets task statistics |
| PUT | `/api/tasks/:id` | Updates a task |
| DELETE | `/api/tasks/:id` | Deletes a task |

## How I structured it

The React client sends requests to the Express API using Axios. The API checks the login token before allowing access to tasks. MongoDB stores user accounts and tasks, and each task is linked to the user who created it.

Passwords are hashed before they’re stored. A task includes a title, description, category, priority, status, due date, and optional subtasks.

## AI feature

The task-step suggestion is currently a mock. It fills in a simple suggested checklist and doesn’t use an external AI service or API key.

I used OpenAI ChatGPT for explanations, code suggestions, and debugging help while working on this project. I’m still learning, and I’ve been reviewing the code as I build it.

## Screenshot
I’ll add a screenshot of the dashboard here before submitting the project.
-->
![PlanPilot dashboard](docs/screenshots/D1.png)
![Screenshot D2](docs/screenshots/D2.png)
![Screenshot D3](docs/screenshots/D3.png)
![Screenshot D4](docs/screenshots/D4.png)
![Screenshot D5](docs/screenshots/D5.png)
![Screenshot D6](docs/screenshots/D6.png)
![Screenshot D7](docs/screenshots/D7.png)
-->

## SyncSaS Technologies

[SyncSaS Technologies on GitHub](https://github.com/syncsas)

## About this project

I worked on PlanPilot as an individual learning assignment, with AI assistance for guidance and debugging. I’m working to understand the main parts of the code so I can explain how they fit together.