const express = require('express');
const jwt = require('jsonwebtoken');
const { secretKey } = require('./utils');
const app = express();

app.use(express.json())

const { obtenerJugadores, registrarJugador } = require('./controllers/jugadores')
const { obtenerEquipos, agregarEquipo } = require('./controllers/equipos')

const validarToken = (req, res, next) => {
    const authorization = req.header('Authorization')
    const token = authorization && authorization.replace(/^Bearer\s+/i, '')

    if (!token) {
        return res.status(401).json({ message: 'Token no proporcionado' })
    }

    try {
        req.usuario = jwt.verify(token, secretKey)
        next()
    } catch (error) {
        res.status(401).json({ message: 'Token inválido' })
    }
}

app.post('/login', (req, res) => {
    const { username, password } = req.body

    if (username !== 'admin' || password !== '1234') {
        return res.status(400).json({ message: 'Credenciales incorrectas' })
    }

    const token = jwt.sign({ username }, secretKey, { expiresIn: '5m' })
    res.status(200).json({ token })
})

app.get("/equipos", obtenerEquipos)
app.post("/equipos", validarToken, agregarEquipo)

app.get("/equipos/:teamID/jugadores", obtenerJugadores)
app.post("/equipos/:teamID/jugadores", validarToken, registrarJugador)

if (require.main === module) {
    app.listen(3000, () => console.log("SERVER ON"))
}

module.exports = app
