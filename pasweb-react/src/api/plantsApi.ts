import { request } from './http';
import type { CreateUpdatePlantDTO, PlantResponseDTO } from '../dtos/models';

export const plantsApi = {
  getAll(name?: string): Promise<PlantResponseDTO[]> {
    const trimmed = name?.trim();
    const query = trimmed ? `?name=${encodeURIComponent(trimmed)}` : '';
    return request<PlantResponseDTO[]>(`/api/plants${query}`);
  },

  getAvailable(): Promise<PlantResponseDTO[]> {
    return request<PlantResponseDTO[]>('/api/plants/available');
  },

  getById(id: string): Promise<PlantResponseDTO> {
    return request<PlantResponseDTO>(`/api/plants/${encodeURIComponent(id)}`);
  },

  create(dto: CreateUpdatePlantDTO): Promise<void> {
    return request<void>('/api/plants', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  update(id: string, dto: CreateUpdatePlantDTO): Promise<void> {
    return request<void>(`/api/plants/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  },

  remove(id: string): Promise<void> {
    return request<void>(`/api/plants/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
