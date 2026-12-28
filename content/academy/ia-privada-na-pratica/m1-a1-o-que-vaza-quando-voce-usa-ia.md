# Aula 1 — O que vaza quando você usa IA

**Módulo 1 — Usar IA sem vazar dados**  
**Duração estimada:** 20 minutos

## Roteiro de áudio

Olá. Seja bem-vindo à primeira aula do curso IA privada na prática. Eu vou falar com você como se estivéssemos numa conversa calma, sem pressa, porque o tema pede atenção e não alarde. Nesta aula, a pergunta é simples e, ao mesmo tempo, fácil de subestimar: o que vaza quando você usa inteligência artificial?

Muita gente imagina vazamento só como cena de filme: alguém invade um sistema, copia um banco de dados e some. Isso existe, e segurança da informação trata disso com seriedade. Só que, no uso cotidiano de IA, o caminho mais comum de exposição é outro. É você, ou alguém da sua equipe, colando no campo de conversa um texto que carrega mais informação do que a tarefa precisava. Às vezes é um e-mail inteiro. Às vezes é uma planilha. Às vezes é um print de tela com nome, telefone e valor. Às vezes é um áudio transcrito. O dado sai do lugar em que estava sob uma regra conhecida e entra num ambiente cuja regra você ainda não leu com calma.

Vamos combinar o vocabulário desta aula. Quando eu disser vazamento, eu não estou acusando ninguém de má-fé. Estou descrevendo qualquer situação em que um dado deixa o controle esperado. Pode ser envio indevido, guarda em histórico que você esqueceu, compartilhamento de link, cópia para outro aplicativo, ou uso posterior que você não previu. A intenção pode ter sido boa: ganhar tempo, melhorar um texto, resumir uma reunião. A intenção boa não apaga o fato de o dado ter circulado.

Pense no seu próprio fluxo, sem se julgar. Você abre uma ferramenta de IA. Escreve um pedido. Talvez anexe um arquivo. A ferramenta devolve uma resposta. Você copia a resposta para um e-mail, um documento ou um sistema interno. Em cada um desses passos há uma porta. O prompt é uma porta. O anexo é uma porta. O histórico da conversa é uma porta. O botão de compartilhar é uma porta. O conector com agenda, drive ou caixa de e-mail é uma porta. Se você só olha para a qualidade da resposta, você deixa de ver as portas.

Agora vamos falar do que costuma vazar, em categorias, mas eu vou explicar cada uma em prosa, porque no áudio uma lista solta não gruda. A primeira categoria é o dado pessoal. Nome completo, CPF, RG, telefone, e-mail, endereço, placa de veículo, identificador de cliente, foto de documento. Mesmo quando o texto parece “só um atendimento”, se dá para chegar a uma pessoa, há dado pessoal. A segunda categoria é o dado que a lei trata com cuidado extra, o dado pessoal sensível, como informação de saúde, vida sexual, convicção religiosa, opinião política, origem racial ou étnica, dado genético ou biométrico, quando ligado a uma pessoa. A terceira categoria é o dado confidencial da organização: preço ainda não publicado, estratégia, contrato, código interno, lista de fornecedores, incidente em andamento. A quarta categoria é o segredo operacional: senha, código de autenticação, chave de API, token, link privado de recuperação de conta. Essa última categoria não deveria entrar em prompt nenhum, em ferramenta nenhuma, nem “só para testar”.

Você pode estar pensando: mas eu só pedi para a IA melhorar a redação. Sim, e melhorar redação é um uso legítimo. O ponto não é parar de usar IA. O ponto é separar a tarefa do material bruto. Se você quer melhorar um e-mail, muitas vezes basta um modelo com nomes inventados e valores fictícios. Se você quer resumir uma reunião, talvez baste o resumo sem a lista de participantes e sem os trechos em que alguém falou de saúde ou de salário. A qualidade do pedido não depende de expor a pessoa real.

Vou usar um exemplo de sala de aula, claramente hipotético, para não inventar um caso real. Imagine uma pessoa do atendimento que recebeu a seguinte mensagem fictícia: “Oi, meu nome é Ana Exemplo, CPF 000.000.000-00, fiz um pedido e o produto chegou com defeito. Segue o print.” Se essa pessoa cola a mensagem inteira numa ferramenta qualquer e pede “escreva uma resposta educada”, o prompt passou a carregar nome, documento, detalhe do pedido e, no print, talvez endereço ou telefone. A resposta educada poderia ter sido pedida assim: “Escreva uma resposta educada para um cliente que recebeu produto com defeito e pede troca. Não invente prazo. Peça o número do pedido por um canal oficial.” O exercício de redação continua. A exposição diminui.

Outro exemplo de sala de aula: um gestor quer um resumo de feedbacks da equipe. Ele tem anotações com nomes e comentários sobre desempenho. Se ele cola tudo e pede “me diga quem está desmotivado”, a ferramenta recebe juízos sobre pessoas identificáveis. Um caminho mais cuidadoso é trabalhar com temas, sem nomes, e deixar a conversa sobre pessoas para o processo interno adequado, com acesso restrito. A IA pode ajudar a organizar temas. Ela não precisa receber o dossiê completo para isso.

