
const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();

// Configuration du serveur
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ==================================
// 1. ROUTE D'ACCUEIL
// ==================================

app.get('/', (req, res) => {
    res.send('Data Detective API fonctionne !');
});

// ==================================
// 2. TEST DE CONNEXION MYSQL
// ==================================

app.get('/api/test-db', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1 AS connexion');

        res.json({
            success: true,
            message: 'Connexion MySQL réussie !',
            resultat: rows[0]
        });

    } catch (error) {
        console.error('Erreur MySQL :', error.message);

        res.status(500).json({
            success: false,
            message: 'Erreur de connexion MySQL',
            erreur: error.message
        });
    }
});

// ==================================
// 3. CALCULER LES PLACES DISPONIBLES
// ==================================

app.get('/api/espaces/:id/disponibilite', async (req, res) => {
    try {
        const espaceId = Number(req.params.id);

        if (!Number.isInteger(espaceId) || espaceId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Identifiant invalide'
            });
        }

        const [rows] = await db.execute(`
            SELECT
                e.id,
                e.nom,
                e.capacite,

                COALESCE(stats.reservations_actives, 0)
                    AS reservations_actives,

                e.capacite - COALESCE(stats.reservations_actives, 0)
                    AS places_disponibles

            FROM espaces e

            LEFT JOIN (
                SELECT
                    r.espace_id,

                    COUNT(DISTINCT
                        CASE
                            WHEN r.statut = 'confirmee' THEN

                                CASE
                                    WHEN EXISTS (
                                        SELECT 1
                                        FROM decisions_anomalies d

                                        WHERE d.espace_id = r.espace_id
                                        AND d.utilisateur = r.utilisateur
                                        AND d.date_reservation = r.date_reservation
                                        AND d.decision = 'correction_acceptee'

                                        AND NOT EXISTS (
                                            SELECT 1
                                            FROM decisions_anomalies d2

                                            WHERE d2.espace_id = d.espace_id
                                            AND d2.utilisateur = d.utilisateur
                                            AND d2.date_reservation = d.date_reservation

                                            AND (
                                                d2.date_decision > d.date_decision
                                                OR (
                                                    d2.date_decision = d.date_decision
                                                    AND d2.id > d.id
                                                )
                                            )
                                        )
                                    )

                                    THEN CONCAT(
                                        'groupe:',
                                        r.utilisateur,
                                        '|',
                                        DATE_FORMAT(r.date_reservation, '%Y-%m-%d')
                                    )

                                    ELSE CONCAT('reservation:', r.id)

                                END
                        END
                    ) AS reservations_actives

                FROM reservations r
                GROUP BY r.espace_id

            ) stats ON e.id = stats.espace_id

            WHERE e.id = ?

        `, [espaceId]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Espace introuvable'
            });
        }

        res.json({
            success: true,
            message: 'Disponibilité récupérée avec succès',
            donnees: rows[0]
        });

    } catch (error) {
        console.error('Erreur disponibilité :', error.message);

        res.status(500).json({
            success: false,
            message: 'Erreur lors du calcul des places'
        });
    }
});


// ==================================
// 4. DETECTER LES DOUBLONS ET LEUR ETAT
// ==================================

app.get('/api/espaces/:id/doublons', async (req, res) => {
    try {
        const espaceId = Number(req.params.id);

        if (!Number.isInteger(espaceId) || espaceId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Identifiant invalide'
            });
        }

        const [rows] = await db.execute(`
            SELECT
                r.espace_id,
                r.utilisateur,
                r.date_reservation,
                COUNT(*) AS nombre,

                (
                    SELECT d.decision
                    FROM decisions_anomalies d
                    WHERE d.espace_id = r.espace_id
                    AND d.utilisateur = r.utilisateur
                    AND d.date_reservation = r.date_reservation
                    ORDER BY d.date_decision DESC, d.id DESC
                    LIMIT 1
                ) AS derniere_decision,

                (
                    SELECT d.raison
                    FROM decisions_anomalies d
                    WHERE d.espace_id = r.espace_id
                    AND d.utilisateur = r.utilisateur
                    AND d.date_reservation = r.date_reservation
                    ORDER BY d.date_decision DESC, d.id DESC
                    LIMIT 1
                ) AS raison_decision

            FROM reservations r

            WHERE r.espace_id = ?
            AND r.statut = 'confirmee'

            GROUP BY
                r.espace_id,
                r.utilisateur,
                r.date_reservation

            HAVING COUNT(*) > 1
        `, [espaceId]);

        res.json({
            success: true,
            nombreAnomalies: rows.length,
            anomalies: rows
        });

    } catch (error) {
        console.error('Erreur détection doublons :', error.message);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la détection des doublons'
        });
    }
});

