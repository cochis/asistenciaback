import { Request, Response } from 'express';
import { env } from '../../config/environment'; 
import { UserModel } from '../../infrastructure/database/models/user.model';
import { RoleModel } from '../../infrastructure/database/models/role.model';
import { TenantModel } from '../../infrastructure/database/models/tenant.model';
import { TokenService } from '../../infrastructure/security/token.service';
import { validateLoginDTO } from '../dtos/auth.dto';

export class AuthController {
  
  public static async login(req: Request, res: Response): Promise<void> {
    try {
      // 1. Validar DTO de entrada
      const { error, value } = validateLoginDTO(req.body);
      if (error || !value) {
        res.status(400).json({ success: false, message: error });
        return;
      }

      // Buscamos el usuario por email
      let user = await UserModel.findOne({ email: value.email });
      
      // =========================================================================
      // [SEED AUTOMÁTICO DE PRUEBA CORREGIDO]
      // =========================================================================
      if (!user && value.email === 'admin@escuela.com' && value.password === 'Password123') {
        console.log('⚡ [Auth]: Creando datos sintéticos iniciales de prueba...');
        
        let tenant = await TenantModel.findOne({ subdomain: 'plantel-demo' });
        if (!tenant) {
          tenant = await TenantModel.create({ name: 'Escuela Hidalgo Demo', subdomain: 'plantel-demo', cct: '15EPR0000X' });
        }
        
        let role = await RoleModel.findOne({ name: 'Admin', tenantId: tenant._id });
        if (!role) {
          role = await RoleModel.create({ 
            tenantId: tenant._id, 
            name: 'Admin', 
            permissions: ['attendance:write-all', 'attendance:read-all'] 
          });
        }
        
        const hash = await TokenService.hashPassword('Password123');
        
        user = await UserModel.create({ 
          tenantId: tenant._id, 
          name: 'Oscar', 
          lastName: 'Ramírez', 
          email: 'admin@escuela.com', 
          password: hash, 
          role: 'Admin', 
          isActive: true 
        });
      }

      // 2. Verificar existencia del usuario
      if (!user || !user.isActive) {
        res.status(401).json({ success: false, message: 'Credenciales inválidas o usuario inactivo.' });
        return;
      }

      // 3. Validar contraseña contra el campo correcto
      const isPasswordValid = await TokenService.comparePassword(value.password!, user.password!);
      if (!isPasswordValid) {
        res.status(401).json({ success: false, message: 'Credenciales inválidas.' });
        return;
      }

      // 4. RESOLUCIÓN DE PERMISOS MULTI-TENANT
      const roleData = await RoleModel.findOne({ name: user.role, tenantId: user.tenantId });
      const permissions = roleData ? roleData.permissions : [];

      // 5. Construir Payload Seguro Multi-Tenant
      const payload = {
        userId: user._id.toString(),
        tenantId: user.tenantId.toString(),
        role: user.role, 
        permissions: permissions
      };

      // 6. Generar Tokens
      const accessToken = TokenService.generateAccessToken(payload);
      const refreshToken = TokenService.generateRefreshToken(payload);

      // 7. Inyectar Refresh Token en Cookie Segura HttpOnly
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production', 
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 días
      });

      // 8. Responder con el Access Token e información de perfil básica (Incluyendo tenantId)
      res.status(200).json({
        success: true,
        accessToken,
        user: { 
          name: user.name, 
          lastName: user.lastName, 
          email: user.email, 
          role: user.role,
          tenantId: user.tenantId.toString() // ✨ AGREGADO: Sincronización perfecta con Angular
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Error interno en el servidor de autenticación.' });
    }
  }

  public static async refresh(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      res.status(401).json({ success: false, message: 'Refresh token no proporcionado.' });
      return;
    }

    try {
      // 1. Verificar firma criptográfica del Refresh Token
      const decoded = TokenService.verifyRefreshToken(refreshToken);
      
      // 2. Buscar al usuario en la base de datos para asegurar solvencia del perfil
      const user = await UserModel.findById(decoded.userId);
      if (!user || !user.isActive) {
        res.status(401).json({ success: false, message: 'Usuario no encontrado o dado de baja.' });
        return;
      }

      // 3. Re-construir payload fresco
      const newPayload = {
        userId: user._id.toString(),
        tenantId: user.tenantId.toString(),
        role: user.role,
        permissions: decoded.permissions
      };

      const newAccessToken = TokenService.generateAccessToken(newPayload);
      const newRefreshToken = TokenService.generateRefreshToken(newPayload);

      // 4. Rotación de la cookie perimetral
      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      // 5. Enviar respuesta limpia (Corregidas las variables del scope)
      res.status(200).json({
        success: true,
        accessToken: newAccessToken, // 🔄 Corregido: Variable local correcta
        user: { 
          name: user.name, 
          lastName: user.lastName, 
          email: user.email, 
          role: user.role,
          tenantId: user.tenantId.toString() // 🔄 Corregido: Objeto extraído de MongoDB seguro
        }
      });
    } catch (error) {
      res.status(401).json({ success: false, message: 'Refresh token inválido o expirado.' });
    }
  }

  public static async logout(_req: Request, res: Response): Promise<void> {
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    res.status(200).json({ success: true, message: 'Sesión cerrada exitosamente.' });
  }
}