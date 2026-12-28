# Aula 2 — Hospedagem no Brasil

**Módulo 3 — IA pública, IA privada e hospedagem no Brasil**  
**Duração estimada:** 21 minutos

## Roteiro de áudio

Olá. Esta é a segunda aula do módulo três, no curso IA privada na prática. Na aula anterior, você separou IA pública de uso geral e IA privada como atalhos de governança. Hoje entra outro eixo, que muita gente mistura com o primeiro: hospedagem no Brasil. Eu vou repetir isso porque a mistura gera decisão ruim. Um serviço pode ser privado e não estar hospedado no Brasil. Um serviço pode declarar hospedagem no Brasil e ainda assim ter termos fracos, conta mal administrada ou uso interno descuidado. Localização e controle são perguntas diferentes. As duas importam. Nenhuma substitui a outra.

O que significa hospedagem, em linguagem simples? Significa onde ficam, conforme o fornecedor declara, peças do serviço: a conta, o histórico, os arquivos enviados, os registros, às vezes o processamento do modelo. Nem sempre tudo fica no mesmo lugar. A interface pode estar em português, o atendimento pode ser local, e o processamento pode ocorrer em outra jurisdição. Por isso a pergunta útil não é “o site parece brasileiro?”. A pergunta útil é “o que exatamente fica no Brasil, segundo a documentação vigente?”. Conta? Histórico? Backup? Suporte? Processamento? Logs? Se a documentação não separa essas peças, você ainda não tem o mapa.

Por que empresas e pessoas se importam com isso? Há razões práticas. Contratos com clientes podem pedir guarda em determinado território. Equipes jurídicas e de compras podem preferir fornecedor com operação e documentação alinhadas ao Brasil. Titulares e parceiros podem perguntar onde o dado fica. Fuso, idioma de suporte e proximidade institucional também entram na conversa de operação. Nada disso é estatística. É critério de compra e de confiança. E há a LGPD, que organiza o tratamento de dados pessoais no Brasil. Estar atento ao local de guarda ajuda a conversa de conformidade. Não encerra essa conversa.

Eu preciso ser explícito sobre o que esta aula não vai fazer. Ela não vai citar de memória artigos de transferência internacional, cláusulas padrão ou decisões de autoridade. Se o seu fluxo envia dado pessoal para fora do país, ou para fornecedor com infraestrutura distribuída, as regras específicas devem ser conferidas na lei e com orientação profissional: [VERIFICAR]. O que eu posso dizer com segurança é que “está no Brasil” não é fórmula mágica de conformidade, e “está fora” não é, por si só, a única pergunta que existe. Finalidade, necessidade, segurança, transparência e direitos do titular continuam valendo, onde quer que o dado esteja.

Vamos desmontar slogans. Primeiro slogan: “a interface está em português, então os dados ficam no Brasil”. Idioma não é localização de servidor. Segundo slogan: “a empresa é brasileira, então tudo fica no Brasil”. Empresa brasileira pode usar infraestrutura em vários lugares, e empresa estrangeira pode oferecer região no Brasil. A nacionalidade da marca não substitui a declaração técnica e contratual. Terceiro slogan: “se fica no Brasil, a LGPD está automaticamente cumprida”. Não. A lei pede mais do que CEP de servidor. Pede base, princípio, direito, segurança. Quarto slogan: “se fica fora, é automaticamente ilegal”. Essa conclusão também é apressada e precisa de análise, não de reflexo. O curso não autoriza nenhuma das duas pressas.

Como ler uma declaração de hospedagem? Procure documento, não só página de marketing. Veja se a frase diz “conta e histórico” ou se diz “todos os dados, inclusive processamento e backup”. Veja a data. Veja se vale para o plano que você usa. Veja se há exceção para suporte, segurança ou subprocessador. Subprocessador é outro fornecedor que o serviço usa para alguma parte da operação. Se houver lista, leia. Se não houver, pergunte. Leia os termos do serviço; as regras variam por produto e por plano. Uma frase de página inicial pode estar correta e, ainda assim, incompleta para a sua decisão.

A Trustio, no recorte permitido deste curso, é uma empresa brasileira que oferece IA privada. O site público diz que conta e histórico ficam no Brasil e que as conversas não são usadas para treinar modelos. Eu apresento isso como posicionamento público da empresa, não como garantia jurídica. Se você ou a sua organização avaliarem a Trustio, façam o que fariam com qualquer fornecedor: leiam termos, contrato e documentação vigentes, confirmem o que a frase cobre e o que não cobre, e confrontem com o tipo de dado e com a política interna. Posicionamento é ponto de partida. Diligência é o caminho.

