const request = require('supertest')

jest.mock('./db/consultas', () => ({
    getTeams: jest.fn().mockResolvedValue([]),
    getPlayers: jest.fn().mockResolvedValue([]),
    addTeam: jest.fn().mockResolvedValue({ id: 1, name: 'Equipo de prueba' }),
    addPlayer: jest.fn().mockResolvedValue({
        id: 1,
        id_equipo: 1,
        name: 'Jugador de prueba',
        position: 1
    })
}))

const app = require('./index')

describe('API FutScript', () => {
    test('GET /equipos responde un Array y status 200', async () => {
        const response = await request(app).get('/equipos')

        expect(response.statusCode).toBe(200)
        expect(Array.isArray(response.body)).toBe(true)
    })

    test('POST /login con credenciales correctas responde un Object', async () => {
        const response = await request(app)
            .post('/login')
            .send({ username: 'admin', password: '1234' })

        expect(response.statusCode).toBe(200)
        expect(response.body).toEqual(expect.any(Object))
        expect(response.body.token).toEqual(expect.any(String))
    })

    test('POST /login con credenciales incorrectas responde status 400', async () => {
        const response = await request(app)
            .post('/login')
            .send({ username: 'admin', password: 'incorrecta' })

        expect(response.statusCode).toBe(400)
    })

    test('POST /equipos/:teamID/jugadores con token válido responde status 201', async () => {
        const login = await request(app)
            .post('/login')
            .send({ username: 'admin', password: '1234' })

        const response = await request(app)
            .post('/equipos/1/jugadores')
            .set('Authorization', login.body.token)
            .send({ name: 'Jugador de prueba', position: 1 })

        expect(response.statusCode).toBe(201)
    })
})
