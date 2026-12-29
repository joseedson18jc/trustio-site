# Aula 2 — Hábitos para não expor dados

**Módulo 1 — Usar IA sem vazar dados**  
**Duração estimada:** 21 minutos

## Roteiro de áudio

Olá de novo. Esta é a segunda aula do módulo um, e a gente continua no curso IA privada na prática. Na aula anterior, você viu o que pode vazar quando usa IA: não só por invasão, mas pelo próprio fluxo de prompt, anexo, histórico, compartilhamento e reenvio. Hoje o assunto é hábito. Hábito é o que sobra quando a pressa chega. Política bonita que ninguém lembra na hora do clique não protege. Um conjunto pequeno de gestos repetidos, sim, muda o risco do dia a dia.

Eu vou falar com você em segunda pessoa, como nas outras aulas, porque esses gestos são seus antes de serem da empresa. Mesmo que exista um time de segurança ou um jurídico, a primeira barreira ainda é a pessoa que decide o que cola no campo de conversa.

O primeiro hábito é nomear a tarefa antes de abrir o material. Parece óbvio e quase ninguém faz. Em vez de pensar “vou jogar isso na IA”, diga em voz baixa: “eu quero um rascunho de resposta”, ou “eu quero uma lista de perguntas para a reunião”, ou “eu quero transformar este parágrafo em linguagem mais simples”. Quando a tarefa tem nome, fica mais fácil ver o que é excesso. Se a tarefa é simplificar um parágrafo, você não precisa da planilha de clientes. Se a tarefa é gerar perguntas para uma reunião, você não precisa da ata completa com nomes e valores.

O segundo hábito é reduzir antes de enviar. Reduzir não é enfeitar. É tirar identificadores, recortar o trecho necessário e substituir o que for pessoal por marcadores. Em vez de “Maria Souza, CPF tal, mora em tal rua”, use “a cliente”, “o titular”, “a pessoa atendida”. Em vez de valores reais de um contrato específico, use faixas ou números fictícios, se a tarefa for só de estrutura. Guarde o original no sistema interno. Mande para a IA a versão de trabalho.

Aqui entra uma ideia que o módulo de LGPD vai aprofundar: anonimização. Na lei, anonimização é o uso de meios técnicos razoáveis e disponíveis no momento do tratamento para que um dado perca a possibilidade de associação, direta ou indireta, a um indivíduo. No hábito cotidiano, você não precisa virar especialista em técnica de anonimização para começar. Você precisa desconfiar da falsa anonimização. Tirar o nome e deixar o restante intacto muitas vezes ainda identifica. Se o texto fala da única gerente de uma unidade pequena, da data exata e de um evento raro, o nome pode ser dispensável para alguém reconhecer a pessoa. Quando a identificação ainda for possível, trate o texto como dado pessoal, não como texto “limpo”.

O terceiro hábito é nunca enviar segredo. Senha, código de aplicativo autenticador, chave de API, token, resposta de pergunta de segurança, link mágico de login. Não existe prompt legítimo que precise da sua senha. Se uma ferramenta pedir senha de outro sistema para “conectar”, pare e verifique se essa conexão foi aprovada pela sua organização e se o caminho é o oficial. Colar chave em conversa é um dos erros mais caros, porque a chave abre porta, não só descreve um fato.

O quarto hábito é separar contextos. Conta pessoal para assunto pessoal. Conta de trabalho, quando existir e for aprovada, para assunto de trabalho. Não misture a conversa em que você pede receita de bolo com a conversa em que discute um chamado de cliente. Mistura gera reaproveitamento errado de histórico e aumenta a chance de alguém ver o que não deveria numa tela compartilhada. Se a empresa ainda não oferece ferramenta aprovada, isso não autoriza o uso informal com dado de cliente. Autoriza, no máximo, tarefas com material público ou fictício, até haver regra.