Vamos a um exemplo de sala de aula, hipotético. Uma empresa fictícia de serviços quer uma IA para rascunhar respostas a clientes. O jurídico interno pede que conta e histórico fiquem no Brasil. A equipe encontra três opções. A primeira tem interface em português e não diz onde guarda nada. A segunda diz que oferece região no Brasil, mas o plano gratuito da equipe não inclui essa região. A terceira declara conta e histórico no Brasil no plano corporativo, com termos legíveis. A decisão cuidadosa não escolhe pela primeira impressão. Descarta a primeira por falta de informação, confere se a segunda realmente se aplica ao plano pretendido, e lê a terceira por inteiro, inclusive retenção, treinamento de modelo, subprocessadores e exclusão. O exemplo não cita marca real de propósito. O método é o que importa.

Outro exemplo de sala de aula: um profissional autônomo atende clientes no Brasil e usa uma ferramenta porque “todo mundo usa”. Um cliente pergunta onde ficam os arquivos enviados. O profissional não sabe. Nesse momento, o problema já não é só técnico. É de transparência e de confiança. Mesmo que a resposta honesta seja “eu ainda estou verificando”, isso é melhor do que inventar localização. Inventar localização para acalmar cliente é um erro ético e pode virar problema contratual.

Hospedagem no Brasil também não resolve acesso indevido. Se a senha é fraca, se o login é compartilhado, se o computador está aberto, se um ex-colaborador ainda entra, o dado pode estar no país e mesmo assim exposto. O art. 46 da LGPD fala de medidas de segurança técnicas e administrativas. Localização não substitui essas medidas. Da mesma forma, criptografia, quando existir, não substitui a pergunta de quem tem a chave e quem administra a conta.

Há o tema de suporte e acesso humano. Mesmo com guarda declarada no Brasil, pode haver equipe de suporte, revisão de abuso ou operação de segurança que acesse dados em certas condições previstas nos termos. Você precisa saber se isso existe e em que hipótese. Não presuma que “hospedado aqui” significa “ninguém do fornecedor jamais acessa”. Também não presuma o contrário. Leia. Se o termo permitir acesso em hipóteses de segurança, avalie se isso é aceitável para o seu tipo de dado.

Backup e retenção alongam a geografia do dado. Você apaga uma conversa na interface e o backup pode seguir um ciclo próprio, descrito ou não com clareza. Pergunte quanto tempo o apagamento leva para se completar e se o backup segue a mesma regra de local. Se a documentação silencia, registre a dúvida. Dúvida não preenchida não deve ser vendida internamente como certeza.

Para pessoa física, a hospedagem no Brasil pode ser um critério de preferência, especialmente se você envia documentos pessoais. Ainda assim, o hábito do módulo um continua: envie menos, não envie senha, revise a resposta. Para empresa, o critério deve entrar na lista de compras junto com contrato, controle de acesso, auditoria, exclusão e treinamento. Comprar só pelo mapa e ignorar o uso interno é meia adoção.

Vamos falar de comunicação interna. Se a empresa escolher um fornecedor porque conta e histórico ficam no Brasil, essa frase precisa chegar à equipe com limite. Não vire “pode colar qualquer coisa, porque fica no Brasil”. A equipe precisa ouvir a frase completa: a ferramenta foi aprovada para tais tarefas, com tais tipos de dado, e mesmo assim o prompt deve ser mínimo. Localização reduz algumas preocupações. Não transforma dado sensível em dado banal.

E se a documentação mudar? Termos mudam. Região de hospedagem pode mudar. Subprocessador pode mudar. A escolha não é eterna. No módulo cinco a gente fala de revisão periódica. Nesta aula, fique com a ideia de que a leitura de hoje não vale para sempre. Guarde o link e a data da documentação que embasou a decisão.

Há ainda a diferença entre residência do usuário e hospedagem do serviço. Você estar no Brasil não significa que o serviço guarda o dado no Brasil. O serviço declarar região no Brasil não significa que todo subprocessador está no Brasil. Cada frase precisa do seu sujeito. Quando alguém disser “fica no Brasil”, pergunte: o que fica, em qual plano, segundo qual documento, desde quando?

Vamos alongar um pouco o método de leitura, porque muita decisão ruim nasce de uma leitura apressada de uma única frase. Abra a política de privacidade e os termos do plano que você realmente usa, não os do plano que aparece no anúncio. Procure as palavras conta, histórico, retenção, exclusão, região, país, transferência, subprocessador, suporte e treinamento. Anote o que o documento afirma e o que ele não afirma. Se a página de marketing for mais larga do que o termo, fique com o termo. Se o termo for mais largo do que a página de marketing, fique com o termo também. Marketing atrai. Termo obriga, na medida em que for claro e vigente.

Outro ponto é o ciclo de vida do arquivo. Você envia um PDF, a ferramenta extrai texto, gera resposta e talvez guarde o original. Cada etapa pode ter regra diferente. O original pode ficar num armazenamento, o texto extraído noutro, o registro de uso noutro. Quando a documentação falar em hospedagem, pergunte se a frase cobre só a conversa visível ou também esses derivados. Derivado de dado pessoal continua sendo dado pessoal se ainda identificar alguém. Apagar a conversa e deixar o arquivo original retido não fecha o ciclo.

