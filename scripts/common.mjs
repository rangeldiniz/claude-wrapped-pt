// Claude Wrapped: helpers shared by the Claude Code scanner and the claude.ai chat export reader.

export const GAP_CAP_MS = 10 * 60 * 1000; // idle gaps longer than this do not count as active time

// "Gêneros" de uso, pontuados pelos primeiros prompts de cada sessão ou chat.
// Cada gênero tem o regex original em inglês + um em português. O português não usa \b,
// porque no JS sem a flag u o \b não enxerga letra acentuada ("relatório" não fecharia a palavra).
const L = '[a-zà-ÿ]';
const pt = alts => new RegExp(`(?<!${L})(?:${alts})`, 'g');
export const CATEGORIES = [
  ['Apps e sites', /\b(build|app|website|site|landing page|component|frontend|front-end|react|next\.?js|ui|page|feature|implement|dashboard|game|prototype|mvp|extension)\b/g,
    pt('cri[ae]r?|constru|aplicativo|app|site|p[aá]gina|tela|painel|portal|bot[aã]o|formul[aá]rio|funcionalidade|implement|prot[oó]tipo|landing')],
  ['Caça a bugs', /\b(bug|bugs|error|errors|fix|fixing|broken|crash|crashing|failing|fails|doesn'?t work|not working|issue|traceback|exception|stack trace|debug)\b/g,
    pt('bug|erro|corrig|consert|quebr|travad|trav|falh|n[aã]o funciona|n[aã]o est[aá] funcionando|problema|debug')],
  ['Automação e agentes', /\b(automate|automation|workflow|n8n|zapier|make\.com|agent|agents|cron|schedule|scheduled|webhook|integration|mcp|pipeline|bot|scrape|scraper)\b/g,
    pt('automa|agente|rotina|agend|webhook|integra|mcp|bot(?![aã])|fluxo|jarvis|bia|whatsapp')],
  ['Escrita e conteúdo', /\b(write|writing|rewrite|script|post|linkedin|email|copy|blog|article|caption|newsletter|youtube|outline|tweet|thread|hook|title|description|proposal)\b/g,
    pt('escrev|reescrev|roteiro|legenda|post|carrossel|reel|copy|texto|artigo|e-?mail|mensagem|gancho|t[ií]tulo|proposta|story|stories|instagram')],
  ['Dados e análise', /\b(data|analy[sz]e|analysis|csv|spreadsheet|sheet|excel|chart|report|metrics|sql|database|numbers|stats|dashboard|forecast)\b/g,
    pt('dado|analis|an[aá]lise|planilha|gr[aá]fico|relat[oó]rio|m[eé]trica|sql|banco de dados|d1|n[uú]mero|campanha|tr[aá]fego|funil|previs')],
  ['Pesquisa e estudo', /\b(research|explain|what is|how does|how do|learn|compare|summari[sz]e|understand|teach|why does|find out)\b/g,
    pt('pesquis|expli|o que [eé]|como funciona|aprend|compar|resum|entend|ensin|por que|estud|verifique esse')],
  ['Design e mídia', /\b(design|logo|thumbnail|image|images|video|animation|animate|color|font|style|brand|branding|figma|render|edit|photo|music)\b/g,
    pt('design|logo|imagem|imagens|v[ií]deo|anima|cor(?:es)?(?![a-zà-ÿ])|fonte|estilo|marca|foto|m[uú]sica|capa|visual')],
  ['DevOps e configuração', /\b(deploy|deployment|install|setup|set up|config|configure|server|docker|git|github|vercel|netlify|env|ssh|vps|aws|domain|dns|ci)\b/g,
    pt('deploy|instal|configur|servidor|docker|git|github|wrangler|worker|cloudflare|dom[ií]nio|dns|launchd|terminal|sobe|subir')],
  ['Refatoração e limpeza', /\b(refactor|clean ?up|organi[sz]e|rename|simplify|restructure|reorgani[sz]e|migrate|migration|tidy)\b/g,
    pt('refator|limp|organiz|renome|simplific|reestrutur|migr|arrum')],
  ['Testes e revisão', /\b(test|tests|testing|review|audit|verify|check|qa|lint|coverage)\b/g,
    pt('test|revis|audit|verific|confer|valid|cheq')],
];

export function categorize(text) {
  if (!text) return 'Outros';
  const t = text.toLowerCase();
  let cat = null, best = 0;
  for (const [name, en, ptRe] of CATEGORIES) {
    const n = (t.match(en) || []).length + (t.match(ptRe) || []).length;
    if (n > best) { best = n; cat = name; }
  }
  return cat || 'Outros';
}

export const pad = n => (n < 10 ? '0' + n : '' + n);
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

export function wordCount(s) {
  let n = 0, inWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const ws = c === 32 || c === 10 || c === 9 || c === 13;
    if (!ws && !inWord) { n++; inWord = true; } else if (ws) inWord = false;
  }
  return n;
}

