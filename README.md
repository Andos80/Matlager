# Matlageret

Felles oversikt over alt vi har hjemme: krydder, ris, pasta, hermetikk, kjøleskap og fryser.
I butikken søker du (eller tar bilde av varen) og ser med en gang om vi har den hjemme.
Varer merkes **Har / Lite igjen / Tom**, og alt som er tomt eller lite havner på **handlelista**.
Navn er generiske («Tacokrydder»), så merket spiller ingen rolle.

Appen kjører på GitHub Pages, og dataene ligger i Supabase. Endringer vises på begge telefonene med en gang.

## Oppsett (ca. 10 min)

### 1. Supabase-database
1. Lag et nytt prosjekt på [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: lim inn `supabase/schema.sql`, bytt ut de to e-postene med deres egne, og trykk **Run**.

### 2. Innlogging
1. **Authentication → Users → Add user → Create new user**: legg inn begge e-postene (huk av *Auto Confirm User*).
2. **Authentication → Sign In / Providers**: slå av *Allow new users to sign up*.
3. **Authentication → URL Configuration**:
   - Site URL: `https://andos80.github.io/Matlager/`
   - Redirect URLs: legg til `https://andos80.github.io/Matlager/`

### 3. Koble appen til Supabase
Åpne `config.js` og fyll inn verdiene fra **Project Settings → API**:
- `SUPABASE_URL`: Project URL
- `SUPABASE_ANON_KEY`: `anon` `public`-nøkkelen (den er laget for å ligge åpent; tilgangen styres av databasereglene)

### 4. GitHub Pages
**Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
Etter et minutt ligger appen på `https://andos80.github.io/Matlager/`.

På iPhone: åpne siden i Safari → Del → **Legg til på Hjem-skjerm**, så får den eget ikon.

## Bildegjenkjenning (valgfritt)

Med dette kan du ta bilde av en vare i butikken, eller av en hel hylle hjemme for å fylle lageret raskt.
Det bruker Claude via Anthropic API, som koster litt per bilde (en brøkdel av en krone).

1. Lag en API-nøkkel på [console.anthropic.com](https://console.anthropic.com).
2. Installer [Supabase CLI](https://supabase.com/docs/guides/cli) og kjør i denne mappa:
   ```
   supabase login
   supabase link --project-ref DITT-PROSJEKT-ID
   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
   supabase functions deploy gjenkjenn
   ```
3. Sett `AI_ENABLED: true` i `config.js`.

Funksjonen sjekker at brukeren står i `members`-tabellen, så ingen andre kan bruke nøkkelen deres.

## Filer
- `index.html` – selve appen
- `config.js` – Supabase-adresse og nøkkel
- `supabase/schema.sql` – tabeller og tilgangsregler
- `supabase/functions/gjenkjenn/` – bildegjenkjenning (valgfri)
