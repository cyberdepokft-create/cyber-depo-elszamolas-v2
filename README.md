# Cyber Depo – Elszámolások (Netlify + GitHub, webes feltöltés-barát)

**Cél:** ugyanazokat az elszámolásokat lásd bármilyen eszközről, beállítás nélkül az appban.

## Belépés
- Felhasználó: `cyberdepo`
- Jelszó: `123321rewREW`

## Miért jó ez a verzió?
- A frontend **egyetlen fájl**: `index.html` (inline CSS+JS), így nem tud “eltűnni” semmilyen mappa/fájl.
- A szinkronhoz szükséges 2 Netlify Function fájl **a repo gyökerében van**: `health.mjs`, `state.mjs`  
  és a `netlify.toml` beállítja, hogy ezek legyenek a function-ök.
- Nincsenek feltöltendő mappák → GitHub webes “Upload files” módszerrel is működik.

## Telepítés Netlify-ra
1. GitHub repo-ban legyenek ezek a fájlok a gyökérben:
   - `index.html`
   - `netlify.toml`
   - `package.json`
   - `health.mjs`
   - `state.mjs`
2. Netlify: **Add new site → Import from Git → GitHub → válaszd a repót → Deploy**
3. Teszt:
   - `https://<site>.netlify.app/api/health` → `{ "ok": true, ... }` kell legyen
   - az app betölt: `https://<site>.netlify.app/`

## Szinkron működés
- Offline esetén helyben (localStorage) ment.
- Online esetén automatikusan letölt/feltölt.
- “Legfrissebb nyer” (last-write-wins).
