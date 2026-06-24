const express = require('express')
const cors = require('cors')
const { Pool } = require('pg')

const app = express()
app.use(cors())
app.use(express.json())

// =========================
// POSTGRES CONFIG
// =========================
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
})

// =========================
// INIT TABLE
// =========================
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        nom TEXT NOT NULL,
        done BOOLEAN DEFAULT false
      )
    `)

    console.log('✅ Table prête')
  } catch (err) {
    console.error('❌ Erreur DB:', err)
  }
}

initDB()

// =========================
// ROUTE TEST
// =========================
app.get('/', (req, res) => {
  res.send('Courses API OK 🚀')
})

// =========================
// READ (GET)
// =========================
app.get('/courses', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM courses ORDER BY id ASC')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).send('Erreur serveur')
  }
})

// =========================
// CREATE (POST)
// =========================
app.post('/courses', async (req, res) => {
  try {
    const { nom } = req.body

    if (!nom) {
      return res.status(400).send('Nom requis')
    }

    await pool.query('INSERT INTO courses(nom) VALUES($1)', [nom])

    res.send('Ajouté')
  } catch (err) {
    console.error(err)
    res.status(500).send('Erreur serveur')
  }
})

// =========================
// UPDATE (PUT)
// =========================
app.put('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { nom } = req.body

    await pool.query('UPDATE courses SET nom=$1 WHERE id=$2', [nom, id])

    res.send('Modifié')
  } catch (err) {
    console.error(err)
    res.status(500).send('Erreur serveur')
  }
})

// =========================
// TOGGLE DONE (CHECKBOX)
// =========================
app.put('/courses/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params

    await pool.query(
      `
      UPDATE courses
      SET done = NOT done
      WHERE id = $1
    `,
      [id],
    )

    res.send('Statut modifié')
  } catch (err) {
    console.error(err)
    res.status(500).send('Erreur serveur')
  }
})

// =========================
// DELETE
// =========================
app.delete('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params

    await pool.query('DELETE FROM courses WHERE id=$1', [id])

    res.send('Supprimé')
  } catch (err) {
    console.error(err)
    res.status(500).send('Erreur serveur')
  }
})

// =========================
// SERVER
// =========================
app.listen(3000, () => {
  console.log('🚀 Server running on port 3000')
})
