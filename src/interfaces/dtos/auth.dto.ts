export interface LoginDTO {
  email: string;
  password?: string;
}

export const validateLoginDTO = (data: any): { error?: string; value?: LoginDTO } => {
  if (!data.email || typeof data.email !== 'string' || !data.email.includes('@')) {
    return { error: 'El correo electrónico no es válido o es obligatorio.' };
  }
  if (!data.password || typeof data.password !== 'string' || data.password.length < 6) {
    return { error: 'La contraseña es obligatoria y debe tener al menos 6 caracteres.' };
  }
  return { value: { email: data.email.trim().toLowerCase(), password: data.password } };
};