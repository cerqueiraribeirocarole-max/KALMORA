# Central Kalmora

O agente em /agente.html funciona separadamente, por regras e registro manual. Não importa métricas das redes. Compara posts na mesma rede, janela e distribuição. Para testes de abertura, mantenha público, oferta e duração constantes. O resultado ordena posts, sem inferir causalidade.

## Implantação privada

1. Escolha um projeto Supabase dedicado. Aplique schema.sql uma única vez, confira as políticas de acesso e desabilite cadastro público. Não reutilize buckets com políticas amplas. Crie o usuário responsável no Auth.
2. Pelo Storage autenticado do administrador, envie index.html, acervo.js, videos e materiais da pasta da Central para o bucket privado kalmora, sob a pasta com o UUID do usuário. Não use o index.html da pasta public para preencher o Storage. A aplicação nunca requer uma chave de administrador.
3. Importe o repositório na Vercel como Other com saída public. Configure SUPABASE_URL (sem barra final), SUPABASE_PUBLISHABLE_KEY e KALMORA_OWNER_ID nas variáveis de ambiente. Use o UUID do passo anterior. Não comite segredos. Verifique /studio sem sessão (401), com a conta correta (200), reprodução e sincronização após entrar. A sessão expira em até uma hora. Links assinados de leitura expiram em dez minutos.
4. O agente mantém uma cópia local. Nas páginas HTTPS, o menu de dados permite carregar ou substituir explicitamente as medições na conta. Não há mesclagem. Use um navegador privado em computadores compartilhados. Calendário, notas e aprovações da central continuam locais. Teste as permissões e a reprodução antes de liberar acesso à equipe.

## WhatsApp • desenho proposto, sem integração ativa

Um número empresarial com WhatsApp Business Platform ou um provedor com webhooks pode receber RELATÓRIO 7D, PRÉVIA, APROVO e AJUSTAR. Validar assinatura do webhook, número autorizado e repetição de eventos. Enviar a prévia por mídia compatível ou link privado autenticado, incluindo a rede, versão, legenda e prazo. Guardar ID da mensagem e autorização no servidor. Exigir resposta vinculada à prévia atual. Alterações de vídeo, texto ou redes revogam a aprovação. Não aceitar uma resposta genérica fora da conversa, capturas de tela ou aprovação local como autorização automática. Verificar consentimento, janela de atendimento, modelos aprovados e custos antes de ativar. A publicação precisa de integração social própria. Nenhuma rota de postagem está ativa.
