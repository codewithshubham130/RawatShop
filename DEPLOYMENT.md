# RawatShop deployment

## 1. MongoDB Atlas
1. Create a MongoDB Atlas cluster and database user.
2. Allow the Render service to connect in Atlas Network Access (for a quick setup, use 0.0.0.0/0 and a strong database password).
3. Copy the Atlas connection string. Keep it private.

## 2. Deploy the backend on Render
Create a **Web Service** from this repository:
- Root Directory: `backend`
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`

Add these environment variables in Render (never commit real values):
- `NODE_ENV` = `production`
- `MONGODB_URI` = your private MongoDB Atlas connection string
- `JWT_SECRET` = a long, random secret
- `JWT_EXPIRES_IN` = `7d`
- `CLIENT_URL` = your deployed frontend URL (no trailing slash)

After deployment, test `https://YOUR-BACKEND.onrender.com/api/health`. It should return JSON with `ok: true`.

## 3. Deploy the frontend on Render
Create a **Static Site** from the same repository:
- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

Set this environment variable in the Static Site:
- `VITE_API_URL` = `https://YOUR-BACKEND.onrender.com/api`

Redeploy the static site after adding or changing this variable. Vite embeds it at build time.

## 4. Connect CORS
Once the frontend URL is known, set the backend `CLIENT_URL` to that exact URL and redeploy the backend. If you use more than one frontend URL, separate them with commas.

## 5. Add demo products
After the backend has its MongoDB connection configured, run the seed script once from the backend environment:
`npm run seed`

The seed script upserts the sample products. Do not run it repeatedly unless you want to refresh those demo product records.

## 6. Final checks
- Open `/api/health` on the backend.
- Open the frontend and confirm products load.
- Register a test customer and sign in.
- Add a product to cart and test checkout only after confirming the database and stock are configured.
- Keep `.env` files and production secrets out of GitHub.

## 7. Create the first admin account
1. Deploy the backend and connect MongoDB.
2. Register a normal account through the website using the email you want as admin.
3. In Render, open the backend service's **Shell**.
4. Run the one-time command below, replacing the email with that already-registered account:
   `ADMIN_EMAIL=you@example.com npm run make-admin`
5. Sign out and sign in again on the website. Open `/admin`.

Only run this command for an account you control. Do not expose ADMIN_EMAIL or database credentials publicly. Admin access is based on the role stored in MongoDB.
