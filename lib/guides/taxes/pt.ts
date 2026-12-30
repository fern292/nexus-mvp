import { inParts } from "@/lib/guides/taxes/parts";

const guide = inParts([
  "O que é tributado",
  "Quanto se paga",
  "Como se calcula um ganho",
  "Se você teve prejuízo",
  "Recompensas e staking",
  "Como declarar",
]);

export const pt = {
  "crypto-taxes-in-the-united-states": guide(
    "Como as criptomoedas são tributadas nos Estados Unidos?",
    "Você paga quando vende, troca ou gasta moedas que subiram. Se ficou com elas por mais de um ano, normalmente paga menos.",
    "Vender moedas por dólares, trocar uma moeda por outra e pagar com moedas contam como venda. Comprar com dólares, guardar e mover moedas entre as suas próprias carteiras não contam.",
    "As moedas que você manteve por mais de um ano são tributadas a 0%, 15% ou 20%, conforme a sua renda. As que manteve por um ano ou menos são tributadas como o seu salário. Quem tem renda alta paga mais 3,8%, e muitos estados também tributam os ganhos.",
    "É o que você recebeu menos o que essas moedas custaram, com as taxas. Desde 2025, isso é calculado para cada carteira ou corretora separadamente. As moedas que você comprou primeiro contam como vendidas primeiro, a não ser que você tenha escolhido outras antes da venda.",
    "Os prejuízos são descontados primeiro dos seus ganhos e depois, até $3,000 por ano, da sua outra renda. O que sobra conta nos anos seguintes. No fim de 2026 ainda dava para vender com prejuízo e recomprar a moeda logo em seguida, mas o Congresso preparava uma lei contra isso.",
    "Contam como renda no dia em que você as recebe, pelo valor daquele dia. Esse também é o custo delas quando você vender mais tarde.",
    "Cada venda vai no formulário 8949 e os totais no Schedule D, normalmente até 15 de abril. O formulário 1040 também pergunta a todos se tiveram algo a ver com ativos digitais. As corretoras agora enviam o formulário 1099-DA, então compare os seus números com ele."
  ),
  "crypto-taxes-in-the-united-kingdom": guide(
    "Como as criptomoedas são tributadas no Reino Unido?",
    "Você paga quando vende, troca, gasta ou dá de presente moedas que subiram. As primeiras £3,000 de ganhos no ano são isentas.",
    "Vender moedas por libras, trocar uma moeda por outra, pagar com moedas e dá-las a alguém que não seja seu cônjuge ou parceiro civil. Comprar, guardar e mover moedas entre as suas próprias carteiras não contam.",
    "No ano fiscal 2026/27, as primeiras £3,000 de todos os seus ganhos juntos são isentas. Acima disso você paga 18%, ou 24% sobre a parte que passa da faixa básica do imposto de renda.",
    "As moedas que você vende são casadas com as que comprou no mesmo dia, depois com as que comprou nos 30 dias seguintes, e depois com todas as outras pelo custo médio.",
    "Os prejuízos são descontados dos ganhos do mesmo ano, e o que sobra, dos ganhos de anos seguintes. Você precisa informar o prejuízo à HMRC, e tem até quatro anos depois do fim do ano fiscal para isso.",
    "Normalmente contam como renda no dia em que você as recebe, pelo valor em libras. Quando você vender, só o que ganharam desde então é tributado como ganho.",
    "O ano fiscal termina em 5 de abril. A declaração é feita pela internet até 31 de janeiro seguinte, com uma declaração Self Assessment. Ela é necessária quando você deve imposto. Se você já entrega uma, também é necessária quando vendeu por mais de £50,000 no total."
  ),
  "crypto-taxes-in-canada": guide(
    "Como as criptomoedas são tributadas no Canadá?",
    "Você paga quando vende, troca, gasta ou dá de presente moedas que subiram. Metade do ganho é somada à sua renda.",
    "Vender moedas por dólares, trocar uma moeda por outra, pagar com moedas e dá-las de presente. Comprar, guardar e mover moedas entre as suas próprias carteiras não contam.",
    "Metade do seu ganho é somada à sua renda e tributada à sua alíquota normal. Se você negocia tanto que a autoridade fiscal vê isso como um negócio, conta tudo.",
    "Cada moeda conta com o custo médio de todas as que você tinha, onde quer que estivessem. Comprar mais muda essa média, e vender não.",
    "Metade de um prejuízo é descontada dos seus ganhos, mas não do seu salário. Você pode usá-la nos três anos anteriores ou em qualquer ano seguinte. Um prejuízo não conta de imediato se você comprar a mesma moeda nos 30 dias antes ou depois da venda e ainda a tiver.",
    "Normalmente contam como renda no dia em que você as recebe, pelo valor daquele dia. Esse também é o custo delas quando você vender mais tarde.",
    "Os ganhos vão no Schedule 3 da sua declaração, normalmente até 30 de abril. Se você tem bens no exterior que custaram mais de $100,000 no total, talvez também precise do formulário T1135. Moedas em uma corretora estrangeira podem fazer parte disso."
  ),
  "crypto-taxes-in-germany": guide(
    "Como as criptomoedas são tributadas na Alemanha?",
    "As moedas que você manteve por mais de um ano são isentas. Se vender antes, os ganhos são tributados como o seu salário a partir de € 1.000 no ano.",
    "Vender moedas por euros, trocar uma moeda por outra e pagar com moedas, mas só dentro de um ano depois da compra. Depois disso a venda é isenta, por maior que seja o ganho.",
    "Os ganhos com moedas que você manteve por um ano ou menos são tributados à sua própria alíquota do imposto de renda. Se todas as suas vendas particulares em um ano renderam menos de € 1.000, você não deve nada. A partir de € 1.000, tudo é tributado.",
    "As moedas que você comprou primeiro contam como vendidas primeiro, em cada carteira ou corretora separadamente. O custo médio também é permitido, se você continuar com ele naquela carteira.",
    "Um prejuízo com moedas que você manteve por um ano ou menos só é descontado de ganhos de outras vendas particulares, deste ano ou de outro. Depois de mais de um ano, um prejuízo não conta.",
    "Contam como renda pelo valor do dia em que você as recebe. Se tudo somar menos de € 256 em um ano, é isento. Essas moedas têm então um ano próprio até você poder vendê-las sem imposto.",
    "Ganhos e recompensas vão no formulário chamado Anlage SO, normalmente até 31 de julho do ano seguinte. O Ministério das Finanças propôs tributar as moedas compradas a partir de 2027, não importa por quanto tempo você as mantenha. No fim de dezembro de 2026 isso não era lei, então confira antes de contar com o prazo de um ano."
  ),
  "crypto-taxes-in-australia": guide(
    "Como as criptomoedas são tributadas na Austrália?",
    "Você paga quando vende, troca, gasta ou dá de presente moedas que subiram. Depois de 12 meses, normalmente só metade do ganho conta.",
    "Vender moedas por dólares, trocar uma moeda por outra, pagar com moedas e dá-las de presente. Comprar, guardar e mover moedas entre as suas próprias carteiras não contam.",
    "O seu ganho é somado à sua renda e tributado à sua alíquota normal. Nas moedas que você manteve por pelo menos 12 meses, só metade conta. A partir de 1º de julho de 2027, esse desconto dá lugar a um que acompanha a inflação, com um imposto de pelo menos 30% sobre esses ganhos.",
    "É o que você recebeu menos o que essas moedas custaram, com as taxas. Quando os seus registros mostram quais moedas você vendeu, você pode escolhê-las. Caso contrário, o comum é contar as que comprou primeiro.",
    "Os prejuízos são descontados dos ganhos antes de tirar a metade, e o que sobra conta em qualquer ano seguinte. Eles não são descontados do salário. A autoridade fiscal pode recusar um prejuízo se você logo recomprar a mesma moeda só por causa do imposto.",
    "Contam como renda no dia em que você as recebe, pelo valor daquele dia. Esse também é o custo delas quando você vender mais tarde.",
    "O ano fiscal termina em 30 de junho, e a declaração normalmente deve ser entregue até 31 de outubro. A autoridade fiscal recebe dados das corretoras, então muitas vezes já sabe das suas vendas."
  ),
  "crypto-taxes-in-spain": guide(
    "Como as criptomoedas são tributadas na Espanha?",
    "Você paga de 19% a 30% quando vende, troca ou gasta moedas que subiram. Não importa por quanto tempo ficou com elas.",
    "Vender moedas por euros, trocar uma moeda por outra e pagar com moedas. Comprar, guardar e mover moedas entre as suas próprias carteiras não contam.",
    "O que você ganha em um ano entra na renda da poupança. Ela é tributada a 19% até € 6.000, a 21% até € 50.000, a 23% até € 200.000 e a até 30% acima disso.",
    "As moedas que você comprou primeiro contam como vendidas primeiro. Para isso, todas as suas carteiras e corretoras contam juntas.",
    "Os prejuízos são descontados primeiro dos ganhos do mesmo ano e depois de até um quarto dos seus juros, dividendos e staking. O que sobra conta nos quatro anos seguintes. Se você logo recomprar a mesma moeda, o prejuízo talvez precise esperar.",
    "O staking conta como renda da poupança no ano em que chega. Moedas que você ganhou de graça de outra forma normalmente são tributadas junto com o salário.",
    "Os ganhos vão na declaração anual, o modelo 100, de abril a junho. Se as suas moedas em corretoras estrangeiras valiam mais de € 50.000 no fim do ano, talvez você precise listá-las no modelo 721 até 31 de março."
  ),
  "crypto-taxes-in-france": guide(
    "Como as criptomoedas são tributadas na França?",
    "Você paga quando transforma moedas em dinheiro ou paga com elas. Trocar uma moeda por outra não é tributado.",
    "Vender moedas por euros ou outro dinheiro, e pagar com moedas. Trocar uma moeda por outra não é tributado, mesmo quando a outra é uma moeda de dólar como a USDC.",
    "Os ganhos são tributados a 31,4% desde 2026, ou como a sua outra renda, se você escolher assim. Quando todas as suas vendas de um ano somam € 305 ou menos, você não deve nada.",
    "A França vê todas as suas moedas como uma só. Digamos que as suas moedas custaram € 4.000 no total e valem € 10.000. Se você vender € 1.000, é um décimo, então custou € 400 e o seu ganho é de € 600. O que aquelas moedas em particular custaram não faz diferença.",
    "Um prejuízo só é descontado de ganhos com moedas do mesmo ano. O que sobra se perde.",
    "As recompensas normalmente contam como renda quando chegam. As regras não são claras para todos os tipos, então pergunte à autoridade fiscal.",
    "Cada venda vai no formulário 2086 e o resultado no 2042 C, com a declaração anual na primavera de lá, entre abril e junho. Contas em corretoras estrangeiras vão no formulário 3916-bis, mesmo em um ano em que você não vendeu nada."
  ),
  "crypto-taxes-in-portugal": guide(
    "Como as criptomoedas são tributadas em Portugal?",
    "As moedas que você manteve por 365 dias ou mais normalmente são isentas. Se vender antes, o ganho é tributado a 28%.",
    "Vender moedas por euros, e pagar com moedas, dentro de 365 dias depois da compra. Trocar uma moeda por outra não é tributado naquele momento.",
    "O ganho do ano é tributado a 28%, ou como a sua outra renda, se você escolher assim. Depois de 365 dias é isento, a não ser que a corretora ou o comprador esteja em um país sem acordo fiscal com Portugal.",
    "As moedas que você comprou primeiro contam como vendidas primeiro, em cada carteira ou corretora separadamente. Depois de uma troca, a moeda nova fica com o custo da antiga. Por segurança, conte os 365 dias dela a partir da troca.",
    "Os prejuízos com moedas que você manteve por menos de 365 dias são descontados de ganhos do mesmo ano. O que sobra só conta nos cinco anos seguintes se você escolher ser tributado como na sua outra renda.",
    "O staking pago em moedas normalmente só é tributado quando você vende essas moedas.",
    "As vendas vão na declaração anual, o Modelo 3, de abril a junho. As feitas em menos de 365 dias vão no Anexo G, ou no Anexo J quando a corretora fica no exterior. As posteriores vão no Anexo G1, mesmo que você não pague imposto por elas."
  ),
  "crypto-taxes-in-brazil": guide(
    "Como as criptomoedas são tributadas no Brasil?",
    "Em um mês em que você vende R$ 35.000 ou menos, os ganhos são isentos. Acima disso você paga 15% ou mais, até o fim do mês seguinte.",
    "Vender moedas por reais, trocar uma moeda por outra e pagar com moedas. Comprar, guardar e mover moedas entre as suas próprias carteiras não contam.",
    "Some tudo o que você vendeu no mês, não só o que ganhou. Até R$ 35.000 você não deve nada. Acima disso, todos os ganhos do mês são tributados a 15%, e a até 22,5% quando passam de R$ 5 milhões. Para moedas em uma corretora no exterior são 15% uma vez por ano, sem os R$ 35.000.",
    "Cada moeda conta com o custo médio de todas as que você tinha, em reais. Comprar mais muda essa média, e vender não.",
    "Em uma corretora no Brasil ou na sua própria carteira, um prejuízo não é descontado dos seus ganhos. Em uma corretora no exterior, é.",
    "Ainda não há uma regra clara para todos os tipos. Anote quanto valiam em reais no dia em que você as recebeu e pergunte ao seu contador.",
    "O imposto vence no último dia útil do mês seguinte, com um DARF de código 1897. Antes do fim de abril de 2026 era o 4600. Na declaração anual, liste em Bens e Direitos cada tipo de moeda que custou R$ 5.000 ou mais. Se você negocia mais de R$ 35.000 em um mês sem uma corretora brasileira, também precisa enviar a DeCripto."
  ),
};
