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
};
