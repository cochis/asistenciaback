# 🏫 Sistema Multi-Tenant de Control Escolar y Asistencia (Core Backend)

Este repositorio contiene el núcleo operativo del sistema de control escolar y pase de lista en tiempo real. La arquitectura está diseñada bajo un enfoque **Multi-Tenant (Aislamiento por Escuela)** a nivel de base de datos, soportada por canales dinámicos de WebSockets para la emisión de alertas tempranas.

---

## 🚀 Arquitectura y Tecnologías Core

El ecosistema está construido utilizando tecnologías robustas y tipado estricto para garantizar transacciones seguras de alta velocidad:

* **Runtime:** Node.js (v20+) con TypeScript para un desarrollo guiado por contratos de datos.
* **Framework Web:** Express.js optimizado con capas intermedias perimetrales.
* **Base de Datos:** MongoDB gobernado a través de Mongoose ODM.
* **Contenedores:** Docker y Docker Compose para asegurar paridad absoluta entre entornos.
* **Tiempo Real:** Socket.io para la tubería de alertas críticas sincrónicas.
* **Seguridad:** Autenticación JWT híbrida (Tokens de acceso tradicionales + Refresh Tokens firmados en Cookies criptográficas `HttpOnly`).

---

## 🛠️ Requisitos Previos

Antes de desplegar el cluster local, asegúrate de contar con el siguiente software instalado en tu estación de trabajo:

* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Motor v20.10+)
* [Node.js](https://nodejs.org/) (Recomendado v20 LTS para tareas administrativas fuera del contenedor)

---

## ⚙️ Configuración del Entorno (`.env`)

Crea un archivo llamado `.env` en la raíz de este proyecto de backend y configura las siguientes variables clave de infraestructura:

```env
PORT=3000
NODE_ENV=development

# Conexión local interna para el puente de Docker
MONGO_URI=mongodb://asistencia_mongo_dev:27017/control_escolar_db

# Firmas Criptográficas de Seguridad
JWT_ACCESS_SECRET=tu_firma_secreta_ultra_segura_para_access_tokens
JWT_REFRESH_SECRET=tu_otra_firma_aun_mas_larga_y_compleja_para_refresh_tokens

# Tiempos de vida útil de las sesiones
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d