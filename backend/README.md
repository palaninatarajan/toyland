# ToyLand Backend API

Node.js + Express + MongoDB backend for the ToyLand e-commerce platform.

## Setup & Installation

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Update `MONGODB_URI`, `FRONTEND_URL`, and `JWT_SECRET` in `.env`.

4. Run the server:
   - Development (with auto-reload):
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm start
     ```

5. Verify the API is running:
   Open `http://localhost:5000/api/health` in your browser or curl it.
