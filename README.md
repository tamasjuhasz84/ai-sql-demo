# AI SQL Demo (Nuxt 4)

Egyszeru Nuxt demo, amely termeszetes nyelvu kerdesbol SQL-t general.

- Frontend: kerdes bekuldese, SQL megjelenites, mod badge (`AI`, `Mock`, `Fallback`)
- Backend: OpenAI hivas vagy biztonsagos mock fallback
- Response shape mindig azonos:

```json
{
  "sql": "string",
  "result": [],
  "mode": "mock | ai | fallback-error"
}
```

## Telepites

```bash
npm install
```

## Kornyezeti valtozok

Hozz letre a gyokerben egy `.env` fajlt:

```env
NUXT_OPENAI_API_KEY=your_api_key_here
```

Megjegyzes:

- Ha nincs API kulcs, az endpoint automatikusan `mock` modban valaszol.
- A kulcs szerveroldali `runtimeConfig.openaiApiKey` beallitasbol van olvasva.

## Fejlesztes

```bash
npm run dev
```

Alap URL: `http://localhost:3000`

## API

Endpoint: `POST /api/query`

Request body:

```json
{
  "question": "List all products under 200"
}
```

Validacio:

- `question` kotelezo es string kell legyen
- trim utan nem lehet ures
- max hossz: 200 karakter
- validacios hibak: `400`

Mukodesi modok:

- `mock`: nincs API kulcs, mock SQL + mock eredmeny
- `ai`: OpenAI (`gpt-4o-mini`) SQL-t general, `result` ures tomb
- `fallback-error`: OpenAI hiba eseten biztonsagos mock valasz

## Hibakereses

Minden API valasz tartalmaz egy `x-request-id` headert.

- A frontend ezt kiirja (`Request ID: ...`)
- A szerver logokban ugyanazzal azonosithato a teljes keres/call lanc

Hasznos esetek:

- OpenAI hibak (JSON vagy text error payload)
- fallback viselkedes ellenorzese
- kliens oldali hiba gyors osszekotese szerver loggal

## Build es preview

```bash
npm run build
npm run preview
```
