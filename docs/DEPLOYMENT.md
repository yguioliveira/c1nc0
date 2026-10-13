# Publicação na Vercel

A aplicação usa frontend e API no mesmo projeto. A configuração versionada está em `vercel.json` e `pyproject.toml`.

| Configuração      | Valor                                                         |
| ----------------- | ------------------------------------------------------------- |
| Repositório       | `yguioliveira/c1nc0`                                          |
| Production Branch | `main`                                                        |
| Root Directory    | Raiz do repositório                                           |
| Framework Preset  | FastAPI                                                       |
| Node.js           | 24.x                                                          |
| Python            | 3.12                                                          |
| Entrypoint        | `backend.app:app`                                             |
| Build Command     | `python scripts/prepare_models.py && npm ci && npm run build` |
| Output Directory  | Padrão do preset; sem override para `dist`                    |

O backend monta `dist/` para servir o build. A função inclui os modelos preparados e o frontend compilado. Downloads usam o commit fixado no manifesto, nunca a branch atual da origem. Se a origem estiver indisponível ou a integridade falhar, o build para explicitamente.

Configure as variáveis públicas de feedback somente se desejar essa integração. O frontend e a API compartilham o domínio, portanto não precisam de CORS adicional.

## Conferir uma publicação

- Verifique o commit exibido no deployment e compare com a `main`.
- Confira a página inicial, um arquivo em `/assets/` e `/api/health`.
- Execute uma análise real de uma notícia pública.
- Confira celular, teclado, pistas, checklist e feedback, se habilitado.

O CI valida instalação, integridade dos modelos, formatação, build e testes da API no Linux. Isso não substitui a inspeção dos logs da plataforma e do comportamento publicado.

## Design antigo após redeploy

Um redeploy pode reconstruir o mesmo commit escolhido anteriormente. Confira o SHA antes de reenviar. Use um deployment associado ao commit novo da `main`, e verifique a branch de produção, o domínio e eventuais overrides de framework/build.

Se os arquivos publicados já são os novos, tente recarregar sem cache ou abrir uma janela anônima. Não atribua o problema ao cache sem comparar a versão servida.

## Limites

A função tem duração máxima configurada de 60 segundos e o frontend espera até 30 segundos. Sites podem impedir a leitura, exigir login ou retornar conteúdo incompleto. O build depende do npm, dos pacotes Python e dos artefatos públicos fixados.

Referência oficial: [FastAPI na Vercel](https://vercel.com/docs/frameworks/backend/fastapi).
