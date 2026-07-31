# CrustCraft — Premium Pizza Delivery Platform

CrustCraft is a production-oriented full-stack pizza ordering experience created for the Oasis Infobyte Web Development & Designing Level 3 task. It combines a premium responsive storefront, visual pizza builder, cart and checkout flows, customer dashboard, admin command centre, REST API, MongoDB persistence, JWT authentication, Socket.IO order events, inventory alerts, and Razorpay test-mode scaffolding.

## Stack

- **Client:** React, Vite, React Router, Axios-ready API layer, Context API, Framer Motion, Lucide React, Recharts, modular CSS
- **Server:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Nodemailer-ready environment, node-cron, Socket.IO, Razorpay
- **Infrastructure:** Dockerfiles and Docker Compose

## Quick Start

```bash
npm install
npm run dev
```

The coordinator selects the first available ports automatically. Normally the client runs at `http://localhost:5173` and the API at `http://localhost:5000/api`; if either port is occupied, the next free port is printed in the terminal and Vite's API proxy is updated automatically. Start MongoDB locally or run `docker compose up`.

## Demo Data

```bash
npm run seed --prefix server
```

The seed creates 30 pizzas, 25 visual builder ingredients, and a demo admin account. Change seeded credentials before using any public environment.

- User: `member@crustcraft.in` / `Member@12345`
- Admin: `admin@crustcraft.in` / `Admin@12345`

## Core Experiences

- Premium home, menu, details gallery, offers, story and contact pages
- Search, diet filters, sorting, favourites and persistent member identity
- Multi-step visual custom pizza builder with stock handling and live pricing
- Cart, delivery checkout, Razorpay order/verification API and order confirmation
- User dashboard with live order timeline and order history
- Admin dashboard with revenue chart, live orders, inventory alerts and image manager
- Responsive layouts, skeleton loading, image error recovery, empty states and motion

## Environment Variables

Use `server/.env.example` as the template. Production deployments must provide a strong `JWT_SECRET`, MongoDB connection string, SMTP credentials, Razorpay test/live credentials as appropriate, and the deployed client origin.

## Image Assets

- **Total organised image references:** 100
- **Categories:** 10 hero/banner, 30 pizzas, 25 ingredients, 8 menu categories, 8 promotions, 7 restaurant/lifestyle, 5 delivery, 5 customer avatars, and 2 admin empty-state assets
- **Source:** Royalty-free Unsplash photography served through the Unsplash image CDN
- **Usage:** Images are used contextually across hero sections, product cards, galleries, builder options, offers, authentication, about, cart, checkout, dashboard and admin views
- **Optimisation:** CDN width constraints, automatic format negotiation, quality limits, fixed aspect ratios and dimensions to reduce layout shift
- **Lazy loading:** `OptimizedImage` uses native lazy loading by default; only the primary hero requests eager loading
- **Fallback system:** Every image passes through `client/src/components/common/OptimizedImage.jsx`, which displays a skeleton, fades in successful loads, prevents broken-image icons and falls back to a safe food asset
- **Attribution:** Unsplash images are royalty-free under the Unsplash License. Retain source awareness and review current source terms before commercial redistribution

## Security Notes

- Passwords are hashed with bcrypt and excluded from normal model queries.
- Protected and role-gated endpoints use JWT middleware.
- Razorpay signatures are verified server-side with HMAC SHA-256.
- Add rate limiting, secure cookies/refresh-token rotation, request validation, CSRF strategy, production email templates, object storage uploads and observability before accepting live traffic.

## Project Structure

```text
client/       React application and visual asset library
server/       Express API, models, middleware, routes and seed script
screenshots/  Submission screenshots
docker-compose.yml
README.md
```
