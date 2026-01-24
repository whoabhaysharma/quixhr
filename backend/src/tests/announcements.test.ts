import request from 'supertest';
import app from '../app';
import { cleanDatabase } from './helpers/db.helper';
import { createTestUser, createTestEmployee } from './helpers/auth.helper';
import { Role } from '@prisma/client';

describe('Announcements Module', () => {
    beforeEach(async () => {
        await cleanDatabase();
    });

    const setupEmployee = async () => {
        const { user: employeeUser, token: employeeToken, employee } = await createTestEmployee(undefined, Role.EMPLOYEE);
        return { employeeUser, employeeToken, organizationId: employee.organizationId, employee };
    };

    const setupAdmin = async (organizationId: string) => {
        const { user: adminUser, token: adminToken } = await createTestUser(Role.ORG_ADMIN, organizationId);
        return { adminUser, adminToken };
    };

    describe('POST /api/v1/announcements', () => {
        it('should allow employee to create announcement', async () => {
            const { employeeToken } = await setupEmployee();

            const res = await request(app)
                .post('/api/v1/announcements')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send({
                    title: 'Test Announcement',
                    content: 'This is a test'
                });

            expect(res.status).toBe(201);
            expect(res.body.status).toBe('success');
            expect(res.body.data.title).toBe('Test Announcement');
        });
    });

    describe('GET /api/v1/announcements', () => {
        it('should list announcements', async () => {
            const { employeeToken } = await setupEmployee();

            await request(app)
                .post('/api/v1/announcements')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send({
                    title: 'Test Announcement',
                    content: 'This is a test'
                });

            const res = await request(app)
                .get('/api/v1/announcements')
                .set('Authorization', `Bearer ${employeeToken}`);

            expect(res.status).toBe(200);
            expect(res.body.data.length).toBe(1);
        });
    });

    describe('PATCH /api/v1/announcements/:id/pin', () => {
        it('should allow admin to pin', async () => {
            const { employeeToken, organizationId } = await setupEmployee();
            const { adminToken } = await setupAdmin(organizationId!);

            const createRes = await request(app)
                .post('/api/v1/announcements')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send({
                    title: 'Test Announcement',
                    content: 'This is a test'
                });

            const announcementId = createRes.body.data.id;

            const res = await request(app)
                .patch(`/api/v1/announcements/${announcementId}/pin`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    isPinned: true
                });

            expect(res.status).toBe(200);
            expect(res.body.data.isPinned).toBe(true);
        });

        it('should not allow employee to pin', async () => {
            const { employeeToken } = await setupEmployee();

            const createRes = await request(app)
                .post('/api/v1/announcements')
                .set('Authorization', `Bearer ${employeeToken}`)
                .send({
                    title: 'Test Announcement',
                    content: 'This is a test'
                });

            const announcementId = createRes.body.data.id;

            const res = await request(app)
                .patch(`/api/v1/announcements/${announcementId}/pin`)
                .set('Authorization', `Bearer ${employeeToken}`)
                .send({
                    isPinned: true
                });

            expect(res.status).toBe(403);
        });
    });
});
