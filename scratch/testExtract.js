import fs from 'fs';

async function testUpload() {
  const baseUrl = 'https://spa-management-system-cloudflare-r2.quangthaivnn.workers.dev';
  
  const form = new FormData();
  const fileContent = new Blob(['fake image content'], { type: 'image/png' });
  form.append('file', fileContent, 'test.png');
  form.append('folder', 'landing_test');
  
  const uploadRes = await fetch(`${baseUrl}/upload`, {
    method: 'POST',
    body: form
  });
  const uploadData = await uploadRes.json();
  console.log('Returned URL from worker:', uploadData.url);
}

testUpload().catch(console.error);
