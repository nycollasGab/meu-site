/**
 * Volvo Motores - backend (minimal ready)
 * Run: npm install && node server.js
 */
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const app = express();
app.use(express.json());
const DB = path.join(__dirname, 'volvo.db');
const db = new sqlite3.Database(DB);

function allAsync(sql, params=[]){ return new Promise((res,rej)=> db.all(sql, params, (e,r)=> e?rej(e):res(r))); }
function runAsync(sql, params=[]){ return new Promise((res,rej)=> db.run(sql, params, function(e){ e?rej(e):res(this); })); }
function getAsync(sql, params=[]){ return new Promise((res,rej)=> db.get(sql, params, (e,r)=> e?rej(e):res(r))); }

app.get('/api/stock', async (req,res)=>{ const rows = await allAsync("SELECT * FROM motors ORDER BY model"); res.json(rows); });

app.post('/api/production', async (req,res)=>{
  const { model, quantity } = req.body;
  if(!model || !Number.isInteger(quantity)) return res.status(400).json({error:"invalid"});
  const now = new Date().toISOString();
  await runAsync("INSERT INTO production_entries(model,quantity,created_at) VALUES(?,?,?)", [model, quantity, now]).catch(()=>{});
  const existing = await getAsync("SELECT * FROM motors WHERE model = ?", [model]);
  if(existing){
    await runAsync("UPDATE motors SET quantity = quantity + ? WHERE model = ?", [quantity, model]);
  } else {
    await runAsync("INSERT INTO motors(model,quantity,unit_price,lead_time_days,production_capacity_per_day) VALUES(?,?,?,?,?)",
                 [model, quantity, 1000, 3, 5]);
  }
  const rows = await allAsync("SELECT * FROM motors ORDER BY model");
  res.json({ok:true, stock: rows});
});

app.get('/api/base', async (req,res)=>{
  const orders = await allAsync("SELECT o.*, c.cnpj, c.cep, c.city, c.state FROM orders o JOIN clients c ON c.id = o.client_id ORDER BY o.created_at DESC");
  const result = [];
  for(const o of orders){
    const items = await allAsync("SELECT * FROM order_items WHERE order_id = ?", [o.id]);
    result.push({order: o, items});
  }
  res.json(result);
});

// serve frontend static
const frontendDist = path.join(__dirname, '../frontend/dist');
if(fs.existsSync(frontendDist)){
  app.use(express.static(frontendDist));
  app.get('*', (req,res)=> res.sendFile(path.join(frontendDist,'index.html')));
} else {
  app.get('/', (req,res)=> res.send('Frontend not built. Build frontend and copy to frontend/dist'));
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server running on port', PORT));
