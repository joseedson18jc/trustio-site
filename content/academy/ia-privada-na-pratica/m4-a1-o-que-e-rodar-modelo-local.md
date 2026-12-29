# Aula 1 — O que é rodar um modelo local

**Módulo 4 — Rodar modelos locais**  
**Duração estimada:** 21 minutos

## Roteiro de áudio

Olá. Bem-vindo ao módulo quatro do curso IA privada na prática. Nos módulos anteriores, você aprendeu a reduzir o que envia, a usar o vocabulário da LGPD e a escolher ambiente com mais critério, inclusive perguntando onde conta e histórico ficam. Agora a gente entra numa opção que muda o desenho técnico: rodar um modelo local. Eu vou explicar com calma, sem exigir que você instale nada para acompanhar o áudio. Se você nunca abriu um terminal, esta aula ainda é para você. O objetivo é entender o que muda, o que não muda, e quando essa opção faz sentido.

Rodar um modelo local significa executar o modelo de inteligência artificial no seu computador, ou em uma máquina sob controle da sua organização, em vez de enviar cada prompt a um serviço remoto de conversa. No uso remoto, o texto sai do seu aparelho, viaja até a infraestrutura do fornecedor, o modelo responde de lá, e a resposta volta. No uso local, o modelo está disponível na máquina, e a conversa pode acontecer sem esse envio a um chat externo. Essa é a ideia central. Ela é poderosa e, ao mesmo tempo, fácil de exagerar.

O exagero mais comum é este: “se é local, então é totalmente seguro”. Não é. O prompt pode não ir a um fornecedor de chat e, ainda assim, ficar gravado no disco, entrar num backup, aparecer num histórico do aplicativo, ser visto por outra pessoa que usa o mesmo computador, ou vazar se a máquina estiver comprometida. Local reduz um tipo de exposição: a exposição a um serviço remoto de conversa. Não apaga os outros tipos. Segurança continua sendo conjunto de medidas, como o art. 46 da LGPD pede quando há dado pessoal: medidas técnicas e administrativas aptas a proteger o dado.

Outro exagero é achar que modelo local é sempre melhor, ou sempre pior, do que serviço em nuvem. Qualidade de resposta depende do modelo, da tarefa, da configuração e do contexto. Este curso não traz número de desempenho, ranking ou comparação de qualidade. Se alguém te mostrar um placar milagroso, trate como afirmação a verificar, não como fato deste material. Há tarefas em que um modelo local atende bem um rascunho. Há tarefas em que ele não tem informação atualizada, erra com confiança ou simplesmente não cabe na máquina. Adequação vem antes de torcida.

Vamos falar do que você precisa, em termos conceituais, sem receita de instalação. Primeiro, um computador ou servidor capaz de executar o modelo escolhido. Modelos diferentes pedem recursos diferentes. Este curso não inventa requisito mínimo de memória, placa ou processador. A única frase honesta é: teste no equipamento real, com o modelo real, e veja se a execução é viável. Segundo, o arquivo do modelo, obtido de fonte confiável, com licença que permita o uso pretendido. Terceiro, um programa que carregue esse modelo e receba o seu texto. Quarto, uma decisão sobre rede: a máquina ficará isolada, ou continuará conectada para outras tarefas? Quinto, uma regra sobre quem pode usar e onde as conversas ficam salvas.

Ferramentas como Ollama, LM Studio e llama.cpp existem como exemplos de formas pelas quais pessoas rodam modelos localmente. Eu cito esses nomes só como exemplos conhecidos de caminho, não como recomendação exclusiva, não como ranking e não como garantia de que vão funcionar no seu computador. Há outras ferramentas. Há interfaces gráficas e há uso por linha de comando. O que importa nesta aula é o conceito: existe software que permite carregar um modelo na máquina e conversar com ele localmente.

Por que alguém escolheria isso? Uma razão é reduzir o envio de texto a terceiros. Se você precisa trabalhar um rascunho com informação que não quer colar num chat remoto, o modelo local pode ser um ambiente mais alinhado, desde que a máquina esteja sob controle adequado. Outra razão é disponibilidade sem depender da conta de um serviço externo, dentro dos limites do equipamento. Outra é aprendizado: entender que “a IA” não é só um site. Há modelo, há programa, há máquina, há licença. Essa compreensão ajuda a desfazer magia e a fazer pergunta melhor a qualquer fornecedor.

Por que alguém não escolheria isso, ou não escolheria só isso? Porque manter modelo local dá trabalho. É preciso atualizar ferramenta, cuidar da origem dos arquivos, controlar acesso, pensar em backup, e aceitar limites de capacidade. Uma empresa com muitas pessoas talvez precise de servidor interno, administração e suporte. Isso já é projeto, não só instalação no notebook de alguém. Além disso, se a tarefa exige busca na internet em tempo real, um modelo local sem essa busca não vai inventar atualidade com segurança. Ele pode até inventar, e esse é o problema: resposta fluente não é prova de fato.

