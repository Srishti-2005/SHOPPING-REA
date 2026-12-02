# Shopying — Lowest Prices, Best Quality Shopping

A Meesho-inspired social & value e-commerce marketplace built on the architecture of `nxtwaveacademy/tezlt-rea-blinkit`, with **dual Local Instant Mode (zero keys required)** and **Supabase Mode**.

**Stack:** Next.js 15 · TypeScript · Tailwind CSS v4 · Supabase (Postgres + PostGIS + pgvector + Auth) · LangChain + LangGraph · Vitest

## Features

- **Meesho-style Marketplace UI**: Plum-magenta (`#9f2089`) & rose-pink (`#f43397`) theme, top category mega-strip, discount pills, star ratings, supplier badges, and trust indicators (`Free Delivery`, `Cash on Delivery`, `7-Day Easy Returns`)
- **9 Value Marketplace Categories**: Women Ethnic, Women Western, Men Fashion, Kids & Toys, Home & Kitchen, Beauty & Health, Jewellery & Accessories, Bags & Footwear, and Electronics & Gadgets
- **Multi-Variant Product Page & Resell Calculator**: Interactive size/variant selector, `Buy Now`, and a **Resell & Earn Margin** preview calculator
- **Filter & Sort**: Filter by price bands (`Under ₹299`, `Under ₹499`, `₹500–₹999`, `₹1000+`), rating (`4.0★ & above`), stock, and sort by price, rating, or discount
- **Dual Backend Mode**:
  - **Local Instant Mode (default when `.env.local` has no Supabase keys)**: Runs immediately out of the box using an in-memory catalog, local demo OTP login (`123456`), address book, COD/UPI checkout, live order tracking, and local AI assistant fallback
  - **Supabase Mode**: Full Postgres + PostGIS + pgvector + Supabase Auth + LangChain/LangGraph Claude Opus 5.5 support when configured in `.env.local`

## Quick start (Local Instant Mode)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm test` — Run Vitest unit tests
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint check
- `npm run db:seed` — Seed Supabase database (when Supabase env vars are set)