export function newAgg() {
  return {
    files: 0, bytes: 0, subagentFiles: 0,
    models: {},               // model -> { msgs, input, output, cacheRead, cacheWrite }
    tools: {}, skills: {}, slash: {}, mcp: {}, agentTypes: {}, langs: {},
    hours: new Array(24).fill(0), weekdays: new Array(7).fill(0),
    days: {},                 // YYYY-MM-DD -> { prompts, msgs, minutes, tokens, sessions }
    sessions: [],
    prompts: 0, promptWords: 0, slashPrompts: 0,
    please: 0, thanks: 0, sorry: 0, swears: 0, pushback: 0, allCaps: 0, questions: 0, wow: 0,
    interrupts: 0, absolutelyRight: 0, greatQuestion: 0, claudeWords: 0, assistantTurns: 0,
    gitCommits: 0, gitPushes: 0, webSearches: 0, webFetches: 0, subagentsSpawned: 0, todoUpdates: 0,
    linesWritten: 0, filesTouched: 0,
    entrypoints: {}, versions: {},
    firstPrompt: null, longestPrompt: null,
  };
}

// Counts one human prompt into the aggregate: words, the receipts, questions, and ALL CAPS.
// Returns the prompt's word count.
export function scorePrompt(A, prompt) {
  const words = wordCount(prompt);
  A.promptWords += words;
  const low = prompt.toLowerCase();
  if (/\b(please|pls|plz)\b/.test(low) || /(?<![a-zà-ÿ])(por favor|pfv|pf)(?![a-zà-ÿ])/.test(low)) A.please++;
  if (/\b(thank you|thanks|thx|ty|appreciate it)\b/.test(low) || /(?<![a-zà-ÿ])(obrigad[oa]s?|brigad[oa]|valeu|vlw|agrade[cç])/.test(low)) A.thanks++;
  if (/\b(sorry|my bad|apologies)\b/.test(low) || /(?<![a-zà-ÿ])(desculp|foi mal|perd[aã]o)/.test(low)) A.sorry++;
  if (/\b(wtf|wth|ffs|fuck\w*|shit\w*|damn\w*|goddamn|ugh+|bruh)\b/.test(low)) A.swears++;
  else if (/(?<![a-zà-ÿ])(porra|caralho|merda|pqp|puta que|droga|aff+|cacete)/.test(low)) A.swears++;
  if (/\b(that'?s wrong|still (not|broken|doesn'?t|isn'?t)|not what i (asked|wanted)|doesn'?t work|try again|you broke|nope)\b/.test(low)) A.pushback++;
  else if (/(?<![a-zà-ÿ])(est[aá] errado|t[aá] errado|n[aã]o funcion|continua (quebrad|errad|dando)|n[aã]o era isso|n[aã]o foi isso que|tenta de novo|tente de novo|voc[eê] quebrou|de novo n[aã]o)/.test(low)) A.pushback++;
  if (/\b(wow|amazing|incredible|perfect|beautiful|love it|nailed it|awesome|insane)\b/.test(low)) A.wow++;
  else if (/(?<![a-zà-ÿ])(uau|perfeito|perfeita|incr[ií]vel|lindo|linda|amei|sensacional|show de bola|ficou top|maravilh)/.test(low)) A.wow++;
  if (prompt.includes('?')) A.questions++;
  const letters = prompt.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 12 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.75) A.allCaps++;
  return words;
}

// Counts one Claude reply's text: words and the catchphrases.
export function scoreReply(A, text) {
  A.claudeWords += wordCount(text);
  if (/absolutely right|toda (a )?raz[aã]o/i.test(text)) A.absolutelyRight++;
  if (/great question|[oó]tima pergunta|boa pergunta/i.test(text)) A.greatQuestion++;
}
