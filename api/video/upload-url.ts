/**
 * Vercel Serverless Function (Node.js)
 * API để lấy Upload URL từ Cloudflare Stream mà không để lộ Token ở Frontend
 */

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
  const STREAM_TOKEN = process.env.CLOUDFLARE_STREAM_TOKEN;

  if (!ACCOUNT_ID || !STREAM_TOKEN) {
    return res.status(500).json({ message: 'Cloudflare configuration missing' });
  }

  try {
    const cfResponse = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/stream/direct_upload`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${STREAM_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          maxDurationSeconds: 3600, // Tối đa 1h
        }),
      }
    );

    const data = await cfResponse.json();

    if (!data.success) {
      return res.status(500).json({ message: 'Cloudflare Stream API error', detail: data.errors });
    }

    return res.status(200).json({
      uploadURL: data.result.uploadURL,
      uid: data.result.uid,
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
}
