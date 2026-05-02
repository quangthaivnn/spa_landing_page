import fs from 'fs';

async function testDelete() {
  const url = 'https://spa-management-system-cloudflare-r2.quangthaivnn.workers.dev/landing_combos/1777606017910-c844dd89-42d4-42b7-a8a2-2b2dfc836a87-image.png'; // Guessing the full filename from the screenshot
  const deleteUrl = 'https://spa-management-system-cloudflare-r2.quangthaivnn.workers.dev/delete-image';
  
  const key = 'landing_combos/1777606017910-c844dd89-42d4-42b7-a8a2-2b2dfc836a87-image.png'; // Need the exact key though. I don't know the exact key.
  
  const res = await fetch(deleteUrl, {
    method: 'OPTIONS',
    headers: {
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
      'Origin': 'http://localhost:5173'
    }
  });
  console.log('OPTIONS status:', res.status);
  console.log('OPTIONS headers:', Object.fromEntries(res.headers.entries()));
}

testDelete().catch(console.error);
