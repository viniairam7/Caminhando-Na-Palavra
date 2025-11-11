/**
 * Temas disponíveis para planos de discipulado
 */

export const DISCIPLESHIP_THEMES = [
  "Crescimento espiritual",
  "Identidade em Cristo",
  "Vida de oração",
  "Evangelismo",
  "Espírito Santo",
  "Relacionamentos",
  "Personalizado"
] as const;

export type DiscipleshipTheme = typeof DISCIPLESHIP_THEMES[number];

/**
 * Descrições dos temas para ajudar na geração de conteúdo
 */
export const THEME_DESCRIPTIONS: Record<string, string> = {
  "Crescimento espiritual": "Foco no desenvolvimento da maturidade cristã, disciplinas espirituais, santificação e transformação de caráter através da Palavra de Deus.",
  "Identidade em Cristo": "Compreensão de quem somos em Cristo, nossa nova natureza, adoção como filhos de Deus, propósito e valor à luz das Escrituras.",
  "Vida de oração": "Desenvolvimento de uma vida de oração consistente e profunda, tipos de oração, jejum, intercessão e comunhão com Deus.",
  "Evangelismo": "Compartilhar o evangelho com eficácia, testemunho pessoal, métodos de evangelização e discipulado de novos convertidos.",
  "Espírito Santo": "Conhecimento sobre a pessoa e obra do Espírito Santo, dons espirituais, fruto do Espírito e vida cheia do Espírito.",
  "Relacionamentos": "Relacionamentos saudáveis à luz da Bíblia: família, amizades, namoro/casamento, perdão e resolução de conflitos.",
  "Personalizado": "Tema escolhido pelo usuário para estudo personalizado."
};

/**
 * Versículos-chave por tema para uso nos estudos
 */
export const THEME_KEY_VERSES: Record<string, string[]> = {
  "Crescimento espiritual": [
    "2 Pedro 3:18",
    "Filipenses 1:6",
    "Colossenses 2:6-7",
    "Hebreus 5:12-14",
    "1 Pedro 2:2",
    "Efésios 4:15",
    "2 Coríntios 3:18",
    "Romanos 12:1-2",
    "Gálatas 5:22-23",
    "Salmos 1:1-3",
    "Josué 1:8",
    "Mateus 4:4"
  ],
  "Identidade em Cristo": [
    "2 Coríntios 5:17",
    "Efésios 1:3-14",
    "Romanos 8:1",
    "João 1:12",
    "1 João 3:1",
    "Gálatas 2:20",
    "Colossenses 3:1-4",
    "Efésios 2:10",
    "1 Pedro 2:9",
    "Romanos 8:37",
    "Filipenses 3:20",
    "Efésios 1:13-14"
  ],
  "Vida de oração": [
    "Mateus 6:5-13",
    "1 Tessalonicenses 5:16-18",
    "Filipenses 4:6-7",
    "Lucas 18:1",
    "João 15:7",
    "Tiago 5:16",
    "Salmos 145:18",
    "Jeremias 33:3",
    "Mateus 7:7-8",
    "1 João 5:14-15",
    "Efésios 6:18",
    "Colossenses 4:2"
  ],
  "Evangelismo": [
    "Mateus 28:18-20",
    "Marcos 16:15",
    "Atos 1:8",
    "Romanos 1:16",
    "2 Coríntios 5:18-20",
    "1 Pedro 3:15",
    "Colossenses 4:5-6",
    "Mateus 5:14-16",
    "João 4:35",
    "Romanos 10:14-15",
    "Atos 4:12",
    "2 Timóteo 4:5"
  ],
  "Espírito Santo": [
    "João 14:16-17",
    "João 16:13",
    "Atos 1:8",
    "Romanos 8:26-27",
    "1 Coríntios 12:4-11",
    "Gálatas 5:22-23",
    "Efésios 5:18",
    "Atos 2:38",
    "Romanos 8:14",
    "1 Coríntios 6:19",
    "2 Coríntios 3:17",
    "Efésios 4:30"
  ],
  "Relacionamentos": [
    "João 13:34-35",
    "Efésios 4:32",
    "Colossenses 3:12-14",
    "1 Coríntios 13:4-7",
    "Provérbios 17:17",
    "Eclesiastes 4:9-10",
    "Mateus 18:15-17",
    "Romanos 12:18",
    "Efésios 5:21-33",
    "1 Pedro 4:8",
    "Provérbios 27:17",
    "Hebreus 10:24-25"
  ],
  "Personalizado": []
};
