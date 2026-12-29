# Aula 2 — Direitos, bases legais e segurança

**Módulo 2 — LGPD na prática**  
**Duração estimada:** 22 minutos

## Roteiro de áudio

Olá. Esta é a segunda aula do módulo dois, LGPD na prática, no curso IA privada na prática. Na aula anterior, você ganhou vocabulário: dado pessoal, dado sensível, tratamento, controlador, operador, consentimento, anonimização, titular e os princípios do art. 6º. Hoje a conversa fica mais operacional. A gente vai falar de hipóteses de tratamento, de consentimento com um pouco mais de cuidado, de dados sensíveis, de direitos do titular e de medidas de segurança. De novo: isto é educação, não parecer jurídico. Quando o caso for concreto e o risco for alto, a empresa precisa de orientação profissional.

Vamos começar pelo art. 7º. Ele apresenta hipóteses em que o tratamento de dados pessoais pode ocorrer. Entre elas estão o consentimento do titular; o cumprimento de obrigação legal ou regulatória pelo controlador; o tratamento pela administração pública, nas condições da lei; a realização de estudos por órgão de pesquisa, com anonimização sempre que possível; a execução de contrato ou de procedimentos preliminares relacionados a contrato do qual seja parte o titular; o exercício regular de direitos em processo; a proteção da vida ou da incolumidade física; a tutela da saúde, em procedimento realizado por profissionais de saúde, serviços de saúde ou autoridade sanitária; o legítimo interesse do controlador ou de terceiro, nas condições da lei; e a proteção do crédito. Eu não vou transformar cada hipótese numa aula de direito. O ponto prático é este: consentimento é uma hipótese, não a única, e também não é um passe livre.

Isso desfaz dois mitos comuns. O primeiro mito: “se eu não pedi consentimento, então não posso fazer nada”. A lei prevê outras hipóteses, conforme o caso. O segundo mito: “se eu pedi consentimento, posso fazer qualquer coisa com o dado, inclusive mandar para qualquer IA”. Não. Consentimento se liga a finalidade determinada, e os princípios continuam valendo. Além disso, consentimento mal colhido não se conserta com um parágrafo escondido.

O art. 8º trata do consentimento. Ele deve ser fornecido por escrito ou por outro meio que demonstre a manifestação de vontade do titular. Se for por escrito, deve constar de cláusula destacada das demais cláusulas contratuais. O ônus da prova de que o consentimento foi obtido em conformidade com a lei cabe ao controlador. É vedado o tratamento se houver vício de consentimento. O consentimento pode ser revogado a qualquer momento, mediante manifestação expressa do titular, por procedimento gratuito e facilitado. Há ainda regras sobre alteração de finalidade e sobre compartilhamento que exigem informação e, em certos casos, consentimento específico. O que eu quero que você leve para o uso de IA é o seguinte: se a empresa se apoia em consentimento, precisa conseguir demonstrar esse consentimento, e a pessoa precisa ter caminho real para revogar. Colar dado em ferramenta nova, com finalidade nova, não se resolve com um consentimento antigo e genérico sem análise.

Agora, dados sensíveis. O art. 11 traz regras próprias para o tratamento de dado pessoal sensível. Em linhas gerais, esse tratamento ocorre em hipóteses específicas, como consentimento específico e destacado para finalidades específicas, ou outras hipóteses legais sem consentimento, nas condições do artigo, por exemplo cumprimento de obrigação legal, entre outras previstas. Eu não vou listar de memória cada alínea se isso puder gerar erro de detalhe; o que é seguro dizer é que dado sensível não segue o mesmo caminho frouxo de um dado cadastral comum, e que o art. 11 deve ser lido com atenção quando o fluxo envolver saúde, biometria, religião, opinião política e os demais tipos já vistos. Na prática de IA, a regra de bolso, enquanto não houver análise adequada, é: dado sensível não entra em ferramenta não aprovada, e de preferência não entra em prompt nenhum se a tarefa puder ser feita sem ele.

Vamos ao art. 18, direitos do titular. A lei assegura ao titular, entre outros, o direito de obter do controlador, em relação aos seus dados: confirmação da existência de tratamento; acesso aos dados; correção de dados incompletos, inexatos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade; portabilidade, observados segredos comercial e industrial; eliminação dos dados pessoais tratados com consentimento, com exceções legais; informação das entidades públicas e privadas com as quais o controlador realizou uso compartilhado de dados; informação sobre a possibilidade de não fornecer consentimento e sobre as consequências da negativa; e revogação do consentimento. Há também o direito de peticionar em relação aos seus dados contra o controlador perante a autoridade nacional, e de opor-se a tratamento em certas hipóteses. O detalhe de prazos e procedimentos de atendimento deve ser conferido na regulamentação e com orientação: [VERIFICAR].

