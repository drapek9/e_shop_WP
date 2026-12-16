# gymshirt

gymshirt je e-shop se sportovním oblečením, hlavně tréninkovými tričky. Vzhled se inspiruje čistým sportovním obchodem: velký úvodní banner, mřížka produktů, černobílá paleta a jednoduchá cesta od produktu k objednávce. Není to kopie žádné konkrétní značky.

## Technologie

- Frontend: HTML5, CSS3, vanilla JavaScript (ES6+), Fetch API, localStorage
- Backend: Node.js, Express.js
- Databáze: MongoDB a Mongoose
- Konfigurace: dotenv

Frontend nepoužívá React, Vue, Angular ani jiný framework. Styly jsou vlastní, bez Bootstrapu a Tailwindu.

## Hlavní funkce

- Domovská stránka s hero bannerem a nejoblíbenějšími produkty podle počtu objednávek
- Nabídka a detail produktu načítané z MongoDB
- Košík v localStorage: přidání, změna množství, odebrání, součet
- Objednávka s validací na frontendu i backendu
- Cenu objednávky počítá server z aktuálních cen v databázi. Počet objednávek u produktu je součet kusů v uložených objednávkách, ne pevné číslo ze seedu
- Stránka O nás se studentským projektem, autory, adresou školy a mapou
- Informační lišta o localStorage, která se po potvrzení znovu nezobrazí

## Požadavky

- Node.js 18 nebo novější
- Běžící MongoDB, lokálně typicky na `mongodb://127.0.0.1:27017`

## Instalace

```bash
npm install
```

## Environment variables

Zkopírujte `.env.example` do `.env`:

```bash
cp .env.example .env
```

`.env` obsahuje:

```text
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/gymshirt
```

Přístupové údaje k databázi nepatří do zdrojového kódu. Soubor `.env` je v `.gitignore`.

## Naplnění databáze

```bash
npm run seed
```

Skript smaže stávající produkty a vloží 5 ukázkových triček. Objednávky nemaže.

## Spuštění

```bash
npm start
```

Aplikace běží na [http://localhost:3000](http://localhost:3000). Express servíruje stránky i REST API, samostatný frontendový server není potřeba.

## Stránky

- `/` domů
- `/products` nabídka
- `/products/:id` detail
- `/cart` košík
- `/checkout` objednávka
- `/about` o nás

API: `GET /api/products`, `GET /api/products/popular`, `GET /api/products/:id`, `POST /api/orders`.

## Stránka O nás

Stránka uvádí, že jde o studentský projekt. Autoři jsou Šimon Drápal a Přemysl Skopal. Adresa školy je Karla IV. 13, 530 02 Pardubice I a stejné místo ukazuje mapa vložená přes iframe.

## Fotografie

Produktové a kampanové fotografie jsou stažené z Unsplash a uložené v `public/assets/images/`. Když se obrázek nenačte, stránka použije úvodní fotografii jako náhradní.

## Využití AI

Vizuální stránku projektu vytvořila AI.

## GitHub

Repozitář projektu: [https://github.com/drapek9/e_shop_WP](https://github.com/drapek9/e_shop_WP)
