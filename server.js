const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3001;

const SAIPOS_TOKEN = process.env.SAIPOS_TOKEN || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJrZXkiOiJlYzdlN2UwMC03MmMzLTFmNDMtMzdkNS1jODA4NTYxNDQ1YjkiLCJpYXQiOjE3NzcwNTI0NTV9.YUyRrZwvM1o_i6lpanG8sBYCVg7GBoXDA-NEfd__-qA';

app.use(cors({ origin: '*', methods: ['GET', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'Saipos Proxy - Manet Pizza' });
});

app.get('/sales_items', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const limit = req.query.per_page || '200';
    const offset = req.query.page ? (parseInt(req.query.page) - 1) * parseInt(limit) : 0;

    const params = new URLSearchParams();
    params.append('p_date_column_filter', 'created_at');
    params.append('p_filter_date_start', date + 'T00:00:00');
    params.append('p_filter_date_end', date + 'T23:59:59');
    params.append('p_limit', limit);
    params.append('p_offset', String(offset));

    const url = `https://data.saipos.io/v1/sales_items?${params.toString()}`;
    console.log(`[${new Date().toISOString()}] GET ${url}`);

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${SAIPOS_TOKEN}`, 'Accept': 'application/json' }
    });

    const data = await response.json();
    console.log(`[${new Date().toISOString()}] Status: ${response.status}`);
    res.status(response.status).json(data);

  } catch (error) {
    console.error('Erro:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Saipos Proxy rodando na porta ${PORT}`);
});
