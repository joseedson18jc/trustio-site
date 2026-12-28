# Aula 1 — Diagnóstico e política de uso

**Módulo 5 — Adoção segura de IA privada na empresa**  
**Duração estimada:** 22 minutos

## Roteiro de áudio

Olá. Bem-vindo ao módulo cinco, o último do curso IA privada na prática. Até aqui você construiu cuidado pessoal: ver o que vaza, criar hábitos, usar o vocabulário da LGPD, distinguir ambientes, perguntar sobre hospedagem e entender modelos locais. Agora a pergunta é de empresa. Como uma organização adota IA privada com segurança, sem fingir que um comunicado resolve o uso real? Nesta aula, o foco é diagnóstico e política. Na próxima, implantação, treinamento, incidente e revisão.

Adoção segura começa antes da ferramenta. Se a empresa escolhe um produto na segunda e escreve a política na sexta, o uso informal já terá criado caminho. Se a empresa proíbe tudo sem olhar o que as pessoas já fazem, o uso informal também continua, só que escondido. O primeiro movimento maduro é enxergar. Diagnóstico não é auditoria teatral. É um inventário honesto do que já acontece.

Como fazer esse inventário sem transformar a semana numa burocracia infinita? Comece por áreas e tarefas, não por marcas. Atendimento usa IA para rascunhar resposta? Comercial usa para proposta? RH usa para descrição de vaga? Financeiro usa para explicar planilha? Operações usa para resumir chamado? Para cada uso, anote quem faz, com que frequência aproximada se souber, qual ferramenta, se a conta é pessoal ou da empresa, que tipo de dado entra, e se existe aprovação. Não invente número de usuários. Não invente percentual. Se você não mediu, escreva “não medido”. Honestidade de diagnóstico vale mais do que painel bonito.

O inventário precisa incluir sombra. Sombra é o uso que ninguém declarou: extensão de navegador, aplicativo no celular, conta pessoal, modelo local instalado sem aviso, transcrição automática de reunião. Se o diagnóstico só ouvir quem já está confortável em admitir, ele sai incompleto. Por isso o tom da coleta importa. Se a empresa começar punindo quem responde, as respostas somem. Nesta fase, o objetivo é mapa, não caça. Correção vem depois, com regra clara e alternativa viável.

Classifique o dado que aparece no inventário. Uma classificação mínima, suficiente para começar, separa quatro faixas. Primeira: material público ou fictício. Segunda: informação interna de baixo risco, sem dado pessoal. Terceira: dado pessoal de cliente, colaborador, candidato ou fornecedor pessoa física. Quarta: dado pessoal sensível, segredo de sistema e informação altamente confidencial. A faixa não precisa ser perfeita no primeiro dia. Precisa ser compreensível. Quanto maior o risco, mais restrito o ambiente e mais explícita a aprovação.

Aqui a LGPD volta como bússola, não como enfeite. Se há dado pessoal, há tratamento. O art. 5º ajuda a reconhecer o que é dado pessoal e o que é sensível. O art. 6º pede finalidade, necessidade, transparência, segurança, prevenção e prestação de contas, entre outros princípios. O art. 7º e, se for o caso, o art. 11 lembram que o tratamento precisa de hipótese adequada. O art. 18 lembra que o titular tem direitos, e a empresa só atende se souber onde o dado circulou. O art. 46 pede medidas de segurança técnicas e administrativas. Política de IA que ignora esses pontos vira texto de gaveta.

Com o mapa na mão, a política pode nascer curta. Política curta é mais lida. Ela deve dizer, em linguagem de operação, quais ferramentas estão aprovadas, para quais tarefas, com quais faixas de dado. Deve dizer o que é proibido em qualquer ferramenta: senha, token, chave, código de autenticação. Deve dizer que dado de cliente não entra em conta pessoal. Deve dizer que dado sensível não entra em ferramenta não aprovada e, de preferência, não entra em prompt se a tarefa puder ser feita sem ele. Deve dizer onde pedir dúvida. Deve dizer o que fazer se alguém colar dado demais. Deve dizer que termos de fornecedor precisam ser lidos e que as regras variam por produto e por plano.

Evite política que só diz “use com responsabilidade”. Responsabilidade sem exemplo não muda clique. Prefira frases observáveis. “Não cole planilha de clientes.” “Use marcador no lugar de nome.” “Não ligue conector de e-mail sem aprovação.” “Não instale ferramenta local fora da lista.” Frase observável pode ser treinada e verificada. Frase abstrata só pode ser citada.

A política também precisa de dono. Alguém, ou um grupo pequeno, aprova ferramenta, atualiza a lista e responde dúvida. Sem dono, cada área inventa a própria regra. Em empresa pequena, o dono pode ser a própria pessoa que opera e decide, desde que isso esteja claro. Em empresa maior, pode haver segurança, jurídico, operações e liderança. O desenho varia. A ausência de dono não varia: ela sempre atrapalha.

