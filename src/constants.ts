import { Course, Student } from "./types";

export const COURSES: Course[] = [
  {
    id: "excel-avanzado",
    name: "EXCEL AVANZADO",
    period: "16/01/2026 - 25/02/2026",
    schedule: "LMV",
    color: "bg-emerald-500",
  },
  {
    id: "herramientas-digitales",
    name: "HERRAMIENTAS DIGITALES PARA LA EFICIENCIA LABORAL",
    period: "06/12/2025 - 28/03/2026",
    schedule: "SABADO",
    color: "bg-blue-500",
  },
  {
    id: "office-ia",
    name: "OFFICE APLICADO CON INTELIGENCIA ARTIFICIAL",
    period: "27/02/2026 - 29/04/2026",
    schedule: "LMV",
    color: "bg-purple-500",
  },
  {
    id: "office-express",
    name: "OFFICE EXPRESS INTEGRADO",
    period: "27/01/2026 - 24/03/2026",
    schedule: "MJ",
    color: "bg-orange-500",
  },
  {
    id: "powerpoint-comp",
    name: "POWER POINT Y HERRAMIENTAS COMPLEMENTARIAS",
    period: "09/02/2026 - 06/03/2026",
    schedule: "LINEA",
    color: "bg-rose-500",
  },
];

export const STUDENTS: Student[] = [
  {
    id: "student-1",
    controlNumber: "20261912500637",
    name: "ARRIAGA MARTINEZ RAYMUNDO HUMBERTO",
    courseId: "excel-avanzado",
  },
  {
    id: "student-2",
    controlNumber: "20261912500638",
    name: "VALDEZ SILLAS SEBASTIAN",
    courseId: "excel-avanzado",
  },
  {
    id: "student-3",
    controlNumber: "20261912500642",
    name: "ARROYO FLORES ALMA LETICIA",
    courseId: "office-express",
  },
  {
    id: "student-4",
    controlNumber: "20251912501153",
    name: "GUERRA BALLESTEROS ELENA LAURA",
    courseId: "office-express",
  },
  {
    id: "student-5",
    controlNumber: "20251912502024",
    name: "GARCIA GONZALEZ HILDA MARGARITA",
    courseId: "office-express",
  },
  {
    id: "student-6",
    controlNumber: "20251912502080",
    name: "OVALLE BETANCOURT LILIA",
    courseId: "office-express",
  },
  {
    id: "student-7",
    controlNumber: "20261912500624",
    name: "RAMOS ROSSEL ADRIAN PATRICIO",
    courseId: "office-express",
  }
];
