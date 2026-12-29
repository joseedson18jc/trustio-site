# Aula 1 — Conceitos da LGPD no dia a dia

**Módulo 2 — LGPD na prática**  
**Duração estimada:** 22 minutos

## Roteiro de áudio

Olá. Bem-vindo ao módulo dois do curso IA privada na prática. O tema deste módulo é LGPD na prática. Nesta primeira aula, a gente vai construir vocabulário. Não para você sair daqui como advogado, e eu preciso dizer isso com clareza: este curso é educativo e não substitui orientação jurídica. O objetivo é outro. É você reconhecer, no uso de IA, quando um texto deixa de ser “só um texto” e passa a envolver dado pessoal, com regras que a lei brasileira organiza.

A lei de que falamos é a Lei Geral de Proteção de Dados Pessoais, a Lei 13.709, de 2018. Quando eu citar artigo, vou citar só o que este material trata como seguro. Se em algum momento aparecer um detalhe que precise de conferência, você vai ouvir a marca [VERIFICAR]. Isso é proposital. Melhor marcar dúvida do que inventar artigo, prazo ou obrigação.

Vamos começar pelo art. 5º, que traz definições. A primeira definição que muda o seu dia a dia é dado pessoal: informação relacionada a pessoa natural identificada ou identificável. Pessoa natural é gente, não é a empresa como pessoa jurídica. Identificada é quando o nome ou outro identificador já aponta quem é. Identificável é quando, mesmo sem o nome, o conjunto de informações permite chegar à pessoa. Por isso, no módulo um, eu insisti que tirar o nome pode não bastar. Se o restante do prompt ainda permite identificar, o dado continua pessoal.

A segunda definição é dado pessoal sensível. O art. 5º inclui, nesse grupo, dado sobre origem racial ou étnica, convicção religiosa, opinião política, filiação a sindicato ou a organização de caráter religioso, filosófico ou político, dado referente à saúde ou à vida sexual, dado genético ou biométrico, quando vinculado a uma pessoa natural. No uso de IA, isso aparece mais do que parece. Um pedido de atestado, uma conversa de RH sobre afastamento, um formulário com religião, um áudio em que alguém fala de diagnóstico, uma foto usada para reconhecimento. Se você cola isso num prompt, não está lidando com texto comum.

A terceira definição é tratamento. Tratamento, na lei, é toda operação realizada com dados pessoais, como as que se referem a coleta, produção, recepção, classificação, utilização, acesso, reprodução, transmissão, distribuição, processamento, arquivamento, armazenamento, eliminação, avaliação ou controle da informação, modificação, comunicação, transferência, difusão ou extração. Eu li essa ideia de forma ampla de propósito. Colar um dado num prompt é utilização. Guardar a conversa é armazenamento. Encaminhar a resposta é comunicação. Apagar é eliminação. Ou seja: o ciclo que você já viu no módulo um cabe dentro da palavra tratamento.

A quarta e a quinta definições ajudam a entender papéis. Controlador é a quem competem as decisões referentes ao tratamento de dados pessoais. Operador é quem realiza o tratamento em nome do controlador. Numa empresa, em muitos fluxos, a própria empresa decide por que e como usa o dado do cliente; ela tende a aparecer como controladora desse fluxo. Um fornecedor que processa o dado seguindo instruções pode atuar como operador. Eu digo “tende” e “pode” porque o papel concreto depende do caso, do contrato e da realidade do tratamento. Não transforme essa aula em carimbo automático. O que importa agora é perceber que alguém decide e alguém executa, e que a IA entra nesse desenho quando processa dado pessoal.

A sexta definição é consentimento: manifestação livre, informada e inequívoca pela qual o titular concorda com o tratamento de seus dados pessoais para uma finalidade determinada. Guarde três palavras: livre, informada, finalidade determinada. Consentimento não é um clique genérico que autoriza qualquer uso futuro, inclusive usos que a pessoa não imaginou. Na próxima aula a gente volta ao consentimento com o art. 8º. Hoje, fique com a definição.

A sétima definição, muito útil para IA, é anonimização: utilização de meios técnicos razoáveis e disponíveis no momento do tratamento, por meio dos quais um dado perde a possibilidade de associação, direta ou indireta, a um indivíduo. Se a associação ainda é possível, o dado não está anonimizado. Pseudônimo, apelido interno ou código de cliente podem reduzir exposição, mas se a chave de volta à pessoa existe em algum lugar, o cuidado continua. Não chame de anônimo o que só foi disfarçado.

O art. 5º também fala de titular: pessoa natural a quem se referem os dados pessoais. Quando você cola o atendimento de um cliente, o titular é o cliente, não você. Quando você cola a planilha de colaboradores, os titulares são os colaboradores. Essa troca de perspectiva é ética e prática. O dado não é “seu” só porque passou pela sua mão.

