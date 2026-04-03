# 🧪 Test Checklist

After deploying to Vercel, verify:

## Frontend (Visual)
- [ ] Page loads at `https://dog-art-generator.vercel.app`
- [ ] Purple gradient background visible
- [ ] Title "🎨 Dog Art" displays
- [ ] Upload area is clickable
- [ ] 4 style buttons visible (Renaissance, Cubism, Street Art, Watercolor)
- [ ] "Generate Art" button disabled until image uploaded

## Upload Test
- [ ] Click upload area → file picker opens
- [ ] Drag & drop works
- [ ] Preview shows after image selected
- [ ] File size displayed
- [ ] "Generate Art" button becomes enabled

## Generation Test (requires Replicate API token)
1. Upload a dog photo (JPEG or PNG)
2. Click "Renaissance Oil" style
3. Click "Generate Art"
4. Verify:
   - [ ] Loading spinner shows: "Creating your dog art..."
   - [ ] Processing takes 20-40 seconds (Replicate latency)
   - [ ] Styled image appears
   - [ ] Download button becomes active

## Download Test
- [ ] Click "Download PNG"
- [ ] File downloads as `dog-art-{style}-{timestamp}.png`
- [ ] Can open in image viewer

## Error Handling
- [ ] Upload non-image file → error shown
- [ ] Upload >5MB file → error shown
- [ ] Missing API token → graceful error message
- [ ] Network error → error message displayed

## API Direct Test (curl)
```bash
# Test API endpoint with base64 image
curl -X POST https://dog-art-generator.vercel.app/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "image": "base64_here",
    "style": "renaissance"
  }' | jq .
```

Expected response:
```json
{
  "imageUrl": "https://...",
  "status": "success"
}
```

---

**When all checks pass: LIVE & READY!** 🚀
