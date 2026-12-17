import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

describe('Pulse Desk Multi-Tenant HTTP App', () => {
  const app = createApp();

  it('GET /health returns 200 with database status and x-request-id header', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(['up', 'down']).toContain(res.body.database);
    expect(res.body.service).toBe('pulse-desk-backend');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('rejects unauthenticated requests to protected multi-tenant routes with 401 UNAUTHORIZED', async () => {
    const protectedEndpoints = [
      '/api/chamados',
      '/api/filas',
      '/api/funcionarios',
      '/api/perfis',
      '/api/kpis/pessoal',
      '/api/kpis/global',
      '/api/configuracoes',
      '/api/monitor-sla/metrics',
      '/api/notifications',
      '/api/logs',
      '/api/auth/me',
    ];

    for (const endpoint of protectedEndpoints) {
      const res = await request(app).get(endpoint);
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('UNAUTHORIZED');
    }
  });

  it('POST /api/auth/register-tenant rejects invalid payload with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/api/auth/register-tenant').send({
      empresaNome: 'A',
      empresaSlug: 'INVALID SLUG!',
      adminNome: 'X',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.issues)).toBe(true);
  });

  it('POST /api/auth/login rejects invalid payload with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'invalid-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.issues)).toBe(true);
  });

  it('GET /api/unknown-route returns 404 NOT_FOUND', async () => {
    const res = await request(app).get('/api/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('NOT_FOUND');
  });
});
