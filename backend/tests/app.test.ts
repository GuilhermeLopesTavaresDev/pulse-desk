import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

describe('Pulse Desk HTTP App', () => {
  const app = createApp();

  it('GET /health returns 200 with x-request-id header', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('pulse-desk-backend');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('POST /api/chamados rejects invalid payload with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/api/chamados').send({
      titulo: 'A',
      descricao: 'curta',
      filaId: 'not-a-uuid',
      prioridade: 'invalida',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.issues)).toBe(true);
  });

  it('POST /api/filas rejects invalid SLA minutes with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/api/filas').send({
      nome: 'X',
      sla_critica_min: 0,
      sla_alta_min: -5,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });

  it('PATCH /api/chamados/:id/status rejects non-UUID id with 400', async () => {
    const res = await request(app)
      .patch('/api/chamados/invalid-id/status')
      .send({ status: 'em_andamento' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });

  it('GET /api/unknown-route returns 404 NOT_FOUND', async () => {
    const res = await request(app).get('/api/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('NOT_FOUND');
  });
});