O quinto hábito é ler o ambiente, não só a interface. Antes de usar uma ferramenta com qualquer dado que não seja público, procure os termos do serviço, a política de privacidade e, se houver, a página de controles de dados. Procure respostas para perguntas concretas. O histórico fica salvo? Dá para desligar? Há revisão humana? O conteúdo pode ser usado para melhorar o serviço ou treinar modelo? Onde a conta e o histórico ficam? Quem administra a conta? Eu não vou responder isso por cada marca, porque seria chute. Leia os termos do serviço; as regras variam por produto e por plano. Se você não achar a resposta, trate como incerteza, e incerteza pede menos dado, não mais.

O sexto hábito é preparar arquivo como se fosse sair da empresa. Remova metadados quando souber fazer isso. Apague abas que a tarefa não usa. Confira se o print não mostra outro sistema. Prefira colar um trecho a anexar o documento inteiro. Se precisar mesmo do arquivo, pergunte se a ferramenta aprovada aceita aquele tipo de anexo e se o anexo fica retido. Arquivo grande demais costuma ser sinal de preguiça de recorte, não de necessidade.

O sétimo hábito é revisar a resposta antes de reenviar. A IA pode repetir o dado que você mandou. Pode inventar um número. Pode suavizar um risco. Pode criar um prazo que ninguém autorizou. Revisar é parte da proteção de dados e também da qualidade do trabalho. Se a resposta contém dado pessoal, ela herda o cuidado do original. Não encaminhe para um grupo amplo só porque “agora está bem escrito”.

O oitavo hábito é fechar o ciclo. Terminou a tarefa? Copie o resultado para o sistema oficial. Se a conversa não precisa ficar, apague conforme a regra disponível. Se precisa ficar, saiba onde ficou e quem acessa. Não deixe dez conversas com pedaços de atendimento espalhadas numa conta sem dono claro. Organização de histórico é higiene, não perfeccionismo.

Vamos montar um exemplo de sala de aula, hipotético, do começo ao fim. Você precisa pedir à IA um modelo de comunicado interno sobre mudança de horário de um treinamento. O material bruto é um e-mail com nomes da equipe, ramais e um comentário sobre a saúde de uma pessoa que pediu ajuste. A tarefa nomeada é: “escrever um comunicado curto, tom cordial, sem dados de saúde, informando novo horário e canal de dúvida”. A redução é: tirar nomes, ramais e o comentário de saúde. O ambiente: só ferramenta aprovada, ou, se não houver, não usar dado interno; neste caso o comunicado pode ser escrito com informação genérica. A revisão: conferir se a IA não inventou data. O fechamento: publicar no canal oficial, não no histórico da conversa. Perceba que o hábito não impediu o uso da IA. Impediu o excesso.

Outro exemplo de sala de aula: você quer estudar como escrever propostas comerciais. Em vez de colar a proposta real do cliente, você cria uma empresa fictícia, um escopo fictício e pede crítica de clareza. O aprendizado de redação acontece. O contrato real permanece no repositório interno. Quando você voltar ao documento verdadeiro, aplica o que aprendeu, sem ter exposto o cliente no exercício.

Há hábitos de equipe, mesmo que você ainda não seja gestor. Combine uma frase curta que todo mundo entenda. Por exemplo: “dado de cliente não entra em conta pessoal”. Ou: “senha não entra em IA”. Frase curta circula. Manual de quarenta páginas, no começo, costuma não circular. Depois a política pode crescer. No módulo cinco a gente fala de adoção empresarial com mais estrutura. Agora, o combinado mínimo já reduz improviso.

Se alguém da equipe mostrar um prompt com dado demais, o tom importa. Constranger em público ensina a esconder, não a corrigir. O hábito saudável é interromper o fluxo, pedir para apagar o que for possível, registrar conforme o procedimento interno se existir, e ajustar a regra. Culpa sem procedimento só produz silêncio. E silêncio, em proteção de dados, é ruim, porque o incidente continua sem tratamento.