Por que direitos do titular importam para quem usa IA? Porque o dado pode ter sido copiado para um prompt, um histórico, um anexo e uma resposta reenviada. Se o titular pede acesso ou correção, a empresa precisa saber onde o dado circulou. Se ninguém sabe quais ferramentas foram usadas, a prestação de contas falha. IA informal, em conta pessoal, cria sombra: o dado existe num lugar que o processo oficial de atendimento ao titular talvez nem enxergue. Por isso inventário de uso, que veremos no módulo cinco, não é burocracia vazia. É condição para responder direito.

O art. 46 diz que os agentes de tratamento devem adotar medidas de segurança, técnicas e administrativas, aptas a proteger os dados pessoais de acessos não autorizados e de situações acidentais ou ilícitas de destruição, perda, alteração, comunicação ou qualquer forma de tratamento inadequado ou ilícito. Agentes de tratamento, nesse contexto, incluem controlador e operador. Medida técnica pode ser controle de acesso, criptografia quando aplicável, registro, ambiente aprovado. Medida administrativa pode ser política, treinamento, revisão de permissão, regra de mesa limpa, procedimento de incidente. A lei não entrega, neste artigo, uma lista fechada de produtos. Ela exige aptidão das medidas em relação ao risco. Usar IA sem regra, com dado pessoal, dificilmente conversa bem com esse dever.

Vamos juntar isso num exemplo de sala de aula, hipotético. Uma escola fictícia quer usar IA para responder famílias. As mensagens trazem nome de aluno, turma e, às vezes, informação de saúde. Há dado pessoal e pode haver dado sensível. A escola precisa saber quem é controlador desse fluxo, qual a finalidade, se a ferramenta é adequada, quem acessa o histórico e como atenderia um pedido de correção. Pedir consentimento genérico no grupo de mensagens e depois colar tudo numa conta pessoal de um funcionário é um desenho frágil. Um desenho mais cuidadoso começa por respostas modelo sem dado real, ferramenta aprovada, acesso restrito e proibição de dado de saúde no prompt, salvo fluxo específico analisado.

Outro exemplo de sala de aula: um profissional autônomo atende clientes e usa IA para revisar contratos. O contrato tem nome, documento e valores. Ele é, em muitos casos, quem decide o tratamento daquele dado de cliente. Precisa de finalidade, necessidade e segurança. Pode usar IA para melhorar cláusulas de um modelo fictício. Para o contrato real, precisa ler os termos da ferramenta e decidir se aquele ambiente é aceitável. Leia os termos do serviço; as regras variam por produto e por plano. Se ele não consegue explicar onde o arquivo ficou, ainda não está pronto para enviar o arquivo real.

Há um ponto sobre legítimo interesse que merece cautela. O art. 7º prevê essa hipótese, mas ela não é um carimbo para qualquer conveniência. A lei traz condições, e a análise concreta deve ser feita com cuidado: [VERIFICAR] os detalhes do art. 10 e de orientações aplicáveis antes de apoiar um fluxo novo só nessa ideia. Nesta aula, eu só quero evitar que alguém saia dizendo “é legítimo interesse, então posso colar a base inteira na IA”. Não pode ser essa a conclusão automática.

Também quero falar de operador e ferramenta. Quando a empresa contrata um serviço que processa dados em seu nome, o contrato e as instruções importam. A empresa não deixa de ter responsabilidade só porque terceirizou o processamento. O desenho exato de responsabilidade entre controlador e operador tem regras na lei que merecem leitura completa: [VERIFICAR] os artigos específicos antes de redigir cláusula ou tomar decisão contratual. O que a operação precisa fazer já é escolher fornecedor com termos claros, limitar o dado enviado e registrar a finalidade.

Segurança, no dia a dia com IA, inclui o que parece pequeno. Computador com bloqueio de tela. Conta com autenticação reforçada quando disponível. Proibição de compartilhar login. Cuidado com extensão de navegador. Revisão de quem ainda tem acesso depois de mudar de função. Descarte de conversa que não precisa existir. Treinamento curto e repetido. Nada disso é glamour de tecnologia. É o art. 46 descendo para a mesa de trabalho.

E se algo der errado? Se alguém colou dado demais, o primeiro passo é parar o fluxo e conter o que for possível: apagar conversa quando a ferramenta permitir, revogar acesso, avisar o responsável interno. Não esconda. A empresa deve ter procedimento. Deveres específicos de comunicação de incidente, prazos e destinatários precisam ser conferidos na lei e na regulamentação: [VERIFICAR]. Esta aula não inventa prazo. Ela insiste em não improvisar silêncio.

Direitos do titular também pedem linguagem simples no atendimento. Se uma pessoa pergunta se seus dados foram usados com IA, a resposta não deve ser deboche nem enrolação. Transparência é princípio. O canal de atendimento precisa saber para onde encaminhar. Se a equipe de atendimento não sabe que a IA faz parte do fluxo, a empresa ainda não fechou o ciclo.

Vou deixar uma sequência de perguntas para você usar quando um fluxo novo com IA aparecer. Há dado pessoal? Há dado sensível? Qual é a finalidade? Qual hipótese do art. 7º, ou do art. 11 se for sensível, está sendo considerada, com análise adequada? O dado enviado é o mínimo necessário? A ferramenta foi lida nos termos e aprovada para esse risco? Quem acessa o histórico? Como a empresa atenderia um direito do art. 18? Quais medidas do art. 46 estão de pé? Se várias respostas forem “não sei”, o fluxo ainda não está pronto para dado real.

