import { describe, it, expect } from 'vitest'
import app from '../server'

const base = 'http://localhost'

describe('Consent lifecycle', () => {
  it('create -> validate -> revoke', async () => {
    // Create
    const createRes = await app.request(base + '/consent/create', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        patientId: 'pat-1',
        doctorId: 'doc-1',
        purpose: 'treatment',
        dataTypes: ['DocumentReference'],
        from: '2025-01-01T00:00:00Z',
        to: '2025-12-31T23:59:59Z'
      })
    })
    expect(createRes.status).toBe(200)
    const created = await createRes.json() as any
    expect(created.consent?.id).toBeTruthy()
    const consentId = created.consent.id as string

    // Validate
    const valRes = await app.request(base + '/consent/validate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ consentId })
    })
    expect(valRes.status).toBe(200)
    const val = await valRes.json() as any
    expect(val.valid).toBeTypeOf('boolean')

    // Revoke
    const revRes = await app.request(base + '/consent/revoke', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ consentId })
    })
    expect(revRes.status).toBe(200)
    const revoked = await revRes.json() as any
    expect(revoked.consent.status).toBe('revoked')
  })
})
