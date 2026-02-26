# The Game Rankings

A community-powered sports game review website. Rate and review games across every sport and league.

---

## 🚀 Getting Started in StackBlitz

### Step 1: Open in StackBlitz
1. Go to [stackblitz.com](https://stackblitz.com)
2. Click **"Create a new project"** → select **React (Vite)**
3. Delete all the default files in the `src/` folder
4. Upload / paste in all the files from this project, maintaining the same folder structure

### Step 2: Install dependencies
In the StackBlitz terminal at the bottom, run:
```
npm install @supabase/supabase-js react-router-dom
```

### Step 3: Connect your Supabase project
1. Go to [supabase.com](https://supabase.com) and create a free project
2. Go to **Project Settings → API** and copy your:
   - **Project URL**
   - **anon public key**
3. Open `src/lib/supabase.js` and replace the placeholder values:

```js
const SUPABASE_URL = 'https://YOUR_PROJECT_URL.supabase.co'
const SUPABASE_ANON_KEY = 'YOUR_ANON_PUBLIC_KEY'
```

### Step 4: Set up your database
In Supabase, go to the **SQL Editor** and run this SQL:

```sql
-- Profiles table
create table profiles (
  id uuid references auth.users(id) primary key,
  username text unique not null,
  created_at timestamp with time zone default now()
);

-- Reviews table
create table reviews (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  user_id uuid references auth.users(id),
  title text not null,
  sport text not null,
  home_team text,
  away_team text,
  home_score int,
  away_score int,
  game_date date,
  game_time text,
  review_text text,
  rating int check (rating >= 1 and rating <= 5)
);

-- Comments table
create table comments (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  user_id uuid references auth.users(id),
  review_id uuid references reviews(id) on delete cascade,
  comment_text text not null
);

-- Enable Row Level Security
alter table reviews enable row level security;
alter table comments enable row level security;
alter table profiles enable row level security;

-- Public read access
create policy "Public read reviews" on reviews for select using (true);
create policy "Public read comments" on comments for select using (true);
create policy "Public read profiles" on profiles for select using (true);

-- Authenticated insert access
create policy "Auth insert reviews" on reviews for insert with check (auth.uid() = user_id);
create policy "Auth insert comments" on comments for insert with check (auth.uid() = user_id);
create policy "Auth insert profiles" on profiles for insert with check (auth.uid() = id);

-- Users can delete their own reviews
create policy "Auth delete reviews" on reviews for delete using (auth.uid() = user_id);
```

### Step 5: Run it!
```
npm run dev
```

Your site will be live at the local URL shown in the StackBlitz preview. 🎉

---

## 📁 File Structure

```
src/
├── lib/
│   ├── supabase.js        ← Supabase client (add your keys here)
│   ├── AuthContext.jsx    ← User auth state management
│   ├── ToastContext.jsx   ← Toast notifications
│   └── utils.js          ← Helper functions
├── components/
│   ├── Navbar.jsx         ← Navigation bar
│   ├── GameCard.jsx       ← Review card component
│   ├── ReviewModal.jsx    ← Full review detail modal
│   ├── PostReviewModal.jsx← Post a new review form
│   └── AuthModal.jsx      ← Login / register modal
└── pages/
    ├── Home.jsx           ← Homepage with featured + recent reviews
    ├── Browse.jsx         ← Browse all reviews with filters
    ├── TopRated.jsx       ← Top rated games podium
    └── Profile.jsx        ← User's own reviews
```

---

## 🌐 Deploying to the Internet

Once everything works:
1. Push your code to **GitHub** (StackBlitz has a built-in GitHub button)
2. Go to [vercel.com](https://vercel.com) and connect your GitHub repo
3. Vercel will auto-detect it's a Vite/React app and deploy it
4. You'll get a live URL like `the-game-rankings.vercel.app`

That's it — your site is live for anyone in the world to use! 🌍