Quero insistir num detalhe do consentimento que costuma se perder na pressa de implantar ferramenta. Consentimento informado pede que a pessoa entenda o que está autorizando. Se o aviso fala só em “melhorar a experiência” e, na prática, o dado vai para um fluxo novo com IA, a informação pode estar curta demais. Eu não vou redigir o aviso da sua empresa. Vou só dizer que aviso genérico e uso específico precisam ser confrontados, com orientação quando o fluxo for relevante. Consentimento não é carimbo de interface.

Sobre correção de dados, o art. 18 conversa com um erro típico de IA. A ferramenta pode ter gerado um resumo inexato que alguém copiou para o cadastro. Corrigir só o cadastro original e deixar o resumo errado circulando em conversas e documentos derivados mantém o problema vivo. Quando houver pedido de correção, a operação precisa pensar nos lugares em que o dado foi reproduzido, inclusive textos gerados. Isso é trabalhoso, e é exatamente por isso que enviar menos dado desde o início facilita o cumprimento depois.

Medida administrativa também inclui gente nova no time. Treinamento de integração não pode ignorar IA se a equipe já usa IA. A pessoa recém-chegada costuma copiar o hábito que vê, não o PDF que ninguém abriu. Se o hábito visível é colar a caixa de entrada inteira, o art. 46 fica no papel. Se o hábito visível é reduzir, perguntar e usar só ferramenta aprovada, a medida começa a existir de verdade.

E um recado para quem trabalha sozinho: você também adota medidas. Autenticação na conta, cuidado com o computador, leitura de termos, recusa de enviar documento de cliente para ambiente que você não entendeu. O tamanho da operação muda a formalidade. Não muda a lógica de proteger o dado de outra pessoa que confiou em você.

Recapitulando. O art. 7º mostra que há várias hipóteses de tratamento, e consentimento é só uma delas. O art. 8º exige consentimento demonstrável, livre de vício, e prevê revogação facilitada. O art. 11 trata dados sensíveis com regra própria. O art. 18 lista direitos do titular, e a empresa só atende bem se souber onde o dado circulou, inclusive em IA. O art. 46 exige medidas de segurança técnicas e administrativas. Incidente pede contenção e procedimento, com detalhes a [VERIFICAR]. E nenhuma dessas citações transforma você em parecerista.

Com isso fecha o módulo dois. Você já une hábito e vocabulário jurídico básico. No módulo três, a gente compara IA pública de uso geral, IA privada no sentido prático de mais controle, e a questão da hospedagem no Brasil. A lei continua no fundo da conversa, mas a pergunta passa a ser de ambiente: onde o dado entra, quem controla, e o que os termos realmente dizem.

Obrigado por ouvir. Eu te espero na primeira aula do módulo três.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — Direitos, bases e segurança
- Módulo 2, aula 2
- Da definição para a operação
- Educação, não parecer jurídico
- Perguntas para fluxo novo

### Slide 2 — Art. 7º: hipóteses
- Consentimento é uma hipótese
- Há outras bases na lei
- Cada caso pede análise
- Base legal não autoriza excesso

### Slide 3 — Dois mitos
- “Sem consentimento, nada pode”
- “Com consentimento, tudo pode”
- Finalidade continua valendo
- Princípios continuam valendo

### Slide 4 — Art. 8º: consentimento
- Manifestação de vontade
- Prova cabe ao controlador
- Vício impede o tratamento
- Revogação facilitada

### Slide 5 — Art. 11: dados sensíveis
- Regra própria
- Saúde, biometria e outros
- Não é fluxo frouxo
- Fora de ferramenta não aprovada

### Slide 6 — Art. 18: direitos
- Confirmação e acesso
- Correção
- Eliminação em hipóteses legais
- Informação e revogação

### Slide 7 — IA e direitos
- O dado pode estar no histórico
- Conta pessoal cria sombra
- Inventário ajuda a responder
- Atendimento precisa saber o fluxo

### Slide 8 — Art. 46: segurança
- Medidas técnicas
- Medidas administrativas
- Aptas ao risco
- Controlador e operador

### Slide 9 — Exemplo de sala de aula
- Escola fictícia e mensagens
- Dado de aluno e possível saúde
- Evitar conta pessoal
- Resposta modelo sem dado real

### Slide 10 — Cautelas
- Legítimo interesse não é carimbo
- Contrato com fornecedor importa
- Incidente: conter e não esconder
- Prazos: [VERIFICAR]

### Slide 11 — Sequência de perguntas
- Há dado pessoal ou sensível?
- Qual a finalidade e a base?
- O envio é o mínimo?
- Direitos e segurança estão cobertos?

### Slide 12 — Fechamento do módulo 2
- Hábito + vocabulário
- Próximo módulo: ambientes de IA
- Ler termos do serviço
- Regras variam por produto e plano