Agora vamos ao art. 6º, que lista princípios. Princípio, aqui, é bússola. Mesmo quando você ainda não sabe qual hipótese legal se aplica, os princípios dizem se o uso está bem orientado. O primeiro é finalidade: o tratamento deve ter propósitos legítimos, específicos, explícitos e informados ao titular, sem possibilidade de tratamento posterior de forma incompatível com essas finalidades. Traduzindo para IA: para que você está usando aquele dado na ferramenta? “Porque a IA ajuda” não é finalidade específica.

O segundo princípio é adequação: compatibilidade do tratamento com as finalidades informadas ao titular, de acordo com o contexto do tratamento. O terceiro é necessidade: limitação do tratamento ao mínimo necessário para a realização de suas finalidades, com abrangência dos dados pertinentes, proporcionais e não excessivos em relação às finalidades. Necessidade é o princípio que mais conversa com o hábito de reduzir o prompt. Se a tarefa se cumpre com menos dado, o excesso não se justifica só porque a ferramenta aceita colar.

O quarto princípio é livre acesso: garantia, aos titulares, de consulta facilitada e gratuita sobre a forma e a duração do tratamento, bem como sobre a integralidade de seus dados pessoais. O quinto é qualidade dos dados: garantia, aos titulares, de exatidão, clareza, relevância e atualização dos dados, de acordo com a necessidade e para o cumprimento da finalidade. Isso importa quando a IA resume, reescreve ou classifica. Um resumo inexato pode circular como se fosse o dado original.

O sexto princípio é transparência: garantia, aos titulares, de informações claras, precisas e facilmente acessíveis sobre a realização do tratamento e os respectivos agentes de tratamento, observados os segredos comercial e industrial. Se a empresa usa IA num fluxo com dado de cliente, a pergunta de transparência aparece: a pessoa consegue entender, de forma clara, o que acontece com o dado? O detalhe de como informar depende do caso e deve ser tratado com orientação adequada. A aula só planta a pergunta.

O sétimo princípio é segurança: utilização de medidas técnicas e administrativas aptas a proteger os dados pessoais de acessos não autorizados e de situações acidentais ou ilícitas de destruição, perda, alteração, comunicação ou difusão. O oitavo é prevenção: adoção de medidas para prevenir a ocorrência de danos em virtude do tratamento de dados pessoais. Segurança e prevenção conversam com senha, acesso, ferramenta aprovada, computador compartilhado e política de uso.

O nono princípio é não discriminação: impossibilidade de realização do tratamento para fins discriminatórios ilícitos ou abusivos. Isso importa quando alguém quer usar IA para filtrar pessoas com base em características sensíveis ou para produzir decisão injusta. O décimo é responsabilização e prestação de contas: demonstração, pelo agente, da adoção de medidas eficazes e capazes de comprovar a observância e o cumprimento das normas de proteção de dados pessoais e, inclusive, da eficácia dessas medidas. Em linguagem de operação: não basta dizer “a gente toma cuidado”. É preciso conseguir mostrar o cuidado.

Vamos amarrar definições e princípios num exemplo de sala de aula, hipotético. Uma clínica administrativa, fictícia, quer usar IA para melhorar o texto de lembretes de consulta. Se o prompt leva nome, telefone e motivo clínico, há dado pessoal e, conforme o motivo, pode haver dado sensível de saúde. A finalidade poderia ser “redigir lembrete claro”. A necessidade talvez se cumpra com um modelo de mensagem sem dado real. A segurança pede ferramenta e acesso adequados. A transparência pede que o uso, se envolver dado real, não seja um segredo improvisado. O exemplo não descreve uma clínica verdadeira. Ele só mostra como o vocabulário organiza a decisão.

Outro exemplo de sala de aula: um estudante usa IA para revisar o próprio currículo. O currículo tem dados pessoais dele. O titular é ele mesmo. Ainda assim, há tratamento quando ele envia o arquivo a um serviço. O risco pode ser menor do que enviar dado de terceiros, mas não é zero, porque o arquivo pode conter telefone, endereço e links. Mesmo no uso pessoal, reduzir exposição continua fazendo sentido.

Você pode perguntar: a LGPD proíbe IA? Não. A lei trata de dados pessoais. Se o uso de IA não envolve dado pessoal, o centro da conversa muda, embora confidencialidade de negócio ainda possa importar por outras regras e por contrato. Se envolve dado pessoal, a LGPD entra na conversa. O erro comum é achar que, porque a ferramenta é nova, a lei antiga de proteção de dados não se aplica. O que muda é o meio. O dado da pessoa continua sendo dado da pessoa.

Outro erro comum é achar que só o jurídico “faz LGPD”. O jurídico orienta. A operação trata o dado. Quem cola o prompt está no tratamento. Por isso este curso fala com pessoas e empresas, não só com especialistas. A prestação de contas começa no gesto cotidiano e sobe para política, contrato e registro, conforme o tamanho do risco.

Há conceitos que você vai ouvir no mercado e que esta aula não vai detalhar com artigo, para não inventar. Relatório de impacto, encarregado, transferência internacional, bases específicas de poder público, regras de crianças e adolescentes: quando o seu caso tocar nisso, marque [VERIFICAR] e busque a lei e orientação profissional. Saber que o tema existe já evita a arrogância de achar que cinco definições resolvem tudo.

