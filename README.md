# FERLI AI OFFICE

Dashboard virtual company untuk Ferli Corporation: 9 divisi, AI employees, task center, activity stream, dan AI Director.

## Jalankan lokal

1. Install Node.js 18+.
2. Buka folder project di terminal.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `OPENAI_API_KEY` dengan API key dari akun OpenAI API.
6. Jalankan `npm start`.
7. Buka `http://localhost:3000`.

Tanpa API key, dashboard tetap terbuka untuk melihat UI, tetapi eksekusi AI akan masuk antrean lokal dan tidak menghasilkan jawaban AI sungguhan.

## Deploy

Deploy sebagai Node.js service (misalnya Render, Railway, atau VPS), bukan static-only hosting, karena endpoint AI berada di `server.js`. Set environment variables `OPENAI_API_KEY`, `OPENAI_MODEL`, dan `PORT` di dashboard hosting. Jangan pernah commit `.env` atau menaruh API key di `public/app.js`.

## Catatan kemampuan

AI Director saat ini menganalisis instruksi dan menyusun rencana/tugas dalam bentuk JSON. Agent belum menjalankan pekerjaan eksternal secara mandiri. Untuk eksekusi nyata (email, file, posting, CRM, dan lain-lain), perlu integrasi tools/API per layanan, izin akses, penyimpanan database, serta approval untuk tindakan berisiko.
