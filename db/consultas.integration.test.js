const { randomUUID } = require('crypto')
const { pool, getTeams, addTeam, getPlayers, addPlayer } = require('./consultas')

describe('Integración real con PostgreSQL', () => {
    const identificador = randomUUID()
    const nombreEquipo = `Equipo test ${identificador}`
    const nombreJugador = `Jugador test ${identificador}`
    let equipoCreado
    let jugadorCreado

    afterAll(async () => {
        if (jugadorCreado?.id) {
            await pool.query('DELETE FROM jugadores WHERE id = $1', [jugadorCreado.id])
        }

        if (equipoCreado?.id) {
            await pool.query('DELETE FROM equipos WHERE id = $1', [equipoCreado.id])
        }

        await pool.end()
    })

    test('se conecta a la base de datos futscript', async () => {
        const { rows } = await pool.query('SELECT current_database() AS database')

        expect(rows[0].database).toBe('futscript')
    })

    test('inserta un equipo real con addTeam', async () => {
        equipoCreado = await addTeam({ name: nombreEquipo })

        expect(equipoCreado).toEqual({
            id: expect.any(Number),
            name: nombreEquipo
        })
    })

    test('inserta un jugador real con addPlayer', async () => {
        jugadorCreado = await addPlayer({
            teamID: equipoCreado.id,
            jugador: { name: nombreJugador, position: 1 }
        })

        expect(jugadorCreado).toEqual({
            id: expect.any(Number),
            id_equipo: equipoCreado.id,
            name: nombreJugador,
            position: 1
        })
    })

    test('getTeams recupera el equipo insertado', async () => {
        const equipos = await getTeams()

        expect(equipos).toContainEqual({
            id: equipoCreado.id,
            name: nombreEquipo
        })
    })

    test('getPlayers ejecuta el INNER JOIN y devuelve la posición', async () => {
        const jugadores = await getPlayers(equipoCreado.id)

        expect(jugadores).toContainEqual({
            name: nombreJugador,
            posicion: 'delantero'
        })
    })
})
