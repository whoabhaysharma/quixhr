import request from 'supertest';
import app from '../app';
import { cleanDatabase } from './helpers/db.helper';
import { createTestEmployee, createTestUser } from './helpers/auth.helper';
import { Role } from '@prisma/client';
import { prisma } from './setup';

describe('Terms Module', () => {
    beforeEach(async () => {
        await cleanDatabase();
    });

    describe('GET /api/v1/org/:organizationId/terms/status', () => {
        it('should return mustAccept: false when no terms exist', async () => {
            const { token, employee } = await createTestEmployee(undefined, Role.EMPLOYEE);
            const organizationId = employee.organizationId;

            const res = await request(app)
                .get(`/api/v1/org/${organizationId}/terms/status`)
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.data.mustAccept).toBe(false);
        });
    });

    describe('Terms Workflow', () => {
        it('should enforce acceptance workflow', async () => {
            // 1. Setup: Admin creates terms
            // createTestUser creates a user and org. We need to fetch that org ID.
            const { user: adminUser, token: adminToken, organizationId } = await createTestUser(Role.ORG_ADMIN);

            // Create employee in SAME org
            const { token: employeeToken, employee } = await createTestEmployee(organizationId!, Role.EMPLOYEE);

            // 2. Admin creates Terms
            const createRes = await request(app)
                .post(`/api/v1/org/${organizationId}/terms`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    content: '# Terms v1\nMust accept.',
                    version: 'v1.0'
                });

            expect(createRes.status).toBe(201);
            const termsId = createRes.body.data.id;

            // 3. Employee checks status -> mustAccept: true
            const statusRes1 = await request(app)
                .get(`/api/v1/org/${organizationId}/terms/status`)
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(statusRes1.body.data.mustAccept).toBe(true);
            expect(statusRes1.body.data.terms.id).toBe(termsId);

            // 4. Employee accepts terms
            const acceptRes = await request(app)
                .post(`/api/v1/org/${organizationId}/terms/${termsId}/accept`)
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(acceptRes.status).toBe(200);

            // 5. Employee checks status -> mustAccept: false
            const statusRes2 = await request(app)
                .get(`/api/v1/org/${organizationId}/terms/status`)
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(statusRes2.body.data.mustAccept).toBe(false);

            // 6. Admin creates NEW Terms
            await request(app)
                .post(`/api/v1/org/${organizationId}/terms`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    content: '# Terms v2',
                    version: 'v2.0'
                });

            // 7. Employee checks status -> mustAccept: true (again)
            const statusRes3 = await request(app)
                .get(`/api/v1/org/${organizationId}/terms/status`)
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(statusRes3.body.data.mustAccept).toBe(true);
            expect(statusRes3.body.data.terms.version).toBe('v2.0');
        });
    });
});
