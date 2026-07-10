import { Request, Response, NextFunction } from 'express';
import { GroupModel } from '../infrastructure/database/models/group.model';

/**
 * POST /api/v1/groups
 * Registra un nuevo grupo con su grado, nivel, ciclo, profesor titular y alumnos.
 */
export const createGroup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, grade, educationalLevel, shift, teacherId, academicCycleId, studentIds } = req.body;

    console.log('📥 [Backend GroupController]: Payload recibido desde Angular:', req.body);

    // 🔐 ESCUDO TS: Validamos y extraemos el tenantId de forma segura
    const tenantId = req.tenantId ? req.tenantId.toString() : null;
    if (!tenantId) {
      res.status(400).json({ success: false, message: 'No se pudo identificar la escuela del usuario activo.' });
      return;
    }

    // Guardamos en MongoDB pasando todos los campos obligatorios que exige el validador
    const newGroup = await GroupModel.create({
      name,
      grade,
      educationalLevel,
      shift,
      teacherId: teacherId || null,
      academicCycleId,
      studentIds: studentIds || [],
      tenantId: tenantId // 🏫 Asignación limpia y segura en Mongoose
    });

    res.status(201).json({
      success: true,
      message: 'Grupo escolar y padrón de asistencia registrados con éxito.',
      data: newGroup
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/groups
 * Lista los grupos escolares pertenecientes ÚNICAMENTE al plantel (Tenant) activo.
 */
export const getGroups = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId = req.tenantId ? req.tenantId.toString() : null;

    // El plugin multi-tenant interceptará la consulta y filtrará por el tenantId provisto en las opciones
    const groups = await GroupModel.find({}, null, { tenantId })
      .populate('teacherId', 'name lastName email') // Trae los datos limpios del profesor titular
      .populate('studentIds', 'name lastName email'); // Trae el padrón completo de alumnos inscritos

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/groups/:id
 * Obtiene el expediente de un grupo específico por su ID.
 */
export const getGroupById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const tenantId = req.tenantId ? req.tenantId.toString() : null;

    const group = await GroupModel.findOne({ _id: id }, null, { tenantId })
      .populate('teacherId', 'name lastName email')
      .populate('studentIds', 'name lastName email');

    if (!group) {
      res.status(404).json({ success: false, message: 'Grupo no encontrado en este plantel.' });
      return;
    }

    res.status(200).json({ success: true, data: group });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/groups/:id
 * Actualiza la estructura de un grupo o modifica el padrón de alumnos.
 */
export const updateGroup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, grade, educationalLevel, shift, teacherId, academicCycleId, studentIds } = req.body;
    const tenantId = req.tenantId ? req.tenantId.toString() : null;

    const updatedGroup = await GroupModel.findOneAndUpdate(
      { _id: id },
      { name, grade, educationalLevel, shift, teacherId, academicCycleId, studentIds },
      { new: true, runValidators: true, tenantId }
    );

    if (!updatedGroup) {
      res.status(404).json({ success: false, message: 'Grupo no encontrado o no pertenece a este plantel.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Configuración del grupo actualizada con éxito.',
      data: updatedGroup
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/groups/:id
 * Elimina un grupo del plantel.
 */
export const deleteGroup = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const tenantId = req.tenantId ? req.tenantId.toString() : null;

    const deletedGroup = await GroupModel.findOneAndDelete({ _id: id }, { tenantId });
    if (!deletedGroup) {
      res.status(404).json({ success: false, message: 'Grupo no encontrado o no pertenece a este plantel.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Grupo escolar removido del plantel exitosamente.'
    });
  } catch (error) {
    next(error);
  }
};