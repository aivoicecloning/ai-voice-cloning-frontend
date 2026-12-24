# Como clonar uma voz com IA: guia passo a passo

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · **Português** · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Um guia prático de clonagem de voz com IA: como gravar uma amostra, preparar o texto, verificar o resultado, escolher uma ferramenta e respeitar as regras. Serve para qualquer clonador de voz.

Escrito pelos criadores do [AI Voice Cloning](https://aivoicecloning.dev/pt), um serviço de clonagem de voz de código aberto. Indicamos quais orientações valem apenas para o nosso serviço.

**Conteúdo:** [Resposta curta](#resposta-curta) · [Como funciona a clonagem de voz com IA?](#como-funciona-a-clonagem-de-voz-com-ia) · [Passo 1. Obtenha permissão](#passo-1-obtenha-permissão) · [Passo 2. Grave a amostra de voz](#passo-2-grave-a-amostra-de-voz) · [Passo 3. Prepare o texto](#passo-3-prepare-o-texto) · [Passo 4. Gere e confira](#passo-4-gere-e-confira) · [Passo 5. Fale outro idioma](#passo-5-fale-outro-idioma) · [Problemas comuns e soluções](#problemas-comuns-e-soluções) · [Como escolher uma ferramenta de clonagem de voz](#como-escolher-uma-ferramenta-de-clonagem-de-voz) · [Perguntas frequentes](#perguntas-frequentes)

## Resposta curta

Para clonar uma voz, grave de 10 a 30 segundos de uma única pessoa falando em um ambiente silencioso, envie a gravação a um gerador de voz clonada, digite um texto e gere o áudio. Clone apenas a sua própria voz ou a de alguém que tenha concordado.

## Como funciona a clonagem de voz com IA?

Um modelo de fala recebe uma amostra de voz e um texto e devolve esse texto lido com uma voz parecida. Há duas abordagens:

| | Clonagem com amostra curta | Treinamento com uma voz |
|---|---|---|
| Outros nomes | Zero-shot, clonagem instantânea | Ajuste fino, clonagem profissional |
| Gravação necessária | Alguns segundos | Em geral, de meia hora a várias horas |
| Quando fica pronta | Na hora | Depois do treinamento |
| Ideal para | A maioria das tarefas, rascunhos e projetos com muitas vozes | Usar a mesma voz com frequência quando os detalhes fazem diferença |

Este guia trata da primeira abordagem.

## Passo 1. Obtenha permissão

- Você não precisa de permissão para clonar a própria voz. Para clonar a de outra pessoa, obtenha o consentimento explícito dela, de preferência por escrito.
- Combine com a pessoa onde e por quanto tempo a voz será usada e o que fazer se ela mudar de ideia.
- Nunca use um clone para enganar pessoas, se passar por outra pessoa ou burlar um sistema de autenticação por voz.
- Avise que a voz é sintética quando a lei ou a plataforma exigir. As regras variam de país para país.

## Passo 2. Grave a amostra de voz

A amostra importa mais do que qualquer ajuste: junto com a voz, o modelo pode reproduzir o ruído, o eco e o tom.

- [ ] Uma só pessoa, sem música nem outras vozes
- [ ] Um cômodo silencioso com móveis estofados, não uma cozinha nem um escritório vazio
- [ ] Sempre a mesma distância do microfone
- [ ] De 10 a 30 segundos de fala contínua
- [ ] O tom que você quer reproduzir: se você falar com calma na amostra, a voz clonada também soará calma
- [ ] Sem saturação: se o som estalar quando você falar mais alto, afaste-se do microfone
- [ ] Frases inteiras, sem cortar o começo nem o fim

Um texto para ler em voz alta, com um relato, uma lista e uma pergunta:

> Hoje de manhã fui a pé até o mercado perto do rio. Os vendedores já arrumavam maçãs, pães e flores. Sabe aquela sensação de quando a cidade está só acordando? Comprei um café, sentei em um banco e simplesmente fiquei ouvindo.

Se você já tem uma gravação, recorte um trecho limpo com o [ffmpeg](https://ffmpeg.org). Este comando extrai 20 segundos a partir de 00:05 e salva o trecho em WAV mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Se a ferramenta pedir a transcrição da amostra, escreva exatamente o que foi dito. Isso ajuda muitos modelos a reproduzir a voz com mais fidelidade.

## Passo 3. Prepare o texto

- Escreva por extenso números, datas e abreviações quando a pronúncia for importante: “vinte e cinco por cento”, e não “25%”.
- Use a pontuação para marcar pausas. Divida frases muito longas.
- Se um nome incomum for lido errado, escreva-o do jeito que ele soa.
- Gere o áudio de textos longos um parágrafo por vez. Assim, se houver um erro, você só precisará refazer aquele parágrafo.

## Passo 4. Gere e confira

1. Comece com duas ou três frases, não com o texto todo.
2. Ouça com fones de ouvido. Parece a mesma pessoa? Dá para ouvir todas as palavras? A sílaba tônica de cada palavra está correta?
3. Se a voz estiver errada, troque a amostra. Se a leitura estiver errada, mude o texto.
4. Gere o restante e ouça tudo antes de publicar. Às vezes os modelos pulam ou repetem palavras.

## Passo 5. Fale outro idioma

Muitos modelos conseguem falar um idioma diferente do usado na amostra. O texto precisa estar no idioma de destino, então traduza-o primeiro ou deixe a ferramenta fazer isso.

- Pode restar um leve sotaque do idioma original.
- A tradução automática erra. Peça a um falante nativo que revise o que for importante.
- A qualidade varia conforme o idioma: teste o seu antes de planejar um projeto.

## Problemas comuns e soluções

| Problema | Causa provável | O que fazer |
|---|---|---|
| A voz não ficou parecida com a original | Amostra curta, com ruído ou pouco representativa | Grave de 20 a 30 segundos sem ruído de fundo, falando como de costume |
| Chiado ou eco no resultado | Já estão na amostra | Grave em um cômodo mais silencioso e com estofados |
| Leitura monótona | A amostra é monótona | Grave uma amostra mais viva |
| Palavras puladas ou repetidas | Frases ou parágrafos longos | Encurte-os e gere esse trecho de novo |
| Números lidos errado | Algarismos e abreviações | Escreva-os por extenso |
| A voz muda entre as partes | Amostras ou modelos diferentes | Use uma só amostra e uma só ferramenta no projeto inteiro |

## Como escolher uma ferramenta de clonagem de voz

Faça estas perguntas sobre cada ferramenta que comparar:

1. **Idiomas.** Ela fala o seu, e dá para ouvir um exemplo?
2. **Amostra.** Quanto tempo ela deve durar? É preciso treinar o modelo?
3. **Privacidade.** Quem recebe a amostra? Ela é usada para treinar modelos? Dá para apagá-la?
4. **Direitos.** Você pode usar o resultado comercialmente?
5. **Preço.** O pagamento é por assinatura ou por uso? Os créditos não utilizados expiram?
6. **Consentimento.** A ferramenta pede? Se não pede, é mau sinal.
7. **Hospedagem.** Dá para rodar nos seus servidores se as gravações não puderem sair deles?

### Como o nosso serviço responde

O [AI Voice Cloning](https://aivoicecloning.dev/pt) fala 30 idiomas, aceita amostras de voz de 5 a 30 segundos e não as usa para treinar modelos. Você pode apagar uma voz a qualquer momento. A amostra só é enviada a um serviço de voz parceiro se o usuário permitir. Os [termos](https://aivoicecloning.dev/pt/terms) permitem o uso comercial. O pagamento é por caractere, com assinatura ou em um único pagamento, e cada conta nova recebe 300 tokens grátis. O site e o backend têm código aberto. O motor de voz não está incluído.

## Perguntas frequentes

### Quanto tempo deve ter uma amostra de voz?

Para clonar com uma amostra curta, bastam de 10 a 30 segundos de fala limpa. Uma gravação curta e limpa é melhor do que uma longa e ruidosa.

### Dá para clonar uma voz de graça?

Sim. Modelos abertos rodam no seu próprio computador, em geral com uma boa placa de vídeo, e muitos serviços on-line têm uma cota grátis. Confira a licença do modelo antes do uso comercial.

### Clonar voz é legal?

Depende do país e do uso. O mais prudente é clonar a própria voz ou a de alguém que tenha dado permissão. Passar-se por outra pessoa ou cometer fraude pode ter consequências legais. Este guia não substitui a orientação jurídica.

### Qual é a diferença entre a clonagem de voz e a síntese de voz convencional?

A síntese de voz convencional usa vozes predefinidas para ler o texto. A clonagem permite ler o texto com a voz de uma pessoa específica.

### Para que serve uma voz clonada?

- [Audiolivros](https://aivoicecloning.dev/pt/use-cases/audiobooks)
- [Atendimento ao cliente](https://aivoicecloning.dev/pt/use-cases/customer-support)
- [Vídeos e jogos](https://aivoicecloning.dev/pt/use-cases/video-and-games)
- [Assistentes pessoais](https://aivoicecloning.dev/pt/use-cases/assistants)
- [Blogs e podcasts](https://aivoicecloning.dev/pt/use-cases/content-creators)
- [Publicidade](https://aivoicecloning.dev/pt/use-cases/advertising)

## Correções

Encontrou um erro ou conhece um jeito melhor? Abra uma issue.
