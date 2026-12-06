require('dotenv').config();
const express = require('express');
const path = require('path');
const OpenAI = require('openai');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json({limit:'1mb'}));
app.use(express.static(path.join(__dirname,'public')));
const aiReady = Boolean(process.env.OPENAI_API_KEY);
const client = aiReady ? new OpenAI({apiKey:process.env.OPENAI_API_KEY}) : null;
app.get('/api/health',(req,res)=>res.json({ok:true,aiReady,provider:'OpenAI',mode:aiReady?'ai':'demo'}));
app.post('/api/execute',async(req,res)=>{
  const instruction=String(req.body?.instruction||'').trim();
  const departments=Array.isArray(req.body?.departments)?req.body.departments:[];
  if(!instruction)return res.status(400).json({error:'Instruksi tidak boleh kosong.'});
  if(instruction.length>12000)return res.status(413).json({error:'Instruksi terlalu panjang.'});
  if(!client)return res.status(503).json({error:'OPENAI_API_KEY belum diatur. Tambahkan API key di file .env pada server.'});
  const org=departments.map(d=>`${d.name}: ${(d.members||[]).join(', ')}`).join('\n');
  try{
    const response=await client.responses.create({
      model:process.env.OPENAI_MODEL || 'gpt-5',
      instructions:`Kamu adalah AI Director untuk Ferli Corporation, perusahaan virtual dengan 9 divisi dan AI employees. Tugasmu memahami instruksi direktur, membuat rencana kerja yang realistis, membagi tugas ke divisi yang paling relevan, dan menetapkan hasil yang bisa diperiksa. Jangan mengklaim telah melakukan tindakan eksternal seperti mengirim email, memposting konten, membeli barang, atau mengubah file. Kamu hanya menyusun rencana dan pekerjaan yang dapat dilakukan dalam sistem ini. Jawab dalam Bahasa Indonesia. Kembalikan JSON valid saja dengan bentuk: {"summary":"ringkasan singkat","plan":{"title":"judul workflow","departments":[{"id":"department_id","name":"nama divisi","reason":"alasan"}],"tasks":[{"department":"nama divisi","assignee":"nama agent atau peran","task":"instruksi kerja spesifik","deliverable":"hasil yang diharapkan","priority":"high|medium|low"}],"next_steps":["langkah berikutnya"]}}. Pilih hanya dari daftar divisi berikut dan jangan membuat divisi/pegawai baru:\n${org}`,
      input:instruction
    });
    const raw=response.output_text||'';
    let parsed;
    try{parsed=JSON.parse(raw.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));}
    catch{ return res.status(502).json({error:'AI memberikan jawaban yang tidak dapat dibaca. Coba ulangi instruksi.'}); }
    res.json(parsed);
  }catch(error){
    console.error('AI request failed:',error?.message||error);
    res.status(500).json({error:'AI gagal memproses instruksi. Periksa API key, model, dan billing akun API.'});
  }
});
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.listen(PORT,()=>console.log(`FERLI AI running at http://localhost:${PORT}`));
