const express = require('express')
const path = require('path')

const app = express()

// Sert les fichiers statiques (HTML, JS côté front)
app.use(express.static('public'))

// Page principale
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

// Lancement du serveur frontend
app.listen(4000, () => {
  console.log('🚀 Frontend running on http://localhost:4000')
})
