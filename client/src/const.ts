export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const APP_TITLE = import.meta.env.VITE_APP_TITLE || "Caminhando na Palavra";

export const APP_LOGO = "https://placehold.co/128x128/8B5CF6/FFFFFF?text=CP";

// Generate login URL at runtime so redirect URI reflects the current origin.
export const getLoginUrl = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  return url.toString();
};

export const DISCIPLESHIP_THEMES = [
  "Crescimento espiritual",
  "Identidade em Cristo",
  "Vida de oração",
  "Evangelismo",
  "Espírito Santo",
  "Relacionamentos",
  "Personalizado"
] as const;

export const THEME_DESCRIPTIONS: Record<string, string> = {
  "Crescimento espiritual": "Desenvolva sua maturidade cristã através de disciplinas espirituais e transformação de caráter.",
  "Identidade em Cristo": "Descubra quem você é em Cristo e seu propósito à luz das Escrituras.",
  "Vida de oração": "Aprofunde sua comunhão com Deus através de uma vida de oração consistente.",
  "Evangelismo": "Aprenda a compartilhar o evangelho com eficácia e fazer discípulos.",
  "Espírito Santo": "Conheça a pessoa e obra do Espírito Santo e viva cheio do Espírito.",
  "Relacionamentos": "Construa relacionamentos saudáveis à luz dos princípios bíblicos.",
  "Personalizado": "Escolha um tema específico para seu estudo personalizado."
};
