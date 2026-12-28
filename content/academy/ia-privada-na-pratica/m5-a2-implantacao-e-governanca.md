# Aula 2 — Implantação e governança

**Módulo 5 — Adoção segura de IA privada na empresa**  
**Duração estimada:** 22 minutos

## Roteiro de áudio

Olá. Esta é a última aula do curso IA privada na prática. Na aula anterior, você viu diagnóstico e política: inventário, faixas de dado, frases observáveis e dono da regra. Hoje a conversa é implantação e governança. Como tirar a política do papel, como treinar sem teatro, o que fazer quando algo der errado, e como revisar sem abandonar o tema depois da primeira semana.

Implantar começa por um piloto estreito. Escolha uma tarefa real, com risco compreendido, e um grupo pequeno. Por exemplo, rascunho de resposta interna com dado reduzido, ou revisão de texto público. Evite começar pela base completa de clientes. Evite começar por dado sensível. O piloto serve para testar ferramenta, linguagem da política, tempo de revisão humana e dúvidas da equipe. Se o piloto já exige exceção demais, a regra ainda não está pronta.

Antes de ligar o piloto, confira a ferramenta no plano real. Conta corporativa criada. Administrador definido. Pessoas do piloto com acesso individual, sem senha compartilhada. Histórico e retenção configurados conforme a decisão. Conectores desligados, a menos que tenham sido aprovados. Termos lidos. Leia os termos do serviço; as regras variam por produto e por plano. Se a empresa avalia a Trustio, lembre o recorte deste curso: empresa brasileira de IA privada, com posicionamento público de que conta e histórico ficam no Brasil e de que conversas não são usadas para treinar modelos. Confira a documentação vigente. Posicionamento não substitui configuração nem contrato.

Treinamento precisa ser curto e concreto. Mostre um prompt ruim e um prompt reduzido. Mostre o que nunca entra: senha, token, dado sensível fora de fluxo aprovado. Mostre onde está a lista de ferramentas. Mostre como pedir dúvida. Mostre como avisar se colou demais. Treinamento de uma hora com exemplo vale mais do que um vídeo genérico que ninguém relaciona com o próprio trabalho. Repita o essencial na integração de gente nova. Hábito se perde quando só a turma antiga ouviu a regra.

Durante o piloto, recolha dúvidas, não só elogios. Se a ferramenta aprovada for lenta demais ou confusa, a sombra volta. Governança que ignora usabilidade fabrica uso informal. Ajuste o processo. Às vezes o problema não é a pessoa. É a alternativa oficial ruim. Corrigir a alternativa é medida de segurança, porque reduz o incentivo ao atalho.

Defina o que é sucesso do piloto sem inventar métrica milagrosa. Sucesso pode ser: a equipe usou só a ferramenta aprovada naquela tarefa; os prompts do piloto não levaram dado além da faixa combinada; as dúvidas foram respondidas; a revisão humana aconteceu antes do envio externo. Se você não mediu qualidade de resposta com método, não invente percentual de ganho. Diga o que observou. Honestidade de piloto evita expansão baseada em impressão.

Quando o piloto estiver estável, amplie por tarefa, não por entusiasmo. Cada nova tarefa passa pelo mesmo crivo: finalidade, tipo de dado, mínimo necessário, ferramenta, revisão, registro. Ampliar é repetir o método, não abandoná-lo porque “agora todo mundo já sabe”. Todo mundo não sabe, e gente nova chega.

Vamos falar de incidente, com cuidado para não inventar prazo. Incidente, aqui, é qualquer situação em que dado saiu da regra: prompt com planilha real em conta pessoal, anexo enviado à ferramenta errada, histórico compartilhado, notebook com conversas perdido, conector lendo caixa de e-mail sem aprovação. O primeiro passo é conter: parar o uso, trocar senha se houver segredo exposto, apagar o que a ferramenta permitir, revogar acesso, recolher compartilhamento. O segundo passo é avisar o dono interno, sem esconder. O terceiro é registrar o que se sabe: o que foi enviado, para onde, quando, quem. O quarto é corrigir a causa: falta de alternativa, política obscura, pressa, conector. Deveres específicos de comunicação a autoridade ou a titular, prazos e formulários devem ser conferidos na lei e na regulamentação: [VERIFICAR]. Esta aula não inventa esse detalhe. Ela insiste em contenção, aviso interno e correção.

Não humilhe quem avisou. Se a empresa pune o aviso, o próximo incidente fica escondido. Trate a pessoa com seriedade, corrija o fluxo e reserve sanção para má-fé ou reincidência deliberada, conforme a política de gente da empresa. Cultura de aviso cedo reduz dano. Cultura de medo aumenta sombra.

Direitos do titular precisam de caminho durante a implantação, não depois do primeiro pedido difícil. Se um cliente pede acesso, correção ou informação sobre tratamento, a equipe de atendimento deve saber para onde encaminhar. O art. 18 lista direitos. O processo interno precisa dizer quem responde, onde procurar o dado, inclusive em ferramenta de IA, e como registrar o atendimento. Prazo e forma de resposta devem ser conferidos: [VERIFICAR]. O que a operação já pode fazer é não deixar o pedido parado porque “isso é com o jurídico” e ninguém sabe o fluxo.

