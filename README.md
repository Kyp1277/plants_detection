# LeafScope Frontend

Frontend statis untuk backend klasifikasi penyakit tanaman berbasis MobileNetV2.

## Menjalankan lokal

Buka `index.html` secara langsung atau jalankan static server:

```bash
npx serve .
```

Backend API yang digunakan:

```text
https://kypli-plant-disease-api.hf.space
```

## Deploy GitHub Pages

Aktifkan GitHub Pages pada **Settings > Pages**, pilih **Deploy from a branch**,
lalu gunakan branch `main` dan folder `/ (root)`.

## Teknologi

- HTML, CSS, dan JavaScript
- Lucide Icons
- Hugging Face FastAPI backend
- CNN transfer learning MobileNetV2

Visual daun pada `assets/leaf-diagnosis-workbench.png` dibuat khusus untuk
antarmuka ini menggunakan OpenAI image generation.
