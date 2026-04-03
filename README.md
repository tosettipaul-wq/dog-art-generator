# 🎨 Dog Art Generator

Transform your dog's photo into stunning artwork with AI-powered style transfer.

## Features

✅ Upload dog photos (JPEG/PNG)  
✅ 4 art styles: Renaissance Oil, Cubism, Street Art, Watercolor  
✅ AI-powered style transfer via Replicate API  
✅ Download generated art as PNG  
✅ Fast processing (<30 seconds)  
✅ Zero authentication needed  

## Quick Start

1. Clone repo
2. Set `REPLICATE_API_TOKEN` env var
3. Deploy to Vercel: `vercel deploy`
4. Upload dog photo
5. Select art style
6. Download result

## API

**POST /api/generate**

```json
{
  "image": "base64_encoded_image",
  "style": "renaissance|cubism|graffiti|watercolor"
}
```

Response:
```json
{
  "imageUrl": "https://...",
  "status": "success"
}
```

## Tech Stack

- Frontend: HTML + Vanilla JS (single file)
- Backend: Vercel Edge Function (serverless)
- AI: Replicate API (Stable Diffusion img2img)

## Environment

Set in Vercel Project Settings → Environment Variables:
```
REPLICATE_API_TOKEN=your_token_here
```

## Deploy

```bash
vercel deploy --prod
```

---

Built for hundehelfer ecosystem. Made with 🐕 for dog lovers.
