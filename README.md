
# Excel → Label Pengiriman (Vite + React + TypeScript)

Web app untuk mengubah file **Excel/CSV** menjadi **label pengiriman** siap cetak (1/2/3 kolom).

## Fitur
- Upload **.xlsx / .xls / .csv** (sheet pertama).
- Auto-mapping header kolom (nama mirip tetap dikenali).
- Pilih **1 / 2 / 3 kolom**.
- **Print / Save as PDF** via browser.
- Toggle border & compact spacing.
- Sample data untuk coba cepat.

## Mulai Cepat

```bash
pnpm i   # atau: npm i / yarn
pnpm dev # buka http://localhost:5173
```

Build produksi:
```bash
pnpm build
pnpm preview
```

## Struktur
- `src/App.tsx` — logika utama parsing Excel & render label
- `src/styles.css` — styling & print CSS
- `index.html` — entry
- `vite.config.ts`, `tsconfig.json` — konfigurasi project

## Catatan
- Menggunakan [`xlsx`](https://www.npmjs.com/package/xlsx) untuk parsing Excel.
- Print setting disesuaikan di dialog print (A4, margin kecil). Bisa diubah di CSS `@page`.
- Ingin ukuran label custom (A6/A7/cm) atau QR/Barcode dari Resi? Buka issue atau modif `App.tsx` (bagian render label).
