# Expense Tracker

A simple web application for tracking personal expenses, built with React + Supabase.

## Features

- **Track expenses** with categories (Food, Shopping, Bills, Transport, Other)
- **Current month total** displayed prominently
- **Grouped history** (Today, Yesterday, Older)
- **Delete expenses** with one click
- **Download reports** as CSV

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: CSS Modules
- **Backend**: Supabase (PostgreSQL)
- **Deployment**: Vercel

## Setup

### 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Copy and run the contents of `supabase-setup.sql`
4. Go to **Settings → API**
5. Copy your `Project URL` and `anon public` key

### 2. Frontend Setup

```bash
npm install
```

Create a `.env` file:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Development

```bash
npm run dev
```

### 4. Deployment

1. Push your code to GitHub
2. Import the project in Vercel
3. Add the environment variables
4. Deploy

## Project Structure

```
src/
├── components/
│   ├── Hero.tsx           # Month total display
│   ├── InputBar.tsx       # Add expense form
│   ├── ExpenseList.tsx   # Expense feed
│   └── ReportModal.tsx   # CSV download
├── lib/
│   ├── supabase.ts       # Supabase client
│   └── types.ts         # TypeScript types
├── styles/
│   └── global.css      # Global styles
├── App.tsx
└── main.tsx
```