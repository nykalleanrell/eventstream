# EventStream — Driftsättningsinstruktioner

## 1. Skapa Supabase-projekt

1. Gå till [supabase.com](https://supabase.com) och skapa ett nytt projekt
2. Kopiera **Project URL** och **anon key** från Settings → API
3. Kopiera även **service_role key** (håll hemlig!)

## 2. Kör databasschemat

1. Öppna Supabase SQL Editor
2. Klistra in och kör innehållet från `supabase/schema.sql`
3. Kontrollera att alla tabeller skapades under Table Editor

## 3. Konfigurera miljövariabler

Redigera `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=https://din-domän.se
```

## 4. Ge dig själv admin-behörighet

1. Registrera ett konto via `/login`
2. Kör i Supabase SQL Editor:
   ```sql
   UPDATE profiles SET is_admin = true WHERE email = 'din@epost.se';
   ```

## 5. Lokalt (utveckling)

```bash
npm install
npm run dev
```

Öppna http://localhost:3000

## 6. Produktion på VPS

```bash
npm run build
npm start
```

Eller med PM2:
```bash
npm install -g pm2
npm run build
pm2 start npm --name "eventstream" -- start
pm2 save
```

Konfigurera nginx som reverse proxy mot port 3000.

## Vimeo-inställning

1. Gå till Vimeo → Live Events → skapa ett nytt live event
2. Kopiera **Event ID** (siffror i URL:en)
3. Klistra in i admin-panelen under eventet

## Administrera event

- Gå till `/admin` med ett admin-konto
- Skapa event, sätt Vimeo ID, välj färger och ladda upp logga
- Ge användare åtkomst via deras e-postadress
- Hantera Q&A och moderera frågor i realtid

## Filstruktur

```
app/
  page.tsx              — Startsida med eventlista
  login/page.tsx        — Inloggning/registrering
  event/[slug]/         — Eventsida (stream + chat + Q&A + program)
  admin/                — Admin-panel
    events/             — Hantera event
    users/              — Hantera användare
  api/auth/logout/      — Logga ut

components/
  Chat.tsx              — Realtidschat
  QandA.tsx             — Frågelåda (deltagare)
  Agenda.tsx            — Programvisning
  EventForm.tsx         — Skapa/redigera event
  AgendaEditor.tsx      — Redigera program
  AccessEditor.tsx      — Hantera åtkomst
  QAModeration.tsx      — Moderera frågor (admin)

supabase/
  schema.sql            — Databas + RLS-policies
```