Vamos a um exemplo de sala de aula, hipotético. Uma pessoa precisa revisar a clareza de um procedimento interno que cita nomes de colaboradores. No chat remoto não aprovado, ela não deve colar o procedimento real. Ela pode, primeiro, criar uma versão com cargos no lugar de nomes e usar a ferramenta aprovada, se houver. Se a organização tiver um ambiente local controlado, ela pode avaliar esse caminho para o texto interno, ainda assim com acesso restrito e sem transformar o notebook pessoal desprotegido em “servidor da empresa”. O exemplo mostra alternativas. Não mostra um único caminho obrigatório.

Outro exemplo de sala de aula: um estudante quer resumir artigos públicos para estudar. O material é público. Um modelo local pode servir, e um serviço remoto também pode servir, conforme a preferência e os termos. O risco de dado pessoal é baixo se o artigo não traz dado de pessoa e se o estudante não cola, junto, a própria documentação pessoal. Local não é obrigatório para tudo. É uma opção de controle, útil sobretudo quando o conteúdo pede menos circulação.

Licença merece um parágrafo próprio. Modelo local não significa modelo sem regra de uso. Alguns modelos permitem uso amplo. Outros restringem uso comercial ou pedem condições. Antes de usar no trabalho, leia a licença do modelo e os termos da ferramenta. Se a licença não estiver clara, não trate o arquivo como livre só porque foi fácil de baixar. Facilidade de download não é autorização.

Origem do arquivo também merece parágrafo. Baixar modelo de fonte duvidosa pode trazer risco de segurança para a máquina. Prefira fonte reconhecida pelo projeto ou pela ferramenta que você usa, e desconfie de arquivo reempacotado sem procedência. Este curso não ensina a burlar proteção, não ensina a obter modelo de forma indevida e não incentiva download de origem obscura. O caminho responsável é fonte clara, licença clara e máquina atualizada.

Há a questão do histórico local. Muitos aplicativos guardam conversas para sua conveniência. Conveniência local ainda é guarda. Se a conversa teve dado pessoal, o arquivo de histórico é um repositório. Ele precisa de pasta adequada, disco com proteção compatível com o risco, e regra de exclusão. Se várias pessoas usam a máquina, o histórico de uma não deve ficar aberto para as outras. Computador compartilhado sem contas separadas é um péssimo “ambiente privado”.

Rede e atualização formam outro par. Uma máquina local conectada à internet continua exposta a riscos comuns de computador: phishing, programa malicioso, extensão abusiva. Rodar modelo local não vacina o sistema. Ao mesmo tempo, atualizar a ferramenta pode exigir rede. A organização precisa decidir o desenho com quem entende de segurança, em vez de improvisar isolamento pela metade. Isolar o prompt e deixar o sistema abandonado não é estratégia completa.

LGPD continua no quadro quando houver dado pessoal. Rodar localmente não muda o fato de haver tratamento. A finalidade continua. A necessidade continua. Os direitos do titular continuam. Se um cliente pedir acesso ou correção, o dado que ficou só no computador de um colaborador também precisa ser encontrável pelo processo da empresa. Local sem inventário vira sombra, igual à conta pessoal informal. O módulo cinco volta a isso.

Eu quero falar com quem tem medo de “não ser técnico”. Você não precisa virar administrador de sistemas para entender esta aula. Você precisa saber fazer as perguntas: o modelo roda na minha máquina ou num serviço? De onde veio o arquivo? Qual a licença? Quem acessa o computador? Onde fica o histórico? A máquina está protegida? Se a empresa for adotar, quem administra? Essas perguntas já separam curiosidade de adoção responsável.

Também quero falar com quem é técnico e pode subestimar o lado humano. Instalar o modelo é só o começo. Se a equipe não souber o que pode colocar no prompt, o ambiente local vira um lugar privado para cometer o mesmo excesso, agora sem o fornecedor remoto no meio, mas ainda com risco interno. Treinamento e regra continuam. Tecnologia local não substitui cultura de mínimo necessário.

Vamos detalhar o caminho do arquivo do modelo, porque ele assusta menos quando fica concreto. O modelo, para o computador, é um conjunto grande de arquivos. Esses arquivos ocupam espaço em disco. Carregar o modelo ocupa memória enquanto ele está em uso. Se a máquina não tiver recurso suficiente, a execução pode ficar lenta, falhar ou nem começar. Eu não vou dizer quanto espaço ou memória “o” modelo pede, porque isso muda conforme o modelo e a forma de execução. O hábito correto é consultar a documentação da ferramenta e do modelo, testar, e não prometer à equipe uma experiência que o equipamento ainda não mostrou.

Há diferença entre baixar o modelo uma vez e conversar depois sem rede, e manter a ferramenta sempre buscando atualização ou complemento online. Algumas configurações podem enviar telemetria, verificar versão ou baixar componente. De novo: leia a documentação da ferramenta que você usa. Não presuma que “local” significa “nenhum byte jamais sai”, a menos que você tenha verificado o modo de operação. Essa verificação é parte do cuidado, não um detalhe de especialista distante.

