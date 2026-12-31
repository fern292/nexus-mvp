import type { GuideTexts } from "@/lib/guides";

export const fr: GuideTexts = {
  "what-is-bitcoin": {
    title: "Qu'est-ce que Bitcoin ?",
    short:
      "Bitcoin est une monnaie numérique qu'aucune banque ni aucun État ne dirige. Chacun peut en envoyer à n'importe qui, n'importe où, par internet.",
    parts: [
      [
        "Comment ça marche",
        "Des milliers d'ordinateurs dans le monde gardent la même liste de qui a envoyé combien à quelle adresse. Toutes les dix minutes environ, une nouvelle page s'ajoute à cette liste. Comme chacun en a une copie, personne ne peut la modifier en cachette.",
        "Bitcoin a commencé en 2009. Son inventeur a utilisé le nom de Satoshi Nakamoto, et personne ne sait avec certitude qui c'est.",
      ],
      [
        "Pourquoi il a un prix",
        "Il n'y aura jamais plus de 21 millions de bitcoins. Le prix est simplement ce sur quoi acheteurs et vendeurs s'accordent à ce moment-là. Il peut donc beaucoup monter ou baisser, parfois en une journée.",
      ],
      [
        "Faut-il en acheter un entier ?",
        "Non. Un bitcoin se divise en 100 millions de parts, appelées satoshis. Vous pouvez en avoir pour quelques dollars.",
      ],
      [
        "Bon à savoir",
        "Un paiement confirmé ne peut pas être annulé. Vérifiez l'adresse avant d'envoyer, et ne mettez que de l'argent que vous pouvez vous permettre de perdre.",
      ],
    ],
  },
  "what-is-a-stablecoin": {
    title: "Qu'est-ce qu'un stablecoin ?",
    short:
      "Un stablecoin est une crypto conçue pour toujours valoir la même chose, en général un dollar américain. Les plus grands sont USDT et USDC.",
    parts: [
      [
        "À quoi ils servent",
        "La plupart des cryptos montent et descendent toute la journée. Un stablecoin permet de garder des dollars dans un portefeuille crypto, de les envoyer à l'étranger en quelques minutes, ou d'attendre entre l'achat et la vente d'autres cryptos.",
      ],
      [
        "Comment ils restent à un dollar",
        "L'entreprise derrière la plupart d'entre eux dit garder un dollar, ou quelque chose d'aussi sûr, pour chaque unité. Les gros clients peuvent en rendre une et recevoir un dollar, ce qui maintient le prix en place.",
        "D'autres utilisent des cryptos différentes comme garantie, ou seulement un ensemble de règles. Ceux qui ne reposent que sur des règles sont les plus risqués.",
      ],
      [
        "Peuvent-ils perdre leur valeur ?",
        "Oui. En mai 2022, un stablecoin appelé TerraUSD est passé d'un dollar à environ dix centimes en une semaine. En mars 2023, USDC est brièvement passé sous 90 centimes, car une partie de son argent se trouvait dans une banque qui a fait faillite. Il s'est rétabli en quelques jours.",
        "Un stablecoin n'est pas un compte en banque. En général, il ne rapporte pas d'intérêts par lui-même, et aucun État ne promet de vous rembourser.",
      ],
      [
        "Comment en surveiller un",
        "Créez une alerte dans Folioheron pour quand son prix passe sous $0.99. Si cela arrive, vous recevez un message.",
      ],
    ],
  },
  "what-is-a-crypto-wallet": {
    title: "Qu'est-ce qu'un portefeuille crypto ?",
    short:
      "Un portefeuille crypto est une application ou un petit appareil qui garde la clé de vos cryptos. Les cryptos elles-mêmes sont sur le réseau, pas dans le portefeuille.",
    parts: [
      [
        "L'adresse et la clé",
        "Un portefeuille a une adresse, un peu comme un numéro de compte. Vous pouvez la donner à qui veut vous envoyer des cryptos.",
        "Il a aussi une clé secrète, en général écrite sous forme de 12 ou 24 mots. Ces mots s'appellent la phrase de récupération. Qui les possède peut tout prendre, alors ne les partagez jamais.",
      ],
      [
        "Quels types existent",
        "Une application comme MetaMask est gratuite et rapide à installer. Un portefeuille matériel est un petit appareil qui garde la clé hors d'internet, ce qui est plus sûr pour de plus grosses sommes.",
        "Les cryptos que vous laissez sur une plateforme comme Coinbase ou Binance, c'est autre chose : la plateforme a la clé, et vous lui faites confiance pour vous rendre vos cryptos quand vous le demandez.",
      ],
      [
        "Si vous perdez votre téléphone",
        "Avec la phrase de récupération, vous pouvez ouvrir le même portefeuille sur un autre appareil. Sans elle, personne ne peut vous aider, pas même le fabricant du portefeuille. Écrivez les mots sur papier et gardez-les en lieu sûr.",
      ],
      [
        "Ce que les autres peuvent voir",
        "Toute personne qui connaît votre adresse peut voir ce qu'elle contient. C'est ainsi que Folioheron peut montrer vos cryptos sans jamais pouvoir les déplacer.",
      ],
    ],
  },
  "what-is-market-cap": {
    title: "Qu'est-ce que la capitalisation ?",
    short:
      "La capitalisation est ce que valent ensemble toutes les unités d'une même crypto : le prix d'une unité, multiplié par leur nombre.",
    parts: [
      [
        "Un exemple",
        "Si une crypto coûte $2 et qu'il en existe 10 millions, sa capitalisation est de 20 millions de dollars.",
      ],
      [
        "Pourquoi le prix seul dit peu de chose",
        "Une crypto à un dixième de centime n'est pas bon marché quand il en existe des centaines de milliards. Pour qu'elle atteigne un dollar, toutes ensemble devraient valoir des centaines de milliards de dollars. La capitalisation le montre d'un coup d'œil.",
      ],
      [
        "Grandes et petites",
        "Les cryptos à forte capitalisation bougent en général moins brusquement. Une petite peut doubler en un jour, et perdre presque tout aussi vite.",
      ],
      [
        "Ce qu'elle ne dit pas",
        "Ce n'est pas l'argent qui a été investi, et tout le monde ne pourrait pas vendre à ce prix. Regardez aussi le volume, c'est-à-dire ce qui s'est échangé en une journée. Avec peu de volume, il peut être difficile de vendre.",
      ],
    ],
  },
  "what-are-network-fees": {
    title: "Que sont les frais de réseau ?",
    short:
      "Les frais de réseau sont ce que vous payez aux ordinateurs qui font tourner un réseau pour traiter votre transaction. On les appelle souvent gas.",
    parts: [
      [
        "Qui les reçoit",
        "Ni votre portefeuille, ni Folioheron. Ils vont à ceux qui font tourner le réseau, et sur certains réseaux une partie est détruite.",
      ],
      [
        "Pourquoi ils changent",
        "Il n'y a de la place que pour un certain nombre de transactions à la fois. Quand beaucoup de gens veulent envoyer quelque chose, ils proposent plus pour passer en premier, et les frais montent. Sur la plupart des réseaux, les frais ne dépendent pas du montant envoyé.",
      ],
      [
        "Comment payer moins",
        "Attendez un moment plus calme, comme le week-end. Ou utilisez un réseau moins cher, comme Base, Arbitrum ou Solana, où une transaction coûte souvent quelques centimes ou moins.",
        "Vérifiez toujours que la personne ou la plateforme à qui vous envoyez accepte ce même réseau. Des cryptos envoyées par le mauvais réseau peuvent être perdues.",
      ],
      [
        "Gardez un peu de la bonne crypto",
        "Chaque réseau demande ses frais dans sa propre crypto : ETH sur Ethereum et Base, SOL sur Solana. Si vous n'en avez pas, vous ne pouvez pas non plus envoyer vos autres cryptos.",
      ],
    ],
  },
  "how-to-spot-a-crypto-scam": {
    title: "Comment repérer une arnaque crypto",
    short:
      "La plupart des arnaques crypto utilisent les mêmes ruses. Si quelqu'un vous presse, vous promet un gain sûr ou vous demande votre phrase de récupération, arrêtez.",
    parts: [
      [
        "Personne de sérieux ne demande cela",
        "Votre phrase de récupération ou votre clé secrète. Aucune entreprise, aucun portefeuille ni aucun assistant n'en a besoin, et Folioheron ne vous la demandera jamais.",
      ],
      [
        "Les ruses courantes",
        "Une célébrité semble promettre de vous renvoyer le double de ce que vous envoyez. La vidéo ou le compte est faux.",
        "Une nouvelle amitié ou un amour en ligne vous montre comment gagner avec les cryptos, sur un site que vous ne connaissez pas. Les gains à l'écran ne sont pas réels, et vous ne pouvez pas retirer votre argent.",
        "Des cryptos que vous n'avez jamais achetées apparaissent dans votre portefeuille, avec l'adresse d'un site pour toucher un prix. N'y touchez pas.",
        "On vous appelle pour dire que votre compte est en danger et que vous devez déplacer vos cryptos vers un portefeuille sûr. Raccrochez.",
      ],
      [
        "Avant d'acheter une crypto inconnue",
        "Cherchez-la par l'adresse de son contrat et non par son nom, car n'importe qui peut copier un nom. Sur la page d'une crypto, Folioheron signale les signes d'alerte qu'il trouve, comme une crypto qui s'achète mais ne se vend pas.",
      ],
      [
        "Si cela vous est arrivé",
        "Déplacez ce qui reste vers un nouveau portefeuille, avec une nouvelle phrase de récupération. Signalez-le à la police et à votre plateforme. Ne payez personne qui prétend pouvoir récupérer vos cryptos : c'est en général l'arnaque suivante.",
      ],
    ],
  },
  "how-crypto-taxes-work": {
    title: "Comment fonctionnent les impôts sur les cryptos ?",
    short:
      "Dans la plupart des pays, vous payez un impôt quand vous vendez une crypto plus cher qu'elle ne vous a coûté. La garder n'est en général pas imposé.",
    parts: [
      [
        "Ce qui compte en général",
        "Vendre une crypto contre de l'argent. Dans beaucoup de pays, l'échanger contre une autre ou payer avec compte aussi, même si aucun argent n'est arrivé sur votre compte en banque.",
        "Déplacer des cryptos entre deux portefeuilles à vous ne compte en général pas. Les frais de réseau payés pour cela peuvent compter.",
      ],
      [
        "Comment se calcule un gain",
        "C'est ce que vous avez reçu, moins ce que ces cryptos vous ont coûté, frais compris. Si vous avez acheté pour $400 et vendu pour $1,000, votre gain est de $600. Si vous avez vendu moins cher que vous n'aviez payé, c'est une perte, et dans beaucoup de pays elle réduit l'impôt sur vos gains.",
      ],
      [
        "Quand vous avez acheté plusieurs fois",
        "Il faut alors une règle pour savoir lesquelles vous avez vendues. Aux États-Unis, ce sont souvent les premières achetées, et celles gardées plus d'un an sont en général moins imposées. D'autres pays, comme le Royaume-Uni, utilisent un coût moyen.",
      ],
      [
        "Les cryptos reçues gratuitement",
        "Les récompenses de staking, et certains cadeaux de nouvelles cryptos, comptent souvent comme un revenu le jour où vous les recevez, à leur valeur de ce jour-là.",
      ],
      [
        "Gardez une trace dès le début",
        "Notez le jour, la quantité et le prix de tout ce que vous achetez et vendez. Folioheron peut tenir cette liste, calculer vos gains par année et vous donner un fichier pour la personne qui s'occupe de vos impôts.",
        "Les règles varient selon les pays et changent souvent. Demandez au service des impôts ou à un conseiller ce qui vaut pour vous.",
      ],
    ],
  },
  "what-is-staking": {
    title: "Qu'est-ce que le staking ?",
    short:
      "Faire du staking, c'est bloquer des cryptos pour aider leur réseau à fonctionner. En échange, vous en recevez de nouvelles, un peu comme des intérêts, mais non sans risque.",
    parts: [
      [
        "Comment ça marche",
        "Des réseaux comme Ethereum et Solana ont besoin de gens qui vérifient chaque transaction. Pour cela, il faut déposer des cryptos en garantie. Ceux qui le font bien en gagnent de nouvelles, et ceux qui trichent peuvent perdre une partie des leurs.",
        "Vous n'avez pas à faire tourner un ordinateur vous-même. Quelqu'un d'autre peut faire les vérifications en s'appuyant sur vos cryptos, et il garde une petite part de ce que vous gagnez.",
      ],
      [
        "Ce que ça rapporte",
        "Quelques pour cent par an sur la plupart des grands réseaux. Le taux change tout le temps, et vous êtes payé dans la crypto elle-même. Si son prix baisse d'un tiers, quelques unités de plus ne compensent pas.",
      ],
      [
        "Ce qui peut mal tourner",
        "Souvent, vous ne pouvez pas récupérer vos cryptos tout de suite. Cela peut prendre des jours, voire des semaines, et le prix peut baisser pendant ce temps.",
        "Si vous passez par une entreprise ou une application, vous comptez aussi sur elle pour ne pas faire faillite ni être piratée.",
      ],
      [
        "Une promesse dont il faut se méfier",
        "Personne ne peut garantir un rendement élevé. Un site qui propose 1 % par jour pour du staking est presque certainement une arnaque.",
      ],
      [
        "Le voir dans Folioheron",
        "Folioheron compte les SOL en staking d'un portefeuille que vous suivez, et peut noter ce qu'ils rapportent chaque mois. Les récompenses peuvent être imposées, cette trace est donc utile.",
      ],
    ],
  },
  "how-to-read-a-price-chart": {
    title: "Comment lire un graphique de prix",
    short:
      "Un graphique de prix montre ce qu'une crypto a coûté au fil du temps : le passé à gauche, maintenant à droite. Plus la ligne est haute, plus le prix est élevé.",
    parts: [
      [
        "Commencez par la durée",
        "Regardez d'abord quelle durée le graphique montre. La même crypto peut baisser aujourd'hui, monter ce mois-ci et baisser sur l'année. Passez d'un jour à un mois puis à un an avant de décider ce que vous voyez.",
      ],
      [
        "Regardez les chiffres sur le côté",
        "Un graphique est souvent étiré pour remplir l'espace. Une ligne qui file de bas en haut peut être une hausse de 1 %, ou de 100 %. Seuls les chiffres le disent.",
      ],
      [
        "Les pourcentages sont trompeurs",
        "Après une baisse de 50 %, une crypto doit monter de 100 % pour revenir où elle était. $100 deviennent $50, et $50 doivent doubler.",
      ],
      [
        "Ce qu'il ne peut pas vous dire",
        "Un graphique montre ce qui s'est passé, pas ce qui vient ensuite. On voit des motifs dans des lignes dessinées par le hasard, et personne ne peut dire de façon fiable, à partir d'un graphique, où va le prix.",
      ],
      [
        "Mieux que de le regarder toute la journée",
        "Créez une alerte dans Folioheron pour le prix qui compte pour vous. Vous serez prévenu quand il sera atteint, et vous pourrez laisser le graphique tranquille.",
      ],
    ],
  },
  "what-happens-to-my-coins-if-i-die": {
    title: "Que deviennent mes cryptos si je meurs ?",
    short:
      "Vos cryptos reviennent à vos héritiers, mais personne n'y accède sans la clé. Notez dès maintenant ce que vous avez et comment y accéder.",
    parts: [
      [
        "Pourquoi les cryptos sont différentes",
        "Quand quelqu'un meurt, sa famille peut aller à la banque avec les bons papiers. Avec un portefeuille à vous, il n'y a pas de banque où aller. Sans la phrase de récupération, personne ne peut déplacer les cryptos, quoi que dise un testament ou un juge.",
        "Il y a donc deux choses à prévoir : que votre famille sache que vous avez des cryptos, et qu'elle puisse y accéder.",
      ],
      [
        "Des cryptos sur une plateforme",
        "Une plateforme garde les cryptos pour vous, votre famille peut donc les demander. La plupart veulent voir un acte de décès et des papiers qui disent qui hérite. Cela peut prendre des semaines ou des mois, mais cela marche, à condition que votre famille sache de quelle plateforme il s'agit.",
        "Certaines plateformes vous laissent désigner la personne qui recevra votre compte. Regardez dans les réglages, ou demandez à leur service d'aide.",
      ],
      [
        "Des cryptos dans votre propre portefeuille",
        "Votre famille a besoin de la phrase de récupération, ou de l'appareil avec son code PIN. Écrivez la phrase sur papier ou faites-la graver dans du métal, et gardez-la en lieu sûr, par exemple dans un coffre chez vous ou à la banque.",
        "N'écrivez pas la phrase dans votre testament. Dans beaucoup d'endroits, d'autres personnes peuvent le lire après un décès. Écrivez seulement où elle se trouve.",
      ],
      [
        "Ce qu'il faut noter",
        "Faites la liste de chaque plateforme et de chaque portefeuille, de ce qu'il contient et de l'endroit où se trouve la phrase ou l'appareil. Ne mettez jamais la phrase elle-même sur cette liste. Ajoutez une personne de confiance qui connaît les cryptos et peut aider.",
        "Folioheron vous prépare une telle fiche à imprimer, avec les cryptos que vous avez et de la place pour le reste.",
      ],
      [
        "Rendez-le officiel",
        "Un testament dit qui doit recevoir quoi, et un avocat ou un notaire peut vous dire ce qui est valable là où vous vivez. Dites-lui que vous avez des cryptos. Vos héritiers devront peut-être payer un impôt dessus.",
        "Relisez vos notes une fois par an. Une liste avec un ancien portefeuille n'aide personne.",
      ],
      [
        "Pour ceux qui restent",
        "Rien ne presse : les cryptos ne disparaissent pas. Méfiez-vous de ceux qui proposent de les récupérer contre de l'argent, c'est une arnaque bien connue. Ne donnez jamais la phrase de récupération à personne, et transférez d'abord les cryptos vers un portefeuille à vous.",
      ],
    ],
  },
};