// ==================================
// 5. COMPARER LE RESULTAT ORIGINAL ET CORRIGE
// ==================================

app.get('/api/espaces/:id/analyse', async (req, res) => {
    try {
        const espaceId = Number(req.params.id);

        if (!Number.isInteger(espaceId) || espaceId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Identifiant invalide'
            });
        }

        const [rows] = await db.execute(`
            SELECT
                e.id,
                e.nom,
                e.capacite,

                COUNT(
                    CASE
                        WHEN r.statut = 'confirmee' THEN 1
                    END
                ) AS reservations_confirmees,

                COUNT(
                    DISTINCT CASE
                        WHEN r.statut = 'confirmee'
                        THEN CONCAT(
                            r.utilisateur,
                            '|',
                            DATE_FORMAT(r.date_reservation, '%Y-%m-%d')
                        )
                    END
                ) AS reservations_uniques

            FROM espaces e

            LEFT JOIN reservations r
                ON e.id = r.espace_id

            WHERE e.id = ?

            GROUP BY e.id, e.nom, e.capacite
        `, [espaceId]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Espace introuvable'
            });
        }

        const donnees = rows[0];

        const capacite = Number(donnees.capacite);
        const reservationsOriginales =
            Number(donnees.reservations_confirmees);
        const reservationsCorrigees =
            Number(donnees.reservations_uniques);

        res.json({
            success: true,
            message: 'Analyse comparative réalisée avec succès',

            resultat_original: {
                reservations: reservationsOriginales,
                places_disponibles:
                    capacite - reservationsOriginales
            },

            resultat_estime_corrige: {
                reservations: reservationsCorrigees,
                places_disponibles:
                    capacite - reservationsCorrigees
            },

            anomalies_detectees:
                reservationsOriginales - reservationsCorrigees
        });

    } catch (error) {
        console.error('Erreur analyse :', error.message);

        res.status(500).json({
            success: false,
            message: 'Erreur pendant l’analyse comparative'
        });
    }
});

// ==================================
// 6. ENREGISTRER UNE DECISION
// ==================================

app.post('/api/espaces/:id/anomalies/decision', async (req, res) => {
    try {
        const espaceId = Number(req.params.id);

        const {
            utilisateur,
            date_reservation,
            nombre_detecte,
            decision,
            raison
        } = req.body;
        if (typeof raison !== 'string' || raison.trim().length < 10) {
    return res.status(400).json({
        success: false,
        message: 'La justification doit contenir au moins 10 caractères.'
    });
}

        // Vérifier les informations
        if (
            !Number.isInteger(espaceId) ||
            espaceId <= 0 ||
            !utilisateur ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date_reservation || '') ||
            !Number.isInteger(Number(nombre_detecte)) ||
            Number(nombre_detecte) < 2 ||
            !['correction_acceptee', 'verification'].includes(decision) ||
            !raison ||
            !raison.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Informations invalides ou incomplètes'
            });
        }

        // Enregistrer la décision dans MySQL
        const [result] = await db.execute(`
            INSERT INTO decisions_anomalies
            (
                espace_id,
                utilisateur,
                date_reservation,
                nombre_detecte,
                decision,
                raison
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            espaceId,
            utilisateur,
            date_reservation,
            Number(nombre_detecte),
            decision,
            raison.trim()
        ]);

        res.status(201).json({
            success: true,
            message: 'Décision enregistrée avec succès',
            id_decision: result.insertId,
            decision: decision,
            raison: raison.trim()
        });

    } catch (error) {
        console.error('Erreur décision :', error.message);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de l’enregistrement de la décision'
        });
    }
});


// ==================================
// 7. CONSULTER L'HISTORIQUE
// ==================================

app.get('/api/espaces/:id/decisions', async (req, res) => {
    try {
        const espaceId = Number(req.params.id);

        if (!Number.isInteger(espaceId) || espaceId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Identifiant invalide'
            });
        }

        const [rows] = await db.execute(`
            SELECT *
            FROM decisions_anomalies
            WHERE espace_id = ?
            ORDER BY date_decision DESC
        `, [espaceId]);

        res.json({
            success: true,
            nombreDecisions: rows.length,
            historique: rows
        });

    } catch (error) {
        console.error('Erreur historique :', error.message);

        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de l’historique'
        });
    }
});
// ==================================
// DEMARRER LE SERVEUR
// ==================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('================================');
    console.log(' DATA DETECTIVE - BACKEND');
    console.log('================================');
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
    console.log('Serveur prêt !');
});