Outro ponto é o prompt de sistema e as instruções salvas. Algumas interfaces locais permitem gravar instruções permanentes, como “responda sempre em português” ou “use este procedimento interno”. Se o procedimento interno tiver dado pessoal ou regra confidencial, essa instrução salva também é guarda. Revise o que fica persistido, não só o que você digita na hora. O mesmo vale para conversas fixadas, favoritos e exportações em texto. Tudo o que permanece é arquivo.

Em notebook corporativo, pergunte se a política de software permite instalar a ferramenta. Instalar por conta própria, mesmo com boa intenção de privacidade, pode violar regra de segurança e criar ambiente fora do inventário. Privacidade improvisada contra a política de máquina não é maturidade. Se a ferramenta local for desejável, o caminho é pedir avaliação, não esconder a instalação.

Para quem usa computador pessoal, o cuidado é o inverso complementar: não transforme o computador da família em repositório de trabalho confidencial só porque o modelo roda local. Conta de usuário separada, bloqueio de tela e disco protegido continuam sendo o mínimo razoável. Filho, visita ou colega de casa não devem abrir o histórico de atendimento de cliente.

Há um ganho pedagógico em ver a resposta local errar. Quando o modelo inventa um artigo de lei ou um número, você percebe que privacidade de ambiente não é qualidade de conteúdo. Por isso, mesmo no uso local, a revisão humana permanece. Se a tarefa for citar LGPD, confira o artigo no texto oficial. Se a tarefa for número, confira na fonte. Modelo local também alucina. Privado não significa verdadeiro.

Se a organização pensar em servidor interno, o desenho cresce: quem atualiza, quem monitora, quem faz backup, quem revoga acesso, o que acontece se o disco falhar. Esta aula não desenha essa arquitetura. Ela só impede que “vamos rodar local” seja dito como se fosse um botão. Botão é o começo da conversa técnica, não o fim da conversa de governança.

E um recado de expectativa: você pode terminar este módulo sem instalar nada e ainda assim ter aprendido o essencial. Saber quando o local ajuda, quando ele não resolve, e quais perguntas fazer já protege mais do que uma instalação apressada num computador sem regra. Instalação, se vier, deve vir depois da regra.

Recapitulando. Modelo local é modelo executado em máquina sob seu controle, sem enviar cada prompt a um chat remoto. Isso reduz uma exposição e não zera risco. Qualidade e hardware não são prometidos aqui com números. Ollama, LM Studio e llama.cpp são exemplos de ferramentas, não ranking. Licença, origem do arquivo, histórico, acesso à máquina e proteção do sistema continuam importando. Dado pessoal continua sendo dado pessoal. E local sem regra não é governança.

Na próxima aula, a gente desce para o uso cuidadoso: como pensar o fluxo de trabalho com modelo local, o que observar na prática, quais limites aceitar e como não transformar a ferramenta local em desculpa para pular política.

Obrigado por ouvir. Eu te espero na aula dois do módulo quatro.

## Slides

**Nota de identidade visual:** fundo escuro, destaque em azul, texto curto. Ritmo visual estilo NotebookLM, depois personalizado com a marca Trustio.

### Slide 1 — O que é rodar um modelo local
- Módulo 4, aula 1
- Modelo na sua máquina
- Sem enviar cada prompt a um chat remoto
- Conceito antes de instalação

### Slide 2 — Remoto e local
- Remoto: o texto sai ao fornecedor
- Local: o modelo está no ambiente controlado
- A viagem do dado muda
- O cuidado não desaparece

### Slide 3 — O que local não garante
- Disco e backup
- Histórico do aplicativo
- Máquina compartilhada
- Computador comprometido

### Slide 4 — Sem placar inventado
- Qualidade depende do modelo e da tarefa
- Este curso não traz ranking
- Hardware se testa no equipamento real
- Resposta fluente não é prova de fato

### Slide 5 — Peças do uso local
- Máquina capaz
- Arquivo do modelo
- Programa para executar
- Regra de acesso e de rede

### Slide 6 — Exemplos de ferramentas
- Ollama
- LM Studio
- llama.cpp
- Exemplos, não ranking nem garantia

### Slide 7 — Quando faz sentido
- Reduzir envio a terceiros
- Trabalhar texto que pede mais controle
- Entender as peças da IA
- Não é obrigatório para toda tarefa

### Slide 8 — Quando pesa
- Manutenção e atualização
- Limite da máquina
- Falta de busca atualizada
- Empresa grande precisa de administração

### Slide 9 — Licença e origem
- Download fácil não é licença
- Ler condições de uso
- Preferir fonte confiável
- Não obter modelo de forma indevida

### Slide 10 — Histórico local
- Conveniência ainda é guarda
- Pasta e disco importam
- Contas separadas
- Computador compartilhado não é cofre

### Slide 11 — LGPD continua
- Tratamento local ainda é tratamento
- Finalidade e necessidade
- Direitos do titular
- Inventário evita sombra

### Slide 12 — Próxima aula
- Perguntas antes de adotar
- Cultura de mínimo necessário
- Fluxo cuidadoso de trabalho
- Local não pula política