Vamos falar de celular. Muita gente usa IA no telefone, com teclado que sugere texto, com captura de tela fácil, com notificação na tela bloqueada. O hábito no celular é o mesmo, com um cuidado extra de ambiente físico. Não dite dado de cliente em voz alta num espaço compartilhado. Não deixe a conversa aberta. Não use rede ou aparelho emprestado para conta de trabalho. O risco não é só digital. É também quem está ao lado.

Há o hábito de desconfiar de atalhos. Extensão de navegador, plugin, “resumidor automático” que lê a página inteira, aplicativo que pede acesso à caixa de e-mail. Cada atalho pode ampliar o que sai do seu controle. Antes de instalar, pergunte quem fez, o que o aplicativo lê, e se a empresa permite. Conveniência sem inventário vira porta lateral. Você pode ter cuidado no prompt e, mesmo assim, um conector ler a caixa inteira.

Também existe o hábito de não usar IA para decidir sozinho sobre pessoa. Se o texto envolve crédito, saúde, seleção de candidato, punição, benefício ou qualquer efeito relevante na vida de alguém, a IA pode no máximo apoiar rascunho ou organização, e ainda assim com regra. A decisão e a responsabilidade não se transferem para a ferramenta. Isso conversa com o princípio de não discriminação que veremos na LGPD, mas o hábito prático já vale: não cole o dossiê de uma pessoa para pedir um veredito.

Quando você não souber se um dado pode ir, a regra provisória é tratar como se não pudesse. Pedir orientação atrasa minutos. Expor dado de cliente pode custar confiança, retrabalho e problema jurídico. O curso não dramatiza com estatística inventada. Ele só reconhece que dado pessoal não é material de teste.

Há ainda um hábito de linguagem que parece menor e não é. Quando você escreve o prompt, evite pedir à IA que “use todos os dados abaixo” se você ainda não revisou o que está abaixo. Prefira instruções fechadas: “use apenas o trecho entre aspas”, “não repita nomes”, “não invente números”, “se faltar informação, diga que falta”. Instrução fechada reduz a chance de a resposta espalhar o dado e também reduz a chance de você aceitar um texto bonito e errado. O hábito de pedir com limite é irmão do hábito de enviar com limite.

Outro gesto útil é criar modelos pessoais de prompt sem dado real. Um modelo para resposta de atendimento. Um modelo para resumo de reunião. Um modelo para revisão de texto. Você guarda esses modelos num arquivo seu, já com marcadores no lugar de nomes. Na hora da pressa, você preenche o mínimo e envia. Isso é mais seguro do que improvisar um prompt novo a cada chamado, porque o improviso costuma puxar o material bruto inteiro para dentro da conversa.

Se você grava tela ou compartilha a área de trabalho numa chamada, inclua isso no hábito. Antes de compartilhar, feche conversas de IA, feche planilhas e feche o histórico. Muita exposição acontece sem novo envio: alguém vê o que já estava aberto. O mesmo vale para projetor em sala e para computador de recepção. O dado que já vazou para a tela continua sendo dado.

Por fim, combine um momento curto de revisão semanal, mesmo sozinho. Não precisa de ritual longo. Cinco minutos para olhar se você usou conta pessoal no trabalho, se ficou conversa com dado no histórico, se algum conector novo foi instalado, se algum prompt da semana poderia ter sido menor. Revisão pequena impede que o hábito se desgaste. Hábito sem revisão vira lembrança de um curso, não prática.

Vou propor um exercício, sem coletar nada de você. Pegue mentalmente o último uso de IA que você fez. Nomeie a tarefa. Liste, só na sua cabeça, o que foi enviado. Marque o que era necessário e o que era carona. Se houve carona, reescreva o prompt em versão reduzida. Esse exercício, repetido algumas vezes, treina o olho. Depois de um tempo, a redução acontece antes do envio, não depois do susto.

