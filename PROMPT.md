# SPEC: Halaman Login (Email/Password + Google OAuth)

## Konteks
Bangun halaman login production-ready berdasarkan desain Figma.
Jangan generate seluruh file sekaligus — kerjakan per bagian,
berhenti dan tunggu review saya setelah tiap bagian.

Referensi desain: https://www.figma.com/design/vZx4pLAbth2JEyGusJiv5D/Glass-Effect-Login-Page--Community-?node-id=203-3

## Stack
- Frontend: React 18 + Vite + TypeScript + Tailwind CSS
- Form: react-hook-form + zod
- HTTP: axios (instance terpusat, dengan interceptor)
- Routing: react-router-dom v6
- Backend (sudah ada): FastAPI, base URL dari `VITE_API_BASE_URL`

## Referensi Desain
Ambil design token dari Figma via MCP. JANGAN hardcode nilai
yang bisa dibaca dari file. Yang dibutuhkan:
- Palet warna (primary, error, border, muted)
- Skala spacing & border-radius
- Font family, size, line-height, weight
Kalau ada token yang nggak ketemu, TANYA ke saya. Jangan ngarang nilai.

## Kontrak API

### 1. Login standar
POST /api/v1/auth/login
Body:    { "email": string, "password": string }
200:     { "access_token": string, "refresh_token": string, "user": {...} }
401:     { "detail": "Invalid credentials" }
422:     { "detail": [{ "loc": [...], "msg": string }] }
429:     { "detail": "Too many attempts", "retry_after": number }

### 2. Google OAuth (flow: Authorization Code + PKCE)
GET  /api/v1/auth/google/authorize  -> { "authorization_url", "state" }
GET  /api/v1/auth/google/callback?code=...&state=...
200: sama seperti response login standar

## Kebutuhan Fungsional

### Form login
- Field: email, password (dengan toggle show/hide)
- Validasi zod, jalan on-blur, bukan on-change (biar nggak berisik)
- Tombol submit disabled selama request berjalan + spinner
- Checkbox "Ingat saya"
- Link "Lupa password"

### Google Sign-In
- Tombol Google (ikon resmi, hierarki visual secondary)
- Klik -> panggil /google/authorize, simpan `state` ke sessionStorage, redirect
- Halaman callback: VERIFIKASI `state` cocok sebelum tukar code.
  Kalau nggak cocok, tolak dan tampilkan error. Ini WAJIB (proteksi CSRF).
- Tampilkan loading state selama pertukaran token

### Penanganan token
- Simpan `access_token` di memori (React context), BUKAN localStorage
- `refresh_token` diasumsikan httpOnly cookie dari backend
- Axios interceptor: kalau 401, coba refresh sekali, retry request asli.
  Kalau refresh gagal -> bersihkan state auth, redirect ke /login
- Cegah storm request refresh: kalau ada beberapa request 401 barengan,
  antrikan dan tunggu satu panggilan refresh saja

### Error state (semua harus ditangani, jangan cuma happy path)
- 401 -> pesan inline di bawah form, jangan alert()
- 422 -> map ke field yang bersangkutan
- 429 -> disable form, tampilkan countdown dari retry_after
- Network error -> banner "Gagal terhubung", tombol coba lagi
- OAuth state mismatch -> pesan error keamanan spesifik

### Aksesibilitas
- Label terhubung ke input, bukan cuma placeholder
- Error diumumkan lewat aria-live="polite"
- Fokus keyboard terlihat jelas
- Bisa submit dengan Enter

## Larangan
- Jangan simpan token di localStorage/sessionStorage
- Jangan pakai window.alert atau console.log di kode final
- Jangan bikin custom hook auth kalau cuma dipakai satu tempat
- Jangan tambah dependency di luar daftar stack tanpa nanya

## Urutan Pengerjaan
1. Tarik design token dari Figma, tampilkan ke saya untuk dicek
2. Skema validasi zod + tipe TypeScript
3. Komponen UI presentational (tanpa logic)
4. Axios instance + interceptor refresh
5. Auth context + hook useAuth
6. Rangkai form login
7. Flow Google OAuth + halaman callback
8. Verifikasi tiap error state secara manual

Berhenti setelah tiap langkah. Tunggu konfirmasi saya.
