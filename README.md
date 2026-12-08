<<<<<<< HEAD
# DocVerify – A Cryptographic Framework for Secure Digital Document Authentication and Verification
*Using QR Codes, SHA-256 Hashing, and RSA Digital Signatures*

| Layer | Tech |
|---|---|
| Frontend | React (Vite) + Tailwind CSS |
| Backend | Node.js + Express |
| Security | SHA-256, RSA-2048 signatures, QR codes, JWT login, rate limiting |
| Database | Supabase PostgreSQL |
| Deployment | Vercel (two projects: `backend`, `frontend`) |

## Project structure
```
docverify/
├── backend/    (Express API)   src/, schema.sql, scripts/generateKeys.js
└── frontend/   (React app)     src/pages, src/components
```

## How it works
1. **Register** (issuer): upload file + metadata → Document ID → SHA-256 of file bytes → RSA signature → saved in `doc_table` → QR code (link `/verify/<DocID>`).
2. **Verify** (anyone): scan QR / enter ID → upload file → server re-hashes it and decides in this order:
   `NOT FOUND` → `INVALID` (hash or signature fails) → `REVOKED` → `VALID`.
3. **Revoke** (issuer) flips status to `REVOKED`; the same QR now shows REVOKED.
4. Every register / verify / revoke is written to `audit_logs`.

---
# PART A – Run it on your computer

### Step 1: Install tools
- Node.js 18 or newer (https://nodejs.org) – check with `node -v`
- Git (optional, for GitHub/Vercel)
- A free Supabase account (https://supabase.com)

### Step 2: Get the code
Unzip `docverify.zip` (or clone your GitHub repo) and open the folder in VS Code.

### Step 3: Create the Supabase database
1. Supabase → **New project** (save the database password).
2. Open **SQL Editor → New query**, paste everything from `backend/schema.sql`, click **Run**.
   This creates `doc_table` and `audit_logs`.
3. Open **Project Settings → API** and copy:
   - **Project URL**  → `SUPABASE_URL`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (secret! backend only, never in React)

### Step 4: Set up the backend
```bash
cd backend
npm install
npm run keys          # prints RSA_PRIVATE_KEY_B64 and RSA_PUBLIC_KEY_B64
cp .env.example .env  # Windows: copy .env.example .env
```
Edit `backend/.env`: paste the two RSA lines, the two Supabase values, and choose
`ADMIN_EMAIL`, `ADMIN_PASSWORD` and a long random `JWT_SECRET`.
Keep `FRONTEND_URL=http://localhost:5173`.

Start it:
```bash
npm run dev
```
Open http://localhost:5000 – you should see `{"name":"DocVerify API","status":"ok"}`.

### Step 5: Set up the frontend (new terminal)
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000
npm run dev
```
Open http://localhost:5173.

### Step 6: Test all four outcomes (matches your report's test cases)
1. **Issuer login** → log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. **Register document**: upload a PDF + fill details → note the Document ID, download the QR.
3. **Verify** (`/verify`): enter the ID, upload the *same* PDF → **VALID**.
4. Open the PDF copy, change anything (or re-save it), verify again → **INVALID**.
5. Dashboard → Documents → **Revoke**, verify the original again → **REVOKED**.
6. Verify with ID `DOC-000000000` → **NOT FOUND**.
7. Dashboard → **Audit log** shows each action.

QR scanning needs camera permission; it works on `localhost` and on HTTPS (Vercel). To test on a phone, use your deployed URL.

---
# PART B – Deploy on Vercel (free)

Deploy the **backend first**, then the frontend.

### Step 1: Push to GitHub
```bash
cd docverify
git init && git add . && git commit -m "DocVerify"
# create an empty GitHub repo, then:
git remote add origin https://github.com/<you>/docverify.git
git push -u origin main
```
(`.env` is git-ignored, so your secrets are not uploaded.)

### Step 2: Deploy the backend
1. Vercel → **Add New → Project** → import the repo.
2. **Root Directory: `backend`**. Framework preset: Other.
3. Add **Environment Variables** (same names as `.env`):
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`,
   `RSA_PRIVATE_KEY_B64`, `RSA_PUBLIC_KEY_B64`, and `FRONTEND_URL` (temporarily `http://localhost:5173`).
4. Deploy. Note the URL, e.g. `https://docverify-api.vercel.app`, and check it shows the status JSON.

> Use the **same RSA keys** you used locally if you want already-registered documents to keep verifying. Changing keys makes old signatures fail.

### Step 3: Deploy the frontend
1. Vercel → **Add New → Project** → same repo.
2. **Root Directory: `frontend`**. Framework preset: Vite.
3. Environment variable: `VITE_API_URL` = your backend URL (no trailing slash).
4. Deploy. Note the URL, e.g. `https://docverify.vercel.app`.

### Step 4: Connect them
In the **backend** project → Settings → Environment Variables, set
`FRONTEND_URL=https://docverify.vercel.app` (your real frontend URL), then **Redeploy** the backend.
This allows CORS and makes QR codes point to your live site.

Done: register a document on the live site, scan its QR code with your phone, and verify.

---
# Troubleshooting
| Problem | Fix |
|---|---|
| `RSA keys missing` | Run `npm run keys`, paste both lines in `.env` / Vercel env, redeploy |
| `Cannot reach the server` | Backend not running, or wrong `VITE_API_URL` |
| CORS error in browser | `FRONTEND_URL` in backend must exactly match the frontend URL (no trailing slash) |
| `relation "doc_table" does not exist` | Run `schema.sql` in Supabase SQL Editor |
| Upload fails on Vercel | Vercel functions accept about 4.5 MB bodies; the app limits files to 4 MB |
| Login always fails | Check `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `JWT_SECRET` are set |
| Old documents became INVALID | RSA keys were changed after registration |

# Security notes (for your viva)
- Private key lives only in server environment variables; it never reaches the browser.
- The signature covers `DocumentID:SHA-256`, so a signature cannot be reused for another ID.
- Supabase tables have Row Level Security on with no public policies; only the backend (service-role key) can read or write.
- Issuer login uses JWT; verify and login endpoints are rate-limited; file size capped at 4 MB.
- A QR code only carries a link. It does not prove authenticity by itself; the hash and signature checks do.
- Issuer login is a single admin account from environment variables. Multiple issuers with Supabase Auth would be a future enhancement.
=======
# Final-Year-Project
Developed a Cryptographic Framework for Secure Digital Document Authentication and Verification using SHA-256, RSA digital signatures, and QR codes to authenticate academic documents, detect tampering, and enable instant verification. Built with React.js, Node.js, Express.js, and Supabase.
>>>>>>> b2328a9589c1d35dc6541faa25fb3496b31a1a42
