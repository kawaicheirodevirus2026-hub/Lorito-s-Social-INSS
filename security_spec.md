# Especificação de Segurança Firestore — Lorito's-Social-INSS

## 1. Invariantes de Dados (LGPD e Isolamento)
1. **Isolamento de Dados Sensíveis**: Subcoleções privadas do usuário (`consultations`, `checklists`, `milestones`, `chatSessions`, `denialAnalyses`) só podem ser lidas, criadas, atualizadas ou excluídas pelo próprio titular (`request.auth.uid == userId` com `email_verified == true`). Administradores NÃO têm acesso de leitura a informações médicas, renda ou checklists privados.
2. **Proibição de Auto-elevação de Privilégios**: Usuários comuns não podem criar documentos na coleção `admins` nem alterar seu próprio `accountStatus` para contornar restrições.
3. **Integridade Temporal**: Todos os campos `createdAt` e `updatedAt` devem corresponder estritamente a `request.time`. `createdAt` e `userId`/`uid` são imutáveis após a criação.
4. **Higiene de IDs e Tamanhos**: Todos os IDs de caminho passam por `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), e toda string possui limite de tamanho explícito.
5. **Métricas Anônimas**: `analyticsEvents` aceita apenas tipos permitidos sem qualquer PII (`userId`, `email`, `cpf`).

## 2. Dirty Dozen Payloads (Cenários de Bloqueio Obrigatório)
1. **Shadow Field Injection em `users/{uid}`**: Enviar `{ uid, displayName, email, accountStatus: "active", lgpdConsent: true, isAdmin: true, createdAt, updatedAt }` -> `PERMISSION_DENIED` (`hasOnly` bloqueia `isAdmin`).
2. **Identity Spoofing em `consultations`**: Usuário A tenta criar documento em `/users/B/consultations/c1` ou com `userId: "B"` -> `PERMISSION_DENIED`.
3. **Admin Medical Data Read**: Administrador autenticado tenta ler `/users/userA/consultations/c1` ou `/users/userA/denialAnalyses/d1` -> `PERMISSION_DENIED` (regra estritamente `isOwner(userId)`).
4. **Email Não Verificado**: Usuário com `email_verified: false` tentando criar perfil ou consultar subcoleção -> `PERMISSION_DENIED`.
5. **Spoof de Admin Email Não Verificado**: Conta com email administrativo mas `email_verified: false` tentando escrever em `cmsNotices` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Caminho `/users/uid/milestones/../../admin` ou string com > 128 chars -> `PERMISSION_DENIED` (`isValidId`).
7. **Timestamp Forgery**: Enviar `createdAt` com data passada/futura diferente de `request.time` -> `PERMISSION_DENIED`.
8. **Immutability Bypass**: Usuário tenta alterar `createdAt` ou `userId` em `update` de `milestones` -> `PERMISSION_DENIED`.
9. **Array Bomb em `checklists`**: Enviar `completedIds` com > 30 elementos ou primeiro item não-string -> `PERMISSION_DENIED`.
10. **PII Leak via `list` em `users`**: Usuário comum tenta executar `list` na coleção `/users` -> `PERMISSION_DENIED` (apenas `isAdmin()` pode listar contas básicas sem dados médicos).
11. **Analytics PII Injection**: Enviar campo extra `email` ou `userId` em `analyticsEvents` -> `PERMISSION_DENIED`.
12. **CMS Tampering por Usuário Comum**: Usuário autenticado não-admin tenta criar/editar `cmsFaqs` ou `cmsBenefits` -> `PERMISSION_DENIED`.
