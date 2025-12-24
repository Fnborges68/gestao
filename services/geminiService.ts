
import { GoogleGenAI, Type } from "@google/genai";
import { FinancialInsight, Transaction, GeneratedExam, ExamCorrectionResult, Student } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSchoolLogo = async (schoolName: string, slogan: string): Promise<string> => {
  const ai = getAI();
  const prompt = `Crie um brasão acadêmico de alto luxo para o "${schoolName}". 
    Design heráldico clássico em formato de escudo (shield). 
    Cores: Bordô Profundo (Deep Burgundy) e Ouro Polido (Metallic Gold). 
    Elementos centrais: Uma chama estilizada dourada representando luz e sabedoria, posicionada acima de um livro antigo aberto. 
    Moldura: Ramos de louro dourados envolvendo o escudo. 
    Estilo: Vetorial, elegante, simétrico, alta definição, fundo branco sólido. 
    O clima deve ser de tradição, fé e excelência educacional.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: prompt,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Não foi possível gerar a imagem.");
};

export const analyzeFinancialStrategy = async (
  income: number, 
  expense: number, 
  latePaymentsCount: number,
  recentTransactions: Transaction[]
): Promise<FinancialInsight> => {
  const ai = getAI();
  const balance = income - expense;
  const status = balance >= 0 ? 'profit' : 'loss';
  
  const prompt = `Você é um Consultor Financeiro Sênior de Escolas.
    Analise a saúde financeira deste mês para o Centro Educacional Shekinah:
    - Entradas: R$ ${income}
    - Saídas: R$ ${expense}
    - Resultado: R$ ${balance} (${status === 'profit' ? 'LUCRO' : 'PREJUÍZO'})
    - Inadimplência: ${latePaymentsCount} alunos.
    
    Forneça um JSON com status, margem e 3 sugestões práticas em Português do Brasil.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, enum: ['profit', 'loss'] },
          marginPercentage: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.STRING, enum: ['Alto', 'Médio', 'Baixo'] }
              },
              required: ["title", "description", "impact"]
            }
          }
        },
        required: ["status", "marginPercentage", "summary", "suggestions"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const analyzePedagogicalTrends = async (students: Student[]): Promise<string> => {
  const ai = getAI();
  const performanceData = students.map(s => ({
    nome: s.name,
    turma: s.class,
    notes: s.grades
  }));

  const prompt = `Analise os seguintes dados acadêmicos e identifique se há alunos com queda de rendimento ou que precisam de atenção especial imediata:
    ${JSON.stringify(performanceData)}
    
    Responda com uma única frase curta e impactante de diagnóstico pedagógico (máximo 150 caracteres). 
    Se não houver problemas, elogie a estabilidade da turma. Responda em Português do Brasil.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });

  return response.text || "Dados insuficientes para diagnóstico pedagógico.";
};

export const generateExam = async (subject: string, topics: string, numQuestions: number): Promise<GeneratedExam> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Crie uma prova escolar em PORTUGUÊS DO BRASIL sobre: ${subject}. Tópicos: ${topics}. Total de ${numQuestions} questões.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subject: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.INTEGER }
              },
              required: ["question", "options", "correctAnswer"]
            }
          }
        },
        required: ["title", "subject", "questions"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const correctExamByPhoto = async (imageB64: string, answerKey: string): Promise<ExamCorrectionResult> => {
  const ai = getAI();
  const base64Data = imageB64.split(',')[1];
  const mimeType = imageB64.split(';')[0].split(':')[1] || 'image/jpeg';

  const imagePart = {
    inlineData: { mimeType, data: base64Data },
  };
  
  const textPart = {
    text: `Corrija esta prova com o gabarito: ${answerKey}. Retorne nota (0-10) e observação em Português do Brasil.`
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [imagePart, textPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          pedagogicalObservation: { type: Type.STRING }
        },
        required: ["score", "pedagogicalObservation"]
      }
    }
  });

  return JSON.parse(response.text);
};