Há também o vazamento que acontece depois da resposta. A IA devolve um texto. Você cola esse texto num grupo amplo. Ou exporta a conversa. Ou deixa a aba aberta num computador compartilhado. Ou usa a mesma conta pessoal no trabalho e em casa, misturando conversas. O dado não vazou só no envio. Ele continuou circulando porque o ciclo não foi fechado. Por isso esta aula insiste em olhar o fluxo inteiro, e não só o momento do prompt.

Vamos falar de anexos, porque eles enganam. Um PDF “limpo” na aparência pode ter metadados, comentários, histórico de revisão ou páginas que você não rolou. Uma planilha pode ter abas ocultas. Um print pode mostrar a barra do sistema, o nome de outro cliente numa notificação, ou um QR code. Antes de anexar, abra o arquivo como se outra pessoa fosse auditá-lo. Se você não faria isso com um anexo de e-mail para um destinatário externo, não faça com a IA só porque a interface parece íntima.

A interface íntima é parte do problema de percepção. A conversa com IA parece um caderno particular. Você escreve, ela responde, e a sensação é de diálogo fechado. Só que, dependendo do produto e do plano, pode haver guarda de histórico, revisão humana prevista nos termos, uso para melhorar o serviço, ou simplesmente armazenamento em infraestrutura que você não escolheu. Eu não vou dizer aqui o que cada fornecedor faz. Isso seria irresponsável, porque as regras mudam e diferem. O que eu posso dizer, e vou repetir ao longo do curso, é isto: leia os termos do serviço; as regras variam por produto e por plano. Enquanto você não leu, trate o ambiente como externo.

Conta pessoal e conta da empresa também não são equivalentes. Na conta pessoal, você é quem aceitou os termos, muitas vezes sem negociar nada. Na conta corporativa, pode haver contrato, administrador, política de retenção e registro de uso. Pode. Não é automático. Por isso, se a sua empresa ainda não definiu ferramenta aprovada, o cuidado mínimo é não colocar dado de cliente ou dado interno sensível em conta pessoal “porque é mais rápido”. Velocidade sem regra vira hábito, e hábito vira exposição repetida.

Há um tipo de vazamento menos óbvio: o cruzamento. Você não colou o CPF, mas colou o cargo raro, a cidade pequena, a data do evento e o detalhe do contrato. Sozinho, cada pedaço parece inofensivo. Juntos, identificam. Em proteção de dados, a pergunta não é só “eu tirei o nome?”. A pergunta é “ainda dá para saber de quem se trata?”. Se a resposta for sim, o cuidado continua.

Também vale falar do que a IA devolve. Às vezes a resposta repete o dado que você enviou, agora formatado. Se você encaminha essa resposta sem revisar, o dado segue viagem com cara de texto novo. Às vezes a resposta inventa um detalhe plausível. Isso não é vazamento do seu dado, mas é outro risco: você pode reenviar uma informação falsa como se fosse fato. Nesta aula o foco é exposição de dados, mas a revisão da resposta faz parte do mesmo hábito de atenção.

E o histórico? Muita gente trata o histórico como memória útil, e ele pode ser. Só que memória útil para você também é memória disponível para quem acessar sua conta, seu computador ou um link compartilhado. Se a conversa teve dado pessoal, o histórico vira um arquivo. Arquivo pede regra: quem vê, por quanto tempo fica, como se apaga. Se você não sabe responder, não coloque no histórico o que você não colocaria numa pasta sem senha.

Vamos praticar uma pergunta de bolso, que você pode repetir antes de enviar qualquer coisa. Primeiro: qual é a tarefa, em uma frase? Segundo: qual é o mínimo de informação para essa tarefa? Terceiro: este ambiente foi aprovado para este tipo de dado? Quarto: se esta conversa fosse lida por outra pessoa amanhã, eu ainda estaria confortável? Se alguma resposta travar, pause. Pausar não é atraso. Pausar é parte do trabalho.

Alguém pode dizer: “mas todo mundo cola tudo”. Mesmo que isso fosse verdade no seu entorno, e eu não tenho número para afirmar isso, o fato de um hábito ser comum não o torna seguro. Em operações, o que protege não é a média do comportamento. É a regra clara e o exemplo de quem lidera. Se você é a pessoa que organiza o time, o seu prompt também educa. Se você cola a base inteira, a equipe aprende que a política, quando existir, é enfeite.

Outro ponto: dados de terceiros. Você pode achar que o dado é “seu” porque está no seu computador. Muitas vezes o dado é de um cliente, de um paciente em fluxo administrativo, de um candidato, de um fornecedor pessoa física, de um colega. Você é só o caminho. Usar IA com dado de terceiro exige ainda mais cuidado, porque a pessoa não estava na conversa e talvez nem saiba que o texto dela foi colado em outro ambiente. Transparência e necessidade, ideias que a gente aprofunda no módulo de LGPD, começam aqui, no gesto simples de não reenviar o que não é seu para um lugar novo sem critério.