Vamos a um exemplo de sala de aula, hipotético. Uma empresa fictícia de serviços descobre, no inventário, que o atendimento cola mensagens reais em três ferramentas diferentes, todas em conta pessoal, e que o comercial usa IA só para revisar texto de proposta com nomes trocados. A política inicial não precisa resolver o universo. Ela pode aprovar, depois de leitura de termos, um ambiente para rascunho com dado reduzido, proibir conta pessoal para dado de cliente, exigir revisão humana antes do envio ao cliente, e abrir um canal de dúvida. O comercial já está perto da regra. O atendimento precisa de alternativa e treinamento. O exemplo mostra prioridade. Não mostra uma empresa real.

Outro exemplo de sala de aula: a liderança quer “IA em tudo” até o fim do mês. O diagnóstico mostra que não há inventário, não há ferramenta aprovada e não há regra de dado sensível. Nesse caso, a pressa é o risco. Melhor um piloto estreito, com tarefa definida e dado mínimo, do que uma liberação ampla. Piloto não é medo. É método. Ampliar depois, com o que se aprendeu, é mais seguro do que recolher um uso espalhado.

A escolha da ferramenta, que a próxima aula aprofunda, já começa aqui como critério, não como paixão de marca. A empresa pergunta: esta ferramenta cabe nas tarefas do inventário? Os termos do plano corporativo estão claros? Há administrador? Há retenção configurável? Onde a documentação diz que conta e histórico ficam? Há contrato adequado? Leia os termos do serviço; as regras variam por produto e por plano. A Trustio, no recorte deste curso, é empresa brasileira que oferece IA privada; o site público diz que conta e histórico ficam no Brasil e que conversas não são usadas para treinar modelos. Isso é posicionamento a conferir na documentação vigente, como se faria com qualquer fornecedor, não garantia jurídica automática.

Política também fala de papéis. Quem usa. Quem aprova. Quem administra conta. Quem atende pedido de titular. Quem recebe aviso de incidente. Se esses papéis não existirem no papel, eles vão existir no improviso, e improviso em proteção de dados costuma chegar tarde. Não é preciso criar departamento novo numa empresa pequena. É preciso nomear responsabilidade.

Há um ponto de transparência interna. A equipe precisa saber que a empresa pode registrar uso da ferramenta corporativa, se isso estiver nos termos e na política, e precisa saber o que não deve fazer. Vigilância sem regra clara gera desconfiança. Regra clara sem nenhum acompanhamento gera sombra. O equilíbrio é dizer o que é monitorado, por quê, e quem acessa, sem transformar o trabalho em suspeita permanente. O detalhe jurídico de monitoramento de colaborador deve ser conferido com orientação: [VERIFICAR]. A aula só impede o extremo do silêncio e o extremo do excesso.

Inclua na política o uso de modelo local, se ele for permitido. Máquina autorizada, pessoa autorizada, origem do modelo, licença, proibição de dado fora da faixa aprovada, regra de histórico. Se modelo local não for permitido ainda, diga isso. Silêncio vira instalação caseira.

Inclua celular e reunião. Transcrição automática, assistente de chamada, gravação. Muita exposição nasce fora do chat clássico. Se a política só fala de “prompt”, a equipe vai achar que o resto está liberado. Nomeie os canais.

E inclua o direito de parar. Qualquer pessoa deve poder recusar um pedido interno do tipo “cola essa base aí e vê o que a IA fala”. Recusar excesso não é falta de colaboração. É cumprimento da política. Liderança que pune a recusa destrói a política no primeiro dia.

Vamos detalhar como conduzir a conversa de diagnóstico com a equipe, porque o método de coleta muda a qualidade do mapa. Em vez de perguntar “você usa IA de forma irregular?”, pergunte “em quais tarefas a IA já ajuda ou já foi tentada?”. A primeira pergunta convida à defesa. A segunda convida ao relato. Peça exemplos de tarefa, não confissão. Anote ferramenta, tipo de conta e tipo de dado. Se a pessoa não lembrar o nome da ferramenta, anote “não identificado” e siga. Diagnóstico incompleto e honesto ainda é melhor do que diagnóstico inventado.

Separe uso desejado de uso atual. A equipe pode querer IA para uma tarefa e ainda não ter ferramenta adequada. Esse desejo entra no mapa como demanda, não como autorização. Demanda ajuda a priorizar o piloto. Autorização só vem depois da leitura de termos e da classificação do dado. Misturar desejo com permissão é um erro comum de reunião de inovação.

Inclua fornecedores e prestadores no diagnóstico, quando eles operam em nome da empresa. Se um terceiro atende clientes e usa IA com esses dados, o fluxo continua sendo da operação, mesmo que a mão seja externa. O contrato e a instrução precisam ser olhados. O detalhe jurídico dessa relação deve ser conferido: [VERIFICAR]. Na operação, o mínimo é saber se o terceiro usa IA e com quais dados.

