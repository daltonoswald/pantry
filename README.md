# pantry

Add the ingredients you have to your "pantry" and find recipes you can make, recipes you're a few ingredients short of, and general recipes.
(Work in progress)

**Stack:** React + Vite, Express 5, Prisma, PostgreSQL, Cloudinary (image uploads)

## Setup

Requires Node 20+ and a running PostgreSQL database.

1. **Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npx prisma migrate dev
   npm start
   ```
2. **Frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```

Generate a strong `TOKEN_KEY` with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

## Features

- **Find New Recipes:** Create a pantry of ingredients and find recipes matching and including your ingredients.
- **Favorite List:** Favorite recipes to quickly find later
- **Follow Users:** Follow users to see when they post new recipes

A .env file is used in both the frontend and the backend, an accompanied .env.example exists to show the required variables.
