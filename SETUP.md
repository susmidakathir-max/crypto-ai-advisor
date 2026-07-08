# Quick Setup

## 1. Backend
```cmd
cd backend
npm install
copy .env.example .env
```
Open `.env` and set:
- `MONGO_URI` = your MongoDB Atlas connection string
- `JWT_SECRET` = any random string
- `ANTHROPIC_API_KEY` = optional, for AI analysis (get from console.anthropic.com)

Then run:
```cmd
npm start
```

## 2. Frontend (new terminal)
```cmd
cd frontend
npm install
npm run dev
```

Open http://localhost:5173
