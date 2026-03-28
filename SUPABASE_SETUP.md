# PawAdopt Database Setup

To get your pet adoption app running, you need to set up your Supabase database. Follow these steps:

1. **Create a new project** on [Supabase](https://supabase.com).
2. **Go to the SQL Editor** in your Supabase dashboard.
3. **Copy and paste the following SQL** and click "Run":

```sql
-- 1. Create Shelters table
CREATE TABLE shelters (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  location TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create Pets table
CREATE TABLE pets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  species TEXT NOT NULL CHECK (species IN ('Dog', 'Cat', 'Other')),
  breed TEXT NOT NULL,
  age TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  shelter_id UUID REFERENCES shelters(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Adopted')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Set up Row Level Security (RLS)
ALTER TABLE shelters ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;

-- Shelters Policies
CREATE POLICY "Public shelters are viewable by everyone" ON shelters
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own shelter profile" ON shelters
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own shelter profile" ON shelters
  FOR UPDATE USING (auth.uid() = id);

-- Pets Policies
CREATE POLICY "Public pets are viewable by everyone" ON pets
  FOR SELECT USING (true);

CREATE POLICY "Shelters can insert their own pets" ON pets
  FOR INSERT WITH CHECK (auth.uid() = shelter_id);

CREATE POLICY "Shelters can update their own pets" ON pets
  FOR UPDATE USING (auth.uid() = shelter_id);

CREATE POLICY "Shelters can delete their own pets" ON pets
  FOR DELETE USING (auth.uid() = shelter_id);
```

4. **Get your API Keys**:
   - Go to **Project Settings > API**.
   - Copy the `Project URL` and `anon public` key.
5. **Add them to AI Studio**:
   - Open the **Secrets** panel in AI Studio.
   - Add `VITE_SUPABASE_URL` with your Project URL.
   - Add `VITE_SUPABASE_ANON_KEY` with your anon key.
