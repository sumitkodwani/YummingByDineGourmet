# Yumming website

A responsive React + Vite menu website for Yumming by Dine Gourmet. It uses separate category pages, a minimalist black/red/cream theme, and a central Supabase-backed menu editor.

## Included
- Landing page with Yumming logo and category tiles.
- Separate menu pages for Burgers, Wraps, Panino, Snacks, Dips, Steaks, Summer Coolers and Milkshakes.
- Search and Veg / Non-veg / Egg filters.
- Central admin page at `/#/admin` for editing item names, descriptions, prices, category, food type and availability.
- Supabase Realtime refresh so public menus update after edits.
- GitHub Pages workflow for public hosting.
- No payment QR and no payment collection.

## Run locally
1. Install Node.js (LTS).
2. In this folder run:
   ```bash
   npm install
   cp .env.example .env
   npm run dev
   ```
3. Open the local URL printed by Vite.

Without Supabase credentials, the site uses the included starter menu data. The admin editor will show setup instructions.

## Connect the central backend (Supabase)
1. Create a Supabase project.
2. Open the SQL Editor and run `supabase/schema.sql`.
3. In Supabase Dashboard > Authentication > Providers, keep Email enabled.
4. In Authentication > Users, create an admin user. Do not expose the service-role key in this website.
5. Copy the Project URL and anon/publishable key into `.env`:
   ```
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
   ```
6. Restart the dev server. Visit `/#/admin` and sign in with the admin account.
7. Add the menu items in the admin panel. The starter menu remains available as a local fallback until the Supabase table has records.

**Security note:** The SQL policies currently allow any authenticated Supabase user to edit the menu. For production, restrict insert/update/delete policies to a dedicated admin role or an allowlisted admin email/UUID before inviting other authenticated users. Never put a Supabase service-role key in frontend code.

## Publish publicly using GitHub Pages
1. Create a GitHub repository, e.g. `yumming-menu`.
2. Upload/push all files in this folder to the repository's root.
3. In GitHub, open Settings > Secrets and variables > Actions and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Open Settings > Pages and set Build and deployment source to **GitHub Actions**.
5. Push to the `main` branch. The included workflow builds and deploys the website.
6. Your public URL will be shown in the GitHub Pages settings.

## Updating the menu
Use `https://YOUR-GITHUB-PAGES-URL/#/admin`. Sign in, edit prices/descriptions or availability, and save. Changes are stored centrally in Supabase and appear on the public menu. GitHub Pages hosts the frontend; Supabase stores the editable menu data.

## Before launch
- Replace the logo image if you have a higher-resolution transparent logo file. The supplied photo is used as-is.
- Confirm all menu names, descriptions and prices with the kitchen. The starter data was transcribed from the menu photos and should be checked for accuracy.
- Lock admin write access down to your authorised account(s) using stricter RLS policies.
- Add real food photography if you want photo-led category and product cards. Current category art is intentionally typographic/emoji-based rather than using unrelated stock food photos.
