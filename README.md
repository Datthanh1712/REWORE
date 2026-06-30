# REWORE

REWORE is a frontend MVP demo for a social-commerce secondhand fashion marketplace. It is built to present and test the main Buyer and Seller flows without a backend.

The app uses mock data and `localStorage` only. There is no real authentication, database, API, payment, shipping, admin panel, or WebSocket layer.

## Stack

- React 19
- Vite
- React Router
- Tailwind CSS v4
- lucide-react
- Oxlint
- Mock data in `src/data`
- Local storage data helpers in `src/utils/storage.js`
- Demo business logic in `src/utils/mvpLogic.js`

## Install

```bash
npm install
```

## Run Dev

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Lint

```bash
npm run lint
```

## Demo Roles

The landing page provides two demo entry points:

- Continue as Buyer: uses mock user `Alex Nguyen` and opens `/home`.
- Continue as Shop Owner: uses mock shop `ThreadsVault` and opens `/seller`.

The selected demo role is stored in `localStorage` as `rewore_demo_role`. This is only a UI convenience, not authentication.

## Main Routes

Buyer:

- `/home` - social-commerce feed
- `/product/:id` - product details and hold CTA
- `/hold/:id` - hold, queue, countdown, and mock chat flow
- `/auctions` - auction list
- `/auction/:id` - live auction room
- `/credit-score` - buyer trust score

Seller:

- `/seller` - shop dashboard
- `/seller/products` - product management
- `/seller/products/add` - add product form
- `/seller/inventory` - kanban-style inventory board
- `/seller/auctions` - auction management
- `/seller/orders` - mock orders synthesized from local product state

## MVP Scope

Included:

- Landing page with role selection
- Buyer feed and product browsing
- Hold and queue flow with countdown
- Credit score on a 0-100 scale
- Scheduled drops that become available after their drop time
- Mock auction bidding with anti-snipe extension
- Seller dashboard, products, inventory, auctions, and orders
- Reset demo data from the landing page

Not included:

- Backend
- Database
- Real API calls
- Real authentication or registration
- Real payment or shipping
- Admin dashboard
- Real-time WebSocket concurrency
- Production-grade authorization or persistence

## Mock Data

Initial products, users, auctions, and stories live in `src/data`. On first visit, `initializeStorage()` seeds them into `localStorage`.

Use the landing page "Reset demo" button to restore the original mock state while testing flows.

## Known Limitations

- The app is a frontend demo, not a production marketplace.
- All buyer and seller identities are fixed mock users.
- Auction polling and chat are simulated in the browser.
- Data is scoped to the current browser and can be cleared with browser storage.
- Images are remote demo URLs, not uploaded assets.
