export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface PasswordEntry {
  id: number;
  plataforma: string;
  username: string;
  password_encriptada?: string;
  categoria?: Category | number; // Puede ser un objeto Category o un número (ID)
  fecha_creacion: string;
  fecha_modificacion: string;
}

export interface PasswordEntryCreate {
  plataforma: string;
  username: string;
  password_encriptada: string;
  categoria?: number;
}

export interface PasswordEntryList {
  id: number;
  plataforma: string;
  username: string;
  fecha_modificacion: string;
}

export interface CategoryCreate {
  name: string;
}

export interface UserRegister {
  username: string;
  email: string;
  password: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface ApiError {
  detail?: string;
  [key: string]: any;
}
