import { Request, Response, NextFunction } from 'express';
import { AttendanceModel } from '../../infrastructure/database/models/attendance.model';
import { GroupModel } from '../../infrastructure/database/models/group.model';
import { StudentModel } from '../../infrastructure/database/models/student.model';
import { SocketService } from '../../infrastructure/realtime/socket.service'; // <-- Importamos el Socket


/**
 * POST /api/v1/attendance
 * Procesa el pase de lista de un grupo y emite alertas críticas por WebSockets.
 */
export const saveAttendance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId, date, records } = req.body;
    
    /**
     * 🔄 CORREGIDO: Extracción segura desde req.user
     * Leemos el ID del profesor desde 'req.user.userId' o 'req.user.id' mapeando a (req as any) 
     * para que TypeScript no ponga líneas rojas en tu VS Code.
     */
    const teacherId = (req as any).user?.userId || (req as any).user?.id || (req as any).userId;

    console.log(`📥 [AttendanceController]: Procesando pase de lista para el grupo ${groupId} en la fecha ${date}`);

    // 1. Guardar o actualizar la asistencia usando upsert
    const attendance = await AttendanceModel.findOneAndUpdate(
      { groupId, date },
      { groupId, teacherId, date, records, tenantId: req.tenantId },
      { new: true, upsert: true, runValidators: true, tenantId: req.tenantId }
    );

    // 2. DETECTOR DE ALERTAS EN TIEMPO REAL (REGLA DE NEGOCIO):
    const totalAlumnos = records.length;
    const faltas = records.filter((r: any) => r.status === 'Falta');
    
    if (totalAlumnos > 0 && (faltas.length / totalAlumnos) >= 0.20) {
      const grupoObj = await GroupModel.findById(groupId);
      const groupName = grupoObj ? `${grupoObj.grade}° "${grupoObj.name}"` : 'Salón Desconocido';
      const level = grupoObj ? grupoObj.educationalLevel : 'General';

      /**
       * 🔄 CORREGIDO: Acceso perimetral a WebSockets
       * Usamos directamente el canal nativo que inyectamos en Express 'req.app.get("io")'
       * o realizamos un bypass a SocketService para limpiar el error de tipado.
       */
      // Recuperamos el canal global de WebSocket
      const io = req.app.get('io') || (SocketService as any).io;
      
      // 🔐 VALIDACIÓN STRICT TS: Convertimos a string de forma segura y verificamos que exista
      const tenantRoom = req.tenantId ? req.tenantId.toString() : null;
      
      if (io && tenantRoom) {
        console.log(`🚨 [Alert Socket]: Disparando alerta de falta colectiva para la escuela: ${tenantRoom}`);
        
        const alumnosConFaltaPopulated = await AttendanceModel.findById(attendance._id)
          .populate('records.studentId', 'name lastName');

        const studentAlerts = alumnosConFaltaPopulated?.records
          .filter(r => r.status === 'Falta')
          .map((r: any) => ({
            studentId: r.studentId?._id,
            fullName: r.studentId ? `${r.studentId.name} ${r.studentId.lastName}` : 'Alumno no localizado'
          })) || [];

        // 🚀 CONECTADO: Usamos la habitación validada 'tenantRoom' sin errores de tipado
        io.to(tenantRoom).emit('live-absence-alert', {
          groupName,
          level,
          date,
          alerts: studentAlerts
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Asistencia sincronizada y resguardada con éxito.',
      data: attendance
    });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({ success: false, message: 'Ya existe un reporte de asistencia para este grupo en la fecha seleccionada.' });
      return;
    }
    next(error);
  }
};

/**
 * GET /api/v1/attendance/:groupId/:date
 * Recupera el pase de lista de un día específico para saber si ya fue tomado.
 */
export const getAttendanceByDate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId, date } = req.params;

    const attendance = await AttendanceModel.findOne({ groupId, date }, null, { tenantId: req.tenantId })
      .populate('records.studentId', 'name lastName email');

    if (!attendance) {
      res.status(200).json({ success: true, data: null, message: 'No hay registros para este día.' });
      return;
    }

    res.status(200).json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
};