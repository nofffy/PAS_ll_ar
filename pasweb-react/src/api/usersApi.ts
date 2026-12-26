import { request } from './http';
import type { CreateUpdateUserDTO, UserResponseDTO } from '../dtos/models';

export const usersApi = {
  getAll(): Promise<UserResponseDTO[]> {
    return request<UserResponseDTO[]>('/api/users');
  },

  getById(id: string): Promise<UserResponseDTO> {
    return request<UserResponseDTO>(`/api/users/${encodeURIComponent(id)}`);
  },

  create(dto: CreateUpdateUserDTO): Promise<void> {
    return request<void>('/api/users', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  update(id: string, dto: CreateUpdateUserDTO): Promise<void> {
    return request<void>(`/api/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  },

  activate(id: string): Promise<void> {
    return request<void>(`/api/users/${encodeURIComponent(id)}/activate`, {
      method: 'POST',
    });
  },

  deactivate(id: string): Promise<void> {
    return request<void>(`/api/users/${encodeURIComponent(id)}/deactivate`, {
      method: 'POST',
    });
  },
};
