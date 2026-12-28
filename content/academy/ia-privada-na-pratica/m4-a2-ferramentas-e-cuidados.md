# Aula 2 — Ferramentas e cuidados no uso local

**Módulo 4 — Rodar modelos locais**  
**Duração estimada:** 22 minutos

## Roteiro de áudio

Olá. Esta é a segunda aula do módulo quatro, no curso IA privada na prática. Na aula anterior, você entendeu o que é rodar um modelo local: executar o modelo em máquina sob seu controle, sem enviar cada prompt a um chat remoto. Você também viu que isso reduz uma exposição e não zera risco. Hoje a conversa é de uso. Como pensar o fluxo, o que observar nas ferramentas, quais cuidados repetir e como não transformar o local numa desculpa para abandonar regra.

Eu não vou fazer tutorial de instalação passo a passo. Tutorial envelhece, muda conforme sistema operacional, e este curso não promete suporte técnico. O que eu vou fazer é te dar um roteiro de cuidado que continua válido mesmo quando o botão da interface mudar de lugar. Se você for instalar, siga a documentação oficial da ferramenta, leia a licença e, em empresa, peça autorização quando a política de software exigir.

Comece pelo objetivo. Escreva, antes de qualquer download, a tarefa que o modelo local deve cumprir. Revisar clareza de texto interno. Resumir documento que não deve ir a chat remoto. Estudar um tema com material público. Gerar rascunho de procedimento com dados fictícios. Objetivo claro evita instalar por moda. Moda gera ferramenta abandonada, arquivo esquecido e histórico sem dono. Ferramenta abandonada com conversa antiga é risco parado no disco.

Depois, escolha o caminho de execução com honestidade sobre o seu perfil. Há pessoas que preferem interface gráfica, com janela, botão e lista de modelos. Há pessoas que preferem linha de comando. Ferramentas como Ollama, LM Studio e llama.cpp existem como exemplos desses caminhos. LM Studio costuma ser lembrado por interface gráfica. Ollama costuma ser lembrado por facilitar baixar e executar modelos com comandos simples. llama.cpp costuma ser lembrado como projeto ligado à execução eficiente de certos modelos em máquina local. Eu descrevo isso em tom de exemplo, sem ranking, sem número de velocidade e sem promessa de que o seu computador vai rodar bem. Confira a documentação atual de cada projeto. Este áudio não substitui essa leitura.

Em seguida, escolha o modelo com três perguntas. A licença permite o meu uso, inclusive comercial se for o caso? A fonte do arquivo é confiável? A tarefa cabe no que esse modelo faz, sem eu inventar expectativa? Se a tarefa exige conhecimento de um fato recente, um modelo local sem busca pode não ter esse fato. Se a tarefa exige citar lei, você confere no texto oficial, porque o modelo pode errar artigo. Se a tarefa exige cálculo crítico, você confere a conta. Local não dispensa verificação.

Agora, o fluxo de trabalho, em prosa. Você prepara o material com o mínimo necessário, como no módulo um. Você abre a ferramenta local. Você cola ou carrega só o trecho preciso. Você pede a tarefa com limite: não invente dado, não acrescente nome, diga quando não souber. Você lê a resposta com desconfiança saudável. Você copia o resultado útil para o sistema oficial. Você decide se a conversa local precisa permanecer. Se não precisa, apaga conforme a ferramenta permitir e confere se ficou exportação solta na pasta de downloads. Esse fechamento é o mesmo hábito do uso remoto, aplicado ao disco.

Vamos falar de pastas. Crie um lugar claro para modelos, outro para documentos de trabalho e outro, se necessário, para exportações. Não deixe modelo, contrato e conversa misturados na área de trabalho. Mistura dificulta backup seletivo e aumenta a chance de enviar o arquivo errado depois. Se a empresa tiver regra de pastas, siga a regra da empresa. Se não tiver, pelo menos não espalhe.

Fale agora de atualização. Ferramenta local também tem falha e correção. Adiar atualização para sempre pode manter problema conhecido. Atualizar sem ler nota nenhuma também pode mudar comportamento. O meio-termo é atualizar com atenção, em momento em que você possa testar uma tarefa simples depois. Em empresa, atualização deve ter responsável. “Todo mundo atualiza quando lembrar” não é processo.

Cuidado com plugins e complementos. A comunidade em volta de ferramentas locais é criativa, e isso é bom. Também é um caminho para instalar código de origem pouco clara. Cada complemento é software. Software pede fonte, permissão e necessidade. Se o complemento pede acesso amplo ao disco ou à rede, pare e pergunte por quê. Privacidade local pode ser perdida por um complemento, não pelo modelo em si.

Cuidado com compartilhamento de tela e de máquina. Você pode estar com o modelo local e, ainda assim, mostrar a conversa numa chamada. Pode exportar o histórico e mandar por mensagem. Pode deixar o notebook aberto. O dado que não foi ao fornecedor remoto ainda pode ir ao colega errado, ao grupo errado ou à pessoa que passou na mesa. Ambiente local protege um trecho do caminho. O resto do caminho continua humano.

