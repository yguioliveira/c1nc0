# Configuração

Copie `config/.env.example` para `.env.local`. Sem Supabase, os campos `VITE_*` podem ficar vazios e a análise funciona normalmente.

| Variável                        | Onde é lida       | Finalidade                                                 |
| ------------------------------- | ----------------- | ---------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Build do frontend | Endereço do projeto de feedback                            |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build do frontend | Chave pública do feedback                                  |
| `VITE_SUPABASE_ANON_KEY`        | Build do frontend | Alternativa pública legada; configure apenas uma chave     |
| `C1NC0_API_TARGET`              | Processo Vite     | API local separada; `npm run dev` define automaticamente   |
| `C1NC0_ALLOWED_ORIGINS`         | Processo Python   | Origens adicionais, separadas por vírgula, sem barra final |

Variáveis `VITE_*` entram no JavaScript público. Nunca use `service_role` ou secret key. Mudanças exigem novo build.

`.env.local` é carregado pelo Vite, não pelo backend. Para alterar o CORS local no PowerShell, defina `$env:C1NC0_ALLOWED_ORIGINS` antes de iniciar a API. No mesmo domínio de produção, não é necessário adicionar uma origem.

Para habilitar feedback, aplique `supabase/feedback.sql` no projeto correto e configure as variáveis públicas. A tabela usa RLS e permite somente inserção anônima pelas políticas fornecidas. Consulte [as instruções do Supabase](../supabase/README.md) antes de habilitar o formulário.
