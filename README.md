# Roopjyoti

A candle catalogue and private product studio. React 19 + TypeScript + Vite on the frontend; FastAPI + SQLite on the backend. Accessible dialogs use Radix UI; icons use Lucide. No cart, checkout, payment processing, or customer accounts.

## Structure

- `apps/web`: responsive storefront at `/` and admin studio at `/admin`.
- `services/api`: validated product API, authenticated admin sessions, and SQLite persistence.
- `services/api/seed.json`: six illustrative sample products, inserted once on the first API startup.

The original repository contained the Vite starter and an otherwise empty Python service. Product data now lives in the API, not browser storage or a hard-coded frontend array.

## Local Setup

From the repository root:

```sh
npm --prefix apps/web install
python3 -m venv services/api/.venv
services/api/.venv/bin/python -m pip install -r services/api/requirements.txt
cp services/api/.env.example services/api/.env
```

Edit `services/api/.env` locally:

- `ADMIN_PASSWORD`: set your own strong studio password. Admin login is disabled when it is blank.
- `SESSION_SECRET`: a long random secret, kept private. Without it, sessions are invalidated on every API restart. Generate locally with `openssl rand -hex 32`.
- `WHATSAPP_NUMBER`: your actual WhatsApp number, including country code and digits only.
- `CONTACT_EMAIL`: your actual enquiry email.
- `COOKIE_SECURE`: `false` for local HTTP; `true` for production HTTPS.

In two terminals, from the repository root:

```sh
npm run dev:api
```

```sh
npm run dev
```

Storefront: http://localhost:5173. Admin: http://localhost:5173/admin. API documentation: http://127.0.0.1:8000/docs.

The running development preview created during implementation uses `roopjyoti-local-only` as a **local-only demo password**. This is not a production credential and is not the default in the API. Configure your own password before restarting with `npm run dev:api` or deploying.

## Managing Products

Sign in to `/admin` to add, edit, or delete candles and gift sets. Upload up to 10 JPEG, PNG, or WebP images per product (maximum 5 MB each), or add images from the bundled selection. Choose a cover for the catalogue and switch between images in the product details. Existing single-image products and custom external image references remain supported.

Existing sample products automatically switch from the old Unsplash URLs to local image filenames on the next API startup, without replacing product names, prices, descriptions, or custom image choices.

Products persist in `services/api/catalogue.db` and uploaded images in `services/api/uploads` by default. Set `DATABASE_PATH` and optionally `UPLOADS_PATH` to change those locations. Uploads are stored immediately and are not automatically deleted when removed from a product. Changes refresh the admin list immediately. Existing open storefront tabs can be refreshed to fetch the latest catalogue. Unavailable products remain visible but cannot be enquired about from their detail dialog.

Customers can filter, search, sort, inspect product details, and enquire with the product name and price prefilled. WhatsApp and email links appear only when their corresponding environment variables are configured. With neither set, the site displays an enquiries-opening-soon message rather than directing orders to a fabricated contact.

## API Authentication

The public storefront reads products, product images, contact settings, and health without signing in. The admin login accepts `ADMIN_PASSWORD` and issues an eight-hour, HttpOnly, SameSite=Strict session cookie. Creating, editing, or deleting products, uploading images, checking an admin session, and signing out require that cookie. Sessions are stored as keyed hashes in SQLite and are revoked server-side on logout; changing `SESSION_SECRET` invalidates existing sessions. Signing in is rate-limited per client IP in each API process. Set `COOKIE_SECURE=true` when serving the site over HTTPS.

The API and storefront must share an origin so browsers send the admin cookie. Restart the API after changing environment settings. Previously issued sessions are invalidated when upgrading to server-side sessions; sign in again.

The sample names, descriptions, prices, soy-wax claims, burn times, tax wording, and brand story are illustrative. Verify and replace them with your business's actual information before publishing. The bundled candle photos are stock placeholders, not photos of your products; replace them with your own product photography before selling. Images are bundled locally; Google Fonts still requires network access.

The placeholder photos are from Pexels, whose [license](https://www.pexels.com/license/) permits free use on websites. Sources: [c1](https://www.pexels.com/photo/a-candle-on-a-container-near-the-wooden-lid-11137705/), [c2](https://www.pexels.com/photo/candle-in-a-black-container-8282319/), [c3](https://www.pexels.com/photo/glass-candle-jars-on-white-surface-6311850/), [c4](https://www.pexels.com/photo/a-burning-candle-with-blank-label-6311848/), [c5](https://www.pexels.com/photo/burning-candle-on-glass-container-7004674/), [c6](https://www.pexels.com/photo/lighted-candles-in-glass-containers-7004675/), [c7](https://www.pexels.com/photo/jars-with-scented-candles-6311863/), and [c8](https://www.pexels.com/photo/candles-in-jars-6755612/).

## Checks

```sh
npm run build
npm run lint
npm run test:api
```

The API test uses an isolated temporary database and exercises authentication, public reads, create/update/delete, validation, initialization without duplicate seeding, and logout.

## Deployment

Build the frontend with `npm run build`, then serve `apps/web/dist` with a static host configured to fall back to `index.html` for `/admin`. Forward `/api/*` to the FastAPI service on the **same origin**. Vite's development proxy does not run in production, and `vite preview` is not a production API server.

Set a private production password and stable session secret, use HTTPS with `COOKIE_SECURE=true`, and persist/back up both the SQLite database and uploads directory on a writable volume. Do not expose the demo password. Run the initial SQLite service as a single application process: the lightweight login rate limit is in memory. Add shared rate limiting and a managed database before scaling across multiple instances.