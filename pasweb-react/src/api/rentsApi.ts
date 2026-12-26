import { request } from './http';
import type { CreateUpdateRentDTO, RentResponseDTO } from '../dtos/models';

export const rentsApi = {
  getAll(): Promise<RentResponseDTO[]> {
    return request<RentResponseDTO[]>('/api/rents');
  },

  create(dto: CreateUpdateRentDTO): Promise<void> {
    return request<void>('/api/rents', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  remove(id: string): Promise<void> {
    return request<void>(`/api/rents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  finish(id: string): Promise<void> {
    return request<void>(`/api/rents/${encodeURIComponent(id)}/finish`, {
      method: 'POST',
    });
  },

  getCurrentByClient(clientId: string): Promise<RentResponseDTO[]> {
    return request<RentResponseDTO[]>(`/api/rents/client/${encodeURIComponent(clientId)}/current`);
  },

  getPastByClient(clientId: string): Promise<RentResponseDTO[]> {
    return request<RentResponseDTO[]>(`/api/rents/client/${encodeURIComponent(clientId)}/past`);
  },

  getCurrentByPlant(plantId: string): Promise<RentResponseDTO[]> {
    return request<RentResponseDTO[]>(`/api/rents/plant/${encodeURIComponent(plantId)}/current`);
  },

  getPastByPlant(plantId: string): Promise<RentResponseDTO[]> {
    return request<RentResponseDTO[]>(`/api/rents/plant/${encodeURIComponent(plantId)}/past`);
  },
};