Governança é revisão periódica. Marque um ritmo possível: por exemplo, uma conversa curta a cada ciclo combinado pela empresa. Nessa revisão, pergunte: a lista de ferramentas ainda é a real? Os termos mudaram? Surgiu conector novo? Alguém instalou modelo local? A faixa de dado está sendo respeitada? Houve incidente? O treinamento de gente nova aconteceu? A documentação de hospedagem ainda diz o mesmo? Revisão não é reunião longa. É checagem. Sem checagem, a política envelhece e o uso muda sozinho.

Guarde evidência simples. Data da leitura dos termos. Nome do plano. Decisão de aprovação. Lista de pessoas treinadas. Registro de incidente. Isso conversa com o princípio de responsabilização e prestação de contas do art. 6º. Não é preciso um sistema caro para começar. É preciso não depender só da memória de uma pessoa que pode sair de férias ou da empresa.

Fale de fornecedor com disciplina. Contrato, contato de suporte, procedimento de exclusão, lista de subprocessadores quando houver. Se o fornecedor mudar termo de forma relevante, a aprovação precisa ser reaberta. Aprovação antiga não cobre produto novo. Mudança de plano também pode mudar regra. Governança inclui reler.

Se a empresa usar modelo local, a governança inclui máquinas. Inventário de instalação, licença, atualização, perda ou roubo de dispositivo, exclusão de histórico. Modelo local sem dono de máquina é sombra com outro nome. Se a empresa usar só serviço remoto aprovado, a governança inclui contas. Desligamento de colaborador precisa cortar acesso. Conta órfã é porta aberta.

Vamos a um exemplo de sala de aula, hipotético. Depois do piloto, a empresa fictícia amplia o uso para o atendimento, com mensagens reduzidas e ferramenta aprovada. Na segunda semana, alguém cola um print com documento de cliente. A pessoa avisa. O dono interno orienta a exclusão possível, registra o fato, reforça o exemplo no time e ajusta o modelo de prompt para lembrar “sem print de documento”. Não há estatística neste exemplo. Há método: aviso, contenção, registro, correção, reforço. Esse método é governança no tamanho do dia a dia.

Outro exemplo de sala de aula: a revisão periódica descobre que o termo do fornecedor mudou a regra de retenção. A empresa relê, decide se mantém a aprovação, atualiza a política e avisa a equipe. Ninguém trata a mudança como detalhe invisível. Relê é trabalho. Ignorar é risco.

Há um papel da liderança que não se delega por completo. Líder que cola dado demais em público ensina que a política é para os outros. Líder que pergunta “esse prompt precisa desse nome?” ensina o contrário. Governança aparece no exemplo, não só no documento.

Para empresa pequena, governança cabe numa pasta e numa rotina. Inventário. Política de uma ou duas páginas. Lista de ferramentas. Registro de incidentes. Revisão marcada no calendário. Para empresa maior, os mesmos ossos ganham mais gente e mais sistema. O erro é achar que, sem sistema caro, nada pode começar. O outro erro é achar que, com sistema caro, o hábito acontece sozinho.

Durante a implantação, cuide da comunicação com clientes e titulares quando o fluxo mudar de forma relevante. Se a empresa passa a usar IA num atendimento que trata dado pessoal, a transparência pede avaliação do que precisa ser informado e como. Eu não vou redigir o aviso da sua empresa. Vou dizer que silêncio total sobre um fluxo novo e relevante dificilmente conversa com o princípio da transparência do art. 6º. O texto e o momento do aviso devem ser definidos com orientação adequada: [VERIFICAR].

Cuide também da qualidade da resposta que chega ao cliente. Implantar IA sem revisão humana em mensagem externa é risco de erro e de dado incorreto. Qualidade dos dados é princípio da LGPD. Uma resposta gerada que troca prazo, valor ou condição pode causar dano mesmo sem vazamento. Governança de IA privada não é só confidencialidade. É também não tratar a saída do modelo como verdade automática.

Defina quem pode publicar prompt modelo para a equipe. Prompt modelo ajuda, mas prompt modelo ruim espalha erro. Alguém revisa o modelo, tira dado real de exemplo e guarda a versão aprovada. Exemplo de treinamento deve ser fictício. Usar caso real de cliente como material de aula interna é exposição desnecessária.

Se o piloto envolver mais de uma área, nomeie um ponto focal em cada área. O dono da política não consegue ver o uso cotidiano sozinho. O ponto focal recolhe dúvida, observa desvio e leva para a revisão. Sem ponto focal, a governança fica longe da mesa de trabalho.

