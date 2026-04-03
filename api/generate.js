export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { image, style } = req.body;

    if (!image || !style) {
      return res.status(400).json({ error: 'Missing image or style' });
    }

    // Style prompts
    const stylePrompts = {
      renaissance: 'oil painting in renaissance style, museum quality, classical art, detailed brushwork, warm colors',
      cubism: 'cubist art style, geometric shapes, Picasso inspired, abstract, faceted planes, multiple perspectives',
      graffiti: 'street art graffiti style, urban, vibrant colors, spray paint, bold outlines, modern art',
      watercolor: 'watercolor painting style, soft edges, flowing water colors, artistic, translucent, elegant'
    };

    const prompt = stylePrompts[style] || stylePrompts.renaissance;

    // Use Replicate API (image-to-image style transfer)
    const replicateApiKey = process.env.REPLICATE_API_TOKEN;
    
    if (!replicateApiKey) {
      console.error('REPLICATE_API_TOKEN not set');
      return res.status(500).json({ 
        error: 'API not configured. Please set REPLICATE_API_TOKEN.',
        imageUrl: null
      });
    }

    // Convert base64 to data URL if needed
    const imageDataUrl = image.startsWith('data:') ? image : `data:image/png;base64,${image}`;

    // Use stable-diffusion-img2img for style transfer
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${replicateApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: 'a9758cbfbd5f3c2307d6247e0bb28bb7e4ead443924a0d5a5e16db8ee6c16b13', // stable-diffusion-img2img
        input: {
          prompt: prompt,
          image: imageDataUrl,
          num_outputs: 1,
          num_inference_steps: 50,
          guidance_scale: 7.5,
          strength: 0.8
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Replicate error:', error);
      return res.status(500).json({ 
        error: `Replicate API error: ${error.detail || 'Unknown error'}`,
        imageUrl: null
      });
    }

    const prediction = await response.json();

    // Poll for completion (simple polling, Replicate usually completes in 30-60s)
    let completed = false;
    let attempts = 0;
    const maxAttempts = 60; // 60 attempts = 2 minutes max

    while (!completed && attempts < maxAttempts) {
      const checkResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
        headers: {
          'Authorization': `Token ${replicateApiKey}`,
        }
      });

      const checkData = await checkResponse.json();

      if (checkData.status === 'succeeded') {
        completed = true;
        if (checkData.output && checkData.output.length > 0) {
          return res.status(200).json({
            imageUrl: checkData.output[0],
            status: 'success'
          });
        }
      } else if (checkData.status === 'failed') {
        return res.status(500).json({ 
          error: `Generation failed: ${checkData.error || 'Unknown error'}`,
          imageUrl: null
        });
      }

      // Wait 2 seconds before next poll
      await new Promise(resolve => setTimeout(resolve, 2000));
      attempts++;
    }

    if (!completed) {
      return res.status(408).json({ 
        error: 'Generation timeout (exceeded 2 minutes)',
        imageUrl: null
      });
    }

  } catch (error) {
    console.error('Generation error:', error);
    return res.status(500).json({ 
      error: `Server error: ${error.message}`,
      imageUrl: null
    });
  }
}
