# FurniNest User Website

A React + Vite furniture storefront. It uses Firebase Authentication REST API and Firebase Realtime Database REST API through `fetch`; it does **not** use the Firebase JavaScript SDK.

## Features

- Email/password registration and login
- Realtime Database-backed product and category listing
- Product details and search
- Cart stored in browser local storage
- Realtime Database-backed saved delivery addresses
- COD order creation and order history
- Admin portal for creating, editing, and deleting products and categories
- Responsive layout

## Stylesheets

Shared design tokens, resets, and reusable styles live in `src/styles.css`. Page-specific styles live beside their page components in `src/pages`, and reusable component styles live in `src/components`. Login and registration share `src/pages/AuthForm.css`.

## Setup

1. Install Node.js (LTS).
2. Create a Firebase project.
3. Enable **Authentication → Email/Password**.
4. Create a **Realtime Database**.
5. Register a Firebase Web App and copy its Web API key and Realtime Database URL.
6. Copy `.env.example` to `.env` and fill in the values:

```env
VITE_FIREBASE_API_KEY=your_web_api_key
VITE_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
VITE_CLOUDINARY_CLOUD_NAME=optional_cloudinary_cloud_name
```

7. Install and run:

```bash
npm install
npm run dev
```

## Realtime Database data expected

Create records through the separate admin application, Firebase Console, or the Realtime Database REST API. For example, a `POST` to `/products.json` creates a generated key under `products`.

### `categories/{categoryId}`

```json
{
  "name": "Wardrobes",
  "slug": "wardrobes",
  "image": "https://example.com/wardrobe-category.jpg",
  "active": true
}
```

### `products/{productId}`

```json
{
  "name": "Two Door Wooden Wardrobe",
  "categoryId": "wardrobes",
  "description": "A practical wardrobe with generous storage.",
  "price": 12999,
  "quantity": 8,
  "images": ["https://example.com/wardrobe.jpg"],
  "active": true
}
```

Product `images` can be a string array or a single `image` string. Set `active: true` for products visible in the store.

For REST requests, use the Realtime Database URL from `.env`, for example `POST https://your-project-default-rtdb.firebaseio.com/products.json`. The app uses the generated child key as the product ID.

Publish the rules in `realtime-database.rules.example.json` in Firebase Console → Realtime Database → Rules. Catalog reads are public for the storefront; catalog writes require an authenticated admin custom claim. Do not make catalog writes public just to seed products. Use Firebase Console or an authorized admin token in Postman.

The `/admin` portal is shown only when the signed-in ID token has the `admin: true` custom claim. Assign this claim from a trusted server using the Firebase Admin SDK, then sign in again to refresh the ID token. Realtime Database rules enforce the same claim for catalog writes.

### User data

The app writes addresses to `users/{uid}/addresses/{addressId}` and orders to the top-level `orders` collection. The `orders` rules must allow queries ordered by `userId`, with a `userId` index, so customers only read their own orders.

## Important security notes

- Firebase Web API keys are public client configuration, not server secrets. Do not commit `.env`.
- Realtime Database security rules must be configured before real use. Never allow arbitrary users to write products or change order statuses.
- For production, admin authorization must be enforced by trusted server-side claims/rules, not by hiding admin URLs.
- This starter saves the Firebase ID token in local storage for a straightforward learning flow. A production application should use a stronger session architecture and carefully handle refresh tokens.
- This client-side starter creates orders but does not perform an atomic stock reservation. Before accepting real orders, move checkout/stock deduction to a trusted backend transaction (for example, Cloud Functions or another server) to prevent overselling and client price manipulation.
- Use Firebase Emulator Suite or a test project while developing.

## Deploy to Vercel

Import this repository into Vercel. Framework preset: Vite. Build command: `npm run build`; output directory: `dist`. Add the same environment variables from `.env` in Vercel Project Settings → Environment Variables, then redeploy.
