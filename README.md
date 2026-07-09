# Login Page — Frontend

Halaman login production-ready: email/password + Google OAuth (Authorization Code + PKCE), dibangun sesuai spesifikasi di `PROMPT.md`.

## Stack

- React 18 + Vite + TypeScript
- Tailwind CSS v4
- react-hook-form + zod (`@hookform/resolvers` sebagai jembatan keduanya)
- axios (instance terpusat + interceptor refresh token)
- react-router-dom v6

## Menjalankan

```bash
npm install
cp .env.example .env.local   # sesuaikan VITE_API_BASE_URL kalau backend tidak di localhost:8000
npm run dev                  # default port 5173
```

Butuh backend jalan bersamaan — lihat `backend/README.md`.

## Struktur

```
src/
├── types/auth.types.ts        # tipe TS mengikuti kontrak API (LoginRequest, LoginResponse, error shapes, dst.)
├── schemas/auth.schema.ts     # skema validasi zod untuk form login
├── lib/
│   ├── authStore.ts           # penyimpanan access_token + user di memori (BUKAN localStorage), pola subscribe/notify
│   ├── apiClient.ts           # instance axios terpusat + interceptor refresh-on-401 (dengan antrian anti thundering-herd)
│   └── googleAuth.ts          # mulai flow Google OAuth (authorize + simpan state CSRF ke sessionStorage)
├── context/AuthContext.tsx    # AuthProvider + useAuth(), sinkron ke authStore via useSyncExternalStore
├── components/
│   ├── ui/                    # komponen presentational murni (TextField, PasswordField, Button, dst.)
│   └── LoginFormView.tsx      # rangkaian semua field form, terima semua state/handler lewat props
└── pages/
    ├── LoginPage.tsx          # container: react-hook-form + zod + apiClient, mapping semua error state
    ├── OAuthCallbackPage.tsx  # verifikasi state CSRF, tukar code, redirect
    └── HomePage.tsx           # halaman placeholder setelah login sukses (di luar scope spec awal)
```

## Keputusan desain penting

- **Token access disimpan di memori (React context), bukan localStorage/sessionStorage.** `refresh_token` diasumsikan httpOnly cookie dari backend — frontend tidak pernah membacanya langsung.
- **Validasi form jalan on-blur**, bukan on-change, supaya tidak berisik saat mengetik.
- **State OAuth (CSRF nonce)** disimpan sementara di `sessionStorage` (bukan token, cuma nonce) dan **wajib** dicocokkan sebelum menukar `code` di halaman callback — kalau tidak cocok, proses ditolak dengan pesan keamanan spesifik.
- **Interceptor axios**: refresh 401 sekali, request-request yang gagal 401 secara bersamaan diantrikan supaya cuma ada satu panggilan refresh yang benar-benar terjadi.
- **Design token di `src/index.css` (`@theme`) masih placeholder** — belum berhasil ditarik dari Figma (MCP kena rate limit saat pengerjaan). Perlu direview manual terhadap desain asli sebelum dianggap final.

## Setup Google OAuth Client (Google Cloud Console)

1. **APIs & Services → Credentials → Create OAuth client ID** (tipe Web application)
   - Authorized JavaScript origins: `http://localhost:5173` (+ origin production nanti)
   - Authorized redirect URIs: `http://localhost:5173/auth/callback` (+ URL production nanti)
2. **APIs & Services → OAuth consent screen**
   - User Type: **External** (kecuali kamu di Google Workspace org dan sengaja mau Internal)
   - Selama app belum di-publish/verifikasi, tambahkan akun yang dipakai testing ke **Test users**
3. Client ID & Client Secret hasil dari langkah 1 dipakai di **backend** (`backend/.env`), bukan di frontend.

## Build

```bash
npm run build
```

## Skrip

| Perintah | Keterangan |
|---|---|
| `npm run dev` | Dev server (HMR) |
| `npm run build` | Type-check (`tsc -b`) + build production |
| `npm run preview` | Preview hasil build |
| `npm run lint` | Oxlint |
