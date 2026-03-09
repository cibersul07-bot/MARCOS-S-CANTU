import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuizType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateQuizQuestions(courseName: string, type: QuizType): Promise<Question[]> {
  const typeDescriptions = {
    'DIAGNOSTICA': 'evaluación inicial para medir conocimientos previos. Preguntas de nivel básico a intermedio.',
    'INTERMEDIA': 'evaluación de progreso. Preguntas sobre temas centrales del curso.',
    'FINAL': 'evaluación sumativa. Preguntas de nivel avanzado y casos prácticos que cubran todo el temario.'
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Genera un cuestionario de 5 preguntas de opción múltiple para el curso "${courseName}".
    Tipo de evaluación: ${type} (${typeDescriptions[type]}).
    Las preguntas deben ser desafiantes pero adecuadas para el nivel del curso y el tipo de evaluación.
    Responde ÚNICAMENTE con un JSON que siga el esquema proporcionado.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            text: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              minItems: 4,
              maxItems: 4,
            },
            correctAnswer: { 
              type: Type.INTEGER,
              description: "Índice de la respuesta correcta (0-3)"
            },
          },
          required: ["id", "text", "options", "correctAnswer"],
        },
      },
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error parsing quiz questions:", error);
    return [];
  }
}