Vamos a um exemplo de sala de aula, hipotético. Uma pessoa de operações quer padronizar respostas internas sobre um sistema. Ela tem um manual com nomes de administradores e telefones. No fluxo cuidadoso, ela gera uma cópia do manual sem telefones e sem nomes, só com cargos e passos. Roda o modelo local para sugerir uma versão mais clara. Confere cada passo no sistema real, porque o modelo pode inverter uma ordem. Publica a versão aprovada no repositório oficial. Apaga a conversa de teste se ela não for necessária. O modelo ajudou na redação. A conferência humana manteve a verdade. A redução do manual diminuiu exposição mesmo dentro da máquina.

Outro exemplo de sala de aula: alguém baixa vários modelos “para comparar” e esquece. Meses depois, o disco está cheio, ninguém sabe a licença de cada arquivo, e um colega copia a pasta inteira para outro computador. O problema não foi a existência de modelo local. Foi falta de inventário. Inventário simples resolve: nome do modelo, fonte, licença, data, quem instalou, em qual máquina. Sem isso, a organização não sabe o que está rodando.

Há limites que você deve aceitar em voz alta, para não frustrar a equipe. Modelo local pode ser mais lento. Pode recusar tarefa longa. Pode não entender um documento complexo. Pode responder bem num dia de teste e mal numa variação da tarefa. Pode não ter o mesmo recurso de anexo que um serviço remoto. Aceitar limite é maturidade. Forçar o modelo local a fazer tudo, inclusive o que ele faz mal, empurra a equipe de volta ao uso informal de outra ferramenta, agora escondido.

Se a resposta local for insuficiente, a saída correta não é colar o dado real na primeira ferramenta aberta. A saída correta é reduzir ainda mais, pedir ajuda, usar a ferramenta aprovada se ela cobrir aquela tarefa, ou simplesmente fazer o trabalho sem IA. IA é meio. Não é obrigação. Essa frase vale para local e para remoto.

Em empresa, modelo local precisa entrar na mesma política das outras ferramentas. Lista de máquinas autorizadas. Lista de pessoas autorizadas. Tipos de dado permitidos. Proibição de senha no prompt, que continua valendo. Regra de retenção do histórico. Procedimento se a máquina for perdida ou roubada. Se o notebook com conversas locais some, o incidente não deixa de existir só porque não havia nuvem. Perda de dispositivo é perda de acesso potencial ao que estava no dispositivo.

O art. 46 da LGPD, quando houver dado pessoal, continua pedindo medidas aptas a proteger o dado. Disco sem proteção, login compartilhado e pasta aberta dificilmente conversam com esse dever. O art. 6º, princípio da segurança e da prevenção, também. E se o titular exercer direito do art. 18, a empresa precisa saber se aquele dado passou por conversa local. Por isso o inventário e a política não são enfeite de gente grande. São o que torna o local administrável.

Para autônomo, a escala muda e a lógica fica. Você é o inventário. Você é a política. Você decide se o computador de trabalho está separado, se o disco está protegido, se o cliente sabe o necessário sobre o seu método, e se você confere a resposta antes de entregar. Autonomia não é desculpa para descuido com dado de outra pessoa.

Quero falar de um risco de falsa tranquilidade depois da instalação. A pessoa instala, vê a conversa funcionar sem abrir o site remoto, e conclui que o problema de privacidade acabou. Aí começa a colar tudo, inclusive o que nem precisava, inclusive dado sensível, inclusive senha “porque agora é local”. Esse é o momento em que o curso precisa estar na memória. Senha não entra em prompt, local ou remoto. Dado sensível continua pedindo regra. Mínimo necessário continua. Revisão continua.

Outro risco é o modelo local conectado a outras ferramentas por conta própria: leitor de pasta inteira, indexador de documentos, agente que executa ação no computador. Quanto mais o sistema local ganha permissão, mais ele se parece com um operador interno poderoso. Permissão ampla pede avaliação ampla. Não ligue leitura da pasta de clientes só porque a demonstração era impressionante.

Se você for comparar respostas entre modelo local e serviço remoto, faça a comparação com material fictício. Não use a base real como laboratório. Laboratório com dado real é tratamento real. Essa frase sozinha evita muito improviso de “só um teste”.

Vamos falar de documentos longos. A tentação é jogar o arquivo inteiro no modelo local porque “agora pode”. Mesmo localmente, arquivo inteiro aumenta o que fica no histórico e dificulta a revisão. Prefira capítulos, seções ou trechos. Se a ferramenta local tiver limite de contexto, um arquivo longo pode ser cortado sem você perceber, e a resposta pode ignorar a parte final. Isso é limite técnico, não mistério. Por isso, depois de resumir, confira se o resumo cobriu o trecho que importava. Resumo incompleto publicado como completo vira erro operacional.

