# Trustio Academy — material dos cursos piloto

Esta pasta guarda o texto-fonte dos dois cursos piloto. As páginas do site em `academy/` são geradas a partir daqui com:

```bash
node scripts/gerar-academy.mjs
```

## Cursos

- `ia-privada-na-pratica/` — IA privada na prática
- `ia-para-escritorios/` — IA para escritórios e profissionais liberais

Cada curso tem:

- `curso.md` — título, público, resultados, pré-requisitos e duração
- `mN-aN-*.md` — roteiro de áudio para leitura em voz alta e slides da aula
- `mN-resumo.md` — texto de uma página para virar PDF
- `quiz.md` — 10 questões e gabarito. Aprovação: 7 de 10

## O que ainda depende do responsável

- Gravar os áudios a partir dos roteiros
- Montar os slides na identidade visual da Trustio
- Gerar os PDFs a partir dos resumos
- Definir preços reais
- Ligar o pagamento (Hotmart ou Kiwify)
- Ligar o backend do e-book gratuito e do pedido de orçamento
- Trocar a base de exemplo do validador de certificado por uma base real

Os certificados são de curso livre. Não são reconhecidos pelo MEC.
