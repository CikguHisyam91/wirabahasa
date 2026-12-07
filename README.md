# Wira Bahasa: Misi Kontra

Game web Bahasa Melayu gaya tembak-menembak untuk murid Tahun 1–6. Percuma, tanpa pelayan, berjalan terus dalam pelayar dan telefon.

## Fail yang perlu ada

```
index.html        ← game (wajib, huruf kecil semua)
soalan.js         ← bank soalan 100+ setiap Tahun
assets/           ← gambar (latar, sprite, potret)
  bg/  sprites/  ui/  potret/
README.md
```

## Muat naik ke GitHub Pages (tanpa Git)

1. Buka repo di GitHub → **Add file → Upload files**.
2. Seret `index.html`, `soalan.js` dan **seluruh folder `assets`** ke kotak muat naik (folder akan kekal tersusun).
3. Tekan **Commit changes**.
4. Kali pertama sahaja: **Settings → Pages** → **Deploy from a branch** → branch `main`, folder `/ (root)` → **Save**.
5. Tunggu 1–2 minit, buka `https://cikguhisyam91.github.io/wirabahasa/` dan tekan **Ctrl + Shift + R**.

## Tukar potret wira & Cikgu Bahasa

1. Letak gambar PNG (latar lutsinar, < 300KB) dalam `assets/potret/`, cth `wira.png` dan `cikgu.png`.
2. Dalam `index.html`, cari baris `const POTRET={};` dan tukar kepada:
   `const POTRET={potWira:"potret/wira.png",potCikgu:"potret/cikgu.png"};`
3. Jika tiada gambar, game guna emoji sebagai ganti.

## Ubah soalan

Buka `soalan.js`. Setiap soalan: `{"t":"Topik","q":"Soalan","o":["JAWAPAN BETUL","salah","salah","salah"]}` — jawapan betul **sentiasa pertama** (game akan acak susunan).
