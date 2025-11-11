import { invokeLLM } from "./_core/llm";
import { THEME_DESCRIPTIONS, THEME_KEY_VERSES } from "./discipleshipThemes";

/**
 * Gera um estudo semanal completo usando LLM
 */
export async function generateWeeklyStudy(
  theme: string,
  weekNumber: number,
  totalWeeks: number,
  customTheme?: string
): Promise<{
  title: string;
  bibleText: string;
  bibleReference: string;
  explanation: string;
  reflection: string;
  weeklyChallenge: string;
}> {
  const themeDescription = customTheme || THEME_DESCRIPTIONS[theme] || theme;
  const keyVerses = THEME_KEY_VERSES[theme] || [];
  
  const prompt = `Você é um pastor experiente criando um estudo bíblico semanal.

TEMA: ${theme}
DESCRIÇÃO: ${themeDescription}
SEMANA: ${weekNumber} de ${totalWeeks}
${keyVerses.length > 0 ? `VERSÍCULOS SUGERIDOS: ${keyVerses.join(", ")}` : ""}

Crie um estudo bíblico completo e profundo para esta semana. O estudo deve:
1. Ter progressão lógica (semana ${weekNumber} de ${totalWeeks})
2. Ser biblicamente fundamentado
3. Ser prático e aplicável à vida cristã moderna
4. Incluir reflexões profundas
5. Propor desafios concretos

Retorne um JSON com a seguinte estrutura:
{
  "title": "Título inspirador do estudo (máximo 100 caracteres)",
  "bibleReference": "Referência bíblica principal (ex: João 3:16-18)",
  "bibleText": "Texto bíblico completo da referência (200-400 palavras)",
  "explanation": "Explicação teológica e contextual do texto (300-500 palavras)",
  "reflection": "Reflexão prática para aplicação pessoal (250-400 palavras)",
  "weeklyChallenge": "Desafio concreto para a semana (100-200 palavras)"
}`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Você é um pastor evangélico experiente, teologicamente sólido e prático. Crie estudos bíblicos profundos, relevantes e transformadores. Sempre responda em português brasileiro."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "weekly_study",
        strict: true,
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            bibleReference: { type: "string" },
            bibleText: { type: "string" },
            explanation: { type: "string" },
            reflection: { type: "string" },
            weeklyChallenge: { type: "string" }
          },
          required: ["title", "bibleReference", "bibleText", "explanation", "reflection", "weeklyChallenge"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  if (typeof content !== 'string') throw new Error('Invalid LLM response');
  const study = JSON.parse(content);

  return {
    title: study.title,
    bibleText: study.bibleText,
    bibleReference: study.bibleReference,
    explanation: study.explanation,
    reflection: study.reflection,
    weeklyChallenge: study.weeklyChallenge
  };
}

/**
 * Gera um devocional diário usando LLM
 */
export async function generateDailyDevotional(
  theme: string,
  dayNumber: number,
  customTheme?: string
): Promise<{
  verse: string;
  verseReference: string;
  explanation: string;
  prayer: string;
  practicalApplication: string;
}> {
  const themeDescription = customTheme || THEME_DESCRIPTIONS[theme] || theme;
  const keyVerses = THEME_KEY_VERSES[theme] || [];

  const prompt = `Você é um pastor criando um devocional diário.

TEMA: ${theme}
DESCRIÇÃO: ${themeDescription}
DIA: ${dayNumber}
${keyVerses.length > 0 ? `VERSÍCULOS SUGERIDOS: ${keyVerses.join(", ")}` : ""}

Crie um devocional diário curto e impactante. Deve ser:
1. Breve mas profundo
2. Inspirador e encorajador
3. Prático para o dia a dia
4. Biblicamente fundamentado

Retorne um JSON com a seguinte estrutura:
{
  "verseReference": "Referência bíblica (ex: Salmos 23:1)",
  "verse": "Texto do versículo completo (50-150 palavras)",
  "explanation": "Breve explicação do versículo (150-250 palavras)",
  "prayer": "Oração guiada relacionada ao versículo (100-150 palavras)",
  "practicalApplication": "Aplicação prática para hoje (100-150 palavras)"
}`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Você é um pastor evangélico criando devocionais diários inspiradores e práticos. Sempre responda em português brasileiro."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "daily_devotional",
        strict: true,
        schema: {
          type: "object",
          properties: {
            verseReference: { type: "string" },
            verse: { type: "string" },
            explanation: { type: "string" },
            prayer: { type: "string" },
            practicalApplication: { type: "string" }
          },
          required: ["verseReference", "verse", "explanation", "prayer", "practicalApplication"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  if (typeof content !== 'string') throw new Error('Invalid LLM response');
  const devotional = JSON.parse(content);

  return {
    verse: devotional.verse,
    verseReference: devotional.verseReference,
    explanation: devotional.explanation,
    prayer: devotional.prayer,
    practicalApplication: devotional.practicalApplication
  };
}

/**
 * Gera relatório semanal personalizado
 */
export async function generateWeeklyReport(
  completedStudies: number,
  totalStudies: number,
  completedDevotionals: number,
  totalDevotionals: number,
  learnings: string[],
  challenges: string[]
): Promise<string> {
  const prompt = `Você é um mentor espiritual criando um relatório semanal encorajador.

PROGRESSO:
- Estudos concluídos: ${completedStudies} de ${totalStudies}
- Devocionais concluídos: ${completedDevotionals} de ${totalDevotionals}

APRENDIZADOS REGISTRADOS:
${learnings.length > 0 ? learnings.map((l, i) => `${i + 1}. ${l}`).join("\n") : "Nenhum aprendizado registrado"}

DESAFIOS ENFRENTADOS:
${challenges.length > 0 ? challenges.map((c, i) => `${i + 1}. ${c}`).join("\n") : "Nenhum desafio registrado"}

Crie um relatório semanal que:
1. Celebre as conquistas
2. Reconheça os desafios
3. Encoraje a continuar
4. Seja pessoal e motivador
5. Tenha 200-300 palavras

Escreva em tom pastoral, encorajador e pessoal.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Você é um pastor encorajador criando relatórios personalizados de progresso espiritual. Sempre responda em português brasileiro."
      },
      {
        role: "user",
        content: prompt
      }
    ]
  });

  const content = response.choices[0].message.content;
  if (typeof content !== 'string') throw new Error('Invalid LLM response');
  return content;
}