A política deve ter data e versão. Sem versão, ninguém sabe qual texto vale. Quando a lista de ferramentas mudar, a versão muda e a equipe é avisada. Política eterna e invisível não governa. Política datada pode ser revista.

Escreva também o que a política não é. Ela não é autorização para tratar qualquer dado. Ela não é parecer de conformidade. Ela não substitui contrato com cliente. Ela não autoriza decisão automática sobre pessoa. Dizer o limite do documento evita que a equipe leia a política como cheque em branco.

Se houver estagiário, temporário ou prestador com acesso curto, a regra vale igual. Acesso curto não é acesso leve. Muitas exposições acontecem justamente em quem chegou agora e copiou o atalho que viu. Por isso a política precisa ser entregue no primeiro dia, com o mesmo exemplo concreto do treinamento.

Pense no canal de dúvida com prazo interno razoável, sem inventar prazo legal. Se a dúvida fica dias sem resposta, a pessoa decide sozinha. Dono da política que não responde fabrica sombra. Mesmo um “por enquanto, não use dado real nessa tarefa” já é resposta útil.

Por fim, teste a política com uma pessoa que não participou da escrita. Peça para ela dizer, com as próprias palavras, o que pode e o que não pode. Se ela não conseguir, o texto ainda está abstrato. Clareza se verifica na boca de quem vai cumprir, não só na satisfação de quem escreveu.

Guarde o inventário junto da política, com data. Daqui a alguns meses, a empresa vai precisar comparar o mapa antigo com o uso atual. Sem o mapa antigo, a revisão vira impressão. Com o mapa, dá para ver se a sombra diminuiu, se surgiu ferramenta nova e se alguma área ficou de fora do treinamento. Diagnóstico não é evento único. É a primeira foto de um acompanhamento.

Se o inventário mostrar que ninguém usa IA ainda, a política continua útil. Ela define o caminho antes do primeiro uso espalhado. É mais fácil nascer com regra do que recolher hábito depois. Mesmo numa empresa que está só avaliando, escreva a faixa de dados e a proibição de senha. Essas duas frases já evitam o erro mais caro do começo.

Recapitulando. Adoção segura começa por inventário honesto, inclusive do uso sombra. Classifique dados em faixas compreensíveis. Use a LGPD como bússola: dado pessoal, princípios, hipóteses, direitos e segurança. Escreva política curta, com frases observáveis, dono nomeado e canal de dúvida. Não comece pela ferramenta. Não libere tudo por pressa. Leia termos, porque as regras variam por produto e por plano. Inclua celular, reunião e modelo local. E proteja quem recusa colar dado demais.

Na próxima aula, a gente fala de implantação: piloto, treinamento, rotina de incidente, atendimento a titular e revisão periódica. Política sem implantação é cartaz. Implantação sem política é improviso.

Obrigado por ouvir. Eu te espero na última aula do curso.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — Diagnóstico e política de uso
- Módulo 5, aula 1
- Adoção começa antes da ferramenta
- Ver o uso real
- Evitar proibição vazia e liberação cega

### Slide 2 — Inventário por tarefa
- Área e tarefa
- Ferramenta e tipo de conta
- Tipo de dado
- Se não mediu, escreva “não medido”

### Slide 3 — Uso sombra
- Conta pessoal
- Extensão e celular
- Transcrição de reunião
- Modelo local sem aviso

### Slide 4 — Faixas de dado
- Público ou fictício
- Interno de baixo risco
- Dado pessoal
- Sensível, segredo e altamente confidencial

### Slide 5 — LGPD como bússola
- Arts. 5º e 6º
- Arts. 7º e 11
- Art. 18
- Art. 46

### Slide 6 — Política curta
- Ferramentas aprovadas
- Tarefas e faixas permitidas
- Proibições observáveis
- Canal de dúvida

### Slide 7 — Frases que funcionam
- Não cole planilha de clientes
- Não envie senha ou token
- Não ligue conector sem aprovação
- “Use com responsabilidade” não basta

### Slide 8 — Dono e papéis
- Quem aprova
- Quem administra
- Quem atende titular
- Quem recebe incidente

### Slide 9 — Exemplo de sala de aula
- Atendimento em conta pessoal
- Comercial já reduz nomes
- Piloto estreito
- Alternativa antes de punição

### Slide 10 — Escolha com leitura
- Termos do plano real
- Administrador e retenção
- Local declarado de guarda
- Regras variam por produto e plano

### Slide 11 — O que a política deve nomear
- Celular e reunião
- Modelo local
- Direito de recusar excesso
- Monitoramento: [VERIFICAR] o detalhe jurídico

### Slide 12 — Próxima aula
- Política sem implantação é cartaz
- Piloto e treinamento
- Incidente e revisão
- Última aula do curso
