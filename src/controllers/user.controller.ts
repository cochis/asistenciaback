import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../infrastructure/database/models/user.model';
import { TokenService } from '../infrastructure/security/token.service';

/**
 * POST /api/v1/users
 * Registra un nuevo usuario (Profesor, Staff, Admin) amarrado al Tenant actual.
 */
export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, lastName, email, password, role } = req.body;

    // 1. Validar si el correo ya está registrado en el sistema global
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'El correo electrónico ya se encuentra registrado.' });
      return;
    }

    // 2. Encriptar la contraseña usando el servicio criptográfico del sistema
    const hashedPassword = await TokenService.hashPassword(password || 'Password123');

    // 3. Crear el registro inyectando el tenantId de la sesión
    const newUser = await UserModel.create({
      name,
      lastName,
      email,
      password: hashedPassword,
      role,
      tenantId: req.tenantId // 🏫 Aislamiento Multi-Tenant forzado
    });

    res.status(201).json({
      success: true,
      message: 'Usuario registrado con éxito en el plantel.',
      data: newUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/users
 * Lista todos los usuarios pertenecientes ÚNICAMENTE a la escuela actual.
 */
export const getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Pasamos el tenantId en las opciones para que el plugin intercepte y filtre la consulta
    const users = await UserModel.find({}, null, { tenantId: req.tenantId });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/users/:id
 * Obtiene el perfil de un usuario específico por su ID (filtrado por Tenant).
 */
export const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await UserModel.findOne({ _id: id }, null, { tenantId: req.tenantId });
    if (!user) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado en este plantel.' });
      return;
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/users/:id
 * Actualiza los datos de un usuario (Control perimetral por Tenant).
 */
export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, lastName, role, isActive } = req.body;

    // Buscamos y actualizamos asegurando que pertenezca al mismo Tenant
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: id },
      { name, lastName, role, isActive },
      { new: true, runValidators: true, tenantId: req.tenantId }
    );

    if (!updatedUser) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado o no pertenece a este plantel.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Usuario actualizado con éxito.',
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/users/:id
 * Eliminación lógica o física de un usuario del plantel.
 */
export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const deletedUser = await UserModel.findOneAndDelete({ _id: id }, { tenantId: req.tenantId });
    if (!deletedUser) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado o no pertenece a este plantel.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Usuario removido del plantel exitosamente.'
    });
  } catch (error) {
    next(error);
  }
};