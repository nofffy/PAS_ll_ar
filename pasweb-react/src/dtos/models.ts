export type UserType = 'CLIENT' | 'GARDENER' | 'ADMIN';

export interface UserResponseDTO {
  id: string;
  login: string;
  password?: string;
  email: string;
  age: number;
  type: UserType;
  active: boolean;
  maxRents?: number | null;
}

export interface CreateUpdateUserDTO {
  login: string;
  password?: string;
  email: string;
  age: number;
  type: UserType;
  active: boolean;
  maxRents?: number;
}

export type PlantType = 'BASIC';

export interface PlantResponseDTO {
  id: string;
  name: string;
  color: string;
  cost: number;
  type?: string;
  rentHistory: boolean;
}

export interface CreateUpdatePlantDTO {
  name: string;
  color: string;
  cost: number | null;
  type: PlantType;
}

export interface RentResponseDTO {
  id: string;
  user: UserResponseDTO;
  plant: PlantResponseDTO;
  rentStart: string;
  rentEnd: string | null;
}

export interface CreateUpdateRentDTO {
  clientId: string;
  plantId: string;
  rentStart?: string;
  rentEnd?: string;
}