Também quero separar dado pessoal de dado da empresa. Um número de faturamento agregado, sem pessoa identificável, pode não ser dado pessoal e ainda assim ser confidencial. A LGPD não é a única razão para não colar. Contrato, dever de sigilo e política interna também contam. O curso foca em dado pessoal e em IA privada, mas o hábito de não expor o que é confidencial vale para os dois mundos.

Vamos voltar um instante ao princípio da qualidade dos dados, porque ele aparece quando a IA reescreve cadastro, resume prontuário administrativo ou classifica chamado. Se a ferramenta troca um telefone, omite uma restrição ou inventa um status, o dado que segue no processo pode deixar de ser claro e atualizado. Qualidade não é só problema do banco original. É também problema do texto derivado que a equipe passa a tratar como verdade. Por isso, quando houver dado pessoal, a resposta da IA não deve substituir o registro oficial sem revisão humana.

O princípio do livre acesso também pede tradução prática. Se o titular tem direito de consultar a forma e a duração do tratamento, a organização precisa saber dizer, em linguagem compreensível, se usa IA naquele fluxo, por quanto tempo guarda o que precisa guardar e onde a pessoa pede informação. Você não precisa decorar um texto de aviso nesta aula. Precisa perceber que “a gente usa uma ferramenta aí” não é informação clara.

Há uma tentação de tratar a LGPD como lista de proibições. Ela também é lista de deveres positivos: informar, limitar, proteger, prevenir, prestar contas. No uso de IA, o dever positivo aparece quando você escolhe o mínimo de dado, quando recusa um conector desnecessário e quando registra a finalidade antes de ampliar o uso. Cumprir princípio é fazer, não só evitar o pior erro.

Se você é pessoa física usando IA só para estudo, ainda assim o vocabulário ajuda. Você passa a reconhecer quando o arquivo que vai enviar é seu, quando é de outra pessoa, e quando a ferramenta está pedindo mais acesso do que a tarefa exige. Consciência de titular e de tratamento começa antes do crachá corporativo.

Recapitulando. A LGPD, Lei 13.709/2018, organiza o tratamento de dados pessoais. No art. 5º, você viu dado pessoal, dado pessoal sensível, tratamento, controlador, operador, consentimento, anonimização e titular. No art. 6º, você viu os princípios, com destaque prático para finalidade, necessidade, transparência, segurança, prevenção, não discriminação e prestação de contas. Usar IA com dado de pessoa é tratamento. Reduzir o prompt não é frescura: é necessidade. E este material não substitui advogado.

Na próxima aula, a gente avança para hipóteses de tratamento, consentimento, dados sensíveis, direitos do titular e medidas de segurança. Aí o vocabulário vira pergunta de trabalho: com que base, com que cuidado, e o que a pessoa pode pedir.

Obrigado por ouvir. Eu te espero na aula dois do módulo dois.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — Conceitos da LGPD no dia a dia
- Módulo 2, aula 1
- Lei 13.709/2018
- Curso educativo, não parecer jurídico
- Vocabulário para o uso de IA

### Slide 2 — Dado pessoal
- Pessoa natural identificada
- Ou identificável
- Tirar o nome pode não bastar
- Art. 5º

### Slide 3 — Dado pessoal sensível
- Saúde e vida sexual
- Origem racial ou étnica
- Religião e opinião política
- Genético ou biométrico, vinculado à pessoa

### Slide 4 — Tratamento
- Uso, acesso, guarda, envio
- Colar no prompt também conta
- Histórico é armazenamento
- Apagar também é tratamento

### Slide 5 — Papéis
- Titular: a pessoa do dado
- Controlador: decide o tratamento
- Operador: trata em nome do controlador
- O papel concreto depende do caso

### Slide 6 — Consentimento e anonimização
- Livre, informado, finalidade determinada
- Anonimizar é perder associação
- Disfarce não é anonimato
- Art. 5º

### Slide 7 — Finalidade e necessidade
- Propósito específico
- Mínimo necessário
- Prompt enxuto
- Excesso não se justifica pela ferramenta

### Slide 8 — Transparência e qualidade
- Informação clara ao titular
- Dado exato e relevante
- Resumo da IA pode distorcer
- Segredo comercial não apaga dever de clareza

### Slide 9 — Segurança e prevenção
- Medidas técnicas e administrativas
- Evitar acesso indevido
- Prevenir dano
- Conta, senha e ferramenta importam

### Slide 10 — Não discriminação e contas
- Não usar dado para abuso
- Decisão sobre pessoa pede cuidado
- Demonstrar o que foi feito
- “A gente toma cuidado” não basta

### Slide 11 — Exemplo de sala de aula
- Lembrete de consulta hipotético
- Sem motivo clínico no prompt
- Modelo de mensagem primeiro
- Dado real só com regra adequada

### Slide 12 — O que fica para depois
- Outros temas: [VERIFICAR]
- Próxima aula: bases, direitos, segurança
- LGPD não proíbe IA
- IA com dado pessoal entra na lei
