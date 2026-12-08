import { Experience } from '../models/experience.model';

export const EXPERIENCES: readonly Experience[] = [
  {
    date: 'Sep 2024 - Dec 2024',
    title: 'Desarrolador FullStack Junior',
    company: 'ITISB UNAB',
    description:
      '- Diseño y desarrolo modular de componentes y estructuras en Angular.\n' +
      '- Centralización y optimización de módulos para mejorar la mantenibilidad del código.\n' +
      '- Implementación servicios frontend para la comunicación con el backend (guardar, editar, eliminar).\n' +
      '- Configurar consultas en MongoDB y PostgreSQL, participando en migraciones de tablas.\n' +
      '- Verificar peticiones y APIs mediante Postman, asegurando la correcta funcionalidad de los servicios.\n' +
      '- Colaboró en un entorno ágil, gestionando tareas con Jira y controlando versiones con Git en Bitbucket.',
  },
  {
    date: 'Sep 2022 - Nov 2022',
    title: 'Práctica Profesional',
    company: 'Hospital Biprovincial Quillota',
    description:
      '- Creación y optimización de módulos utilizando PHP, JavaScript y Bootstrap para mejorar la experiencia de usuario.\n' +
      '- Análisis de datos y modelamiento estructurado de bases de datos, utilizando herramientas como JavaScript y Bootstrap MySQL Workbench, PostgreSQL.',
  },
  {
    date: 'Nov 2021- May 2022',
    title: 'Soporte Técnico',
    company: 'Entel Call Center S.A.',
    description:
      '- Asistente telefónico remoto para post venta y retención.\n' +
      '- Aplicación de técnicas de diagnóstico, recomendación de soluciones en casos de fallas o dudas.\n' +
      '- Resolución de problemas complejos mediante levantamiento, siguiendo flujos de escalamiento definidos.\n' +
      '- Gestión de relaciones interpersonales, para brindar un servicio de calidad y fomentar la fidelidad hacia la empresa.',
  },
];