Planeje o desligamento. Ferramenta aprovada hoje pode deixar de ser adequada amanhã, por mudança de termo, de custo, de risco ou de necessidade. Tenha um jeito de exportar o que precisa ser guardado, apagar o que não precisa, cortar acessos e avisar a equipe. Adoção sem plano de saída prende a empresa a um ambiente que ela já não consegue explicar.

E registre as decisões negativas também. “Avaliamos a ferramenta X e não aprovamos porque os termos do plano não estavam claros.” Essa frase protege a empresa de reabrir a mesma discussão sem memória e mostra prestação de contas. Governança não é só lista do que foi permitido. É também memória do que foi recusado e por quê.

Depois da ampliação, observe o uso real por algumas semanas antes de declarar a adoção concluída. Adoção concluída não é o dia em que a licença foi comprada. É o período em que a equipe usa a ferramenta aprovada, a faixa de dado é respeitada, as dúvidas têm resposta e os incidentes, se houver, são avisados. Se a sombra continuar, a implantação ainda não terminou, mesmo com contrato assinado.

Inclua no calendário da revisão um olhar para o material deste curso e para a política interna. Gente nova precisa receber os dois: o cuidado geral e a regra da casa. Curso sem política local fica abstrato. Política local sem vocabulário comum fica difícil de treinar. Os dois se apoiam.

Este curso termina com um limite claro. Você estudou um caminho prático. Você não se tornou, por isso, encarregado de dados, auditor ou advogado. O certificado, se você for aprovado no quiz, é certificado de curso livre e não é reconhecido pelo MEC. Ele não atesta conformidade legal da sua empresa. Conformidade, quando for o caso, se demonstra com medidas reais, documentação e orientação adequada.

Antes do quiz, recapitule o curso inteiro em voz baixa. Módulo um: vazamento cotidiano e hábitos de mínimo necessário. Módulo dois: LGPD, com definições, princípios, hipóteses, consentimento, dados sensíveis, direitos e segurança. Módulo três: IA pública, IA privada e hospedagem no Brasil, sempre com leitura de termos. Módulo quatro: modelos locais, com exemplos de ferramentas e cuidados de máquina, licença e revisão. Módulo cinco: inventário, política, piloto, incidente e revisão. O fio comum é simples de dizer e exigente de praticar: use IA com finalidade clara, dado mínimo, ambiente adequado e capacidade de prestar contas.

Recapitulando esta aula. Implante com piloto estreito e configuração real da ferramenta. Treine com exemplo concreto e repita na integração. Meça o piloto pelo que observou, sem inventar percentual. Amplie por tarefa. Incidente pede contenção, aviso, registro e correção, com deveres específicos a [VERIFICAR]. Direitos do titular precisam de caminho. Governança é revisão, evidência e releitura de termos. Liderança ensina pelo exemplo. E o certificado deste curso é de curso livre, não reconhecido pelo MEC.

Agora você pode ir ao quiz final: dez questões, quatro alternativas, aprovação com sete acertos. Leia com calma. O quiz verifica compreensão, não decora artigo além do que o curso citou com segurança.

Obrigado por ouvir o curso IA privada na prática. Use com cuidado, leia os termos, e não transforme pressa em regra.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — Implantação e governança
- Módulo 5, aula 2
- Da política ao uso real
- Piloto, treino, incidente, revisão
- Última aula do curso

### Slide 2 — Piloto estreito
- Uma tarefa real
- Grupo pequeno
- Sem base completa de clientes
- Sem dado sensível no começo

### Slide 3 — Configuração antes de ligar
- Conta corporativa
- Acesso individual
- Retenção definida
- Conectores só se aprovados

### Slide 4 — Treinamento concreto
- Prompt ruim e prompt reduzido
- O que nunca entra
- Onde pedir dúvida
- Repetir na integração

### Slide 5 — Usabilidade é segurança
- Ferramenta oficial ruim gera sombra
- Recolha dúvidas do piloto
- Ajuste o processo
- Não culpe só a pessoa

### Slide 6 — Sucesso sem métrica inventada
- Uso da ferramenta aprovada
- Dado dentro da faixa
- Revisão humana
- Não invente percentual de ganho

### Slide 7 — Incidente
- Conter
- Avisar o dono interno
- Registrar
- Corrigir a causa
- Prazos legais: [VERIFICAR]

### Slide 8 — Direitos do titular
- Caminho de encaminhamento
- Procurar o dado também na IA
- Art. 18
- Prazo e forma: [VERIFICAR]

### Slide 9 — Revisão periódica
- Ferramentas reais
- Termos mudaram?
- Conector ou modelo local novo?
- Gente nova foi treinada?

### Slide 10 — Evidência simples
- Data da leitura dos termos
- Plano aprovado
- Pessoas treinadas
- Registro de incidente

### Slide 11 — Exemplo e liderança
- Aviso, contenção, correção
- Relê mudança de termo
- Líder ensina pelo prompt
- Pasta e calendário já começam

### Slide 12 — Fim do curso
- Quiz: 10 questões, 7 acertos
- Certificado de curso livre
- Não reconhecido pelo MEC
- Use IA com mínimo necessário e contas
