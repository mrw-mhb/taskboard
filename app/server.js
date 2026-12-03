const express = require('express');
const pool = require('./db');
const path = require('path');
const fs = require('fs');
const os = require('os');
const app = express();

const PORT = process.env.APP_PORT; //port récupéré depuis une var d'environnement et non codé en dur

app.use(express.json());
app.use(express.static(
    path.join(__dirname, 'public'),
    { index: false }
));
app.get('/', (req, res) => {
    const hostname = process.env.HOSTNAME || os.hostname();

    const safeHostname = hostname.replace(
        /[^a-zA-Z0-9._-]/g, '_'
    );

    const html = fs.readFileSync(
        path.join(__dirname, 'public', 'index.html'),
        'utf8'
    );

    res.set('Cache-Control', 'no-store');

    res.send(html.replace('__POD_NAME__', safeHostname));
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

// Récupérer toutes les tâches
app.get('/api/tasks', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM tasks ORDER BY id ASC'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Erreur de lecture :', error.message);
        res.status(500).json({
            error: 'Impossible de récupérer les tâches'
        });
    }
});

// Créer une nouvelle tâche
app.post('/api/tasks', async (req, res) => {
    const { titre } = req.body;

    if (
        typeof titre !== 'string' ||
        titre.trim() === '' ||
        titre.trim().length > 255
    ) {
        return res.status(400).json({
            error: 'Le titre doit contenir entre 1 et 255 caractères'
        });
    }

    try {
        const result = await pool.query(
            'INSERT INTO tasks (titre) VALUES ($1) RETURNING *',
            [titre.trim()]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Erreur de création :', error.message);
        res.status(500).json({
            error: 'Impossible de créer la tâche'
        });
    }
});
// Modifier le statut d'une tâche
app.patch('/api/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { terminee } = req.body;

    if (!Number.isInteger(id) || id <= 0 ||
        typeof terminee !== 'boolean') {
        return res.status(400).json({
            error: 'Identifiant ou statut invalide'
        });
    }

    try {
        const result = await pool.query(
            'UPDATE tasks SET terminee = $1 WHERE id = $2 RETURNING *',
            [terminee, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Tâche introuvable'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erreur de modification :', error.message);
        res.status(500).json({
            error: 'Impossible de modifier la tâche'
        });
    }
});
// Supprimer une tâche
app.delete('/api/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Identifiant invalide'
        });
    }

    try {
        const result = await pool.query(
            'DELETE FROM tasks WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Tâche introuvable'
            });
        }

        res.status(200).json({
            message: 'Tâche supprimée'
        });
    } catch (error) {
        console.error('Erreur de suppression :', error.message);
        res.status(500).json({
            error: 'Impossible de supprimer la tâche'
        });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`TaskBoard démarre sur le port ${PORT}`);
});