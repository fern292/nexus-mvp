import { inParts } from "@/lib/guides/taxes/parts";

const guide = inParts([
  "Ce qui est imposé",
  "Combien",
  "Comment se calcule un gain",
  "Si vous avez perdu de l'argent",
  "Récompenses et staking",
  "Comment le déclarer",
]);

export const fr = {
  "crypto-taxes-in-the-united-states": guide(
    "Comment les cryptos sont-elles imposées aux États-Unis ?",
    "Vous payez quand vous vendez, échangez ou dépensez des cryptos qui ont pris de la valeur. Gardées plus d'un an, elles sont en général moins imposées.",
    "Vendre des cryptos contre des dollars, en échanger une contre une autre et payer avec comptent comme une vente. Acheter avec des dollars, garder et déplacer des cryptos entre vos propres portefeuilles ne comptent pas.",
    "Les cryptos gardées plus d'un an sont imposées à 0 %, 15 % ou 20 %, selon vos revenus. Celles gardées un an ou moins sont imposées comme votre salaire. Les hauts revenus paient 3,8 % de plus, et beaucoup d'États imposent aussi les gains.",
    "C'est ce que vous avez reçu, moins ce que ces cryptos vous ont coûté, frais compris. Depuis 2025, cela se calcule séparément pour chaque portefeuille ou plateforme. Les premières achetées comptent comme les premières vendues, sauf si vous en avez choisi d'autres avant la vente.",
    "Les pertes se déduisent d'abord de vos gains, puis de vos autres revenus jusqu'à $3,000 par an. Le reste compte les années suivantes. Fin 2026, on pouvait encore vendre à perte et racheter aussitôt la crypto, mais le Congrès préparait une loi contre cela.",
    "Elles comptent comme un revenu le jour où vous les recevez, à leur valeur de ce jour-là. C'est aussi ce qu'elles vous ont coûté quand vous les vendez plus tard.",
    "Chaque vente va sur le formulaire 8949 et les totaux sur le Schedule D, en général avant le 15 avril. Le formulaire 1040 demande aussi à chacun s'il a eu affaire à des actifs numériques. Les plateformes envoient maintenant le formulaire 1099-DA : comparez vos chiffres avec lui."
  ),
  "crypto-taxes-in-the-united-kingdom": guide(
    "Comment les cryptos sont-elles imposées au Royaume-Uni ?",
    "Vous payez quand vous vendez, échangez, dépensez ou donnez des cryptos qui ont pris de la valeur. Les premières £3,000 de gains de l'année sont exonérées.",
    "Vendre des cryptos contre des livres, en échanger une contre une autre, payer avec, et en donner à quelqu'un d'autre que votre conjoint ou partenaire civil. Acheter, garder et déplacer des cryptos entre vos propres portefeuilles ne comptent pas.",
    "Pour l'année fiscale 2026/27, les premières £3,000 de tous vos gains réunis sont exonérées. Au-delà, vous payez 18 %, ou 24 % sur la part qui dépasse la tranche de base de l'impôt sur le revenu.",
    "Les cryptos vendues sont rapprochées de celles achetées le même jour, puis de celles achetées dans les 30 jours qui suivent, puis de toutes les autres à leur coût moyen.",
    "Les pertes se déduisent des gains de la même année, et le reste de ceux des années suivantes. Vous devez déclarer la perte à HMRC, et vous avez pour cela jusqu'à quatre ans après la fin de l'année fiscale.",
    "Elles comptent en général comme un revenu le jour où vous les recevez, à leur valeur en livres. Quand vous les vendez plus tard, seul ce qu'elles ont gagné depuis est imposé comme un gain.",
    "L'année fiscale se termine le 5 avril. La déclaration, appelée Self Assessment, se fait en ligne avant le 31 janvier suivant. Il en faut une quand vous devez de l'impôt. Si vous en remplissez déjà une, il faut aussi y indiquer vos ventes quand elles dépassent £50,000 au total."
  ),
  "crypto-taxes-in-canada": guide(
    "Comment les cryptos sont-elles imposées au Canada ?",
    "Vous payez quand vous vendez, échangez, dépensez ou donnez des cryptos qui ont pris de la valeur. La moitié du gain s'ajoute à vos revenus.",
    "Vendre des cryptos contre des dollars, en échanger une contre une autre, payer avec et en donner. Acheter, garder et déplacer des cryptos entre vos propres portefeuilles ne comptent pas.",
    "La moitié de votre gain s'ajoute à vos revenus et est imposée à votre taux habituel. Si vous en négociez tant que le fisc y voit une entreprise, tout compte.",
    "Chaque crypto compte au coût moyen de toutes celles que vous aviez, où qu'elles soient. En acheter d'autres change cette moyenne, en vendre non.",
    "La moitié d'une perte se déduit de vos gains, mais pas de votre salaire. Vous pouvez l'utiliser pour les trois années précédentes ou toute année suivante. Une perte ne compte pas tout de suite si vous achetez la même crypto dans les 30 jours avant ou après la vente et que vous l'avez encore.",
    "Elles comptent en général comme un revenu le jour où vous les recevez, à leur valeur de ce jour-là. C'est aussi ce qu'elles vous ont coûté quand vous les vendez plus tard.",
    "Les gains vont à l'annexe 3 de votre déclaration, en général avant le 30 avril. Si vous avez à l'étranger des biens qui ont coûté plus de 100 000 $ au total, il vous faut peut-être aussi le formulaire T1135. Des cryptos sur une plateforme étrangère peuvent en faire partie."
  ),
  "crypto-taxes-in-germany": guide(
    "Comment les cryptos sont-elles imposées en Allemagne ?",
    "Les cryptos gardées plus d'un an ne sont pas imposées. Vendues plus tôt, elles le sont comme votre salaire dès 1 000 € de gains dans l'année.",
    "Vendre des cryptos contre des euros, en échanger une contre une autre et payer avec, mais seulement dans l'année qui suit l'achat. Ensuite, la vente n'est pas imposée, quel que soit le gain.",
    "Les gains sur les cryptos gardées un an ou moins sont imposés à votre propre taux d'impôt sur le revenu. Si toutes vos ventes privées d'une année ont rapporté moins de 1 000 €, vous ne devez rien. À partir de 1 000 €, tout est imposé.",
    "Les premières cryptos achetées comptent comme les premières vendues, séparément pour chaque portefeuille ou plateforme. Le coût moyen est permis aussi, si vous vous y tenez pour ce portefeuille.",
    "Une perte sur des cryptos gardées un an ou moins ne se déduit que des gains d'autres ventes privées, de cette année ou d'une autre. Après plus d'un an, une perte ne compte pas du tout.",
    "Elles comptent comme un revenu, à leur valeur du jour où vous les recevez. Si le tout reste sous 256 € dans l'année, rien n'est imposé. Ces cryptos ont ensuite leur propre délai d'un an avant de pouvoir être vendues sans impôt.",
    "Les gains et les récompenses vont sur le formulaire appelé Anlage SO, en général avant le 31 juillet de l'année suivante. Le ministère des Finances a proposé d'imposer les cryptos achetées à partir de 2027, quelle que soit la durée de détention. Fin décembre 2026, ce n'était pas une loi : vérifiez-le avant de compter sur le délai d'un an."
  ),
  "crypto-taxes-in-australia": guide(
    "Comment les cryptos sont-elles imposées en Australie ?",
    "Vous payez quand vous vendez, échangez, dépensez ou donnez des cryptos qui ont pris de la valeur. Après 12 mois, seule la moitié du gain compte en général.",
    "Vendre des cryptos contre des dollars, en échanger une contre une autre, payer avec et en donner. Acheter, garder et déplacer des cryptos entre vos propres portefeuilles ne comptent pas.",
    "Votre gain s'ajoute à vos revenus et est imposé à votre taux habituel. Pour les cryptos gardées au moins 12 mois, seule la moitié compte. À partir du 1er juillet 2027, cette réduction est remplacée par une autre qui suit l'inflation, avec un impôt d'au moins 30 % sur ces gains.",
    "C'est ce que vous avez reçu, moins ce que ces cryptos vous ont coûté, frais compris. Quand vos relevés montrent lesquelles vous avez vendues, vous pouvez les choisir. Sinon, on compte en général les premières achetées.",
    "Les pertes se déduisent des gains avant d'en prendre la moitié, et le reste compte toute année suivante. Elles ne se déduisent pas de votre salaire. Le fisc peut refuser une perte si vous rachetez vite la même crypto uniquement pour l'impôt.",
    "Elles comptent comme un revenu le jour où vous les recevez, à leur valeur de ce jour-là. C'est aussi ce qu'elles vous ont coûté quand vous les vendez plus tard.",
    "L'année fiscale se termine le 30 juin, et la déclaration est en général à rendre avant le 31 octobre. Le fisc reçoit des données des plateformes, il connaît donc souvent déjà vos ventes."
  ),
  "crypto-taxes-in-spain": guide(
    "Comment les cryptos sont-elles imposées en Espagne ?",
    "Vous payez de 19 % à 30 % quand vous vendez, échangez ou dépensez des cryptos qui ont pris de la valeur. La durée de détention ne compte pas.",
    "Vendre des cryptos contre des euros, en échanger une contre une autre et payer avec. Acheter, garder et déplacer des cryptos entre vos propres portefeuilles ne comptent pas.",
    "Ce que vous gagnez dans l'année rejoint vos revenus de l'épargne. Ils sont imposés à 19 % jusqu'à 6 000 €, à 21 % jusqu'à 50 000 €, à 23 % jusqu'à 200 000 € et jusqu'à 30 % au-delà.",
    "Les premières cryptos achetées comptent comme les premières vendues. Pour cela, tous vos portefeuilles et plateformes comptent ensemble.",
    "Les pertes se déduisent d'abord des gains de la même année, puis d'un quart au plus de vos intérêts, dividendes et staking. Le reste compte les quatre années suivantes. Si vous rachetez vite la même crypto, la perte devra peut-être attendre.",
    "Le staking compte comme un revenu de l'épargne l'année où il arrive. Les cryptos reçues gratuitement d'une autre façon sont en général imposées avec votre salaire.",
    "Les gains vont dans la déclaration annuelle, le formulaire 100, d'avril à juin. Si vos cryptos sur des plateformes étrangères valaient plus de 50 000 € à la fin de l'année, vous devrez peut-être les indiquer sur le formulaire 721 avant le 31 mars."
  ),
  "crypto-taxes-in-france": guide(
    "Comment les cryptos sont-elles imposées en France ?",
    "Vous payez quand vous transformez des cryptos en argent ou payez avec. En échanger une contre une autre n'est pas imposé.",
    "Vendre des cryptos contre des euros ou une autre monnaie, et payer avec. En échanger une contre une autre n'est pas imposé, même si l'autre est une crypto en dollars comme l'USDC.",
    "Les gains sont imposés à 31,4 % depuis 2026, ou comme vos autres revenus si vous le choisissez. Quand toutes vos ventes d'une année rapportent ensemble 305 € ou moins, vous ne devez rien.",
    "La France considère toutes vos cryptos comme un tout. Disons qu'elles vous ont coûté 4 000 € au total et en valent 10 000 €. Si vous en vendez pour 1 000 €, c'est un dixième : cela vous a coûté 400 € et votre gain est de 600 €. Ce que ces cryptos-là vous ont coûté en particulier ne change rien.",
    "Une perte ne se déduit que des gains sur des cryptos de la même année. Le reste est perdu.",
    "Les récompenses comptent en général comme un revenu quand elles arrivent. Les règles ne sont pas claires pour toutes, demandez donc à votre service des impôts.",
    "Chaque vente va sur le formulaire 2086 et le résultat sur le 2042 C, avec votre déclaration annuelle au printemps. Les comptes sur des plateformes étrangères vont sur le formulaire 3916-bis, même une année où vous n'avez rien vendu."
  ),
  "crypto-taxes-in-portugal": guide(
    "Comment les cryptos sont-elles imposées au Portugal ?",
    "Les cryptos gardées 365 jours ou plus ne sont en général pas imposées. Vendues plus tôt, le gain est imposé à 28 %.",
    "Vendre des cryptos contre des euros, et payer avec, dans les 365 jours qui suivent l'achat. En échanger une contre une autre n'est pas imposé à ce moment-là.",
    "Le gain de l'année est imposé à 28 %, ou comme vos autres revenus si vous le choisissez. Après 365 jours il ne l'est pas, sauf si la plateforme ou l'acheteur se trouve dans un pays sans accord fiscal avec le Portugal.",
    "Les premières cryptos achetées comptent comme les premières vendues, séparément pour chaque portefeuille ou plateforme. Après un échange, la nouvelle crypto reprend ce que l'ancienne vous a coûté. Par prudence, comptez ses 365 jours à partir de l'échange.",
    "Les pertes sur des cryptos gardées moins de 365 jours se déduisent des gains de la même année. Le reste ne compte les cinq années suivantes que si vous choisissez d'être imposé comme pour vos autres revenus.",
    "Le staking payé en cryptos n'est en général imposé que quand vous vendez ces cryptos.",
    "Les ventes vont dans la déclaration annuelle, le Modelo 3, d'avril à juin. Celles faites dans les 365 jours vont dans l'Anexo G, ou dans l'Anexo J quand la plateforme est à l'étranger. Les suivantes vont dans l'Anexo G1, même si vous ne payez rien."
  ),
  "crypto-taxes-in-brazil": guide(
    "Comment les cryptos sont-elles imposées au Brésil ?",
    "Un mois où vous vendez pour 35 000 R$ ou moins, les gains sont exonérés. Au-delà, vous payez 15 % ou plus, avant la fin du mois suivant.",
    "Vendre des cryptos contre des reais, en échanger une contre une autre et payer avec. Acheter, garder et déplacer des cryptos entre vos propres portefeuilles ne comptent pas.",
    "Additionnez tout ce que vous avez vendu dans le mois, pas seulement ce que vous avez gagné. Jusqu'à 35 000 R$, vous ne devez rien. Au-delà, tous les gains du mois sont imposés à 15 %, et jusqu'à 22,5 % quand ils dépassent 5 millions de R$. Sur une plateforme à l'étranger, c'est 15 % une fois par an, sans les 35 000 R$.",
    "Chaque crypto compte au coût moyen de toutes celles que vous aviez, en reais. En acheter d'autres change cette moyenne, en vendre non.",
    "Sur une plateforme au Brésil ou dans votre propre portefeuille, une perte ne se déduit pas de vos gains. Sur une plateforme à l'étranger, si.",
    "Il n'y a pas encore de règle claire pour toutes. Notez ce qu'elles valaient en reais le jour où vous les avez reçues, et demandez à votre comptable.",
    "L'impôt est dû au plus tard le dernier jour ouvré du mois suivant, avec un DARF sous le code 1897. Avant la fin d'avril 2026, c'était le 4600. Dans la déclaration annuelle, indiquez chaque sorte de crypto qui vous a coûté 5 000 R$ ou plus. Si vous négociez plus de 35 000 R$ dans un mois sans plateforme brésilienne, vous devez aussi envoyer le formulaire DeCripto."
  ),
};
