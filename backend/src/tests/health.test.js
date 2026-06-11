const request = require('supertest');
const { app } = require('../../server');

describe('Health Check API', () => {
  it('should return a 200 OK status for the root endpoint', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'SEED Backend Running');
    expect(res.body).toHaveProperty('version');
  });
});
