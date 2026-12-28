# Módulo 4 — Rodar modelos locais

**Resumo para PDF (cerca de uma página)**

Rodar um modelo local significa executar o modelo de IA no seu computador ou em uma máquina sob controle da sua organização, em vez de enviar cada prompt a um serviço remoto de conversa. Isso pode reduzir a exposição a terceiros, porque o texto não precisa sair daquele ambiente para obter uma resposta. Não significa risco zero. O computador pode estar comprometido, o disco pode não estar criptografado, outras pessoas podem usar a mesma máquina, backups podem copiar conversas e a própria resposta ainda pode ser colada depois em um e-mail ou sistema externo.

Ferramentas como Ollama, LM Studio e llama.cpp existem como exemplos de formas pelas quais pessoas rodam modelos localmente. Elas não são as únicas, e este curso não compara desempenho, qualidade de resposta nem requisitos mínimos de hardware com números. A capacidade de rodar um modelo depende do modelo escolhido, do tamanho dos arquivos, da memória disponível e da configuração da máquina. Teste no seu equipamento; não trate um exemplo de internet como garantia.

Modelos locais também pedem manutenção. É preciso obter o arquivo do modelo de fonte confiável, entender a licença de uso, atualizar a ferramenta, controlar quem instala o quê e decidir se a máquina ficará só offline ou se ainda acessará a internet para outras tarefas. Um modelo local desatualizado ou baixado de origem duvidosa pode trazer risco de segurança, mesmo sem enviar o prompt a um serviço de chat.

Na prática, o fluxo cuidadoso é: definir a tarefa, escolher um modelo cuja licença permita aquele uso, preparar dados com o mínimo necessário, executar no ambiente combinado, revisar a resposta e só então levar o resultado a outro sistema. Se a tarefa exigir conhecimento atualizado da internet, um modelo local sem busca pode simplesmente não ter a informação. Qualidade varia. Não invente expectativa de que “local” é sempre melhor ou sempre pior.

Para pessoas, o modelo local pode servir a rascunhos, estudo e tratamento de textos que você não quer colar em um chat remoto. Para empresas, ele pode ser uma peça de um desenho maior, com política, inventário de máquinas, controle de acesso e revisão. Continua valendo a LGPD quando houver dado pessoal: finalidade, necessidade, segurança e demais princípios do art. 6º, além das medidas do art. 46.

O último módulo junta hábitos, lei, escolha de ambiente e operação em um caminho de adoção empresarial.
