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

## Deploy Vercel

Import repository `Kyp1277/plants_detection` pada Vercel. Pilih preset
**Other**, kosongkan Build Command, dan gunakan `.` sebagai Output Directory.
Setiap push ke branch `main` akan otomatis memicu deployment baru.

## Teknologi

- HTML, CSS, dan JavaScript
- Lucide Icons
- Hugging Face FastAPI backend
- CNN transfer learning MobileNetV2

Visual daun pada `assets/leaf-diagnosis-workbench.png` dibuat khusus untuk
antarmuka ini menggunakan OpenAI image generation.