Outro cuidado é a língua e o tom. Você pode pedir resposta em português do Brasil, tom claro, sem jargão desnecessário. Isso ajuda a equipe. Não ajuda a transformar resposta em política oficial sem revisão. Texto gerado pode soar institucional e ainda assim estar errado. O carimbo de “aprovado” continua humano.

Se várias pessoas forem usar a mesma máquina local, crie contas separadas no sistema operacional e, se a ferramenta permitir, históricos separados. Combinar “depois a gente apaga” não funciona quando ninguém lembra o que era de quem. Separação de conta é medida simples e concreta.

Quando o modelo local for usado para código interno ou configuração de sistema, o cuidado sobe. Código pode conter chave, endereço interno, nome de cliente em comentário. Revise antes de colar, mesmo na máquina local. E nunca peça ao modelo para “testar” uma chave real. Chave real não é material de teste em ambiente nenhum.

Há também o cuidado com impressão e exportação. Exportar a conversa para PDF e imprimir cria mais uma cópia. Se imprimir, trate o papel como documento interno: não deixe na impressora, não leve para casa sem regra, descarte de forma adequada. O mundo físico continua existindo depois da conversa digital.

Se a ferramenta local oferecer modo de conversa por voz, lembre que voz em sala compartilhada expõe o conteúdo a quem ouve. Ditado de dado de cliente em voz alta é vazamento para o ambiente físico. Prefira texto quando houver outras pessoas por perto.

Por fim, documente o que você fez no piloto pessoal ou de equipe. Qual ferramenta, qual modelo, qual fonte, qual licença, qual tipo de tarefa funcionou, qual não funcionou. Essa nota evita recomeçar do zero e ajuda a empresa a decidir se o local entra na lista aprovada. Nota honesta, sem número inventado de desempenho, já é governança em miniatura.

Recapitulando. Uso local começa pelo objetivo, não pelo download. Ferramentas como Ollama, LM Studio e llama.cpp são exemplos, a conferir na documentação atual. Licença, fonte, limite do modelo e verificação da resposta continuam. O fluxo é reduzir, pedir com limite, revisar, levar ao sistema oficial e fechar o histórico. Pastas, atualização, complementos, tela compartilhada e inventário fazem parte do cuidado. Empresa precisa de política e procedimento de perda de máquina. E instalar local não autoriza colar senha nem dado excessivo.

Com isso fecha o módulo quatro. Você já tem uma opção a mais de ambiente. No módulo cinco, a gente junta tudo no nível da empresa: inventário, política, escolha de ferramenta, treinamento, incidente e revisão. Adoção segura é processo, não só ferramenta.

Obrigado por ouvir. Eu te espero na primeira aula do módulo cinco.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — Ferramentas e cuidados no uso local
- Módulo 4, aula 2
- Uso, não tutorial de botão
- Documentação oficial na instalação
- Regra antes da moda

### Slide 2 — Comece pelo objetivo
- Qual tarefa o modelo deve cumprir?
- Evite instalar por moda
- Ferramenta abandonada também é risco
- Histórico sem dono fica no disco

### Slide 3 — Exemplos de caminho
- Ollama
- LM Studio
- llama.cpp
- Sem ranking e sem promessa de hardware

### Slide 4 — Escolha do modelo
- Licença permite o uso?
- A fonte é confiável?
- A tarefa cabe no modelo?
- Fato e lei se conferem na fonte

### Slide 5 — Fluxo cuidadoso
- Reduza o material
- Peça com limite
- Revise a resposta
- Leve ao sistema oficial e feche o histórico

### Slide 6 — Pastas e atualização
- Separe modelo, trabalho e exportação
- Atualize com responsável
- Teste depois de atualizar
- Evite complemento de origem obscura

### Slide 7 — O caminho humano
- Compartilhamento de tela
- Exportação por mensagem
- Notebook aberto
- Local não protege o reenvio

### Slide 8 — Exemplo de sala de aula
- Manual sem nomes e telefones
- Modelo local sugere clareza
- Conferência no sistema real
- Publicação no repositório oficial

### Slide 9 — Inventário mínimo
- Nome do modelo
- Fonte e licença
- Data e responsável
- Máquina em que roda

### Slide 10 — Limites aceitáveis
- Pode ser mais lento
- Pode falhar em tarefa longa
- Não force o local a fazer tudo
- Sem IA também é opção

### Slide 11 — Empresa e perda de máquina
- Política igual às outras ferramentas
- Pessoas e máquinas autorizadas
- Notebook perdido é incidente
- Direitos do titular pedem rastreio

### Slide 12 — Fechamento do módulo 4
- Local não autoriza excesso
- Senha continua fora do prompt
- Comparação só com dado fictício
- Próximo módulo: adoção na empresa
