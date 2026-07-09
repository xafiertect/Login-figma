# Login Backend

FastAPI backend yang mengimplementasikan kontrak API yang dipakai frontend `Login-new` (lihat `../PROMPT.md` § Kontrak API).

## Stack

- FastAPI + Uvicorn
- SQLAlchemy + SQLite (file lokal, zero-setup)
- `python-jose` — JWT access & refresh token
- `bcrypt` — hash password
- `httpx` — panggil endpoint Google OAuth
- Rate limiter & OAuth-state store: **in-memory** (lihat catatan keterbatasan di bawah)

## Menjalankan

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env: isi JWT_SECRET (random string panjang) dan
# GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET dari Google Cloud Console

uvicorn app.main:app --reload --port 8000
```

Server jalan di `http://localhost:8000`. Saat startup, tabel dibuat otomatis dan satu **user demo** di-seed (default `demo@example.com` / `Demo1234!`, bisa diubah lewat `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` di `.env`).

## Environment variables (`.env`)

| Variabel | Default | Keterangan |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./app.db` | Connection string SQLAlchemy |
| `JWT_SECRET` | — (wajib diisi) | Secret buat sign JWT. Random string panjang, jangan dipakai ulang dari contoh |
| `JWT_ALGORITHM` | `HS256` | |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `15` | Umur access token |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | Umur refresh token (di cookie httpOnly) |
| `GOOGLE_CLIENT_ID` | — (wajib diisi) | Dari Google Cloud Console → Credentials |
| `GOOGLE_CLIENT_SECRET` | — (wajib diisi) | Idem — **jangan pernah commit ke git atau taruh di frontend** |
| `GOOGLE_REDIRECT_URI` | `http://localhost:5173/auth/callback` | Harus persis sama dengan yang didaftarkan di Google Console |
| `FRONTEND_ORIGIN` | `http://localhost:5173` | Dipakai untuk CORS (`allow_origins`) |
| `COOKIE_SECURE` | `false` | Set `true` kalau sudah di-serve lewat HTTPS (production) |
| `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` | `demo@example.com` / `Demo1234!` | User contoh untuk testing login manual |
| `RATE_LIMIT_MAX_ATTEMPTS` | `5` | Jumlah gagal login sebelum kena lockout |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | Jendela waktu hitung percobaan gagal |
| `RATE_LIMIT_LOCKOUT_SECONDS` | `30` | Lama lockout (dikirim sebagai `retry_after`) |

## Endpoint

### `POST /api/v1/auth/login`
Body: `{ "email": string, "password": string }`

| Status | Body |
|---|---|
| 200 | `{ access_token, refresh_token, user }` + `Set-Cookie: refresh_token` (httpOnly) |
| 401 | `{ "detail": "Invalid credentials" }` |
| 422 | `{ "detail": [{ "loc": [...], "msg": string }] }` (validasi otomatis dari FastAPI/Pydantic) |
| 429 | `{ "detail": "Too many attempts", "retry_after": number }` |

### `POST /api/v1/auth/refresh`
Tidak butuh body — baca `refresh_token` dari cookie httpOnly. Rotasi token (refresh token lama diganti baru).

| Status | Body |
|---|---|
| 200 | sama seperti login |
| 401 | cookie tidak ada / token invalid / expired |

### `GET /api/v1/auth/google/authorize`
Generate PKCE (`code_verifier` disimpan server-side, dikaitkan ke `state`) dan bangun URL consent Google.

Response 200: `{ "authorization_url": string, "state": string }`

### `GET /api/v1/auth/google/callback?code=...&state=...`
Tukar `code` ke Google (pakai `code_verifier` yang disimpan dari langkah authorize), ambil profil user, buat/lookup user lokal berdasarkan email, terbitkan token.

| Status | Body |
|---|---|
| 200 | sama seperti login |
| 401 | `state` tidak dikenal/kedaluwarsa, atau pertukaran code ke Google gagal |

## Setup Google OAuth (di Google Cloud Console)

1. **APIs & Services → Credentials → Create OAuth client ID** (Web application)
   - Authorized JavaScript origins: `http://localhost:5173`
   - Authorized redirect URIs: `http://localhost:5173/auth/callback`
   - Salin Client ID & Client Secret ke `.env`
2. **APIs & Services → OAuth consent screen**
   - User Type → **External** (kalau bukan Google Workspace org internal)
   - Selama status app masih **Testing**, tambahkan email yang dipakai testing ke **Test users** — kalau tidak, Google akan menolak dengan `Error 403: org_internal` atau `access_denied`.

## Keterbatasan (harus tahu sebelum production)

- **Rate limiter & OAuth-state store in-memory** (dict Python di RAM proses) — hilang tiap restart, dan **tidak aman untuk multi-worker/multi-instance** (tiap worker punya state sendiri-sendiri). Untuk production, pindahkan ke Redis atau storage bersama.
- **Tidak ada endpoint register** — sengaja, karena scope awal cuma login. User dari Google OAuth otomatis dibuat saat callback pertama kali (tanpa password — tidak bisa login manual dengan email itu kecuali set password lewat mekanisme lain).
- CORS di-set untuk satu origin (`FRONTEND_ORIGIN`) — kalau butuh multi-origin (staging, prod, dst.), sesuaikan `CORSMiddleware` di `app/main.py`.

## Menjalankan test manual cepat (curl)

```bash
# Login sukses
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"Demo1234!"}' -c cookies.txt

# Refresh pakai cookie dari login
curl -X POST http://localhost:8000/api/v1/auth/refresh -b cookies.txt

# Mulai flow Google
curl http://localhost:8000/api/v1/auth/google/authorize
```