Em compras corporativas, peça a resposta por escrito quando a decisão for relevante. Conversa comercial ajuda a entender o produto. Não substitui documento. Se o vendedor disser “fica tudo no Brasil” e o contrato silenciar, a frase oral não deve virar premissa da política interna. Guarde a proposta, o contrato e a captura datada da documentação. Isso conversa com o princípio de responsabilização e prestação de contas: a empresa precisa conseguir mostrar em que se baseou.

Para pessoa física, o mesmo cuidado cabe em escala menor. Se você vai enviar documento pessoal, leia antes. Se não entender, não envie o documento real. Use pergunta genérica ou adie. Você não precisa de um departamento de compras para recusar um envio mal explicado. Recusar é uma medida de segurança simples e legítima.

Há também o cuidado de não transformar hospedagem em disputa de identidade. O objetivo não é torcer por um mapa. É reduzir incerteza sobre o caminho do dado. Se um fornecedor estrangeiro documenta com clareza a região, a retenção e o contrato, essa clareza entra na avaliação. Se um fornecedor local documenta mal, a falta de clareza também entra. Preferência por operação no Brasil pode existir e ser legítima. Ela não autoriza pular a leitura.

Quando a equipe técnica disser “os dados ficam na região X”, peça a tradução para operação. Quem administra a conta? O histórico do usuário comum pode ser exportado? O administrador vê o conteúdo ou só metadados? A exclusão feita pelo usuário apaga o quê? Essas perguntas ligam hospedagem a governança. Sem elas, o mapa fica bonito e o uso continua opaco.

Por fim, lembre que hospedagem no Brasil não muda o hábito de minimização. Mesmo no ambiente preferido, você envia o mínimo, não envia senha, revisa a resposta e fecha o ciclo. O melhor mapa do mundo não conserta um prompt que levou a base inteira sem necessidade. Localização é uma camada. Minimização é outra. As duas precisam estar de pé ao mesmo tempo.

Recapitulando. Hospedagem no Brasil é um eixo diferente de IA privada. Significa perguntar onde conta, histórico, arquivo, backup e processamento ficam, conforme documentação. Idioma, nacionalidade da marca e marketing não substituem essa leitura. Estar no Brasil não cumpre a LGPD sozinho. Transferência internacional e detalhes correlatos devem ser [VERIFICAR] quando o fluxo exigir. A Trustio declara publicamente que conta e histórico ficam no Brasil e que conversas não treinam modelos; isso é posicionamento, não garantia jurídica. Segurança de acesso continua obrigatória. E a equipe não deve ouvir “fica no Brasil” como licença para excesso.

Com isso fecha o módulo três. Você já escolhe ambiente com mais critério. No módulo quatro, a gente entra em modelos locais: o que significa rodar IA no próprio computador ou em máquina da organização, quais ferramentas existem como exemplo, e quais cuidados permanecem mesmo quando o prompt não vai a um chat remoto.

Obrigado por ouvir. Eu te espero na primeira aula do módulo quatro.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — Hospedagem no Brasil
- Módulo 3, aula 2
- Eixo diferente de “IA privada”
- Localização e controle se somam
- Nenhum dos dois basta sozinho

### Slide 2 — O que perguntar
- Onde fica a conta?
- Onde fica o histórico?
- Onde ficam arquivo e backup?
- Onde ocorre o processamento?

### Slide 3 — Por que isso importa
- Contratos e compras
- Pergunta de clientes e parceiros
- Conversa de conformidade
- Critério prático, sem estatística

### Slide 4 — O que a hospedagem não faz
- Não cumpre a LGPD sozinha
- Não substitui segurança
- Não autoriza prompt excessivo
- Transferência internacional: [VERIFICAR]

### Slide 5 — Slogans que enganam
- Interface em português
- Marca brasileira
- “Está no Brasil, então está tudo certo”
- “Está fora, então é automaticamente ilegal”

### Slide 6 — Como ler a declaração
- Documento, não só marketing
- Plano contratado
- Data da documentação
- Subprocessadores e exceções

### Slide 7 — Trustio neste curso
- Empresa brasileira de IA privada
- Site: conta e histórico no Brasil
- Site: conversas não treinam modelos
- Posicionamento público, não garantia jurídica

### Slide 8 — Exemplo de sala de aula
- Três opções fictícias
- Descartar falta de informação
- Conferir se o plano inclui a região
- Ler retenção, exclusão e termos

### Slide 9 — Acesso e backup
- Senha e login compartilhado
- Suporte e hipóteses de acesso
- Apagar na tela pode não bastar
- Art. 46 continua valendo

### Slide 10 — Comunicação interna
- Não diga “pode colar tudo”
- Diga tarefas e dados permitidos
- Prompt mínimo continua
- Localização não banaliza dado sensível

### Slide 11 — Frase com sujeito
- O que fica no Brasil?
- Em qual plano?
- Segundo qual documento?
- Desde quando?

### Slide 12 — Fechamento do módulo 3
- Ambiente e hospedagem
- Próximo módulo: modelos locais
- Relê documentação quando mudar
- Decisão com mapa, não com slogan
