import type { GuideTexts } from "@/lib/guides";

export const pt: GuideTexts = {
  "what-is-bitcoin": {
    title: "O que é Bitcoin?",
    short:
      "Bitcoin é dinheiro digital que nenhum banco ou governo controla. Qualquer pessoa pode enviá-lo a qualquer outra, em qualquer lugar, pela internet.",
    parts: [
      [
        "Como funciona",
        "Milhares de computadores no mundo todo guardam a mesma lista de quem enviou quanto para qual endereço. Mais ou menos a cada dez minutos, uma nova página entra nessa lista. Como todos têm uma cópia, ninguém consegue mudá-la às escondidas.",
        "O Bitcoin começou em 2009. Seu inventor usou o nome Satoshi Nakamoto, e ninguém sabe ao certo quem é.",
      ],
      [
        "Por que tem um preço",
        "Nunca haverá mais de 21 milhões de bitcoins. O preço é simplesmente o que compradores e vendedores combinam naquele momento, então pode subir ou cair muito, às vezes em um só dia.",
      ],
      [
        "É preciso comprar um inteiro?",
        "Não. Um bitcoin pode ser dividido em 100 milhões de partes, chamadas satoshis. Você pode ter o equivalente a poucos dólares.",
      ],
      [
        "Bom saber",
        "Um pagamento não pode ser desfeito depois de confirmado. Confira o endereço antes de enviar, e só coloque dinheiro que você pode perder.",
      ],
    ],
  },
  "what-is-a-stablecoin": {
    title: "O que é uma stablecoin?",
    short:
      "Uma stablecoin, ou moeda estável, é uma criptomoeda feita para valer sempre o mesmo, geralmente um dólar. As maiores são USDT e USDC.",
    parts: [
      [
        "Para que são usadas",
        "A maioria das moedas sobe e desce o dia todo. Uma stablecoin permite ter dólares em uma carteira de cripto, enviá-los a outro país em minutos ou esperar entre a compra e a venda de outras moedas.",
      ],
      [
        "Como ficam em um dólar",
        "A empresa por trás da maioria delas diz que guarda um dólar, ou algo tão seguro quanto, para cada moeda. Grandes clientes podem entregar uma moeda e receber um dólar, e isso mantém o preço no lugar.",
        "Outras usam moedas diferentes como garantia, ou só um conjunto de regras. As que dependem só de regras são as mais arriscadas.",
      ],
      [
        "Elas podem perder o valor?",
        "Sim. Em maio de 2022, uma moeda chamada TerraUSD caiu de um dólar para cerca de dez centavos em uma semana. Em março de 2023, a USDC ficou abaixo de 90 centavos por pouco tempo, porque parte do dinheiro dela estava em um banco que quebrou. Ela se recuperou em alguns dias.",
        "Uma stablecoin não é uma conta bancária. Normalmente ela não paga juros por si só, e nenhum governo promete devolver seu dinheiro.",
      ],
      [
        "Como ficar de olho em uma",
        "Crie um alerta no Folioheron para quando o preço cair abaixo de $0.99. Se acontecer, você recebe uma mensagem.",
      ],
    ],
  },
  "what-is-a-crypto-wallet": {
    title: "O que é uma carteira de cripto?",
    short:
      "Uma carteira de cripto é um app ou um pequeno aparelho que guarda a chave das suas moedas. As moedas em si ficam na rede, não dentro da carteira.",
    parts: [
      [
        "Endereço e chave",
        "Uma carteira tem um endereço, que é como um número de conta. Você pode passá-lo a quem quiser enviar moedas para você.",
        "Ela também tem uma chave secreta, geralmente escrita em 12 ou 24 palavras. Essas palavras se chamam frase de recuperação. Quem tiver a frase pode levar tudo, então nunca a compartilhe.",
      ],
      [
        "Que tipos existem",
        "Um app como a MetaMask é gratuito e rápido para começar. Uma carteira física é um pequeno aparelho que mantém a chave fora da internet, o que é mais seguro para valores maiores.",
        "Moedas que você deixa em uma corretora como Coinbase ou Binance são outra coisa: a corretora tem a chave, e você confia que ela entregue suas moedas quando você pedir.",
      ],
      [
        "Se você perder o celular",
        "Com a frase de recuperação, você pode abrir a mesma carteira em outro aparelho. Sem ela, ninguém pode ajudar, nem quem fez a carteira. Escreva as palavras em papel e guarde em um lugar seguro.",
      ],
      [
        "O que os outros podem ver",
        "Qualquer pessoa que conheça seu endereço pode ver o que há nele. É assim que o Folioheron consegue mostrar suas moedas sem nunca poder movê-las.",
      ],
    ],
  },
  "what-is-market-cap": {
    title: "O que é valor de mercado?",
    short:
      "Valor de mercado é quanto valem juntas todas as moedas de um mesmo tipo: o preço de uma, vezes quantas existem.",
    parts: [
      [
        "Um exemplo",
        "Se uma moeda custa $2 e existem 10 milhões delas, o valor de mercado é de $20 milhões.",
      ],
      [
        "Por que só o preço diz pouco",
        "Uma moeda de um décimo de centavo não é barata quando existem centenas de bilhões delas. Para chegar a um dólar, todas juntas teriam que valer centenas de bilhões de dólares. O valor de mercado mostra isso de relance.",
      ],
      [
        "Grandes e pequenas",
        "Moedas com valor de mercado grande costumam oscilar menos. Uma pequena pode dobrar em um dia, e perder quase tudo com a mesma rapidez.",
      ],
      [
        "O que ele não diz",
        "Não é o dinheiro que foi colocado, e nem todos conseguiriam vender por aquele preço. Veja também o volume, que é quanto foi negociado em um dia. Com pouco volume, pode ser difícil vender.",
      ],
    ],
  },
  "what-are-network-fees": {
    title: "O que são taxas de rede?",
    short:
      "Uma taxa de rede é o que você paga aos computadores que mantêm uma rede para processar sua transação. Muitas vezes é chamada de gas.",
    parts: [
      [
        "Quem recebe",
        "Não é a sua carteira, nem o Folioheron. A taxa vai para quem mantém a rede funcionando, e em algumas redes uma parte é destruída.",
      ],
      [
        "Por que ela muda",
        "Só há espaço para um certo número de transações por vez. Quando muita gente quer enviar algo, as pessoas oferecem mais para passar na frente, e as taxas sobem. Na maioria das redes, a taxa não depende de quanto você envia.",
      ],
      [
        "Como pagar menos",
        "Espere um momento mais tranquilo, como o fim de semana. Ou use uma rede mais barata, como Base, Arbitrum ou Solana, onde uma transação costuma custar alguns centavos ou menos.",
        "Confira sempre se a pessoa ou a corretora para quem você envia aceita essa mesma rede. Moedas enviadas pela rede errada podem se perder.",
      ],
      [
        "Tenha um pouco da moeda certa",
        "Cada rede cobra a taxa na própria moeda: ETH na Ethereum e na Base, SOL na Solana. Sem nada dela, você também não consegue enviar suas outras moedas.",
      ],
    ],
  },
  "how-to-spot-a-crypto-scam": {
    title: "Como reconhecer um golpe com cripto",
    short:
      "A maioria dos golpes com cripto usa os mesmos truques. Se alguém apressar você, prometer lucro certo ou pedir sua frase de recuperação, pare.",
    parts: [
      [
        "Ninguém de verdade pede isto",
        "Sua frase de recuperação ou sua chave secreta. Nenhuma empresa, carteira ou ajudante precisa dela, e o Folioheron nunca vai pedir.",
      ],
      [
        "Truques comuns",
        "Alguém famoso parece prometer devolver o dobro do que você enviar. O vídeo ou a conta é falso.",
        "Uma nova amizade ou um amor pela internet mostra como ganha com cripto, em um site que você não conhece. Os lucros na tela não são reais, e você não consegue tirar seu dinheiro.",
        "Moedas que você nunca comprou aparecem na sua carteira, com o endereço de um site para receber um prêmio. Não mexa nelas.",
        "Alguém liga dizendo que sua conta está em perigo e que você precisa mover suas moedas para uma carteira segura. Desligue.",
      ],
      [
        "Antes de comprar uma moeda desconhecida",
        "Procure pelo endereço do contrato e não pelo nome, porque qualquer um pode copiar um nome. Na página de uma moeda, o Folioheron avisa quando encontra sinais de alerta, como uma moeda que pode ser comprada mas não vendida.",
      ],
      [
        "Se aconteceu com você",
        "Mova o que sobrou para uma carteira nova, com uma frase de recuperação nova. Denuncie à polícia e à sua corretora. Não pague a ninguém que diga que consegue recuperar suas moedas: esse costuma ser o próximo golpe.",
      ],
    ],
  },
  "how-crypto-taxes-work": {
    title: "Como funcionam os impostos sobre cripto?",
    short:
      "Na maioria dos países, você paga imposto quando vende uma moeda por mais do que ela custou. Só ter a moeda normalmente não é tributado.",
    parts: [
      [
        "O que costuma contar",
        "Vender uma moeda por dinheiro. Em muitos países, trocar uma moeda por outra ou pagar com ela também conta, mesmo que nenhum dinheiro tenha chegado ao seu banco.",
        "Mover moedas entre duas carteiras suas normalmente não conta. A taxa de rede que você paga por isso pode contar.",
      ],
      [
        "Como se calcula um ganho",
        "É o que você recebeu menos o que essas moedas custaram, com as taxas. Se você comprou por $400 e vendeu por $1,000, seu ganho é de $600. Se vendeu por menos do que pagou, é uma perda, e em muitos países ela reduz o imposto sobre seus ganhos.",
      ],
      [
        "Quando você comprou mais de uma vez",
        "Aí é preciso uma regra para saber quais moedas você vendeu. Nos Estados Unidos, costumam ser as que você comprou primeiro, e as guardadas por mais de um ano normalmente pagam menos. Outros lugares, como o Reino Unido, usam um custo médio.",
      ],
      [
        "Moedas que você ganhou de graça",
        "Recompensas de staking, e alguns presentes de moedas novas, muitas vezes contam como renda no dia em que você as recebe, pelo valor daquele dia.",
      ],
      [
        "Guarde um registro desde o começo",
        "Anote o dia, a quantidade e o preço de tudo o que você compra e vende. O Folioheron pode guardar essa lista, calcular seus ganhos por ano e dar um arquivo para quem cuida dos seus impostos.",
        "As regras são diferentes em cada país e mudam com frequência. Pergunte à Receita do seu país ou a um consultor o que vale para você.",
      ],
    ],
  },
  "what-is-staking": {
    title: "O que é staking?",
    short:
      "Fazer staking é bloquear moedas para ajudar a rede delas a funcionar. Em troca você recebe moedas novas, parecido com juros, mas não é livre de riscos.",
    parts: [
      [
        "Como funciona",
        "Redes como Ethereum e Solana precisam de pessoas que confiram cada transação. Quem quer fazer isso deixa moedas como garantia. Quem faz bem ganha moedas novas, e quem trapaceia pode perder parte das suas.",
        "Você não precisa cuidar de um computador. Pode deixar outra pessoa fazer a conferência com o apoio das suas moedas, e ela fica com uma pequena parte do que você ganha.",
      ],
      [
        "Quanto rende",
        "Alguns por cento ao ano na maioria das redes grandes. A taxa muda o tempo todo, e o pagamento é feito na própria moeda. Se o preço dela cair um terço, algumas moedas a mais não compensam isso.",
      ],
      [
        "O que pode dar errado",
        "Muitas vezes você não consegue suas moedas de volta na hora. Pode levar dias, ou até semanas, e o preço pode cair enquanto você espera.",
        "Se você faz staking por uma empresa ou um app, também confia que ela não vai quebrar nem ser hackeada.",
      ],
      [
        "Uma promessa para desconfiar",
        "Ninguém pode garantir um retorno alto. Um site que oferece 1% ao dia por staking é quase certamente um golpe.",
      ],
      [
        "Como ver no Folioheron",
        "O Folioheron conta o SOL em staking de uma carteira que você segue, e pode anotar o que ele rende por mês. As recompensas podem ser tributadas, então vale a pena ter esse registro.",
      ],
    ],
  },
  "how-to-read-a-price-chart": {
    title: "Como ler um gráfico de preços",
    short:
      "Um gráfico de preços mostra quanto uma moeda custou ao longo do tempo: o passado à esquerda, o agora à direita. Quanto mais alta a linha, mais alto o preço.",
    parts: [
      [
        "Comece pelo tempo",
        "Primeiro veja quanto tempo o gráfico mostra. A mesma moeda pode estar em queda hoje, em alta no mês e em queda no ano. Alterne entre um dia, um mês e um ano antes de decidir o que está vendo.",
      ],
      [
        "Olhe os números ao lado",
        "Um gráfico costuma ser esticado para ocupar o espaço. Uma linha que dispara de baixo até em cima pode ser uma alta de 1% ou de 100%. Só os números dizem qual.",
      ],
      [
        "Porcentagens enganam",
        "Depois de uma queda de 50%, uma moeda precisa subir 100% para voltar aonde estava. $100 viram $50, e $50 precisam dobrar.",
      ],
      [
        "O que ele não pode dizer",
        "Um gráfico mostra o que aconteceu, não o que vem depois. As pessoas veem padrões em linhas desenhadas pelo acaso, e ninguém consegue dizer com segurança, a partir de um gráfico, para onde vai o preço.",
      ],
      [
        "Melhor do que olhar o dia todo",
        "Crie um alerta no Folioheron para o preço que importa para você. Assim você fica sabendo quando ele chegar lá, e pode deixar o gráfico em paz.",
      ],
    ],
  },
  "what-happens-to-my-coins-if-i-die": {
    title: "O que acontece com minhas moedas se eu morrer?",
    short:
      "Suas moedas são dos seus herdeiros, mas ninguém chega a elas sem a chave. Anote agora o que você tem e como chegar lá.",
    parts: [
      [
        "Por que cripto é diferente",
        "Quando alguém morre, a família pode ir ao banco com os documentos certos. Com uma carteira própria, não há banco aonde ir. Quem não tem a frase de recuperação não consegue mover as moedas, não importa o que diga um testamento ou um juiz.",
        "Então é preciso cuidar de duas coisas: que sua família saiba das moedas e que consiga chegar a elas.",
      ],
      [
        "Moedas em uma corretora",
        "A corretora guarda as moedas para você, então sua família pode pedi-las. A maioria quer ver a certidão de óbito e documentos que digam quem herda. Pode levar semanas ou meses, mas funciona, desde que sua família saiba qual é a corretora.",
        "Algumas corretoras deixam você indicar quem deve receber sua conta. Veja nas configurações ou pergunte ao atendimento.",
      ],
      [
        "Moedas na sua própria carteira",
        "Sua família precisa da frase de recuperação, ou do aparelho com o PIN. Escreva a frase em papel ou mande gravá-la em metal, e guarde em um lugar seguro, como um cofre em casa ou no banco.",
        "Não escreva a frase no testamento. Em muitos lugares, outras pessoas podem ler um testamento depois de uma morte. Escreva apenas onde ela está.",
      ],
      [
        "O que anotar",
        "Faça uma lista de cada corretora e carteira, do que há nela e de onde a frase ou o aparelho está guardado. Nunca coloque a própria frase nessa lista. Acrescente alguém de confiança que entenda de cripto e possa ajudar.",
        "O Folioheron prepara uma folha assim para você imprimir, com as moedas que você tem e espaço para o resto.",
      ],
      [
        "Torne oficial",
        "Um testamento diz quem deve receber o quê, e um advogado ou cartório pode dizer o que vale onde você mora. Conte que você tem cripto. Seus herdeiros talvez tenham de pagar imposto sobre isso.",
        "Reveja suas anotações uma vez por ano. Uma lista com uma carteira antiga não ajuda ninguém.",
      ],
      [
        "Para quem fica",
        "Não há pressa: as moedas não somem. Cuidado com quem se oferece para recuperá-las em troca de dinheiro, pois é um golpe bem conhecido. Nunca diga a ninguém a frase de recuperação, e passe primeiro as moedas para uma carteira sua.",
      ],
    ],
  },
};