Tem um hábito que parece pequeno e muda o dia. Antes de abrir a ferramenta, escreva a tarefa numa frase só, fora do chat. Por exemplo: “preciso de um e-mail curto pedindo o documento que falta”. Essa frase mostra se o pedido exige nome, CPF, valor ou histórico. Se a frase se sustenta sem esses dados, o prompt também pode se sustentar sem eles. Se a frase só faz sentido com o dado real, aí você decide se o ambiente foi aprovado para aquele dado. A decisão vem antes do clique, não depois do arrependimento.

Outro hábito é separar rascunho e envio. A IA pode ajudar no rascunho. O envio continua sendo um ato seu. Entre os dois, existe uma leitura. Nessa leitura você procura dado que não precisava estar ali, promessa que você não faria e informação que o destinatário não deveria receber. Pressa junta as duas etapas. Hábito separa.

Recapitulando. Hábito começa por nomear a tarefa. Depois vem reduzir o material, desconfiar de falsa anonimização e nunca enviar senha ou chave. Separe conta pessoal e trabalho. Leia termos, porque as regras variam por produto e por plano. Prepare anexos, revise a resposta e feche o ciclo do histórico. Em equipe, combine frases curtas e corrija sem humilhar. No celular e nos conectores, o cuidado continua. E, na dúvida, não envie.

Com isso fecha o módulo um. Você já tem percepção de vazamento e um conjunto de hábitos. No módulo dois, a gente coloca esses hábitos ao lado da LGPD: definições, princípios, hipóteses de tratamento, consentimento, dados sensíveis, direitos do titular e medidas de segurança. Não para você virar advogado, mas para o cuidado ganhar vocabulário e deixar de depender só de intuição.

Obrigado por ouvir. Eu te espero na primeira aula do módulo dois.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — Hábitos para não expor dados
- Módulo 1, aula 2
- Da percepção para a rotina
- Poucos gestos repetidos
- A pressa não pode ser a regra

### Slide 2 — Nomeie a tarefa
- Diga o objetivo em uma frase
- Separe tarefa e material bruto
- Evite “jogar tudo na IA”
- O nome da tarefa revela o excesso

### Slide 3 — Reduza antes de enviar
- Tire identificadores
- Use marcadores no lugar de nomes
- Recorte o trecho necessário
- Guarde o original no sistema interno

### Slide 4 — Falsa anonimização
- Tirar o nome pode não bastar
- Contexto ainda identifica
- Anonimização exige perda de associação
- Na dúvida, trate como dado pessoal

### Slide 5 — Segredos ficam de fora
- Senhas
- Códigos de autenticação
- Chaves e tokens
- Links mágicos de acesso

### Slide 6 — Separe contextos
- Conta pessoal e conta de trabalho
- Não misture históricos
- Sem ferramenta aprovada, não use dado de cliente
- Material público ou fictício para treino

### Slide 7 — Leia o ambiente
- Termos do serviço
- Política de privacidade
- Controles de histórico
- Regras variam por produto e por plano

### Slide 8 — Arquivo e print
- Prefira trecho a documento inteiro
- Confira abas e metadados
- Olhe o que o print revela
- Anexo também fica em algum lugar

### Slide 9 — Revise e feche o ciclo
- A resposta pode repetir o dado
- A resposta pode inventar fato
- Copie o resultado ao sistema oficial
- Apague ou guarde com regra

### Slide 10 — Exemplo de sala de aula
- Comunicado interno hipotético
- Sem nomes, ramais ou dado de saúde
- Revisar data e canal de dúvida
- Publicar no canal oficial

### Slide 11 — Hábitos de equipe
- Frases curtas e claras
- Corrija sem humilhar
- Cuidado com celular e conectores
- Na dúvida, não envie

### Slide 12 — Fechamento do módulo 1
- Percepção e hábito
- Próximo módulo: LGPD na prática
- Vocabulário para o cuidado
- Sem substituir orientação jurídica
