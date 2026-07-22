const { Pool } = require('pg')

const pool = new Pool({
    host: 'localhost',
    user: 'postgres',
    password: 'postgres',
    database: 'futscript',
    allowExitOnIdle: true
})

const getTeams = async () => {
    const { rows } = await pool.query('SELECT id, name FROM equipos ORDER BY id')
    return rows
}

const getPlayers = async (teamID) => {
    const consulta = `
        SELECT jugadores.name, posiciones.name AS posicion
        FROM jugadores
        INNER JOIN posiciones ON jugadores.position = posiciones.id
        WHERE jugadores.id_equipo = $1
        ORDER BY jugadores.id
    `
    const { rows } = await pool.query(consulta, [teamID])
    return rows
}

const addTeam = async (equipo) => {
    const consulta = 'INSERT INTO equipos (name) VALUES ($1) RETURNING id, name'
    const { rows } = await pool.query(consulta, [equipo.name])
    return rows[0]
}

const addPlayer = async ({ jugador, teamID }) => {
    const consulta = `
        INSERT INTO jugadores (id_equipo, name, position)
        VALUES ($1, $2, $3)
        RETURNING id, id_equipo, name, position
    `
    const { rows } = await pool.query(consulta, [teamID, jugador.name, jugador.position])
    return rows[0]
}

module.exports = { pool, getTeams, addTeam, getPlayers, addPlayer }
