const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Citizen = require('../models/citizen');

// Mock Citizen model
jest.mock('../models/citizen');

describe('Citizen API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/citizens', () => {
    it('should return a list of citizens', async () => {
      const mockCitizens = [
        { _id: '1', name: 'John Doe', age: 30, city: 'New York', cnic: '12345-6789012-3' },
        { _id: '2', name: 'Jane Doe', age: 25, city: 'London', cnic: '98765-4321098-7' }
      ];

      // Mock chain: Citizen.find().sort()
      const sortMock = jest.fn().mockResolvedValue(mockCitizens);
      Citizen.find.mockReturnValue({ sort: sortMock });

      const res = await request(app).get('/api/citizens');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].name).toBe('John Doe');
      expect(Citizen.find).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /api/citizens', () => {
    it('should create a new citizen', async () => {
      const citizenData = {
        name: 'Alice Smith',
        age: 28,
        city: 'Paris',
        cnic: '11111-2222222-3'
      };

      // Mock saving citizen
      Citizen.prototype.save = jest.fn().mockResolvedValue({
        _id: '3',
        ...citizenData
      });

      const res = await request(app)
        .post('/api/citizens')
        .send(citizenData);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('_id');
      expect(res.body.name).toBe('Alice Smith');
    });

    it('should return 400 if validation fails', async () => {
      const res = await request(app)
        .post('/api/citizens')
        .send({}); // Empty object fails validation on schema

      // Since we mock, save won't run if validation happens, but to test validation we should test error response
      // Let's mock save to throw a validation error
      Citizen.prototype.save = jest.fn().mockRejectedValue(new Error('Validation error'));

      const errorRes = await request(app)
        .post('/api/citizens')
        .send({ name: 'Short' });

      expect(errorRes.status).toBe(400);
      expect(errorRes.body.message).toBe('Validation error');
    });
  });

  describe('PUT /api/citizens/:id', () => {
    it('should update citizen by ID', async () => {
      const updateData = { name: 'John Updated', age: 31, city: 'Boston', cnic: '12345-6789012-3' };
      const mockUpdatedCitizen = { _id: '1', ...updateData };

      Citizen.findByIdAndUpdate.mockResolvedValue(mockUpdatedCitizen);

      const res = await request(app)
        .put('/api/citizens/1')
        .send(updateData);

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('John Updated');
      expect(Citizen.findByIdAndUpdate).toHaveBeenCalledWith('1', updateData, { new: true, runValidators: true });
    });

    it('should return 404 if citizen not found', async () => {
      Citizen.findByIdAndUpdate.mockResolvedValue(null);

      const res = await request(app)
        .put('/api/citizens/999')
        .send({ name: 'Nobody' });

      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Citizen not found');
    });
  });

  describe('DELETE /api/citizens/:id', () => {
    it('should delete citizen by ID', async () => {
      Citizen.findByIdAndDelete.mockResolvedValue({ _id: '1', name: 'John Doe' });

      const res = await request(app).delete('/api/citizens/1');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Citizen deleted successfully');
      expect(Citizen.findByIdAndDelete).toHaveBeenCalledWith('1');
    });

    it('should return 404 if citizen not found during deletion', async () => {
      Citizen.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app).delete('/api/citizens/999');

      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Citizen not found');
    });
  });

  describe('GET /api/health', () => {
    it('should return health check status', async () => {
      // Mock mongoose connection readyState to be 1 (connected)
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 1,
        writable: true
      });

      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('OK');
      expect(res.body.database).toBe('connected');
    });

    it('should return error if database disconnected', async () => {
      // Mock mongoose connection readyState to be 0 (disconnected)
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 0,
        writable: true
      });

      const res = await request(app).get('/api/health');
      expect(res.status).toBe(500);
      expect(res.body.status).toBe('Error');
      expect(res.body.database).toBe('disconnected');
    });
  });
});
