const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3001;

// Token da Saipos — coloque aqui ou use variável de ambiente
const SAIPOS_TOKEN = process.env.SAIPOS_TOKEN || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJrZXkiOiJlYzdlN2UwMC03MmMzLTFmNDMtMzdkNS1jODA4NTYxNDQ1YjkiLCJpZCI6IkpYQQiOjE3NzcwNTl9.YUyRrZwvM1o_i6lpanG8sBYCVg7GBoXDA-NEfd__-qA';

// Libera o PizzaCast na Vercel e qualquer origem
app.use(cors({
  origin: '*',
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// ─── HEALTH CHECK ─────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Saipos Proxy - Manet Pizza' });
});

// ─── PROXY: ITENS DE VENDA ────────────────────────────────
app.get('/sales_items', async (req, res) => {
  try {
    // Monta os query params vindos do PizzaCast
    const params = new URLSearchParams();

    // Data — padrão é hoje
    const date = req.query.date || new Date().toISOString().split('T')[0];
    params.append('p_date_column_filter', 'created_at');
    params.append('p_start_date', date + 'T00:00:00');
    params.append('p_end_date', date + 'T23:59:59');

    if (req.query.per_page) params.append('per_page', req.query.per_page);
    if (req.query.page) params.append('page', req.query.page);

    const url = `https://data.saipos.io/v1/sales_items?${params.toString()}`;

    console.log(`[${new Date().toISOString()}] GET ${url}`);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${SAIPOS_TOKEN}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    console.log(`[${new Date().toISOString()}] Status: ${response.status}`);

    res.status(response.status).json(data);

  } catch (error) {
    console.error('Erro no proxy:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ─── PROXY: VENDAS ────────────────────────────────────────
app.get('/sales', async (req, res) => {
  try {
    const params = new URLSearchParams();
    const date = req.query.date || new Date().toISOString().split('T')[0];
    params.append('p_date_column_filter', 'created_at');
    params.append('p_start_date', date + 'T00:00:00');
    params.append('p_end_date', date + 'T23:59:59');
    if (req.query.per_page) params.append('per_page', req.query.per_page);

    const url = `https://data.saipos.io/v1/sales?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${SAIPOS_TOKEN}`,
        'Accept': 'application/json'
      }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Saipos Proxy rodando na porta ${PORT}`);
  console.log(`   GET /sales_items?date=2026-05-15`);
  console.log(`   GET /sales?date=2026-05-15`);
});
