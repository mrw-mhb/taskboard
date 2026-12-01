const express = require('express');
const pool = require('./db');
const app = express();

const PORT = process.env.APP_PORT; //port récupéré depuis une var d'environnement et non codé en dur

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Bienvenue sur TaskBoard !');
});

app.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'ok' });
});
app.get('/readyz', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).json({ status: 'ready' });
    } catch (error) {
        res.status(503).json({ status: 'not ready' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`TaskBoard démarre sur le port ${PORT}`);
});