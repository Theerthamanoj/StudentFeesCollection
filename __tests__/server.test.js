const request = require('supertest');
const app = require('../server');

describe('Student Fee Collection API Tests', () => {
  describe('GET /api/fees', () => {
    test('should return an array of fee records', async () => {
      const response = await request(app).get('/api/fees');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('POST /api/fees', () => {
    test('should create a new fee record and return status 201', async () => {
      const newFee = {
        studentName: 'John Doe',
        studentId: 'STU-001',
        className: '10-A',
        fees: 5000
      };
      const response = await request(app)
        .post('/api/fees')
        .send(newFee);
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.studentName).toBe('John Doe');
      expect(response.body.fees).toBe(5000);
    });

    test('should return 400 if required field is missing', async () => {
      const incompleteFee = {
        studentName: 'Jane Doe',
        studentId: 'STU-002'
        // Missing className and fees
      };
      const response = await request(app)
        .post('/api/fees')
        .send(incompleteFee);
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });

    test('should return 400 if fees is negative', async () => {
      const invalidFee = {
        studentName: 'Invalid Student',
        studentId: 'STU-003',
        className: '11-B',
        fees: -1000
      };
      const response = await request(app)
        .post('/api/fees')
        .send(invalidFee);
      
      expect(response.status).toBe(400);
      expect(response.body.message).toContain('fees must be a non-negative number');
    });
  });

  describe('PUT /api/fees/:id', () => {
    test('should update a fee record and return status 200', async () => {
      // First create a record
      const newFee = {
        studentName: 'Update Test',
        studentId: 'STU-004',
        className: '9-C',
        fees: 3000
      };
      const createResponse = await request(app)
        .post('/api/fees')
        .send(newFee);
      
      const recordId = createResponse.body.id;

      // Then update it
      const updateFee = {
        studentName: 'Updated Name',
        studentId: 'STU-004',
        className: '9-C',
        fees: 3500
      };
      const updateResponse = await request(app)
        .put(`/api/fees/${recordId}`)
        .send(updateFee);
      
      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.studentName).toBe('Updated Name');
      expect(updateResponse.body.fees).toBe(3500);
    });

    test('should return 404 if record does not exist', async () => {
      const updateFee = {
        studentName: 'Non-existent',
        studentId: 'STU-999',
        className: '12-A',
        fees: 2000
      };
      const response = await request(app)
        .put('/api/fees/nonexistent-id')
        .send(updateFee);
      
      expect(response.status).toBe(404);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('DELETE /api/fees/:id', () => {
    test('should delete a fee record and return status 204', async () => {
      // First create a record
      const newFee = {
        studentName: 'Delete Test',
        studentId: 'STU-005',
        className: '8-D',
        fees: 2000
      };
      const createResponse = await request(app)
        .post('/api/fees')
        .send(newFee);
      
      const recordId = createResponse.body.id;

      // Then delete it
      const deleteResponse = await request(app).delete(`/api/fees/${recordId}`);
      
      expect(deleteResponse.status).toBe(204);

      // Verify it's deleted by trying to fetch it
      const getResponse = await request(app).get(`/api/fees/${recordId}`);
      expect(getResponse.status).toBe(404);
    });

    test('should return 404 if record does not exist', async () => {
      const response = await request(app).delete('/api/fees/nonexistent-id');
      
      expect(response.status).toBe(404);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('GET /', () => {
    test('should serve the home page', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
      expect(response.text).toContain('Student Fee Collection');
    });
  });
});