Vamos falar de fotos e áudios. Uma foto de crachá, de receita, de exame, de quadro branco com nomes, de tela de sistema. Um áudio de reunião em que alguém cita um cliente. A transcrição automática transforma fala em texto pesquisável. Texto pesquisável é fácil de copiar. Se a reunião tinha conteúdo confidencial, a transcrição também tem. Não trate áudio como se fosse menos dado do que planilha. Às vezes é mais, porque a fala solta o que o documento formal teria omitido.

Há ainda o risco do “só desta vez”. O primeiro envio indevido costuma vir acompanhado de urgência. O prazo apertou, o cliente cobrou, o relatório precisa sair. Urgência é exatamente o momento em que a regra precisa estar pronta, porque ninguém inventa critério bom no susto. Por isso o curso começa por hábitos, e não por ferramenta. Ferramenta ajuda. Hábito segura o intervalo entre a vontade de enviar e o clique.

Se você trabalha sozinho, o “time” é você amanhã. O você de amanhã vai abrir o histórico, vai reaproveitar um prompt, vai mostrar a tela numa chamada. Escreva prompts que o você de amanhã consiga defender. Se você trabalha em empresa, pense no colega que herda a conta, no estagiário que pede um exemplo, no fornecedor que recebe um print. O dado viaja por pessoas, não só por servidores.

Eu quero deixar claro o que esta aula não está dizendo. Ela não está dizendo que toda ferramenta de IA vaza. Ela não está dizendo que você deve abandonar IA. Ela não está dizendo que existe um produto mágico em que nada precisa ser lido. Ela está dizendo que o uso de IA é um tratamento de informação, e que informação de pessoa ou de negócio pede critério. Nos próximos módulos a gente vai dar nome jurídico a parte desse critério, comparar ambientes e falar de modelos locais. Hoje, o ganho é de percepção.

Recapitulando, em conversa, o que você precisa levar desta aula. Vazamento, aqui, é perda de controle esperado sobre um dado, e isso inclui o envio voluntário de informação demais. O fluxo tem várias portas: prompt, anexo, histórico, compartilhamento, conector, computador e reenvio da resposta. Os conteúdos que mais pedem pausa são dados pessoais, dados sensíveis, confidenciais da organização e segredos como senhas e chaves. A tarefa quase sempre pode ser descrita com menos identificação. Termos de serviço precisam ser lidos, porque as regras variam por produto e por plano. Conta pessoal e conta corporativa não se confundem. E a pergunta de bolso — tarefa, mínimo necessário, ambiente aprovado, conforto se outra pessoa ler — cabe em qualquer rotina.

Na próxima aula, a gente sai do diagnóstico e entra nos hábitos. Vou mostrar, passo a passo falado, como redigir prompts com menos exposição, como preparar arquivos, como separar conta e contexto, e como combinar uma regra simples quando você não trabalha sozinho. Por agora, se puder, observe um uso seu de IA ainda hoje e pergunte: o que eu enviei que a tarefa não precisava? Essa observação vale mais do que decorar definição.

Obrigado por ouvir. Eu te espero na aula dois do módulo um.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — O que vaza quando você usa IA
- Curso: IA privada na prática
- Módulo 1, aula 1
- Foco: exposição de dados no uso cotidiano
- Objetivo: ver o fluxo inteiro, não só a resposta

### Slide 2 — Vazamento além da invasão
- Não é só ataque externo
- Também é perda de controle esperado
- Inclui envio voluntário de informação demais
- Intenção boa não apaga a circulação do dado

### Slide 3 — As portas do fluxo
- Prompt
- Anexo e print
- Histórico e compartilhamento
- Conectores, computador e reenvio

### Slide 4 — O que pede pausa
- Dados pessoais
- Dados pessoais sensíveis
- Informação confidencial da organização
- Senhas, tokens e chaves

### Slide 5 — A tarefa não exige o dossiê
- Descreva o objetivo
- Troque nomes reais por fictícios
- Remova identificadores
- Mantenha só o necessário

### Slide 6 — Exemplo de sala de aula
- Hipotético: atendimento com produto com defeito
- Evite colar CPF, print e endereço
- Peça a redação com dados genéricos
- Encaminhe o cliente ao canal oficial

### Slide 7 — Anexos enganam
- Metadados e abas ocultas
- Comentários e histórico de revisão
- Notificações no print
- Abra o arquivo antes de enviar

### Slide 8 — Termos e contas
- Leia os termos do serviço
- Regras variam por produto e por plano
- Conta pessoal ≠ conta corporativa
- Sem leitura, trate o ambiente como externo

### Slide 9 — Cruzamento de dados
- Tirar o nome pode não bastar
- Cargo, cidade e data podem identificar
- Pergunte se ainda dá para saber quem é
- Histórico também é arquivo

### Slide 10 — Pergunta de bolso
- Qual é a tarefa?
- Qual é o mínimo de informação?
- O ambiente foi aprovado para isso?
- Eu ficaria confortável se outra pessoa lesse?

### Slide 11 — Recado da aula
- Usar IA continua possível
- Critério vem antes do clique
- Urgência não substitui regra
- Próxima aula: hábitos práticos
