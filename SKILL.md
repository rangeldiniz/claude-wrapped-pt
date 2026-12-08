---
name: claude-wrapped
description: Usar quando a pessoa disser "claude wrapped", "/claude-wrapped", "meu Claude Wrapped", "meu ano com o Claude", "retrospectiva do Claude" ou pedir um resumo do ano no estilo Spotify Wrapped. Lê o histórico local do Claude Code neste computador (sessões, prompts, modelos, skills, ferramentas, projetos, horas) e, se ela der, o export de chats do claude.ai, e monta uma história em slides com música, um quiz, uma personalidade e um card 1080x1920 pra compartilhar. Tudo em português. Nada é enviado pra fora.
argument-hint: [caminho do zip exportado do claude.ai] [--year 2026] [--name Bela]
---

# Claude Wrapped (em português)

Um comando transforma o histórico do Claude da pessoa numa história no estilo Spotify Wrapped: até 23 slides em tela cheia com trilha sonora e, no fim, um card pra salvar e postar. Tudo roda no computador dela. Sem chave de API, sem instalar nada, sem upload.

Responda à pessoa sempre em português brasileiro.

## Como rodar

1. Confira se o Node existe (18 ou mais novo):

   ```bash
   node --version
   ```

   Se não existir, peça pra ela instalar o Node LTS em nodejs.org e pare.

2. Veja se há export de chats pra incluir:
   - Se ela deu o caminho de um export do claude.ai (um `.zip`, a pasta descompactada ou o `conversations.json`), passe com `--chat`.
   - Se ela disse que baixou o export mas não deu o caminho, procure o `data-*.zip` mais novo na pasta Downloads, diga qual achou e confirme antes de usar: ele tem os chats privados dela.
   - Senão, rode sem `--chat`. Só pergunte do export se o passo 3 não achar histórico do Claude Code.

3. Gere o Wrapped. Repasse os argumentos que ela deu (`--year`, `--name`). O script mostra o progresso e, no fim, o caminho da página, que abre sozinha no navegador.

   ```bash
   node "<pasta desta skill>/scripts/wrapped.mjs" [--name "<primeiro nome>"] [--chat "<caminho do export>"]
   ```

   - Histórico grande leva um ou dois minutos. Avise que está lendo.
   - `--no-open` não abre o navegador. `--out <pasta>` muda onde salva (padrão `~/claude-wrapped/`).
   - Se terminar dizendo que não há histórico, ela quase não usou o Claude Code neste computador. Se ela usa mais o app, explique o export: no claude.ai ou no Claude Desktop, Configurações > Privacidade > Exportar dados. A Anthropic manda por e-mail um link que vence em 24 horas (não dá pelo celular). Depois rode de novo com `--chat`.

4. Leia o JSON salvo ao lado da página (`claude-wrapped-<ano>.json`) e dê um aperitivo curto, sem estragar as surpresas: as horas, o modelo favorito e que há uma personalidade esperando no fim. Depois dê o caminho da página e diga pra ligar o som e ir tocando na tela.

5. Se `coverage.partial` for true no JSON, avise numa linha: o Claude Code apaga sessões com mais de 30 dias por padrão, então a parte do Claude Code começa em `coverage.codeFirstDay`. Pôr `"cleanupPeriodDays": 400` no `~/.claude/settings.json` guarda o ano inteiro da próxima vez. Não mude a configuração por ela sem ela pedir.

## Controles

Toque no lado direito pra avançar, no esquerdo pra voltar, segure pra pausar. No computador: setas, espaço, `p` (pausa) e `m` (mudo).

## Privacidade

- Lê `~/.claude/projects/**.jsonl`, `~/.claude/history.jsonl` e `~/.claude/stats-cache.json`, mais o export que ela indicar. Nada sai do computador.
- A página mostra o primeiro prompt do ano, nomes de pastas de projeto e o título do chat mais longo. O card de compartilhar NÃO mostra nada disso, então é seguro postar.

## Origem

Versão em português (e com gêneros e "recibos" que entendem português) do projeto MIT `nateherkai/claude-wrapped`. Projeto não oficial, sem vínculo com a Anthropic nem com o Spotify. O logo AIS em `assets/` é marca da AI Automation Society e não está coberto pela licença.
