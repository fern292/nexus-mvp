import type { Words } from "@/lib/language";

/**
 * Folioheron in French, by the English text it stands for. {0} is filled in, and <0> is around a link.
 * The tests say which texts are missing here.
 */
export const fr: Words = {
  Alerts: "Alertes",
  Watching: "Surveillance",
  "· Now at {0}": "· Maintenant à {0}",
  "· Last fired {0}": "· Dernier signal {0}",
  "Watch: {0}": "Surveiller : {0}",
  "Delete: {0}": "Supprimer : {0}",
  Delete: "Supprimer",
  Notifications: "Notifications",
  "{0} new": "Nouvelles : {0}",
  "Mark all read": "Tout marquer comme lu",
  "When an alert fires, it shows up here.": "Quand une alerte se déclenche, elle apparaît ici.",
  "Delete notification: {0}": "Supprimer la notification : {0}",
  "There are no price alerts to check.": "Il n'y a aucune alerte de prix à vérifier.",
  "Checked {0}. Nothing new fired.": "Vérifiées : {0}. Rien de nouveau.",
  "Checked {0}. {1} fired.": "Vérifiées : {0}. Déclenchées : {1}.",
  "{0} had no price to go by.": "Sans prix pour comparer : {0}.",
  "Hear about it when something moves": "Soyez au courant quand quelque chose bouge",
  "Checking...": "Vérification...",
  "Check now": "Vérifier maintenant",
  "New alert": "Nouvelle alerte",
  "No alerts yet": "Pas encore d'alertes",
  "Pick a token and a price, and Folioheron keeps watch for you.":
    "Choisissez une crypto et un prix, et Folioheron la surveille pour vous.",
  "Confirm that everything should be deleted": "Confirmez que tout doit être supprimé",
  "Prices couldn't be read just now. Try again in a minute.":
    "Impossible de lire les prix pour l'instant. Réessayez dans une minute.",
  "Alert not found": "Alerte introuvable",
  "Pick a token": "Choisissez une crypto",
  "You can have up to {0} alerts": "Vous pouvez avoir jusqu'à {0} alertes",
  "Wallet not found": "Portefeuille introuvable",
  "That took too long to read every wallet. Sync again for the rest.":
    "Lire tous les portefeuilles a pris trop de temps. Synchronisez encore pour le reste.",
  "Too many tries. Wait a minute.": "Trop d'essais. Attendez une minute.",
  "Sign-in isn't available right now": "La connexion n'est pas disponible pour l'instant",
  "That's a lot of downloads. Wait a minute.":
    "Cela fait beaucoup de téléchargements. Attendez une minute.",
  "That's a lot of backups. Wait ten minutes.":
    "Cela fait beaucoup de sauvegardes. Attendez dix minutes.",
  "Only a demo wallet can do this": "Seul un portefeuille de démonstration peut faire cela",
  "That's a lot of coins. Wait a minute.": "Cela fait beaucoup de cryptos. Attendez une minute.",
  "That's a lot of connections. Wait a minute.":
    "Cela fait beaucoup de connexions. Attendez une minute.",
  "The price history can't be read just now. Try again in a minute.":
    "Impossible de lire l'historique des prix pour l'instant. Réessayez dans une minute.",
  "Pick a coin": "Choisissez une crypto",
  "Nothing to mark as read": "Rien à marquer comme lu",
  "Token not found": "Crypto introuvable",
  "Say what went wrong": "Dites ce qui n'a pas marché",
  "That's a lot of tries. Wait a minute.": "Cela fait beaucoup d'essais. Attendez une minute.",
  "That's a lot of summaries. Wait a minute.":
    "Cela fait beaucoup de résumés. Attendez une minute.",
  "Last week's prices can't be read just now. Try again in a minute.":
    "Impossible de lire les prix de la semaine dernière pour l'instant. Réessayez dans une minute.",
  "Add some coins first, so there is something to tell":
    "Ajoutez d'abord des cryptos, pour qu'il y ait quelque chose à raconter",
  "Say whether it should be on": "Dites si cela doit être activé",
  "That's a lot of searching. Wait a minute.":
    "Cela fait beaucoup de recherches. Attendez une minute.",
  "Ethereum couldn't be reached to look that address up. Try again.":
    "Impossible de joindre Ethereum pour chercher cette adresse. Réessayez.",
  "Folioheron can't read past transactions here yet":
    "Folioheron ne peut pas encore lire les transactions passées ici",
  "That's a lot of reading. Wait a minute.": "Cela fait beaucoup de lectures. Attendez une minute.",
  "The wallet's past can't be read just now. Try again in a minute.":
    "Impossible de lire le passé du portefeuille pour l'instant. Réessayez dans une minute.",
  "That's a lot of wallets. Wait a minute.":
    "Cela fait beaucoup de portefeuilles. Attendez une minute.",
  "That name couldn't be looked up. Try the 0x address.":
    "Impossible de trouver ce nom. Essayez l'adresse 0x.",
  "Enter an Ethereum address (0x...) or an ENS name":
    "Saisissez une adresse Ethereum (0x...) ou un nom ENS",
  Dashboard: "Tableau de bord",
  Arrived: "Arrivée",
  "Balance changed": "Solde modifié",
  "No longer held": "N'est plus là",
  "Added by hand": "Ajoutée à la main",
  "Amount changed": "Quantité modifiée",
  "Taken out": "Retirée",
  "Changes to your balances will show up here.": "Les changements de vos soldes apparaîtront ici.",
  Holdings: "Ce que vous avez",
  "All {0}": "Tout : {0}",
  Open: "Ouvrir",
  "By token": "Par crypto",
  "By wallet": "Par portefeuille",
  "Where it is": "Où elles sont",
  "Recent activity": "Activité récente",
  Feedback: "Avis",
  Help: "Aide",
  "Coin or token": "Crypto ou jeton",
  "Digital money, such as Bitcoin or Ethereum. Its price changes all day, like the price of a stock.":
    "De l'argent numérique, comme Bitcoin ou Ethereum. Son prix change toute la journée, comme celui d'une action en bourse.",
  Wallet: "Portefeuille",
  "An app that keeps your coins, a bit like a bank account. Only you hold the key to it. MetaMask is a well-known one.":
    "Une application qui garde vos cryptos, un peu comme un compte en banque. Vous seul en avez la clé. MetaMask est un portefeuille connu.",
  "Wallet address": "Adresse de portefeuille",
  "The long code that starts with 0x. It's like an account number: others can use it to send you coins or see what you have, but not to take anything.":
    "Le long code qui commence par 0x. C'est comme un numéro de compte : les autres peuvent s'en servir pour vous envoyer des cryptos ou voir ce que vous avez, mais pas pour prendre quoi que ce soit.",
  Connect: "Connecter",
  "Letting Folioheron know which wallet is yours, so it can show what's in it.":
    "Dire à Folioheron quel portefeuille est le vôtre, pour qu'il montre ce qu'il contient.",
  Sign: "Signer",
  "Pressing a button in your wallet to prove it's yours. Folioheron uses this in place of a password. It's free and moves no money.":
    "Appuyer sur un bouton dans votre portefeuille pour prouver qu'il est à vous. Folioheron s'en sert à la place d'un mot de passe. C'est gratuit et cela ne déplace pas d'argent.",
  Portfolio: "Portfolio",
  "Your list of coins, with what they're worth together.":
    "La liste de vos cryptos, avec ce qu'elles valent ensemble.",
  Sync: "Synchroniser",
  "Folioheron looks in your wallet again and updates your list.":
    "Folioheron regarde à nouveau dans votre portefeuille et met votre liste à jour.",
  Alert: "Alerte",
  "A message from Folioheron when a coin reaches a price you chose.":
    "Un message de Folioheron quand une crypto atteint un prix que vous avez choisi.",
  "Get a wallet, if you don't have one": "Prenez un portefeuille, si vous n'en avez pas",
  "MetaMask is free. Get it from <0>metamask.io</0>, and follow the steps it shows you.":
    "MetaMask est gratuit. Prenez-le sur <0>metamask.io</0>, et suivez les étapes indiquées.",
  "Write down your recovery phrase": "Notez votre phrase de récupération",
  "MetaMask gives you a list of secret words. Write them on paper and keep them somewhere safe. Anyone who has them can take your coins.":
    "MetaMask vous donne une liste de mots secrets. Écrivez-les sur papier et gardez-les en lieu sûr. Toute personne qui les a peut prendre vos cryptos.",
  "Your wallet opens and asks you to sign in. The message says “Sign in to Folioheron. This is free and moves no funds.”":
    "Votre portefeuille s'ouvre et vous demande de vous connecter. Le message, en anglais, dit : « Sign in to Folioheron. This is free and moves no funds. » Cela veut dire que c'est gratuit et ne déplace pas d'argent.",
  "See your coins": "Voyez vos cryptos",
  "Folioheron reads what's in your wallet and shows what it's worth. Coins you keep somewhere else, such as Coinbase, can be typed in by hand.":
    "Folioheron lit ce qu'il y a dans votre portefeuille et montre ce que cela vaut. Les cryptos que vous gardez ailleurs, comme chez Coinbase, peuvent être saisies à la main.",
  "Never tell anyone your recovery phrase, and never type it into a website. Folioheron will never ask for it.":
    "Ne donnez jamais votre phrase de récupération à personne, et ne la tapez jamais sur un site web. Folioheron ne vous la demandera jamais.",
  "Folioheron only looks. It can't move, spend or sell your coins.":
    "Folioheron ne fait que regarder. Il ne peut ni déplacer, ni dépenser, ni vendre vos cryptos.",
  "If your wallet ever asks you to send coins or approve spending when you only wanted to sign in, say no.":
    "Si votre portefeuille vous demande d'envoyer des cryptos ou d'autoriser une dépense alors que vous vouliez seulement vous connecter, refusez.",
  "Be careful with coins you didn't expect. Strangers send them to lure people to fake websites.":
    "Méfiez-vous des cryptos que vous n'attendiez pas. Des inconnus en envoient pour attirer les gens vers de faux sites.",
  "Folioheron in plain words, for your first time":
    "Folioheron en mots simples, pour votre première fois",
  "What Folioheron does": "Ce que fait Folioheron",
  "Folioheron shows what your digital coins are worth, all in one place. It can also tell you when a price goes up or down. You don't buy or sell anything here.":
    "Folioheron montre ce que valent vos monnaies numériques, au même endroit. Il peut aussi vous prévenir quand un prix monte ou descend. Ici, vous n'achetez et ne vendez rien.",
  "Show me around": "Me faire visiter",
  "The easiest way to start. The coins are pretend, and there's nothing to install.":
    "La façon la plus simple de commencer. Les cryptos sont fictives, et il n'y a rien à installer.",
  "Words you'll see": "Les mots que vous verrez",
  "Use Folioheron with your own coins": "Utiliser Folioheron avec vos propres cryptos",
  "Stay safe": "Restez en sécurité",
  "%s | Folioheron": "%s | Folioheron",
  "in a day": "en un jour",
  "in a week": "en une semaine",
  "in a month": "en un mois",
  "in a year": "en un an",
  Price: "Prix",
  "No price": "Sans prix",
  "Nobody recorded prices for this coin in that time.":
    "Personne n'a relevé de prix pour cette crypto pendant cette période.",
  "Show when you bought or sold": "Montrer quand vous avez acheté ou vendu",
  "No limit": "Sans limite",
  "Key numbers": "Chiffres clés",
  "Copy the address on {0}": "Copier l'adresse sur {0}",
  Copied: "Copié",
  Copy: "Copier",
  "About {0}": "À propos de {0}",
  "Nobody has described this coin yet.": "Personne n'a encore décrit cette crypto.",
  "Show less": "Voir moins",
  "Read more": "Lire la suite",
  Categories: "Catégories",
  Links: "Liens",
  "Contract addresses": "Adresses de contrat",
  "Market Watch": "Marché",
  "· Number {0} by market cap": "· Numéro {0} par capitalisation",
  Watch: "Suivre",
  "Alerts: {0}": "Alertes : {0}",
  "Set an alert": "Créer une alerte",
  "Add to portfolio": "Ajouter au portfolio",
  "More about this coin can't be read just now. It will appear here once it can.":
    "Impossible d'en lire plus sur cette crypto pour l'instant. Cela apparaîtra ici dès que possible.",
  "CoinGecko doesn't list this token, so there is nothing more to say about it. Its contract address is {0}.":
    "CoinGecko ne liste pas cette crypto, il n'y a donc rien de plus à en dire. Son adresse de contrat est {0}.",
  "Numbers and descriptions by <0>CoinGecko</0>, and the price history by DefiLlama.":
    "Chiffres et descriptions de <0>CoinGecko</0>, et historique des prix de DefiLlama.",
  "Alert for {0}": "Alerte pour {0}",
  "All coins": "Toutes les cryptos",
  "Watch list": "Favoris",
  "Added by you": "Ajoutées par vous",
  "Add a coin": "Ajouter une crypto",
  "Paste its contract address, from Ethereum, Solana, Base, BNB Chain or another network. Take it from the project's own site, because anyone can copy a name.":
    "Collez son adresse de contrat, sur Ethereum, Solana, Base, BNB Chain ou un autre réseau. Prenez-la sur le site du projet lui-même, car n'importe qui peut copier un nom.",
  "Contract address": "Adresse de contrat",
  "Looking...": "Recherche...",
  "Add coin": "Ajouter la crypto",
  Cancel: "Annuler",
  "Watch {0}": "Suivre {0}",
  "Take off your watch list": "Retirer de vos favoris",
  "Put on your watch list": "Mettre dans vos favoris",
  "Add {0} to a portfolio": "Ajouter {0} à un portfolio",
  "Add to a portfolio": "Ajouter à un portfolio",
  "Set an alert for {0}{1}": "Créer une alerte pour {0}{1}",
  ", {0} set": ", {0} en place",
  "Set another alert. You have {0}.": "Créer une autre alerte. Vous en avez {0}.",
  "Remove {0}": "Retirer {0}",
  "Remove from your list": "Retirer de votre liste",
  "No {0} here": "Pas de {0} ici",
  "The 1,000 largest coins, and any you add":
    "Les 1 000 plus grandes cryptos, et celles que vous ajoutez",
  "{0} was already on the list.": "{0} était déjà dans la liste.",
  "Added {0}, read from Ethereum. {1}": "{0} ajouté, lu sur Ethereum. {1}",
  "It is not {0}, though it uses the same name or symbol.":
    "Ce n'est pas {0}, même si le nom ou le symbole est le même.",
  "CoinGecko doesn't list it, so make sure the address is the one you mean.":
    "CoinGecko ne la liste pas, vérifiez donc que l'adresse est bien celle que vous voulez.",
  "Added {0}.": "{0} ajouté.",
  "Choose what to list": "Choisir ce qui est listé",
  "Search coins": "Rechercher des cryptos",
  "Name, symbol or contract": "Nom, symbole ou contrat",
  Category: "Catégorie",
  "All categories": "Toutes les catégories",
  "Sort by": "Trier par",
  "Z to A": "Z à A",
  "A to Z": "A à Z",
  "High to low": "Du plus haut au plus bas",
  "Low to high": "Du plus bas au plus haut",
  "Getting this category. The first time can take up to a minute.":
    "Chargement de cette catégorie. La première fois peut prendre jusqu'à une minute.",
  Coins: "Cryptos",
  Remove: "Retirer",
  "Real market data by <0>CoinGecko</0>, from {1}{2}.":
    "Vraies données du marché par <0>CoinGecko</0>, de {1}{2}.",
  ". Only your demo wallets are made up":
    ". Seuls vos portefeuilles de démonstration sont inventés",
  Previous: "Précédent",
  "Page {0} of {1}": "Page {0} sur {1}",
  Next: "Suivant",
  "Alert set: {0}.": "Alerte créée : {0}.",
  "Added {0} to {1}.": "{0} ajouté à {1}.",
  "This page doesn't exist": "Cette page n'existe pas",
  "The address may be mistyped, or the page has moved.":
    "L'adresse est peut-être mal tapée, ou la page a déménagé.",
  "Go to Folioheron": "Aller à Folioheron",
  "{0} is empty": "{0} est vide",
  "How do you want to fill it? You can change later.":
    "Comment voulez-vous le remplir ? Vous pourrez changer plus tard.",
  "Sync with your wallet": "Synchroniser avec votre portefeuille",
  "Shows the real tokens and amounts in {0}. Nothing to sign.":
    "Montre les vraies cryptos et quantités dans {0}. Rien à signer.",
  "Reading your wallet...": "Lecture de votre portefeuille...",
  "Sync my wallet": "Synchroniser mon portefeuille",
  "Add tokens by hand": "Ajouter des cryptos à la main",
  "Search for a token and type in an amount. Your wallet won't change it.":
    "Cherchez une crypto et saisissez une quantité. Votre portefeuille ne la changera pas.",
  "Add tokens": "Ajouter des cryptos",
  Home: "Accueil",
  "How you compare": "Votre comparaison",
  "{0} became {1}{2}": "{0} sont devenus {1}{2}",
  "You did just as well as {0}": "Vous avez fait aussi bien que {0}",
  "You did {0} than {1}": "Vous avez fait {0} que {1}",
  better: "mieux",
  worse: "moins bien",
  "since {0}": "depuis le {0}",
  "Your coins": "Vos cryptos",
  "The same dollars in {0}": "Les mêmes dollars en {0}",
  "Coin by coin": "Crypto par crypto",
  "How far each coin is ahead of {0}, or behind.":
    "De combien chaque crypto devance {0}, ou est derrière.",
  Even: "À égalité",
  "Left out, as a price or the purchase is missing: {0}.":
    "Laissées de côté, car un prix ou l'achat manque : {0}.",
  "How this works": "Comment ça marche",
  "Each time you bought a coin, Folioheron buys {0} for the same dollars at that day's price. When you sold, it sells that part on the same day.":
    "Chaque fois que vous avez acheté une crypto, Folioheron achète {0} pour les mêmes dollars, au prix de ce jour-là. Quand vous avez vendu, il vend cette part le même jour.",
  "Coins without a purchase written down don't count on either side.":
    "Les cryptos sans achat noté ne comptent d'aucun côté.",
  "Rewards and staking cost you nothing, so all they are worth counts as a gain here. That makes your gain higher than on the portfolio page, where they count at what they were worth when they came in.":
    "Les récompenses et le staking ne vous ont rien coûté, donc tout ce qu'ils valent compte ici comme un gain. Votre gain est donc plus élevé que sur la page du portfolio, où ils comptent pour ce qu'ils valaient à leur arrivée.",
  "The S&P 500 follows 500 large American companies. The numbers are from the end of each trading day, from S&P Dow Jones Indices through the Federal Reserve Bank of St. Louis, and leave out dividends. They go back ten years. Folioheron uses the FRED® API but is not endorsed or certified by that bank.":
    "Le S&P 500 suit 500 grandes entreprises américaines. Les chiffres sont ceux de la fin de chaque jour de bourse, de S&P Dow Jones Indices par la Federal Reserve Bank of St. Louis, sans les dividendes. Ils remontent à dix ans. Folioheron utilise l'API FRED® mais n'est ni approuvé ni certifié par cette banque.",
  "Taxes and what buying {0} would have cost in fees are left out.":
    "Les impôts et ce que l'achat de {0} aurait coûté en frais sont laissés de côté.",
  "What if you had bought {0} each time instead?": "Et si vous aviez acheté {0} à chaque fois ?",
  "Compare with": "Comparer avec",
  "Folioheron needs to know when you bought your coins and for how much. Open a coin in your portfolio to add that, or <0>import it from a file</0>.":
    "Folioheron doit savoir quand vous avez acheté vos cryptos et pour combien. Ouvrez une crypto de votre portfolio pour l'ajouter, ou <0>importez-le d'un fichier</0>.",
  "Purchases and sales": "Achats et ventes",
  "{0} {1} {2} on {3}": "{0} : {1} {2} le {3}",
  Sold: "Vendu",
  Received: "Reçu",
  Bought: "Acheté",
  "in {0}": "dans {0}",
  reward: "récompense",
  "cost unknown": "coût inconnu",
  "Everything you wrote down or imported. Open a coin to change one.":
    "Tout ce que vous avez noté ou importé. Ouvrez une crypto pour en modifier un.",
  "Download <0>everything for Excel</0> with your holdings and what your sales made each year, or <1>only this list as CSV</1>. For taxes in the United States, see the <2>tax report</2>.":
    "Téléchargez <0>tout pour Excel</0>, avec ce que vous avez et ce que vos ventes ont rapporté chaque année, ou <1>seulement cette liste en CSV</1>. Pour les impôts aux États-Unis, voyez le <2>rapport fiscal</2>.",
  "Nothing here yet. Import a file from an exchange such as Coinbase or Kraken, or open a coin in your portfolio to add when you bought it.":
    "Rien ici pour l'instant. Importez un fichier d'une plateforme comme Coinbase ou Kraken, ou ouvrez une crypto de votre portfolio pour ajouter quand vous l'avez achetée.",
  "All purchases and sales": "Tous les achats et ventes",
  "Search by coin": "Chercher par crypto",
  "No coin matches that.": "Aucune crypto ne correspond.",
  "Show more": "Voir plus",
  "Target mix": "Répartition voulue",
  "{0} now, {1}": "{0} maintenant, {1}",
  "Right on target": "Pile sur l'objectif",
  "{0} {1} to get there": "{0} {1} pour y arriver",
  Buy: "Acheter",
  Sell: "Vendre",
  "Wanted share of {0} in percent": "Part voulue de {0} en pour cent",
  "{0} {1} {2} points or more away from what you want.":
    "{0} {1} à {2} points ou plus de ce que vous voulez.",
  is: "est",
  are: "sont",
  "Start from what I have now": "Partir de ce que j'ai maintenant",
  "Enter percentages from 0 to 100.": "Saisissez des pourcentages de 0 à 100.",
  "Together {0}. Take off {1}.": "Ensemble {0}. Enlevez {1}.",
  "Type the share you want each coin to have.":
    "Saisissez la part que vous voulez pour chaque crypto.",
  "Together 100%.": "Ensemble 100%.",
  "Together {0}. The other {1} is free.": "Ensemble {0}. Les {1} restants sont libres.",
  "Saving...": "Enregistrement...",
  "Save target mix": "Enregistrer la répartition",
  "Undo changes": "Annuler les changements",
  Saved: "Enregistré",
  "The share you want each coin to have, and what it takes to get there.":
    "La part que vous voulez pour chaque crypto, et ce qu'il faut pour y arriver.",
  "There are no coins with a price in your portfolio yet. Add some first.":
    "Il n'y a pas encore de crypto avec un prix dans votre portfolio. Ajoutez-en d'abord.",
  "Good to know": "Bon à savoir",
  "This looks at all your portfolios together. Coins without a price are left out.":
    "Ceci regarde tous vos portfolios ensemble. Les cryptos sans prix sont laissées de côté.",
  "Folioheron only works it out. It never buys or sells anything.":
    "Folioheron ne fait que le calcul. Il n'achète et ne vend jamais rien.",
  "Selling can cost fees and taxes, so small differences are often best left alone.":
    "Vendre peut coûter des frais et des impôts, il vaut donc souvent mieux laisser les petits écarts.",
  "US tax report": "Rapport fiscal américain",
  "Bought {0},": "Acheté le {0},",
  sold: "vendu le",
  "Bought in {0} and moved{1}": "Acheté chez {0} et déplacé{1}",
  ", as far as Folioheron can tell": ", d'après ce que Folioheron peut voir",
  "Short-term": "Court terme",
  "Kept for a year or less": "Gardées un an ou moins",
  "Long-term": "Long terme",
  "Kept for more than a year": "Gardées plus d'un an",
  Together: "Ensemble",
  "All sales in {0} with a known cost": "Toutes les ventes de {0} dont le coût est connu",
  "{0} about coins that were sold somewhere else than they were bought, without a note of the move. Write the move down under <1>Purchases and sales</1> to be sure the right purchase is used.":
    "{0} des cryptos vendues ailleurs qu'à l'endroit où elles ont été achetées, sans que le déplacement soit noté. Notez-le dans <1>Achats et ventes</1> pour être sûr que le bon achat est utilisé.",
  "One line is": "Une ligne concerne",
  "{0} lines are": "{0} lignes concernent",
  None: "Aucune",
  "Sold for {0}, cost {1}": "Vendu pour {0}, coût {1}",
  "Cost unknown": "Coût inconnu",
  "No purchase before these sales is written down, so they aren't in the totals. Open the coin and add when you bought it.":
    "Aucun achat avant ces ventes n'est noté, elles ne sont donc pas dans les totaux. Ouvrez la crypto et ajoutez quand vous l'avez achetée.",
  "Coins you kept for a year or less. What you sold them for, less what they cost.":
    "Cryptos que vous avez gardées un an ou moins. Ce que vous en avez tiré, moins ce qu'elles ont coûté.",
  "Coins you kept for more than a year. The US usually taxes these less.":
    "Cryptos que vous avez gardées plus d'un an. Les États-Unis les imposent en général moins.",
  "Rewards and staking": "Récompenses et staking",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. The US usually taxes that as income.":
    "{0} sont arrivés en récompenses en {1}, comptés pour ce qu'ils valaient ce jour-là. Les États-Unis les imposent en général comme un revenu.",
  Once: "Une fois",
  "{0} times": "{0} fois",
  "What you made by selling, where the coins you bought first are sold first, and what came in as rewards.":
    "Ce que vous avez gagné en vendant, où les cryptos achetées en premier sont vendues en premier, et ce qui est arrivé en récompenses.",
  "Download {0} for Excel": "Télécharger {0} pour Excel",
  Year: "Année",
  "You haven't written down any sales or rewards, so there is nothing to report. Buying coins and keeping them isn't taxed.":
    "Vous n'avez noté ni vente ni récompense, il n'y a donc rien à déclarer. Acheter des cryptos et les garder n'est pas imposé.",
  "Before you use this": "Avant de vous en servir",
  "Highest value": "Valeur la plus haute",
  "Lowest value": "Valeur la plus basse",
  "Biggest gain (24h)": "Plus forte hausse (24 h)",
  "Biggest drop (24h)": "Plus forte baisse (24 h)",
  "Name A to Z": "Nom de A à Z",
  "Recently changed": "Modifiés récemment",
  "{0} is staked": "{0} est en staking",
  "{0} is lent out": "{0} est prêté",
  "Of what you have, {0}.": "Sur ce que vous avez, {0}.",
  "The {0} you borrowed is already taken off.":
    "Les {0} que vous avez empruntés sont déjà déduits.",
  "New portfolio": "Nouveau portfolio",
  "in 24 hours": "en 24 heures",
  "since you bought{0}": "depuis votre achat{0}",
  ", for {0} of {1} coins": ", pour {0} cryptos sur {1}",
  "from coins you sold": "des cryptos que vous avez vendues",
  "Compare with Bitcoin": "Comparer avec Bitcoin",
  "Search tokens": "Rechercher des cryptos",
  "Filter this list by name, symbol or contract": "Filtrer cette liste par nom, symbole ou contrat",
  "All sources": "Toutes les sources",
  "All wallets": "Tous les portefeuilles",
  Privacy: "Confidentialité",
  "What Folioheron knows about you, in plain words":
    "Ce que Folioheron sait de vous, en mots simples",
  "What Folioheron never asks for": "Ce que Folioheron ne demande jamais",
  "What it keeps, so that it can work": "Ce qu'il garde, pour pouvoir fonctionner",
  "A wallet address isn't a name, but anyone can look up what is in it. Someone who knows that an address is yours can do that without Folioheron too.":
    "Une adresse de portefeuille n'est pas un nom, mais tout le monde peut voir ce qu'il contient. Quelqu'un qui sait qu'une adresse est à vous peut le faire sans Folioheron aussi.",
  "In the demo": "Dans la démonstration",
  "Who else is involved": "Qui d'autre participe",
  "Delete everything": "Tout supprimer",
  "Sign in, open <0>Settings</0> and press “Delete my account and all data”. It happens right away and can't be undone. A safety copy of the database can still hold it for a short time after that. Your wallet and your coins aren't touched.":
    "Connectez-vous, ouvrez <0>Paramètres</0> et appuyez sur « Supprimer mon compte et toutes les données ». C'est immédiat et définitif. Une copie de sécurité de la base de données peut encore les contenir un court moment après. Votre portefeuille et vos cryptos ne sont pas touchés.",
  Problems: "Problèmes",
  Settings: "Paramètres",
  "When coins arrive": "Quand des cryptos arrivent",
  "Folioheron usually notices within a minute while it's open. In the background it can take longer.":
    "Folioheron le remarque en général en moins d'une minute quand il est ouvert. En arrière-plan, cela peut prendre plus longtemps.",
  "Coin sound": "Son des pièces",
  "A handful of coins, or a longer shower when ${0} or more arrives at once.":
    "Une poignée de pièces, ou une pluie plus longue quand ${0} ou plus arrivent d'un coup.",
  Volume: "Volume",
  Vibration: "Vibration",
  "A short one, together with the sound.": "Une courte, en même temps que le son.",
  "Not possible in this browser. It works on Android phones, in Chrome and Samsung Internet.":
    "Impossible dans ce navigateur. Cela marche sur les téléphones Android, dans Chrome et Samsung Internet.",
  "Try a few coins": "Essayer quelques pièces",
  "Try a lot": "Essayer beaucoup",
  "These choices are for this device only.": "Ces choix ne valent que pour cet appareil.",
  "Feedback from the demo": "Avis de la démonstration",
  "Nothing new.": "Rien de nouveau.",
  "{0} new.": "{0} nouveaux.",
  Read: "Lire",
  "Problems in Folioheron": "Problèmes dans Folioheron",
  "None lately.": "Aucun récemment.",
  "{0} to look at.": "{0} à regarder.",
  Look: "Regarder",
  "{0} Only you can see this.": "{0} Vous seul pouvez voir ceci.",
  "How Folioheron looks, gets your attention, and what it keeps":
    "L'apparence de Folioheron, sa façon d'attirer votre attention, et ce qu'il garde",
  Wallets: "Portefeuilles",
  "Add a wallet": "Ajouter un portefeuille",
  "Signs in": "Sert à se connecter",
  "In {0} · {1}": "Dans {0} · {1}",
  "Not read while sync is off": "Non lu tant que la synchronisation est désactivée",
  "Synced {0}": "Synchronisé {0}",
  "Not synced yet": "Pas encore synchronisé",
  token: "crypto",
  tokens: "cryptos",
  "Syncing...": "Synchronisation...",
  "Stop following this wallet? It leaves every portfolio. Your alerts stay.{0}":
    "Ne plus suivre ce portefeuille ? Il quitte tous les portfolios. Vos alertes restent.{0}",
  "You can still sign in with it.": "Vous pouvez toujours vous connecter avec.",
  "Removing...": "Retrait...",
  "Remove wallet": "Retirer le portefeuille",
  "Keep it": "Le garder",
  "The real wallets your portfolios can sync with":
    "Les vrais portefeuilles avec lesquels vos portfolios peuvent se synchroniser",
  "No wallets yet. Your portfolios work without one, with amounts you type in.":
    "Pas encore de portefeuille. Vos portfolios marchent sans, avec les quantités que vous saisissez.",
  "Add {0}": "Ajouter {0}",
  Close: "Fermer",
  "How much {0} do you have?": "Combien de {0} avez-vous ?",
  "Amount, like 1.5": "Quantité, comme 1.5",
  "Worth {0} now": "Vaut {0} maintenant",
  "A new portfolio": "Un nouveau portfolio",
  "Name of the new portfolio": "Nom du nouveau portfolio",
  "Name, like Long term": "Nom, comme Long terme",
  "Your synced portfolios only show what is in your wallets, so this goes in one you keep by hand.":
    "Vos portfolios synchronisés ne montrent que ce qu'il y a dans vos portefeuilles, ceci va donc dans un portfolio que vous tenez à la main.",
  "Adding...": "Ajout...",
  "The token you typed in is kept, and comes back when you turn sync off.":
    "La crypto que vous avez saisie est gardée, et revient quand vous désactivez la synchronisation.",
  "The {0} tokens you typed in are kept, and come back when you turn sync off.":
    "Les {0} cryptos que vous avez saisies sont gardées, et reviennent quand vous désactivez la synchronisation.",
  "Balances are public, so there is nothing to sign and nothing can be moved.":
    "Les soldes sont publics, il n'y a donc rien à signer et rien ne peut être déplacé.",
  "{0} will show what the wallet really holds.{1} There is nothing to sign, and nothing can be moved.":
    "{0} montrera ce que le portefeuille contient vraiment.{1} Il n'y a rien à signer, et rien ne peut être déplacé.",
  "My wallet, {0}": "Mon portefeuille, {0}",
  "Address or ENS name": "Adresse ou nom ENS",
  "0x... or name.eth": "0x... ou nom.eth",
  "Name (optional)": "Nom (facultatif)",
  "Add wallet": "Ajouter le portefeuille",
  "Tell me when": "Me prévenir quand",
  Token: "Crypto",
  Change: "Changer",
  "Folioheron has no price for this token now. The alert can only fire once there is one.":
    "Folioheron n'a pas de prix pour cette crypto en ce moment. L'alerte ne peut se déclencher que quand il y en a un.",
  "Find a token to watch": "Trouver une crypto à surveiller",
  "Drop in percent": "Baisse en pour cent",
  "Price in dollars": "Prix en dollars",
  "Now at {0}": "Maintenant à {0}",
  "Creating...": "Création...",
  "Create alert": "Créer l'alerte",
  "Skip to content": "Aller au contenu",
  "My wallet": "Mon portefeuille",
  "Coins arrived": "Des cryptos sont arrivées",
  "{0} tokens arrived": "{0} cryptos sont arrivées",
  Sample: "Exemple",
  "{0}Worth {1}": "{0}Vaut {1}",
  "And {0} more.": "Et {0} de plus.",
  "Close this message": "Fermer ce message",
  "Coins that arrived": "Cryptos arrivées",
  "You bought": "Vous avez acheté",
  "You sold": "Vous avez vendu",
  "Price from {0} on {1} to {2} now. Lowest {3}, highest {4}.":
    "Prix de {0} le {1} à {2} maintenant. Le plus bas {3}, le plus haut {4}.",
  "Value from {0} on {1} to {2} now. Lowest {3}, highest {4}.":
    "Valeur de {0} le {1} à {2} maintenant. La plus basse {3}, la plus haute {4}.",
  "Bought on {0}.": "Acheté le {0}.",
  "Sold on {0}.": "Vendu le {0}.",
  "Nothing with a price yet.": "Rien avec un prix pour l'instant.",
  "Tell me when a coin drifts": "Me prévenir quand une crypto s'écarte",
  "One notification when a coin gets {0} points or more away from what you want. It comes in <1>Alerts</1>, and to devices with alerts on.":
    "Une notification quand une crypto s'écarte de {0} points ou plus de ce que vous voulez. Elle arrive dans <1>Alertes</1>, et sur les appareils où les alertes sont activées.",
  "Something went wrong": "Quelque chose n'a pas marché",
  "This page ran into a problem. Your portfolios are safe, so try it again.":
    "Cette page a eu un problème. Vos portfolios sont en sécurité, réessayez donc.",
  "Try again": "Réessayer",
  "Reload the page": "Recharger la page",
  Good: "Bien",
  Okay: "Moyen",
  "Not good": "Pas bien",
  "Thank you. It goes straight to the person who makes Folioheron.":
    "Merci. Votre avis va directement à la personne qui fait Folioheron.",
  "Back to the demo": "Retour à la démonstration",
  "How is Folioheron so far?": "Que pensez-vous de Folioheron jusqu'ici ?",
  "What should be better, or stay?": "Que faudrait-il améliorer, ou garder ?",
  Website: "Site web",
  "Send feedback": "Envoyer l'avis",
  "Sent without your name. We also note the page you're on, and whether you're on a phone. Please leave out anything private.":
    "Envoyé sans votre nom. Nous notons aussi la page où vous êtes, et si vous êtes sur un téléphone. Merci de ne rien écrire de privé.",
  "Give feedback": "Donner votre avis",
  "Your feedback": "Votre avis",
  "{0}, by hand": "{0}, à la main",
  "Borrowed on Aave": "Emprunté sur Aave",
  "Staked with {0}": "En staking avec {0}",
  "Lent out on {0}": "Prêté sur {0}",
  "Partly lent out on {0}": "Prêté en partie sur {0}",
  "Amount of {0}": "Quantité de {0}",
  Save: "Enregistrer",
  "on {0}": "sur {0}",
  "7 days": "7 jours",
  "24 hours": "24 heures",
  Value: "Valeur",
  "Since bought": "Depuis l'achat",
  Share: "Part",
  "{0} is in {1} places": "{0} est à {1} endroits",
  "In {0} places": "À {0} endroits",
  "Edit {0}": "Modifier {0}",
  Edit: "Modifier",
  "Where your {0} is": "Où sont vos {0}",
  "No tokens match": "Aucune crypto ne correspond",
  "No tokens found yet": "Pas encore de crypto trouvée",
  "Nothing in here yet": "Rien ici pour l'instant",
  "Try another name or wallet.": "Essayez un autre nom ou un autre portefeuille.",
  "Press Sync now to read what your wallets hold.":
    "Appuyez sur Synchroniser maintenant pour lire ce que contiennent vos portefeuilles.",
  "Search for a token and say how much of it you have.":
    "Cherchez une crypto et dites combien vous en avez.",
  "About the same as 7 days ago": "À peu près comme il y a 7 jours",
  "{0} {1}% in 7 days": "{0} {1}% en 7 jours",
  Up: "En hausse de",
  Down: "En baisse de",
  "{0} coins went between your own wallets. That isn't selling, but the tax report is more exact when it knows.":
    "{0} sont allées d'un de vos portefeuilles à un autre. Ce n'est pas une vente, mais le rapport fiscal est plus exact quand il le sait.",
  "Write down {0}": "Noter {0}",
  "These were already written down.": "C'était déjà noté.",
  "Done. {0} now under Purchases and sales.": "C'est fait. {0} maintenant dans Achats et ventes.",
  "That file is too large": "Ce fichier est trop grand",
  "There are no purchases, sales or rewards of coins in that file":
    "Il n'y a ni achats, ni ventes, ni récompenses de cryptos dans ce fichier",
  "{0} × lines with a day or an amount that can't be right":
    "{0} × lignes avec un jour ou une quantité qui ne peut pas être juste",
  "Coins Folioheron doesn't know: {0}": "Cryptos que Folioheron ne connaît pas : {0}",
  "Trades without a known price that day: {0}": "Échanges sans prix connu ce jour-là : {0}",
  "Folioheron looks for coins this wallet swapped for others or for dollar coins like USDC. The price is what they cost that day, unless dollars were part of it.":
    "Folioheron cherche les cryptos que ce portefeuille a échangées contre d'autres ou contre des cryptos en dollars comme USDC. Le prix est ce qu'elles coûtaient ce jour-là, sauf si des dollars faisaient partie de l'échange.",
  "Reading...": "Lecture...",
  "Read its history": "Lire son historique",
  "Also count coins that were sent here as bought that day ({0})":
    "Compter aussi les cryptos envoyées ici comme achetées ce jour-là ({0})",
  "Leave this off for coins you bought on an exchange and import from there, or they count twice.":
    "Laissez ceci désactivé pour les cryptos achetées sur une plateforme et importées de là, sinon elles comptent deux fois.",
  "{0} couldn't be read just now, so what happened there isn't in this list. Try again later.":
    "Impossible de lire {0} pour l'instant, donc ce qui s'y est passé n'est pas dans cette liste. Réessayez plus tard.",
  "This wallet has done a lot, so Folioheron only looked back to {0}.":
    "Ce portefeuille a fait beaucoup de choses, Folioheron n'est donc remonté que jusqu'au {0}.",
  "your transaction history, under Statements or Documents.":
    "votre historique de transactions, dans Statements ou Documents.",
  "Trade History, under Spot Order. Convert history works too. For rewards, also choose the Transaction History.":
    "Trade History, dans Spot Order. L'historique de Convert marche aussi. Pour les récompenses, choisissez aussi le Transaction History.",
  "an export of your Ledgers, under Documents. It has everything in it, so you don't need the Trades as well.":
    "un export de vos Ledgers, dans Documents. Il contient tout, vous n'avez donc pas besoin des Trades en plus.",
  "Crypto.com app:": "Application Crypto.com :",
  "the transactions of your crypto wallet, with the export button in your transaction history.":
    "les transactions de votre portefeuille crypto, avec le bouton d'export dans l'historique des transactions.",
  "Anywhere else:": "Partout ailleurs :",
  "a table with the columns Date (like 2026-03-14), Type (Buy, Sell or Reward), Coin (like BTC), Amount and Total in dollars.":
    "un tableau avec les colonnes Date (comme 2026-03-14), Type (Buy, Sell ou Reward), Coin (comme BTC), Amount et Total en dollars.",
  "The file stays on your device. Only the purchases, sales, rewards, deposits and withdrawals of coins in it are sent to Folioheron, without names or addresses.":
    "Le fichier reste sur votre appareil. Seuls les achats, ventes, récompenses, dépôts et retraits de cryptos qu'il contient sont envoyés à Folioheron, sans noms ni adresses.",
  "Choose another file": "Choisir un autre fichier",
  "Choose a file": "Choisir un fichier",
  "Found in {0}. Check that these are the right coins:":
    "Trouvé dans {0}. Vérifiez que ce sont les bonnes cryptos :",
  "Everything found is already here.": "Tout ce qui a été trouvé est déjà ici.",
  "No swaps found.": "Aucun échange trouvé.",
  "Nothing in this file can be added.": "Rien dans ce fichier ne peut être ajouté.",
  "{0} already here and left out.": "{0} déjà ici, donc pas repris.",
  "There are no dollar amounts for {0}. Folioheron uses what the coin cost that day, so check those if you need them to the cent.":
    "Il n'y a pas de montants en dollars pour {0}. Folioheron utilise ce que la crypto coûtait ce jour-là, vérifiez donc s'il vous les faut au centime près.",
  "What is left out": "Ce qui est laissé de côté",
  "Does Folioheron already count these coins in what you have?":
    "Folioheron compte-t-il déjà ces cryptos dans ce que vous avez ?",
  "Yes, or they are in my wallets. Only add the history.":
    "Oui, ou elles sont dans mes portefeuilles. Ajouter seulement l'historique.",
  "No, add them to {0}": "Non, les ajouter à {0}",
  "To have them counted, make a portfolio that isn't synced first.":
    "Pour qu'elles soient comptées, créez d'abord un portfolio qui n'est pas synchronisé.",
  "Which wallet or exchange is the file from?":
    "De quel portefeuille ou plateforme vient le fichier ?",
  "Coins that went in or out": "Cryptos entrées ou sorties",
  "Coins also went in or out of {0} {1}. That isn't buying or selling, but the tax report is more exact when it knows where they went. Leave empty what you don't know, or what you gave to someone else.":
    "Des cryptos sont aussi entrées ou sorties de {0} {1}. Ce n'est ni un achat ni une vente, mais le rapport fiscal est plus exact quand il sait où elles sont allées. Laissez vide ce que vous ne savez pas, ou ce que vous avez donné à quelqu'un d'autre.",
  "Where did you send them? ({0})": "Où les avez-vous envoyées ? ({0})",
  "Your own wallet or exchange. It counts for all of them, so leave it empty if there were several.":
    "Votre propre portefeuille ou plateforme. Cela vaut pour toutes, laissez donc vide s'il y en a eu plusieurs.",
  "Where did they come from? ({0})": "D'où venaient-elles ? ({0})",
  nothing: "rien",
  "Find purchases": "Chercher les achats",
  "Import from a file": "Importer d'un fichier",
  "Undo adding {0}": "Annuler l'ajout de {0}",
  "The file sells more {0} than it buys, so you have none of {1} left there.":
    "Le fichier vend plus de {0} qu'il n'en achète, il n'en reste donc plus là-bas.",
  it: "cela",
  them: "ceux-ci",
  "Purchases in {0}": "Achats dans {0}",
  "Import purchases and sales": "Importer des achats et ventes",
  "Total value": "Valeur totale",
  "What moved it today": "Ce qui l'a fait bouger aujourd'hui",
  "A sample portfolio, with made-up amounts and prices":
    "Un portfolio d'exemple, avec des quantités et des prix inventés",
  "Balances of the wallets you name": "Les soldes des portefeuilles que vous indiquez",
  "Prices, looked up without your address": "Les prix, cherchés sans votre adresse",
  "Moves or approves funds": "Déplace ou approuve de l'argent",
  "Asks for a recovery phrase": "Demande une phrase de récupération",
  "See your whole portfolio from above.": "Voyez tout votre portfolio d'en haut.",
  "Every coin in one place, alerts that matter, and clear answers in plain words. Folioheron keeps watch and never touches your coins.":
    "Toutes vos cryptos au même endroit, des alertes utiles et des réponses claires, en mots simples. Folioheron veille et ne touche jamais à vos cryptos.",
  "New to this?": "C'est nouveau pour vous ?",
  "Start here, in plain words": "Commencez ici, en mots simples",
  "Every token, one total": "Toutes les cryptos, un seul total",
  "Keep several portfolios. Sync one with your wallets, or type in what you like.":
    "Ayez plusieurs portfolios. Synchronisez-en un avec vos portefeuilles, ou saisissez ce que vous voulez.",
  "All portfolios": "Tous les portfolios",
  "Alerts that reach you": "Des alertes qui vous parviennent",
  "Set a price, or a rise or drop in a day. Hear about it in the app, or on your phone while Folioheron is closed.":
    "Fixez un prix, ou une hausse ou une baisse en un jour. Apprenez-le dans l'application, ou sur votre téléphone même quand Folioheron est fermé.",
  "Enjin Coin is above $0.015": "Enjin Coin est au-dessus de $0.015",
  "Read-only by design": "Conçu seulement pour regarder",
  Language: "Langue",
  "For all of Folioheron, on this device.": "Pour tout Folioheron, sur cet appareil.",
  "None right now.": "Aucune en ce moment.",
  "The market today": "Le marché aujourd'hui",
  "Whole market": "Marché entier",
  "Market cap": "Capitalisation",
  "24h volume": "Volume sur 24 h",
  "Bitcoin's share": "Part de Bitcoin",
  "Ethereum's share": "Part d'Ethereum",
  "Fear and greed": "Peur et avidité",
  "{0} of 100, {1}": "{0} sur 100, {1}",
  "Top gainers": "Plus fortes hausses",
  "Top losers": "Plus fortes baisses",
  "Gainers and losers are among the 1,000 largest coins, with at least {0} traded in a day.":
    "Les hausses et baisses sont prises parmi les 1 000 plus grandes cryptos, avec au moins {0} échangés en un jour.",
  "This is only a note for the tax report. It doesn't change how much you have.":
    "Ce n'est qu'une note pour le rapport fiscal. Elle ne change pas ce que vous avez.",
  "Like Coinbase": "Comme Coinbase",
  "Like Ledger": "Comme Ledger",
  "Use the same names as with your purchases and sales, so that Folioheron can match them.":
    "Utilisez les mêmes noms que pour vos achats et ventes, pour que Folioheron puisse les relier.",
  "Save move": "Enregistrer le déplacement",
  "Moved between wallets and exchanges": "Déplacées entre portefeuilles et plateformes",
  "Moving coins isn't selling them. Write a move down and the tax report knows when those coins were bought and what they cost, also after they went to another place.":
    "Déplacer des cryptos n'est pas les vendre. Notez un déplacement, et le rapport fiscal sait quand ces cryptos ont été achetées et ce qu'elles ont coûté, même après être allées ailleurs.",
  "From {0} to {1} on {2}": "De {0} à {1} le {2}",
  "Remove the move of {0} {1}": "Retirer le déplacement de {0} {1}",
  "Write down a move": "Noter un déplacement",
  Market: "Marché",
  Pages: "Pages",
  "Portfolio value": "Valeur du portfolio",
  "{0} in 24 hours": "{0} en 24 heures",
  "No history yet. Folioheron records your value about once an hour while you use it, and the chart starts with the second point.":
    "Pas encore d'historique. Folioheron relève votre valeur environ une fois par heure quand vous l'utilisez, et le graphique commence au deuxième point.",
  "Recorded since {0}. Longer views appear as the history grows.":
    "Relevé depuis le {0}. Des périodes plus longues apparaissent quand l'historique grandit.",
  "Nothing moved in the last 24 hours, or there are no prices yet.":
    "Rien n'a bougé ces dernières 24 heures, ou il n'y a pas encore de prix.",
  "24-hour price changes, for the amounts you have now.":
    "Changements de prix sur 24 heures, pour les quantités que vous avez maintenant.",
  "See all": "Tout voir",
  "All {0} portfolios": "Les {0} portfolios",
  "Your alert": "Votre alerte",
  "New from your alerts": "Du nouveau dans vos alertes",
  "1 alert is on": "1 alerte est activée",
  "{0} alerts are on": "{0} alertes sont activées",
  "See alerts": "Voir les alertes",
  "Set one": "En créer une",
  "In which wallet or exchange?": "Dans quel portefeuille ou plateforme ?",
  "(optional)": "(facultatif)",
  "Like Coinbase or Ledger": "Comme Coinbase ou Ledger",
  "Without one it counts as {0}.": "Sans cela, compte comme {0}.",
  "US taxes are worked out for each one on its own.":
    "Les impôts américains sont calculés séparément pour chacun.",
  "Portfolio name": "Nom du portfolio",
  "Then fill it by hand, or sync it with one or more wallets.":
    "Remplissez-le ensuite à la main, ou synchronisez-le avec un ou plusieurs portefeuilles.",
  Create: "Créer",
  "The token you typed in will be gone.": "La crypto que vous avez saisie disparaîtra.",
  "The {0} tokens you typed in will be gone.":
    "Les {0} cryptos que vous avez saisies disparaîtront.",
  "Folioheron stops following {0}, which no other portfolio has.":
    "Folioheron arrête de suivre {0}, qu'aucun autre portfolio ne contient.",
  "Your alerts stay.": "Vos alertes restent.",
  "This portfolio shows the real tokens and amounts in its wallets.":
    "Ce portfolio montre les vraies cryptos et quantités de ses portefeuilles.",
  "You set the tokens and amounts here. What your wallets hold never changes them.":
    "Ici, vous choisissez les cryptos et les quantités. Ce que contiennent vos portefeuilles ne les change jamais.",
  "Turn sync off": "Désactiver la synchronisation",
  "Sync with a wallet": "Synchroniser avec un portefeuille",
  "Take {0} out of {1}": "Retirer {0} de {1}",
  "Take out": "Retirer",
  "{0} will show what {1} really {2}, instead of the amounts you typed in.{3}":
    "{0} montrera ce que {1} {2} vraiment, au lieu des quantités que vous avez saisies.{3}",
  holds: "contient",
  hold: "contiennent",
  "Turn sync on": "Activer la synchronisation",
  "Use another wallet too": "Utiliser aussi un autre portefeuille",
  "Not now": "Pas maintenant",
  "{0} It remembers its wallets, so you can turn sync back on.":
    "{0} Il se souvient de ses portefeuilles, vous pouvez donc réactiver la synchronisation.",
  "{0} will show the {1} you typed in again.":
    "{0} montrera de nouveau ce que vous avez saisi ({1}).",
  "{0} tokens": "{0} cryptos",
  "{0} will start empty, and you add the tokens and amounts yourself.":
    "{0} commencera vide, et vous ajoutez vous-même les cryptos et les quantités.",
  "Keep it by hand": "Le tenir à la main",
  "Stay synced": "Rester synchronisé",
  Rename: "Renommer",
  "Delete portfolio": "Supprimer le portfolio",
  "Delete {0}? {1}": "Supprimer {0} ? {1}",
  "Deleting...": "Suppression...",
  "Delete {0}": "Supprimer {0}",
  "1 token": "1 crypto",
  "A wallet in more than one portfolio counts once in the total.":
    "Un portefeuille présent dans plusieurs portfolios compte une seule fois dans le total.",
  Synced: "Synchronisé",
  "By hand": "À la main",
  "Choose a portfolio": "Choisissez un portfolio",
  "Are they still in the {0} you have?": "Sont-elles encore dans les {0} que vous avez ?",
  "Are these part of the {0} you have, or new?":
    "Font-elles partie des {0} que vous avez, ou sont-elles nouvelles ?",
  "Where do you keep them?": "Où les gardez-vous ?",
  "No, they are out already": "Non, elles en sont déjà sorties",
  "Part of what I have": "Une partie de ce que j'ai",
  "Part of what I have ({0})": "Une partie de ce que j'ai ({0})",
  "only {0} {1} of it has no purchase yet": "seuls {0} {1} n'ont pas encore d'achat",
  "all of it has a purchase already": "tout a déjà un achat",
  "Nowhere, only write it down": "Nulle part, seulement le noter",
  "Yes, take them out of {0}": "Oui, les retirer de {0}",
  "New, add them to {0}": "Nouvelles, les ajouter à {0}",
  "({0} {1} there)": "({0} {1} là-bas)",
  "How much {0} did you {1}?": "Combien de {0} avez-vous {1} ?",
  sell: "vendu",
  get: "reçu",
  buy: "acheté",
  "These were a reward, for example from staking": "C'était une récompense, par exemple du staking",
  "Folioheron reads what is in your wallets, so this doesn't change how much you have.":
    "Folioheron lit ce qu'il y a dans vos portefeuilles, ceci ne change donc pas ce que vous avez.",
  "This counts in {0}. Changing or deleting it changes how much you have there.":
    "Ceci compte dans {0}. Le modifier ou le supprimer change ce que vous y avez.",
  "Save sale": "Enregistrer la vente",
  "Save purchase": "Enregistrer l'achat",
  "Your purchases and sales leave {0} {1}, but you have {2}. What about the other {3}?":
    "Vos achats et ventes laissent {0} {1}, mais vous avez {2}. Et les {3} autres ?",
  none: "aucun",
  "I have them: add to {0}": "Je les ai : les ajouter à {0}",
  "I sold them": "Je les ai vendus",
  "If you keep them somewhere else, make a portfolio for that first, and don't sync it.":
    "Si vous les gardez ailleurs, créez d'abord un portfolio pour cela, et ne le synchronisez pas.",
  "You have": "Vous avez",
  "In {0}": "Dans {0}",
  "Worth now": "Vaut maintenant",
  "Lent out": "Prêté",
  "On {0}, where interest is added to it": "Sur {0}, où des intérêts s'y ajoutent",
  Staked: "En staking",
  "With {0}": "Avec {0}",
  "This coin stands for coins that are staked and earn rewards":
    "Cette crypto représente des cryptos qui sont en staking et gagnent des récompenses",
  "What they cost": "Ce qu'elles ont coûté",
  "You paid": "Vous avez payé",
  "{0} each on average, with rewards for what they were worth":
    "{0} chacune en moyenne, avec les récompenses pour ce qu'elles valaient",
  "{0} each on average": "{0} chacune en moyenne",
  "Gain or loss": "Gain ou perte",
  "From sales": "Des ventes",
  "Above or below what those coins cost": "Au-dessus ou en dessous de ce que ces cryptos ont coûté",
  "Your {0}": "Vos {0}",
  "You haven't said what {0} {1} of these cost, so the gain or loss leaves them out.":
    "Vous n'avez pas dit ce qu'ont coûté {0} {1} de ceux-ci, le gain ou la perte ne les compte donc pas.",
  "You sold {0} {1} more than the purchases before it add up to. What those made can't be known until you add when you bought them.":
    "Vous avez vendu {0} {1} de plus que le total des achats précédents. On ne peut pas savoir ce qu'ils ont rapporté tant que vous n'ajoutez pas quand vous les avez achetés.",
  "Folioheron can see how much you have, but not when you bought it or what you paid. Add that to see how it did since.":
    "Folioheron voit combien vous avez, mais pas quand vous l'avez acheté ni ce que vous avez payé. Ajoutez-le pour voir l'évolution depuis.",
  Purchases: "Achats",
  "{0} {1} {2} for {3}": "{0} : {1} {2} pour {3}",
  ", {0} each": ", {0} chacune",
  "from this sale": "de cette vente",
  "Edit the {0} of {1}": "Modifier : {0} du {1}",
  "1 reward": "1 récompense",
  "{0} rewards": "{0} récompenses",
  "worth {0} when {1} came in": "valaient {0} à leur arrivée",
  they: "elles",
  "Edit the reward of {0}": "Modifier la récompense du {0}",
  "Add a purchase": "Ajouter un achat",
  "Add a sale": "Ajouter une vente",
  "When you bought {0}": "Quand vous avez acheté {0}",
  "When you sold {0}": "Quand vous avez vendu {0}",
  "Change this {0}": "Modifier : {0}",
  "When did you {0} it?{1}": "Quand l'avez-vous {0} ?{1}",
  "What was it worth that day, in dollars?": "Combien cela valait-il ce jour-là, en dollars ?",
  "What did you {0} in total, in dollars?": "Combien avez-vous {0} au total, en dollars ?",
  "get for it": "reçu",
  pay: "payé",
  "Like 250": "Comme 250",
  "Like 250, or 0 if it was free": "Comme 250, ou 0 si c'était gratuit",
  "{0} was about {1} that day.": "{0} était à environ {1} ce jour-là.",
  "Use {0}": "Utiliser {0}",
  "Nobody recorded its price that day.": "Personne n'a relevé son prix ce jour-là.",
  "Alerts show up on this device, also while Folioheron is closed.":
    "Les alertes s'affichent sur cet appareil, même quand Folioheron est fermé.",
  "Get a notification when an alert fires, also while Folioheron is closed.":
    "Recevez une notification quand une alerte se déclenche, même quand Folioheron est fermé.",
  "Notifications from Folioheron are blocked in this browser. Allow them in its settings for this site, then open this page again.":
    "Les notifications de Folioheron sont bloquées dans ce navigateur. Autorisez-les dans ses réglages pour ce site, puis rouvrez cette page.",
  "On an iPhone or iPad, first put Folioheron on your home screen: press Share, then Add to Home Screen. Then open Folioheron from there and come back to this switch.":
    "Sur un iPhone ou un iPad, mettez d'abord Folioheron sur votre écran d'accueil : appuyez sur Partager, puis sur Sur l'écran d'accueil. Ouvrez ensuite Folioheron depuis là et revenez à ce réglage.",
  "This browser can't show them. It works in Chrome, Edge, Firefox and Safari, outside private windows.":
    "Ce navigateur ne peut pas les afficher. Cela marche dans Chrome, Edge, Firefox et Safari, hors des fenêtres privées.",
  "Alerts on this device": "Alertes sur cet appareil",
  "Your browser may ask whether Folioheron can send notifications.":
    "Votre navigateur peut demander si Folioheron peut envoyer des notifications.",
  "One day": "Un jour",
  "One week": "Une semaine",
  "One month": "Un mois",
  "One year": "Un an",
  "Time shown": "Période affichée",
  "Or any wallet in this browser": "Ou tout portefeuille dans ce navigateur",
  "Scan a code with a wallet on your phone":
    "Scanner un code avec un portefeuille sur votre téléphone",
  "WalletConnect code": "Code WalletConnect",
  "Scan this with the wallet app on your phone.":
    "Scannez ceci avec l'application de portefeuille de votre téléphone.",
  "Open a wallet app": "Ouvrir une application de portefeuille",
  "Copy link": "Copier le lien",
  "Get the free MetaMask app, then open Folioheron inside it.":
    "Prenez l'application gratuite MetaMask, puis ouvrez Folioheron dedans.",
  "MetaMask is free. Once it's installed and set up, reload this page and connect again.":
    "MetaMask est gratuit. Une fois installé et configuré, rechargez cette page et connectez-vous de nouveau.",
  "Get MetaMask": "Télécharger MetaMask",
  "Install MetaMask": "Installer MetaMask",
  "Open in MetaMask": "Ouvrir dans MetaMask",
  "Reload page": "Recharger la page",
  "The coins are pretend, so you can't lose or spend any money.":
    "Les cryptos sont fictives, vous ne pouvez donc ni perdre ni dépenser d'argent.",
  "Nothing to install. No name, email or password needed.":
    "Rien à installer. Ni nom, ni e-mail, ni mot de passe.",
  "What happens when I open it?": "Que se passe-t-il quand je l'ouvre ?",
  "With your own wallet, you'd be asked to approve the message below to sign in. The practice wallet does that for you.":
    "Avec votre propre portefeuille, vous devriez approuver le message ci-dessous pour vous connecter. Le portefeuille d'entraînement le fait pour vous.",
  "Demo wallet": "Portefeuille de démonstration",
  "The demo wallet couldn't be made. Reload the page and try again.":
    "Impossible de créer le portefeuille de démonstration. Rechargez la page et réessayez.",
  "Open the demo": "Ouvrir la démonstration",
  "Try the demo": "Essayer la démonstration",
  "Continue in your wallet...": "Continuez dans votre portefeuille...",
  "Pretend coins. You don't need a wallet": "Cryptos fictives. Pas besoin de portefeuille",
  "You'll sign a message to prove the wallet is yours. It's free and moves no funds.":
    "Vous signez un message pour prouver que le portefeuille est à vous. C'est gratuit et cela ne déplace pas d'argent.",
  "What is a wallet?": "Qu'est-ce qu'un portefeuille ?",
  "Leave demo": "Quitter la démo",
  "Sign out": "Se déconnecter",
  "Or try everything first with a demo wallet.":
    "Ou essayez d'abord tout avec un portefeuille de démonstration.",
  "Folioheron reads your balances. It can never move your funds.":
    "Folioheron lit vos soldes. Il ne peut jamais déplacer votre argent.",
  "Weekly summary": "Résumé de la semaine",
  "Every Monday from 9 in the morning: how your coins did, and which moved most. It comes here, and wherever you get your alerts.":
    "Chaque lundi à partir de 9 heures du matin : l'évolution de vos cryptos, et lesquelles ont le plus bougé. Il arrive ici, et là où vous recevez vos alertes.",
  "Sending...": "Envoi...",
  "Send me one now": "M'en envoyer un maintenant",
  "Sync failed": "La synchronisation a échoué",
  "Already up to date. You can sync every 30 seconds.":
    "Déjà à jour. Vous pouvez synchroniser toutes les 30 secondes.",
  "Balances and prices are up to date.": "Les soldes et les prix sont à jour.",
  "Sync now": "Synchroniser maintenant",
  Normal: "Normal",
  Large: "Grand",
  Largest: "Très grand",
  "Text size": "Taille du texte",
  "Ethereum's own coin": "La crypto propre à Ethereum",
  "Its own network": "Son propre réseau",
  "Not {0}. This is a different token that uses the same name or symbol.":
    "Pas {0}. C'est une autre crypto qui utilise le même nom ou symbole.",
  "Not on the list of checked tokens. Make sure the address is the one you mean.":
    "Pas dans la liste des cryptos vérifiées. Vérifiez que l'adresse est bien celle que vous voulez.",
  "Unnamed token": "Crypto sans nom",
  "Name, symbol or contract address": "Nom, symbole ou adresse de contrat",
  "Paste the whole address, all 42 characters.":
    "Collez l'adresse entière, avec ses 42 caractères.",
  "Searching...": "Recherche...",
  "There's no token at that address on Ethereum.":
    "Il n'y a pas de crypto à cette adresse sur Ethereum.",
  "Nothing by that name. Paste a contract address to find any token on Ethereum.":
    "Rien à ce nom. Collez une adresse de contrat pour trouver n'importe quelle crypto sur Ethereum.",
  "Add a token": "Ajouter une crypto",
  "this token": "cette crypto",
  "Add token": "Ajouter la crypto",
  "Pick another": "En choisir une autre",
  "Find a token to add": "Trouver une crypto à ajouter",
  "Home: what it's all worth": "Accueil : ce que tout vaut",
  "The big number is the value of all your coins together, in dollars. It goes up and down as prices change.":
    "Le grand chiffre est la valeur de toutes vos cryptos ensemble, en dollars. Il monte et descend quand les prix changent.",
  "Green means up. Red means down.": "Le vert veut dire en hausse. Le rouge, en baisse.",
  "Portfolio: the coins you have": "Portfolio : les cryptos que vous avez",
  "This is the full list of your coins, and what each one is worth now.":
    "C'est la liste complète de vos cryptos, et ce que chacune vaut maintenant.",
  "Press a coin's name to see when it was bought, what it cost, and whether it made or lost money.":
    "Appuyez sur le nom d'une crypto pour voir quand elle a été achetée, ce qu'elle a coûté, et si elle a gagné ou perdu de l'argent.",
  "Market: look up any coin": "Marché : cherchez n'importe quelle crypto",
  "Here are the 1,000 largest coins in the world and their prices, whether you own them or not.":
    "Voici les 1 000 plus grandes cryptos du monde et leurs prix, que vous en ayez ou non.",
  "Press the star next to a coin to keep an eye on it.":
    "Appuyez sur l'étoile à côté d'une crypto pour la garder à l'œil.",
  "Alerts: let Folioheron watch for you": "Alertes : laissez Folioheron surveiller pour vous",
  "Choose a coin and a price. Folioheron tells you when the coin gets there, so you don't have to keep checking.":
    "Choisissez une crypto et un prix. Folioheron vous prévient quand la crypto y arrive, vous n'avez donc pas à vérifier sans cesse.",
  "You get one message when the price passes your number, not a stream of them.":
    "Vous recevez un seul message quand le prix passe votre chiffre, pas toute une série.",
  "Wallets: where your coins are kept": "Portefeuilles : où sont gardées vos cryptos",
  "A wallet is a bit like a bank account for coins. Folioheron reads what is in it, and nothing more.":
    "Un portefeuille est un peu comme un compte en banque pour les cryptos. Folioheron lit ce qu'il contient, et rien de plus.",
  "Folioheron can look, but it can never move or spend your coins.":
    "Folioheron peut regarder, mais il ne peut jamais déplacer ni dépenser vos cryptos.",
  "Dashboard: the details": "Tableau de bord : les détails",
  "The same coins with more charts: how the value changed over time, and which coins make up most of it.":
    "Les mêmes cryptos avec plus de graphiques : comment la valeur a changé avec le temps, et quelles cryptos en forment la plus grande part.",
  "That's everything. These coins are pretend, so press whatever you like.":
    "C'est tout. Ces cryptos sont fictives, appuyez donc sur ce que vous voulez.",
  "That's everything. You can take this tour again from the Help page.":
    "C'est tout. Vous pouvez refaire cette visite depuis la page Aide.",
  "Welcome to the demo": "Bienvenue dans la démonstration",
  "Welcome to Folioheron": "Bienvenue dans Folioheron",
  "Close the tour": "Fermer la visite",
  Finish: "Terminer",
  Back: "Retour",
  "Step {0} of {1}": "Étape {0} sur {1}",
  "Folioheron shows what your coins are worth, all in one place.{0}":
    "Folioheron montre ce que valent vos cryptos, au même endroit.{0}",
  "The coins here are pretend, so nothing you press can cost you money.":
    "Ici, les cryptos sont fictives, donc rien de ce que vous touchez ne peut vous coûter d'argent.",
  "Would you like a short tour? It takes about a minute.":
    "Voulez-vous une courte visite ? Elle prend environ une minute.",
  "No, thanks": "Non, merci",
  Loading: "Chargement",
  "This deletes your portfolios, purchases, wallets you follow, alerts and history from Folioheron. You can't undo it, unless you downloaded a backup.":
    "Ceci supprime de Folioheron vos portfolios, achats, portefeuilles suivis, alertes et historique. C'est définitif, sauf si vous avez téléchargé une sauvegarde.",
  "You can start a new demo whenever you like.":
    "Vous pouvez commencer une nouvelle démonstration quand vous voulez.",
  "Your wallet and your coins aren't touched. If you sign in again, you start with an empty Folioheron.":
    "Votre portefeuille et vos cryptos ne sont pas touchés. Si vous vous reconnectez, vous commencez avec un Folioheron vide.",
  "Keep my account": "Garder mon compte",
  "That file is too large to be a Folioheron backup":
    "Ce fichier est trop grand pour être une sauvegarde de Folioheron",
  "This isn't a backup from Folioheron": "Ce n'est pas une sauvegarde de Folioheron",
  "Your backup is back in Folioheron.": "Votre sauvegarde est de retour dans Folioheron.",
  Done: "Terminé",
  "This backup is from {0}. It has {1} ({2}), {3}, {4} and {5}.":
    "Cette sauvegarde date du {0}. Elle contient {1} ({2}), {3}, {4} et {5}.",
  "It takes the place of everything you have in Folioheron now. If you may want that back, download a backup of it first.":
    "Elle remplace tout ce que vous avez dans Folioheron maintenant. Si vous pourriez vouloir le récupérer, téléchargez-en d'abord une sauvegarde.",
  "Choose the file you downloaded earlier. Its name starts with “folioheron-backup”. Nothing changes until you confirm it.":
    "Choisissez le fichier que vous avez téléchargé. Son nom commence par « folioheron-backup ». Rien ne change avant que vous confirmiez.",
  "Replace what I have now": "Remplacer ce que j'ai maintenant",
  "Choose the file": "Choisir le fichier",
  "Your data": "Vos données",
  Backup: "Sauvegarde",
  "A file with your portfolios, purchases, wallets to follow and alerts. Folioheron keeps no copy of it, so put it somewhere safe.":
    "Un fichier avec vos portfolios, achats, portefeuilles suivis et alertes. Folioheron n'en garde aucune copie, mettez-le donc en lieu sûr.",
  "Download a backup": "Télécharger une sauvegarde",
  "Restore a backup": "Restaurer une sauvegarde",
  "Delete my account and all data": "Supprimer mon compte et toutes les données",
  "Delete everything?": "Tout supprimer ?",
  "{0} dropped {1}%": "{0} a baissé de {1}%",
  "{0} fell {1}% in 24 hours and is now at {2}.":
    "{0} a baissé de {1}% en 24 heures et est maintenant à {2}.",
  "New token in your wallet": "Nouvelle crypto dans votre portefeuille",
  "New tokens in your wallet": "Nouvelles cryptos dans votre portefeuille",
  "{0}{1} arrived.": "{0}{1} arrivés.",
  "and {0} more": "et {0} de plus",
  "Pick an alert type": "Choisissez un type d'alerte",
  "Enter a price": "Saisissez un prix",
  "Enter a number above zero": "Saisissez un nombre supérieur à zéro",
  "A drop can't be more than 100%": "Une baisse ne peut pas dépasser 100%",
  "Price goes above": "Le prix passe au-dessus de",
  "Price goes below": "Le prix passe en dessous de",
  "New token": "Nouvelle crypto",
  "This token": "Cette crypto",
  "{0} goes above {1}": "{0} passe au-dessus de {1}",
  "{0} goes below {1}": "{0} passe en dessous de {1}",
  "{0} drops {1}% in 24 hours": "{0} baisse de {1}% en 24 heures",
  "A new token arrives in a synced wallet":
    "Une nouvelle crypto arrive dans un portefeuille synchronisé",
  "Sign in first": "Connectez-vous d'abord",
  "Your session has ended. Sign in again.": "Votre session est terminée. Reconnectez-vous.",
  "That's a lot at once. Wait a minute.": "Cela fait beaucoup d'un coup. Attendez une minute.",
  "This backup file is damaged, so nothing was changed. Try another one.":
    "Ce fichier de sauvegarde est abîmé, rien n'a donc été changé. Essayez-en un autre.",
  "This backup was made by a newer Folioheron":
    "Cette sauvegarde vient d'un Folioheron plus récent",
  "This backup is from the demo, so its coins are pretend":
    "Cette sauvegarde vient de la démonstration, ses cryptos sont donc fictives",
  "There is no such category": "Cette catégorie n'existe pas",
  "That category can't be read just now. Try again in a minute.":
    "Impossible de lire cette catégorie pour l'instant. Réessayez dans une minute.",
  "Folioheron can't be reached. Check your connection.":
    "Impossible de joindre Folioheron. Vérifiez votre connexion.",
  "What {0} did can't be read just now. Try again in a minute.":
    "Impossible de lire l'évolution de {0} pour l'instant. Réessayez dans une minute.",
  "Sync a portfolio with your demo wallet first, so coins can arrive.":
    "Synchronisez d'abord un portfolio avec votre portefeuille de démonstration, pour que des cryptos puissent arriver.",
  "Enjin Coin is above {0}": "Enjin Coin est au-dessus de {0}",
  "Enjin Coin is at {0}. Your alert was set for above {1}.":
    "Enjin Coin est à {0}. Votre alerte était fixée au-dessus de {1}.",
  "{0} drifted from your target": "{0} s'est écarté de votre objectif",
  "{0} {1} instead of {2}": "{0} {1} au lieu de {2}",
  "{0} coins drifted from your target mix": "{0} cryptos se sont écartées de la répartition voulue",
  "Not found": "Introuvable",
  "Pick how it's going first": "Choisissez d'abord comment ça se passe",
  "Write a few words first": "Écrivez d'abord quelques mots",
  "Keep it to {0} characters": "Pas plus de {0} caractères",
  "That's a lot of feedback, thank you. Please try again later.":
    "Cela fait beaucoup d'avis, merci. Réessayez plus tard.",
  "Ethereum couldn't be reached to look that token up. Try again.":
    "Impossible de joindre Ethereum pour chercher cette crypto. Réessayez.",
  "Pick a token from the search": "Choisissez une crypto dans la recherche",
  "{0}m ago": "il y a {0} min",
  "{0}h ago": "il y a {0} h",
  "{0}d ago": "il y a {0} j",
  "Prices of those days can't be read just now. Try again in a minute.":
    "Impossible de lire les prix de ces jours-là pour l'instant. Réessayez dans une minute.",
  "There are no purchases or sales in that file": "Il n'y a ni achats ni ventes dans ce fichier",
  "That file has more than {0} purchases and sales. Download a shorter period.":
    "Ce fichier contient plus de {0} achats et ventes. Téléchargez une période plus courte.",
  "That's a lot of files. Wait a minute.": "Cela fait beaucoup de fichiers. Attendez une minute.",
  "The list of coins can't be read just now":
    "Impossible de lire la liste des cryptos pour l'instant",
  "You can keep up to {0} purchases and sales": "Vous pouvez garder jusqu'à {0} achats et ventes",
  "Your purchases just changed. Choose the file again.":
    "Vos achats viennent de changer. Choisissez le fichier à nouveau.",
  Stablecoins: "Stablecoins",
  "Layer 1 networks": "Réseaux de couche 1",
  "Layer 2 networks": "Réseaux de couche 2",
  "Meme coins": "Cryptos mèmes",
  Gaming: "Jeux",
  "Real-world assets": "Actifs du monde réel",
  "Exchange coins": "Cryptos de plateformes",
  "Privacy coins": "Cryptos de confidentialité",
  "The market can't be read just now. Try again in a minute.":
    "Impossible de lire le marché pour l'instant. Réessayez dans une minute.",
  "Extreme fear": "Peur extrême",
  Fear: "Peur",
  Greed: "Avidité",
  "Extreme greed": "Avidité extrême",
  Name: "Nom",
  "Circulating supply": "Quantité en circulation",
  "That coin isn't on the list. You can add it by its contract address.":
    "Cette crypto n'est pas dans la liste. Vous pouvez l'ajouter avec son adresse de contrat.",
  "That coin isn't on the list": "Cette crypto n'est pas dans la liste",
  "You can watch up to {0} coins": "Vous pouvez suivre jusqu'à {0} cryptos",
  "No coin found at that address. A token too new for CoinGecko has to be on Ethereum.":
    "Aucune crypto trouvée à cette adresse. Une crypto trop récente pour CoinGecko doit être sur Ethereum.",
  "Paste the coin's whole contract address": "Collez l'adresse de contrat entière de la crypto",
  "You can add up to {0} coins{1}": "Vous pouvez ajouter jusqu'à {0} cryptos{1}",
  "in the demo": "dans la démonstration",
  "Say where the coins were and where they went":
    "Dites où étaient les cryptos et où elles sont allées",
  "Those are the same place": "C'est le même endroit",
  "There are no moves to write down": "Il n'y a pas de déplacement à noter",
  "Choose a coin": "Choisissez une crypto",
  "You can keep up to {0} moves": "Vous pouvez garder jusqu'à {0} déplacements",
  "Move not found": "Déplacement introuvable",
  "Synced less than 30 seconds ago": "Synchronisé il y a moins de 30 secondes",
  "Couldn't reach Ethereum. Your last balances are still shown.":
    "Impossible de joindre Ethereum. Vos derniers soldes restent affichés.",
  "{0} on {1}": "{0} sur {1}",
  "Couldn't reach {0}. What you have there may be out of date.":
    "Impossible de joindre {0}. Ce que vous y avez n'est peut-être pas à jour.",
  and: "et",
  "Something in the background failed": "Quelque chose a échoué en arrière-plan",
  "Folioheron has a problem": "Folioheron a un problème",
  "Choose the day it was": "Choisissez le jour où c'était",
  "That day is still to come": "Ce jour n'est pas encore arrivé",
  "There were no coins to buy that long ago":
    "Il n'y avait pas de cryptos à acheter il y a si longtemps",
  "Use up to {0} characters for the wallet or exchange":
    "Pas plus de {0} caractères pour le portefeuille ou la plateforme",
  "Enter an amount, like 1.5": "Saisissez une quantité, comme 1.5",
  "Enter what you got for it, like 250": "Saisissez ce que vous avez reçu, comme 250",
  "Enter what you paid, like 250. Write 0 if it was free.":
    "Saisissez ce que vous avez payé, comme 250. Écrivez 0 si c'était gratuit.",
  "Purchase not found": "Achat introuvable",
  "These already match": "Ces chiffres correspondent déjà",
  "Your browser didn't allow notifications, so nothing was switched on.":
    "Votre navigateur n'a pas autorisé les notifications, rien n'a donc été activé.",
  "Your browser can't reach its notification service.":
    "Votre navigateur ne peut pas joindre son service de notifications.",
  "Folioheron can't send notifications to this browser":
    "Folioheron ne peut pas envoyer de notifications à ce navigateur",
  "This browser's keys are missing. Try again.": "Les clés de ce navigateur manquent. Réessayez.",
  "Alerts are on": "Les alertes sont activées",
  "This is how Folioheron tells you when an alert fires.":
    "C'est ainsi que Folioheron vous prévient quand une alerte se déclenche.",
  "The notification service didn't take it. Try again in a minute.":
    "Le service de notifications n'en a pas voulu. Réessayez dans une minute.",
  "Portfolio not found": "Portfolio introuvable",
  "Say how much you want of each coin": "Dites combien vous voulez de chaque crypto",
  "One of the coins isn't there any more. Open the page again.":
    "Une des cryptos n'est plus là. Rouvrez la page.",
  "Enter a percentage from 0 to 100": "Saisissez un pourcentage de 0 à 100",
  "Together that is {0}%. Keep it to 100%.": "Ensemble, cela fait {0}%. Ne dépassez pas 100%.",
  "Give the portfolio a name": "Donnez un nom au portfolio",
  "Keep the name to 40 characters": "Le nom ne peut pas dépasser 40 caractères",
  "This token has up to {0} decimals": "Cette crypto a jusqu'à {0} décimales",
  "Enter an amount above zero": "Saisissez une quantité supérieure à zéro",
  "You already have a portfolio called {0}": "Vous avez déjà un portfolio nommé {0}",
  "You can have up to {0} portfolios": "Vous pouvez avoir jusqu'à {0} portfolios",
  "Add a wallet to sync with first": "Ajoutez d'abord un portefeuille avec lequel synchroniser",
  "You need at least one portfolio": "Il vous faut au moins un portfolio",
  "That wallet is already in this portfolio": "Ce portefeuille est déjà dans ce portfolio",
  "You can follow up to {0} wallets": "Vous pouvez suivre jusqu'à {0} portefeuilles",
  "This portfolio shows your wallets. Turn sync off to add tokens.":
    "Ce portfolio montre vos portefeuilles. Désactivez la synchronisation pour ajouter des cryptos.",
  "You already have that here. Say when you bought these to add them, or change its amount.":
    "Vous l'avez déjà ici. Dites quand vous avez acheté celles-ci pour les ajouter, ou changez la quantité.",
  "A portfolio holds up to {0} tokens added by hand":
    "Un portfolio contient jusqu'à {0} cryptos ajoutées à la main",
  "money paid in or out, or coins moved within the exchange":
    "argent entré ou sorti, ou cryptos déplacées à l'intérieur de la plateforme",
  "rewards in dollar coins like USDC, which can count as income too":
    "récompenses en cryptos en dollars comme USDC, qui peuvent aussi compter comme revenu",
  "trades, which are in Binance's Trade History instead":
    "échanges, qui se trouvent dans le Trade History de Binance",
  "dollar coins like USDC, which count as dollars":
    "cryptos en dollars comme USDC, qui comptent comme des dollars",
  "trades that weren't completed": "échanges qui n'ont pas abouti",
  "trades with borrowed money, which Folioheron can't work out":
    "échanges avec de l'argent emprunté, que Folioheron ne peut pas calculer",
  "neither a purchase nor a sale": "ni un achat ni une vente",
  "lines that couldn't be read": "lignes qui n'ont pas pu être lues",
  "That's Binance's list of every movement. It has no rewards, deposits or withdrawals of coins in it, and doesn't say what trades cost. Under Orders, open Trade History and export that instead.":
    "C'est la liste de tous les mouvements de Binance. Elle ne contient ni récompenses, ni dépôts, ni retraits de cryptos, et ne dit pas ce que les échanges ont coûté. Dans Orders, ouvrez Trade History et exportez cela à la place.",
  "{0} shows what your wallets hold. Choose a portfolio you keep by hand.":
    "{0} montre ce que contiennent vos portefeuilles. Choisissez un portfolio que vous tenez à la main.",
  "There is no {0} left in that portfolio to take out":
    "Il ne reste plus de {0} à retirer dans ce portfolio",
  "There is only {0} {1} in that portfolio, so more than that can't go out":
    "Il n'y a que {0} {1} dans ce portfolio, il ne peut donc pas en sortir plus",
  "Everything in your {0} portfolios": "Tout ce qu'il y a dans vos {0} portfolios",
  "Your portfolio": "Votre portfolio",
  "{0}, with amounts you typed in": "{0}, avec des quantités que vous avez saisies",
  "{0}, synced with {1}": "{0}, synchronisé avec {1}",
  "{0} wallets": "{0} portefeuilles",
  "Your wallet didn't share an Ethereum account.":
    "Votre portefeuille n'a pas partagé de compte Ethereum.",
  "There's no wallet in this browser yet.":
    "Il n'y a pas encore de portefeuille dans ce navigateur.",
  "Your wallet didn't share an account.": "Votre portefeuille n'a pas partagé de compte.",
  "Sign-in isn't available right now. Try again soon.":
    "La connexion n'est pas disponible pour l'instant. Réessayez bientôt.",
  "{0} Try again.": "{0} Réessayez.",
  "You declined the request in your wallet.":
    "Vous avez refusé la demande dans votre portefeuille.",
  "Sign-in failed. Try again.": "La connexion a échoué. Réessayez.",
  "Your week: no change": "Votre semaine : pas de changement",
  "Your coins are worth {0}, about the same as a week ago.":
    "Vos cryptos valent {0}, à peu près comme il y a une semaine.",
  "Up most: {0}.": "Plus fortes hausses : {0}.",
  "Down most: {0}.": "Plus fortes baisses : {0}.",
  "That time zone doesn't exist": "Ce fuseau horaire n'existe pas",
  "{0} is above {1}": "{0} est au-dessus de {1}",
  "{0} is below {1}": "{0} est en dessous de {1}",
  "{0} is at {1}. Your alert was set for above {2}.":
    "{0} est à {1}. Votre alerte était fixée au-dessus de {2}.",
  "{0} is at {1}. Your alert was set for below {2}.":
    "{0} est à {1}. Votre alerte était fixée en dessous de {2}.",
  "{0} is {1} of your coins now, and you want {2}. Buy {3} to get there.":
    "{0} représente maintenant {1} de vos cryptos, et vous voulez {2}. Achetez {3} pour y arriver.",
  "{0} is {1} of your coins now, and you want {2}. Sell {3} to get there.":
    "{0} représente maintenant {1} de vos cryptos, et vous voulez {2}. Vendez {3} pour y arriver.",
  "Your week: up {0}%": "Votre semaine : hausse de {0}%",
  "Your week: down {0}%": "Votre semaine : baisse de {0}%",
  "Your coins are worth {0}, {1} more than a week ago.":
    "Vos cryptos valent {0}, {1} de plus qu'il y a une semaine.",
  "Your coins are worth {0}, {1} less than a week ago.":
    "Vos cryptos valent {0}, {1} de moins qu'il y a une semaine.",
  "just now": "à l'instant",
  "Watch only": "Suivi seulement",
  "{0} purchase": "{0} achat",
  "{0} purchases": "{0} achats",
  "{0} sale": "{0} vente",
  "{0} sales": "{0} ventes",
  "{0} reward": "{0} récompense",
  "{0} move": "{0} déplacement",
  "{0} moves": "{0} déplacements",
  "{0} time": "{0} fois",
  "{0} trade is": "{0} échange est",
  "{0} trades are": "{0} échanges sont",
  "{0} trade": "{0} échange",
  "{0} trades": "{0} échanges",
  "{0} move is": "{0} déplacement est",
  "{0} moves are": "{0} déplacements sont",
  "{0} portfolio": "{0} portfolio",
  "{0} portfolios": "{0} portfolios",
  "{0} wallet": "{0} portefeuille",
  "{0} alert": "{0} alerte",
  "{0} alerts": "{0} alertes",
  "1 wallet": "1 portefeuille",
  purchase: "achat",
  sale: "vente",
  "Folioheron doesn't speak that language": "Folioheron ne parle pas cette langue",
  "A password, or the secret recovery phrase of your wallet.":
    "Un mot de passe, ou la phrase secrète de récupération de votre portefeuille.",
  "Permission to move or spend your coins.":
    "L'autorisation de déplacer ou de dépenser vos cryptos.",
  "The address of the wallet you sign in with. It's how Folioheron knows you when you come back.":
    "L'adresse du portefeuille avec lequel vous vous connectez. C'est ainsi que Folioheron vous reconnaît quand vous revenez.",
  "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins and the mix you want.":
    "Ce que vous saisissez vous-même : portefeuilles à suivre, portfolios, achats, ventes et déplacements, alertes, cryptos favorites et la répartition voulue.",
  "What your coins were worth over time, for the charts, and the messages Folioheron sent you.":
    "Ce que vos cryptos ont valu au fil du temps, pour les graphiques, et les messages que Folioheron vous a envoyés.",
  "If you switch on the weekly summary: your time zone, so that it comes in the morning.":
    "Si vous activez le résumé de la semaine : votre fuseau horaire, pour qu'il arrive le matin.",
  "There are no ads and no trackers. Folioheron doesn't sell or share what you keep in it. The cookies are only for signing in, and for the text size and language you chose.":
    "Il n'y a ni publicité ni traceur. Folioheron ne vend pas et ne partage pas ce que vous y gardez. Les cookies ne servent qu'à la connexion, et à la taille du texte et à la langue que vous avez choisies.",
  "Vercel runs the website, and Neon its database. Like any website host, Vercel sees the internet address of visitors and notes it in its logs for a short time. Folioheron itself only keeps a scrambled code of it for a few minutes, to stop abuse.":
    "Vercel fait fonctionner le site, et Neon sa base de données. Comme tout hébergeur de sites, Vercel voit l'adresse internet des visiteurs et la garde peu de temps dans ses journaux. Folioheron lui-même n'en garde qu'un code brouillé pendant quelques minutes, pour empêcher les abus.",
  "Prices are looked up by coin, without your wallet or how much you have.":
    "Les prix sont cherchés par crypto, sans votre portefeuille ni ce que vous avez.",
  "When you're signed in with your own wallet, your browser may stay connected to Ably. It only says that something changed, not what.":
    "Quand vous êtes connecté avec votre propre portefeuille, votre navigateur peut rester relié à Ably. Ce service dit seulement que quelque chose a changé, pas quoi.",
  "Notifications on your device travel through the maker of your browser, such as Google or Apple, written so that only your browser can read them.":
    "Les notifications sur votre appareil passent par le fabricant de votre navigateur, comme Google ou Apple, écrites de façon que seul votre navigateur puisse les lire.",
  "{0} and {1} more arrived.": "{0} et {1} de plus sont arrivés.",
  "{0} arrived.": "{0} arrivés.",
  "My wallets": "Mes portefeuilles",
  "Long term": "Long terme",
  "Folioheron reads": "Folioheron lit",
  "Folioheron never": "Folioheron ne fait jamais ceci",
  "{0} (sync off)": "{0} (synchronisation désactivée)",
  Paused: "En pause",
  "Fired, ready again once the price moves back":
    "Déclenchée, prête à nouveau quand le prix revient",
  Coin: "Crypto",
  "Last hour": "Dernière heure",
  "Last 24 hours": "Dernières 24 heures",
  "Last 7 days": "7 derniers jours",
  "Maximum supply": "Quantité maximale",
  "Fully diluted value": "Valeur totalement diluée",
  "Highest ever": "Plus haut historique",
  "Lowest ever": "Plus bas historique",
  "No coins match": "Aucune crypto ne correspond",
  "Try another name, or look in all categories.":
    "Essayez un autre nom, ou cherchez dans toutes les catégories.",
  "Try another name, or add the coin by its contract address.":
    "Essayez un autre nom, ou ajoutez la crypto avec son adresse de contrat.",
  "Choose another category, or all of them.": "Choisissez une autre catégorie, ou toutes.",
  "Nothing on your watch list yet": "Rien dans vos favoris pour l'instant",
  "You haven't added a coin yet": "Vous n'avez pas encore ajouté de crypto",
  "Press Add a coin and paste its contract address.":
    "Appuyez sur Ajouter une crypto et collez son adresse de contrat.",
  "Which coin?": "Quelle crypto ?",
  "How much?": "Combien ?",
  "On which day?": "Quel jour ?",
  "Where was it?": "Où était-elle ?",
  "Where did it go?": "Où est-elle allée ?",
  "When a token reaches a price": "Quand une crypto atteint un prix",
  "When a token falls to a price": "Quand une crypto descend à un prix",
  "When a token falls by a percentage": "Quand une crypto baisse d'un pourcentage",
  "When one arrives in a synced wallet": "Quand il en arrive une dans un portefeuille synchronisé",
  "That's a lot of demos. Wait a minute and try again.":
    "Cela fait beaucoup de démonstrations. Attendez une minute et réessayez.",
  "White paper": "Livre blanc",
  Explorer: "Explorateur",
  "Source code": "Code source",
  "Balances are up to date, but prices couldn't be refreshed.":
    "Les soldes sont à jour, mais les prix n'ont pas pu être actualisés.",
  "Ethereum didn't answer, so your wallet couldn't be checked. Try again in a minute.":
    "Ethereum n'a pas répondu, votre portefeuille n'a donc pas pu être vérifié. Réessayez dans une minute.",
  "That signature wasn't accepted.": "Cette signature n'a pas été acceptée.",
  "The demo couldn't start.": "La démonstration n'a pas pu démarrer.",
  "coins sent away, which can be a payment or a move":
    "cryptos envoyées ailleurs, ce qui peut être un paiement ou un déplacement",
  "transactions with a token Folioheron doesn't know":
    "transactions avec une crypto que Folioheron ne connaît pas",
  "The coins you bought first count as sold first. Coins kept for more than a year are long-term.":
    "Les cryptos achetées en premier comptent comme vendues en premier. Les cryptos gardées plus d'un an sont à long terme.",
  "Since 2025 the IRS wants this worked out for each wallet or account on its own. Folioheron does that with the wallet or exchange written with each purchase and sale. Without one, and for sales before 2025, it takes all your coins of a kind together.":
    "Depuis 2025, l'IRS (le fisc américain) veut un calcul séparé pour chaque portefeuille ou compte. Folioheron le fait avec le portefeuille ou la plateforme noté avec chaque achat et vente. Sans cela, et pour les ventes d'avant 2025, il prend ensemble toutes vos cryptos d'une même sorte.",
  "When you sold more in a place than you bought there, Folioheron takes the rest from the coins you bought first elsewhere, as if you had moved them. The report says where it did. Write your moves down under Purchases and sales, and it uses those.":
    "Quand vous avez vendu plus à un endroit que vous n'y avez acheté, Folioheron prend le reste dans les cryptos achetées en premier ailleurs, comme si vous les aviez déplacées. Le rapport dit où il l'a fait. Notez vos déplacements dans Achats et ventes, et il utilisera ceux-là.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.":
    "Échanger une crypto contre une autre, ou payer avec, compte aussi comme une vente. Elle n'est ici que si vous l'avez notée ou importée comme telle.",
  "Rewards and staking usually count as income in the year they came in, for what they were worth that day. That is also what they cost when you sell them.":
    "Les récompenses et le staking comptent en général comme un revenu l'année où ils arrivent, pour ce qu'ils valaient ce jour-là. C'est aussi ce qu'ils coûtent quand vous les vendez.",
  "Which box to tick on Form 8949 depends on whether you got a Form 1099-DA from your exchange. Compare the amounts with that form.":
    "La case à cocher sur le formulaire 8949 dépend de si vous avez reçu un formulaire 1099-DA de votre plateforme. Comparez les montants avec ce formulaire.",
  "This is a record to help you, not tax advice.":
    "Ceci est un relevé pour vous aider, pas un conseil fiscal.",
  Other: "Autre",
  "{0} (by hand)": "{0} (à la main)",
  "What your coins are worth, and alerts when prices move.":
    "Ce que valent vos cryptos, et des alertes quand les prix bougent.",
  "Press the Share button: a square with an arrow pointing up.":
    "Appuyez sur le bouton Partager : un carré avec une flèche vers le haut.",
  "Scroll down and press “Add to Home Screen”.":
    "Faites défiler vers le bas et appuyez sur « Sur l'écran d'accueil ».",
  "Press “Add”. Folioheron is now between your other apps.":
    "Appuyez sur « Ajouter ». Folioheron est maintenant parmi vos autres applications.",
  "Open the browser's menu: the three dots in a corner.":
    "Ouvrez le menu du navigateur : les trois points dans un coin.",
  "Press “Add to Home screen” or “Install app”.":
    "Appuyez sur « Ajouter à l'écran d'accueil » ou « Installer l'application ».",
  "Press “Install” or “Add”. Folioheron is now between your other apps.":
    "Appuyez sur « Installer » ou « Ajouter ». Folioheron est maintenant parmi vos autres applications.",
  "You're inside a wallet's app, which can't do this.":
    "Vous êtes dans l'application d'un portefeuille, qui ne peut pas faire cela.",
  "Open Folioheron in Safari or Chrome, and look for this again.":
    "Ouvrez Folioheron dans Safari ou Chrome, et cherchez ceci à nouveau.",
  "Open the File menu at the top of the screen.": "Ouvrez le menu Fichier en haut de l'écran.",
  "Choose “Add to Dock”.": "Choisissez « Ajouter au Dock ».",
  "In Chrome or Edge, look at the right end of the address bar.":
    "Dans Chrome ou Edge, regardez à droite de la barre d'adresse.",
  "Press the small icon to install Folioheron. Other browsers may not have it.":
    "Cliquez sur la petite icône pour installer Folioheron. D'autres navigateurs ne l'ont peut-être pas.",
  "Folioheron on your home screen": "Folioheron sur votre écran d'accueil",
  "Folioheron as an app": "Folioheron comme application",
  "It opens like any other app. It's free, and there's no app store involved.":
    "Il s'ouvre comme n'importe quelle application. C'est gratuit, et sans passer par un magasin d'applications.",
  "Folioheron is installed. Look for its icon between your other apps.":
    "Folioheron est installé. Cherchez son icône parmi vos autres applications.",
  "Install Folioheron": "Installer Folioheron",
  "For now, this opens the demo only. For your own coins, open Folioheron inside your wallet's app.":
    "Pour l'instant, ceci n'ouvre que la démonstration. Pour vos propres cryptos, ouvrez Folioheron dans l'application de votre portefeuille.",
  "Agree in your wallet's app, then come back here.":
    "Acceptez dans l'application de votre portefeuille, puis revenez ici.",
  "Open MetaMask": "Ouvrir MetaMask",
  "Another wallet app": "Une autre application de portefeuille",
  "Use a wallet app on your phone": "Utiliser une application de portefeuille sur votre téléphone",
  "Your account": "Votre compte",
  "About this demo": "À propos de cette démonstration",
  "To read what is in a wallet, Folioheron asks services that read the Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche networks, such as Alchemy, about its address. They aren't told whose it is.":
    "Pour lire ce que contient un portefeuille, Folioheron interroge sur son adresse des services qui lisent les réseaux Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain et Avalanche, comme Alchemy. On ne leur dit pas à qui elle est.",
  "Couldn't reach {0}. Your last balances are still shown.":
    "Impossible de joindre {0}. Vos derniers soldes restent affichés.",
  "That is the key to all your addresses. Enter one Bitcoin address.":
    "C'est la clé de toutes vos adresses. Saisissez une seule adresse Bitcoin.",
  "Enter an Ethereum, Bitcoin or Solana address, or an ENS name":
    "Saisissez une adresse Ethereum, Bitcoin ou Solana, ou un nom ENS",
  "Folioheron can only read past transactions on Ethereum and its networks":
    "Folioheron ne peut lire les transactions passées que sur Ethereum et ses réseaux",
  "0x..., name.eth or bc1...": "0x..., nom.eth ou bc1...",
  "Works with Ethereum, Bitcoin and Solana. Most Bitcoin wallets use a new address each time, so add every address that holds coins.":
    "Marche avec Ethereum, Bitcoin et Solana. La plupart des portefeuilles Bitcoin utilisent une nouvelle adresse à chaque fois, ajoutez donc chaque adresse qui contient des cryptos.",
  "For a Bitcoin address it asks mempool.space or Blockstream, and for a Solana address Alchemy or Solana's public service.":
    "Pour une adresse Bitcoin, il interroge mempool.space ou Blockstream, et pour une adresse Solana, Alchemy ou le service public de Solana.",
  "Bitcoin only shows coins coming in and going out, not what was paid for them. Folioheron lists the times coins came in, and you can count those as bought that day.":
    "Bitcoin montre seulement les cryptos qui entrent et sortent, pas ce qui a été payé. Folioheron liste les fois où des cryptos sont entrées, et vous pouvez les compter comme achetées ce jour-là.",
  "Tick the box above to count what came in.":
    "Cochez la case ci-dessus pour compter ce qui est entré.",
  "No coins came in from outside your wallets.":
    "Aucune crypto n'est entrée depuis l'extérieur de vos portefeuilles.",
  "The whole wallet, with all its addresses": "Le portefeuille entier, avec toutes ses adresses",
  "Works with Ethereum, Bitcoin and Solana. Most Bitcoin wallets use a new address each time. To follow all of them at once, paste the wallet's public key, which starts with xpub, ypub or zpub.":
    "Marche avec Ethereum, Bitcoin et Solana. La plupart des portefeuilles Bitcoin utilisent une nouvelle adresse à chaque fois. Pour toutes les suivre d'un coup, collez la clé publique du portefeuille, qui commence par xpub, ypub ou zpub.",
  "That looks like a secret that can spend your coins. Never paste it anywhere. Folioheron only needs a public address.":
    "Cela ressemble à un secret qui permet de dépenser vos cryptos. Ne le collez jamais nulle part. Folioheron n'a besoin que d'une adresse publique.",
  "Add this whole Bitcoin wallet?": "Ajouter ce portefeuille Bitcoin entier ?",
  "Folioheron will find all its addresses, also the ones it uses later.":
    "Folioheron trouvera toutes ses adresses, y compris celles qu'il utilisera plus tard.",
  "This key can't move or spend your coins.":
    "Cette clé ne peut ni déplacer ni dépenser vos cryptos.",
  "Whoever has it can see everything this wallet has, did and will do. Don't share it with people you don't trust.":
    "Toute personne qui l'a peut voir tout ce que ce portefeuille contient, a fait et fera. Ne la partagez pas avec des gens en qui vous n'avez pas confiance.",
  "Folioheron keeps the key until you remove the wallet. The Bitcoin services it asks only get single addresses, never the key.":
    "Folioheron garde la clé jusqu'à ce que vous retiriez le portefeuille. Les services Bitcoin qu'il interroge ne reçoivent que des adresses isolées, jamais la clé.",
  "Finding its addresses...": "Recherche de ses adresses...",
  "Add the whole wallet": "Ajouter le portefeuille entier",
  "Confirm that you want to add a whole Bitcoin wallet":
    "Confirmez que vous voulez ajouter un portefeuille Bitcoin entier",
  "Couldn't reach Bitcoin. Try again in a minute.":
    "Impossible de joindre Bitcoin. Réessayez dans une minute.",
  "Nothing was ever received in this wallet, so Folioheron can't tell which addresses it uses. Add it once something came in.":
    "Ce portefeuille n'a jamais rien reçu, Folioheron ne peut donc pas savoir quelles adresses il utilise. Ajoutez-le quand quelque chose y sera entré.",
  "If you add a whole Bitcoin wallet, Folioheron keeps its public key until you remove it. That key can't spend anything, but it shows everything the wallet does. Those services are asked about its addresses one by one, and never get the key.":
    "Si vous ajoutez un portefeuille Bitcoin entier, Folioheron garde sa clé publique jusqu'à ce que vous le retiriez. Cette clé ne peut rien dépenser, mais elle montre tout ce que fait le portefeuille. Ces services sont interrogés sur ses adresses une par une, et ne reçoivent jamais la clé.",
  "Value over time": "Valeur au fil du temps",
  Permissions: "Autorisations",
  "Cancel it": "Annuler",
  "Cancel {0} for {1}": "Annuler {0} pour {1}",
  "A personal address": "Une adresse personnelle",
  "An app Folioheron doesn't know": "Une application que Folioheron ne connaît pas",
  "May take everything you have of {0} on {1}": "Peut prendre tout ce que vous avez de {0} sur {1}",
  "May take all your {0} on {1}, without a limit": "Peut prendre tous vos {0} sur {1}, sans limite",
  "May take up to {0} {1} on {2}": "Peut prendre jusqu'à {0} {1} sur {2}",
  "Folioheron doesn't know what a collection is worth.":
    "Folioheron ne sait pas ce que vaut une collection.",
  "That is {0} right now.": "Cela fait {0} en ce moment.",
  "There is nothing to take right now, but there is once you receive some.":
    "Il n'y a rien à prendre en ce moment, mais il y en aura quand vous en recevrez.",
  "Apps don't use personal addresses for this, but thieves do. Cancel it if you don't know who this is.":
    "Les applications n'utilisent pas d'adresses personnelles pour cela, mais les voleurs si. Annulez si vous ne savez pas qui c'est.",
  "Looking through everything this wallet did. This can take half a minute.":
    "Examen de tout ce que ce portefeuille a fait. Cela peut prendre une demi-minute.",
  "To swap or lend a coin, an app asks your wallet for permission to take it. That permission stays after you're done, so if the app is broken into, or was a trick, your coins can be taken later.":
    "Pour échanger ou prêter une crypto, une application demande à votre portefeuille l'autorisation de la prendre. Cette autorisation reste après coup, donc si l'application est piratée, ou était un piège, vos cryptos peuvent être prises plus tard.",
  "These are examples, as this is a pretend wallet. The first one is what a trick looks like.":
    "Ce sont des exemples, car ce portefeuille est fictif. Le premier montre à quoi ressemble un piège.",
  "Couldn't read {0} just now, so permissions there are missing.":
    "Impossible de lire {0} pour l'instant, il manque donc les autorisations qui s'y trouvent.",
  "Folioheron found nobody who may take coins out of this wallet.":
    "Folioheron n'a trouvé personne qui puisse prendre des cryptos dans ce portefeuille.",
  "“Cancel it” opens Revoke.cash, a well-known site that isn't part of Folioheron. Connect this wallet there and press “Revoke”. The network asks a small fee. Folioheron can't do it for you, because it never moves or changes anything.":
    "« Annuler » ouvre Revoke.cash, un site connu qui ne fait pas partie de Folioheron. Connectez-y ce portefeuille et appuyez sur « Revoke ». Le réseau demande de petits frais. Folioheron ne peut pas le faire pour vous, car il ne déplace et ne change jamais rien.",
  "This wallet did a lot, so Folioheron only looked back to {0}.":
    "Ce portefeuille a fait beaucoup de choses, Folioheron n'est donc remonté que jusqu'au {0}.",
  "Permissions that were given by only signing a message can be missing here. <0>Revoke.cash</0> looks for those too.":
    "Les autorisations données par la simple signature d'un message peuvent manquer ici. <0>Revoke.cash</0> les cherche aussi.",
  "Only wallets on Ethereum and its networks have permissions":
    "Seuls les portefeuilles sur Ethereum et ses réseaux ont des autorisations",
  "Folioheron can't read permissions here yet":
    "Folioheron ne peut pas encore lire les autorisations ici",
  "The permissions can't be read just now. Try again in a minute.":
    "Impossible de lire les autorisations pour l'instant. Réessayez dans une minute.",
  "Now and then, open Wallets and press “Permissions” to see which apps may take coins out of your wallet. Cancel the ones you don't use.":
    "De temps en temps, ouvrez Portefeuilles et appuyez sur « Autorisations » pour voir quelles applications peuvent prendre des cryptos dans votre portefeuille. Annulez celles que vous n'utilisez pas.",
  "Light or dark": "Clair ou sombre",
  Light: "Clair",
  Dark: "Sombre",
  "Same as my device": "Comme mon appareil",
  "Light is often easier to read outdoors. For all of Folioheron, on this device.":
    "Le clair est souvent plus facile à lire dehors. Pour tout Folioheron, sur cet appareil.",
  Currency: "Devise",
  "There is no exchange rate just now, so amounts are in US dollars for the moment.":
    "Il n'y a pas de taux de change en ce moment, les montants sont donc en dollars américains pour l'instant.",
  "{0} more, with nothing to take right now": "{0} de plus, sans rien à prendre en ce moment",
  "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins, your goal and the mix you want.":
    "Ce que vous saisissez vous-même : portefeuilles à suivre, portfolios, achats, ventes et déplacements, alertes, cryptos favorites, votre objectif et la répartition voulue.",
  "What should all your coins be worth, in US dollars?":
    "Combien toutes vos cryptos devraient-elles valoir, en dollars américains ?",
  "By when?": "Pour quand ?",
  "Save goal": "Enregistrer l'objectif",
  "Remove goal": "Retirer l'objectif",
  "{0} of {1}": "{0} sur {1}",
  "Your goal": "Votre objectif",
  "Set a goal": "Fixer un objectif",
  "You made it.": "Vous avez réussi.",
  "{0} to go. If prices stayed as they are, that is {1} a month until {2}.":
    "Encore {0}. Si les prix restaient comme ils sont, cela ferait {1} par mois jusqu'au {2}.",
  "{0} to go. The day you picked was {1}.":
    "Encore {0}. Le jour que vous aviez choisi était le {1}.",
  "{0} to go. Folioheron tells you when you get there.":
    "Encore {0}. Folioheron vous prévient quand vous y êtes.",
  "Pick an amount for all your coins together, and see how far along you are.":
    "Choisissez un montant pour toutes vos cryptos ensemble, et voyez où vous en êtes.",
  "Enter an amount of at least $1": "Saisissez un montant d'au moins $1",
  "Choose a day, or leave it empty": "Choisissez un jour, ou laissez vide",
  "That day is too far away": "Ce jour est trop lointain",
  "Choose a day that is still to come": "Choisissez un jour qui n'est pas encore arrivé",
  "You reached your goal": "Vous avez atteint votre objectif",
  "Your coins are worth {0}, and your goal was {1}.":
    "Vos cryptos valent {0}, et votre objectif était de {1}.",
  "every week": "chaque semaine",
  "every two weeks": "toutes les deux semaines",
  "every month": "chaque mois",
  "Choose how often": "Choisissez la fréquence",
  "Choose how many years": "Choisissez combien d'années",
  "Past prices can't be read just now. Try again in a minute.":
    "Impossible de lire les anciens prix pour l'instant. Réessayez dans une minute.",
  "Choose a day from tomorrow on, within a year":
    "Choisissez un jour à partir de demain, dans l'année qui vient",
  "You can have up to {0} reminders": "Vous pouvez avoir jusqu'à {0} rappels",
  "Your plan: buy {0} of {1}": "Votre plan : acheter {0} de {1}",
  "Buying regularly": "Acheter régulièrement",
  "What if you had bought a coin for the same amount, again and again?":
    "Et si vous aviez acheté une crypto pour le même montant, encore et encore ?",
  "What if you had bought it regularly?": "Et si vous l'aviez achetée régulièrement ?",
  "You would have paid": "Vous auriez payé",
  "All at once on the first day": "Tout d'un coup le premier jour",
  "from buying {0} regularly since {1}": "en achetant {0} régulièrement depuis le {1}",
  "This is what happened in the past, without fees and taxes. It says nothing about what comes next.":
    "C'est ce qui s'est passé, sans les frais ni les impôts. Cela ne dit rien de la suite.",
  "Remind me": "Me le rappeler",
  "Folioheron can remind you of the plan above, at 9 in the morning. It comes in <0>Alerts</0>, and to devices with alerts on. Folioheron never buys anything by itself.":
    "Folioheron peut vous rappeler le plan ci-dessus, à 9 heures du matin. Le rappel arrive dans <0>Alertes</0>, et sur les appareils où les alertes sont activées. Folioheron n'achète jamais rien de lui-même.",
  "First reminder": "Premier rappel",
  "{0} of {1}, {2}": "{0} de {1}, {2}",
  "Next on {0}": "Prochain le {0}",
  "Stop the reminder for {0}": "Arrêter le rappel pour {0}",
  Stop: "Arrêter",
  "The plan": "Le plan",
  "Amount in US dollars": "Montant en dollars américains",
  "How often": "À quelle fréquence",
  "For how long": "Pendant combien de temps",
  "The last year": "L'année passée",
  "The last {0} years": "Les {0} dernières années",
  "Find a coin": "Trouver une crypto",
  Paid: "Payé",
  Worth: "Vaut",
  "From {0} until now, {1} was paid, and it became worth {2}. The lowest it was worth is {3}, the highest {4}.":
    "Du {0} à maintenant, {1} ont été payés, et sont devenus {2}. Le moins que cela ait valu est {3}, le plus {4}.",
  "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins, famous wallets you follow, notes about coins and when to remind you of them, reminders to buy, your selling plan, loans to watch, where your coins are kept, your goal and the mix you want.":
    "Ce que vous saisissez vous-même : portefeuilles à suivre, portfolios, achats, ventes et déplacements, alertes, cryptos favorites, portefeuilles célèbres que vous suivez, notes sur des cryptos et quand vous les rappeler, rappels d'achat, votre plan de vente, prêts à surveiller, où vos cryptos sont conservées, votre objectif et la répartition voulue.",
  "You wanted to be reminded every week. Folioheron never buys anything by itself.":
    "Vous vouliez un rappel chaque semaine. Folioheron n'achète jamais rien de lui-même.",
  "You wanted to be reminded every two weeks. Folioheron never buys anything by itself.":
    "Vous vouliez un rappel toutes les deux semaines. Folioheron n'achète jamais rien de lui-même.",
  "You wanted to be reminded every month. Folioheron never buys anything by itself.":
    "Vous vouliez un rappel chaque mois. Folioheron n'achète jamais rien de lui-même.",
  "Hide amounts": "Masquer les montants",
  "Show amounts": "Afficher les montants",
  "Prices, and signs that a coin could be a scam, are looked up by coin, without your wallet or how much you have. Exchange rates are looked up by currency, without the days you bought or sold on.":
    "Les prix, et les signes qu'une crypto pourrait être une arnaque, sont cherchés par crypto, sans votre portefeuille ni ce que vous avez. Les taux de change sont cherchés par devise, sans les jours où vous avez acheté ou vendu.",
  "People who buy it may not be able to sell it again.":
    "Ceux qui l'achètent ne pourront peut-être pas la revendre.",
  "It is known for being sent to strangers to trick them.":
    "Elle est connue pour être envoyée à des inconnus afin de les piéger.",
  "It pretends to be another, well-known coin.":
    "Elle se fait passer pour une autre crypto, bien connue.",
  "Its makers can change how much of it you have, or take it away.":
    "Ses créateurs peuvent changer la quantité que vous avez, ou vous la prendre.",
  "It can't be sent on or sold.": "Elle ne peut être ni renvoyée ni vendue.",
  "Selling it costs a fee of {0}%, on top of the usual ones.":
    "La vendre coûte {0}% de frais, en plus des frais habituels.",
  "Buying it costs a fee of {0}%, on top of the usual ones.":
    "L'acheter coûte {0}% de frais, en plus des frais habituels.",
  "You can't sell all of it at once.": "Vous ne pouvez pas tout vendre d'un coup.",
  "Its makers can stop everyone from sending or selling it.":
    "Ses créateurs peuvent empêcher tout le monde de l'envoyer ou de la vendre.",
  "Its makers can block single wallets from sending or selling it.":
    "Ses créateurs peuvent empêcher certains portefeuilles de l'envoyer ou de la vendre.",
  "Its makers can raise the fee for buying and selling.":
    "Ses créateurs peuvent augmenter les frais d'achat et de vente.",
  "Its makers can create more of it at any time, which can push the price down.":
    "Ses créateurs peuvent en créer davantage à tout moment, ce qui peut faire baisser le prix.",
  "Its makers don't show how it works, so nobody can check it.":
    "Ses créateurs ne montrent pas comment elle marche, personne ne peut donc le vérifier.",
  "It hides who controls it.": "Elle cache qui la contrôle.",
  "This coin shows signs of a scam": "Cette crypto montre des signes d'arnaque",
  "Some things to know before you buy": "Quelques points à connaître avant d'acheter",
  "No warning signs found": "Aucun signe d'alerte trouvé",
  "Safety check": "Contrôle de sécurité",
  "Don't buy it. If it turned up in your wallet by itself, leave it alone and don't open any website it names.":
    "Ne l'achetez pas. Si elle est apparue toute seule dans votre portefeuille, n'y touchez pas et n'ouvrez aucun site qu'elle mentionne.",
  "Nobody has checked {0} yet. Be careful with coins that nobody knows.":
    "Personne n'a encore vérifié {0}. Méfiez-vous des cryptos que personne ne connaît.",
  "This can't be checked just now. It will appear here once it can.":
    "Impossible de vérifier ceci pour l'instant. Cela apparaîtra ici dès que possible.",
  "Looked at on {0}.": "Vérifié le {0}.",
  NFTs: "NFT",
  "No picture": "Pas d'image",
  "Looking for NFTs": "Recherche de NFT",
  "No NFTs found in this wallet.": "Aucun NFT trouvé dans ce portefeuille.",
  "{0} couldn't be read just now.": "Impossible de lire {0} pour l'instant.",
  "This wallet has more than Folioheron reads. These are the newest.":
    "Ce portefeuille en contient plus que Folioheron n'en lit. Voici les plus récents.",
  "Pictures, tickets and other single things in your Ethereum wallets":
    "Images, billets et autres objets uniques dans vos portefeuilles Ethereum",
  "Nothing to show yet": "Rien à montrer pour l'instant",
  "Folioheron looks for NFTs in Ethereum wallets. Add one under <0>Wallets</0>.":
    "Folioheron cherche des NFT dans les portefeuilles Ethereum. Ajoutez-en un dans <0>Portefeuilles</0>.",
  "They aren't part of your total, because nobody can say what one is worth until it's sold. NFTs that look like junk or a trap are left out. If a stranger sends you one, don't open any website it names.":
    "Ils ne font pas partie de votre total, car personne ne peut dire ce que vaut l'un d'eux avant qu'il soit vendu. Les NFT qui ressemblent à du déchet ou à un piège sont laissés de côté. Si un inconnu vous en envoie un, n'ouvrez aucun site qu'il mentionne.",
  "Folioheron only finds NFTs on Ethereum and its networks":
    "Folioheron ne trouve des NFT que sur Ethereum et ses réseaux",
  "Folioheron can't look for NFTs here yet": "Folioheron ne peut pas encore chercher de NFT ici",
  "The NFTs can't be read just now. Try again in a minute.":
    "Impossible de lire les NFT pour l'instant. Réessayez dans une minute.",
  "Fees paid": "Frais payés",
  Transactions: "Transactions",
  Fees: "Frais",
  "Under a cent": "Moins d'un centime",
  "No fees found": "Aucuns frais trouvés",
  "These wallets haven't paid for a transaction yet.":
    "Ces portefeuilles n'ont encore payé aucune transaction.",
  "Fees altogether": "Total des frais",
  "For one transaction, at what the coins were worth that day":
    "Pour une transaction, à ce que les cryptos valaient ce jour-là",
  "For {0} transactions, at what the coins were worth on the day":
    "Pour {0} transactions, à ce que les cryptos valaient chaque jour",
  "By network": "Par réseau",
  Network: "Réseau",
  "By month": "Par mois",
  Month: "Mois",
  "Looking through everything your wallets did. This can take up to a minute.":
    "Examen de tout ce que vos portefeuilles ont fait. Cela peut prendre jusqu'à une minute.",
  "{0} couldn't be read just now, so some fees are missing.":
    "Impossible de lire {0} pour l'instant, il manque donc certains frais.",
  "There is more than Folioheron can read at once. The numbers are only complete since {0}.":
    "Il y en a plus que Folioheron ne peut en lire d'un coup. Les chiffres ne sont complets que depuis le {0}.",
  "Folioheron can't look up fees here yet": "Folioheron ne peut pas encore chercher les frais ici",
  "The fees can't be read just now. Try again in a minute.":
    "Impossible de lire les frais pour l'instant. Réessayez dans une minute.",
  "My coins": "Mes cryptos",
  "since I bought them": "depuis que je les ai achetées",
  "in the last 24 hours": "ces dernières 24 heures",
  "Up the most": "Plus fortes hausses",
  "Example from the demo": "Exemple de la démonstration",
  "A picture to share": "Une image à partager",
  "Which gain to show": "Quel gain montrer",
  "Since you bought": "Depuis votre achat",
  "Name the coins that rose the most": "Nommer les cryptos qui ont le plus monté",
  "None of your coins rose in that time.": "Aucune de vos cryptos n'a monté pendant cette période.",
  "It only shows percentages, never amounts or your wallet. It is made on your device, and Folioheron doesn't keep it.":
    "Elle ne montre que des pourcentages, jamais les montants ni votre portefeuille. Elle est faite sur votre appareil, et Folioheron ne la garde pas.",
  "The picture couldn't be made in this browser.":
    "L'image n'a pas pu être faite dans ce navigateur.",
  "Save the picture": "Enregistrer l'image",
  "Make a picture to share": "Faire une image à partager",
  "Share it": "La partager",
  "Covers what you have and what it's worth, for when someone can see your screen. Prices and percentages stay. Notifications have their own switch, under Alerts. The eye next to your total does the same.":
    "Couvre ce que vous avez et ce que cela vaut, pour quand quelqu'un peut voir votre écran. Les prix et les pourcentages restent. Les notifications ont leur propre réglage, dans Alertes. L'œil à côté de votre total fait la même chose.",
  "If you switch on notifications: the address your browser gives for them, the language to write them in, and whether they may show amounts.":
    "Si vous activez les notifications : l'adresse que votre navigateur donne pour elles, la langue dans laquelle les écrire, et si elles peuvent montrer des montants.",
  "Show amounts in notifications": "Montrer les montants dans les notifications",
  "Anyone who sees your lock screen can read what you have.":
    "Toute personne qui voit votre écran verrouillé peut lire ce que vous avez.",
  "What you have is covered, so nobody can read it on your lock screen. Prices stay, and Folioheron itself shows everything.":
    "Ce que vous avez est couvert, personne ne peut donc le lire sur votre écran verrouillé. Les prix restent, et Folioheron lui-même montre tout.",
  "Choose whether amounts are shown": "Choisissez si les montants sont montrés",
  "Signs of a scam": "Signes d'arnaque",
  "Don't buy it. If you already have it, you can still add it to keep track of it.":
    "Ne l'achetez pas. Si vous l'avez déjà, vous pouvez quand même l'ajouter pour la suivre.",
  "My total falls": "Mon total baisse",
  "My total rises": "Mon total monte",
  "When all your coins together lose a percentage in a day":
    "Quand toutes vos cryptos ensemble perdent un pourcentage en un jour",
  "When all your coins together gain a percentage in a day":
    "Quand toutes vos cryptos ensemble gagnent un pourcentage en un jour",
  "All your coins together fall {0}% in 24 hours":
    "Toutes vos cryptos ensemble baissent de {0}% en 24 heures",
  "All your coins together rise {0}% in 24 hours":
    "Toutes vos cryptos ensemble montent de {0}% en 24 heures",
  "Your coins fell {0}% in a day": "Vos cryptos ont baissé de {0}% en un jour",
  "Your coins rose {0}% in a day": "Vos cryptos ont monté de {0}% en un jour",
  "Together they are worth {0} now, {1} less than 24 hours ago.":
    "Ensemble, elles valent {0} maintenant, {1} de moins qu'il y a 24 heures.",
  "Together they are worth {0} now, {1} more than 24 hours ago.":
    "Ensemble, elles valent {0} maintenant, {1} de plus qu'il y a 24 heures.",
  "Rise in percent": "Hausse en pour cent",
  "Enter a rise of up to 1000%": "Saisissez une hausse de 1000% au plus",
  "It goes by prices, so buying or selling doesn't set it off.":
    "Elle suit les prix, donc acheter ou vendre ne la déclenche pas.",
  "Fired, ready again once your total moves back":
    "Déclenchée, prête à nouveau quand votre total revient",
  "What your wallets paid the networks for their transactions":
    "Ce que vos portefeuilles ont payé aux réseaux pour leurs transactions",
  "Folioheron looks up fees in what your wallets did. Add one under <0>Wallets</0>.":
    "Folioheron cherche les frais dans ce que vos portefeuilles ont fait. Ajoutez-en un dans <0>Portefeuilles</0>.",
  "A transaction that failed costs a fee too, and those aren't counted here. Neither is what an exchange or app kept for itself.":
    "Une transaction qui échoue coûte aussi des frais, et ceux-là ne sont pas comptés ici. Ce qu'une plateforme ou une application a gardé pour elle non plus.",
  "What your staked SOL earned couldn't be read just now. Try again later.":
    "Impossible de lire ce que vos SOL en staking ont rapporté pour l'instant. Réessayez plus tard.",
  "Rewards for staked SOL are added up about once a month, at that month's usual price. If you put SOL in or took it out in between, the amount is an estimate.":
    "Les récompenses des SOL en staking sont additionnées environ une fois par mois, au prix habituel de ce mois. Si vous avez ajouté ou retiré des SOL entre-temps, la quantité est une estimation.",
  "They go back to {0}.": "Elles remontent jusqu'au {0}.",
  "Compare two coins": "Comparer deux cryptos",
  "Compare with another coin": "Comparer avec une autre crypto",
  "How they moved from the same start, and how large they are":
    "Leur évolution depuis le même départ, et leur taille",
  "No coin by that name. You can add it in Market Watch by its contract address.":
    "Aucune crypto de ce nom. Vous pouvez l'ajouter dans Marché avec son adresse de contrat.",
  "Place by market cap": "Rang par capitalisation",
  "Since its highest": "Depuis son plus haut",
  "How they moved": "Leur évolution",
  "They did just as well {0}": "Elles ont fait aussi bien l'une que l'autre {0}",
  "{0} did better {1}": "{0} a fait mieux {1}",
  "Nobody recorded prices for both coins in that time.":
    "Personne n'a relevé de prix pour les deux cryptos pendant cette période.",
  "What a coin did in the past doesn't say what it will do next.":
    "Ce qu'une crypto a fait dans le passé ne dit pas ce qu'elle fera ensuite.",
  "{0} moved {1} and {2} moved {3} {4}.": "{0} a bougé de {1} et {2} de {3} {4}.",
  "An automatic check by <0>GoPlus</0>. When it says that a coin can't be sold, Honeypot.is tries that too. Both can miss things or be wrong, and they don't say whether the price will rise.":
    "Un contrôle automatique de <0>GoPlus</0>. Quand il dit qu'une crypto ne peut pas être vendue, Honeypot.is essaie aussi. Les deux peuvent manquer des choses ou se tromper, et ils ne disent pas si le prix va monter.",
  "Coins leave": "Départ de cryptos",
  "When something is sent out of a synced wallet, so you notice if it wasn't you":
    "Quand quelque chose est envoyé depuis un portefeuille synchronisé, pour le remarquer si ce n'était pas vous",
  "Coins leave a synced wallet": "Des cryptos quittent un portefeuille synchronisé",
  "Less than $1 doesn't set it off, as that is mostly a network fee. Folioheron can only tell you. It can't stop or take back a transaction.":
    "Moins de $1 ne la déclenche pas, car ce sont surtout des frais de réseau. Folioheron peut seulement vous prévenir. Il ne peut ni arrêter ni annuler une transaction.",
  "Coins left {0}": "Des cryptos ont quitté {0}",
  "Sent: {0}. If this wasn't you, open Help and read “If coins left without you”.":
    "Envoyé : {0}. Si ce n'était pas vous, ouvrez Aide et lisez « Si des cryptos sont parties sans vous ».",
  "Sent: {0}. Received: {1}. If this wasn't you, open Help and read “If coins left without you”.":
    "Envoyé : {0}. Reçu : {1}. Si ce n'était pas vous, ouvrez Aide et lisez « Si des cryptos sont parties sans vous ».",
  "{0} and {1} more": "{0} et {1} de plus",
  "If coins left without you": "Si des cryptos sont parties sans vous",
  "Under <0>Alerts</0>, “Coins leave” tells you when it happens.":
    "Dans <0>Alertes</0>, « Départ de cryptos » vous prévient quand cela arrive.",
  "Look in your wallet's own list of activity first. A trade, a fee or a payment you forgot looks the same to Folioheron.":
    "Regardez d'abord la liste d'activité de votre propre portefeuille. Un échange, des frais ou un paiement oublié ont le même aspect pour Folioheron.",
  "If it wasn't you, someone may have your recovery phrase. Make a new wallet, with a new phrase, and send what is left there right away.":
    "Si ce n'était pas vous, quelqu'un a peut-être votre phrase de récupération. Créez un nouveau portefeuille, avec une nouvelle phrase, et envoyez-y tout de suite ce qui reste.",
  "If only one kind of coin is gone, an app you once allowed may have taken it. Open Wallets, press “Permissions” and cancel the ones you don't trust.":
    "Si une seule sorte de crypto a disparu, une application que vous avez autorisée un jour l'a peut-être prise. Ouvrez Portefeuilles, appuyez sur « Autorisations » et annulez celles des applications en qui vous n'avez pas confiance.",
  "Coins that were sent can't be called back. Anyone who offers to get them back for a fee is a second thief.":
    "Les cryptos envoyées ne peuvent pas être rappelées. Toute personne qui propose de les récupérer contre de l'argent est un second voleur.",
  "You're using a demo wallet: the coins are pretend, the prices are real. See what happens when you receive <0>a few coins</0> or <1>a lot</1>, or when <2>some leave</2>.":
    "Vous utilisez un portefeuille de démonstration : les cryptos sont fictives, les prix sont réels. Voyez ce qui se passe quand vous recevez <0>quelques cryptos</0> ou <1>beaucoup</1>, ou quand <2>certaines partent</2>.",
  "What if I sold today?": "Et si je vendais aujourd'hui ?",
  "What you'd gain or lose, and how US taxes would count it. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, et comment les impôts américains le compteraient. Rien n'est vendu.",
  "You have no coins with a price yet, so there is nothing to work out.":
    "Vous n'avez pas encore de crypto avec un prix, il n'y a donc rien à calculer.",
  "All my coins": "Toutes mes cryptos",
  "How much to sell": "Combien vendre",
  "You'd get about": "Vous recevriez environ",
  "At today's prices": "Aux prix d'aujourd'hui",
  "Kept for a year or less. Usually taxed like your salary.":
    "Gardées un an ou moins. En général imposées comme votre salaire.",
  "Kept for more than a year. Usually taxed less.":
    "Gardées plus d'un an. En général moins imposées.",
  "Short-term {0}": "Court terme {0}",
  "Long-term {0}": "Long terme {0}",
  "Cost unknown for {0}": "Coût inconnu pour {0}",
  "{0} {1} become long-term on {2}": "{0} {1} passent à long terme le {2}",
  "By coin": "Par crypto",
  "{0} of this is for coins without a purchase written down, so nobody knows what you'd gain on them. Open the coin and add when you bought it.":
    "{0} de ceci vient de cryptos sans achat noté, personne ne sait donc ce que vous y gagneriez. Ouvrez la crypto et ajoutez quand vous l'avez achetée.",
  "The coins you bought first count as sold first, wherever they are. Since 2025 the IRS looks at each wallet or account on its own, so selling in one place can come out differently. The tax report does that with sales you write down.":
    "Les cryptos achetées en premier comptent comme vendues en premier, où qu'elles soient. Depuis 2025, l'IRS regarde chaque portefeuille ou compte séparément, vendre à un seul endroit peut donc donner un autre résultat. Le rapport fiscal le fait avec les ventes que vous notez.",
  "Losses count against gains. When you sell at a loss, it lowers what you owe on other sales.":
    "Les pertes se déduisent des gains. Quand vous vendez à perte, cela réduit ce que vous devez sur d'autres ventes.",
  "Prices move, and an exchange keeps a fee, so you'd get a little less than this.":
    "Les prix bougent, et une plateforme prend des frais, vous recevriez donc un peu moins que cela.",
  "Folioheron doesn't work out the tax itself, as that depends on your income and your state. This is a record to help you, not tax advice.":
    "Folioheron ne calcule pas l'impôt lui-même, car il dépend de votre revenu et de votre État. Ceci est un relevé pour vous aider, pas un conseil fiscal.",
  "Only Solana wallets get rewards that Folioheron can read by itself":
    "Seuls les portefeuilles Solana reçoivent des récompenses que Folioheron peut lire tout seul",
  "Staking rewards written down": "Récompenses de staking notées",
  "{0} SOL, worth {1} when they came in. They are under Purchases and sales.":
    "{0} SOL, qui valaient {1} à leur arrivée. Elles sont dans Achats et ventes.",
  "Write down staking rewards every month": "Noter les récompenses de staking chaque mois",
  "For SOL you staked from this wallet, starting now. For earlier rewards, press “Find purchases” once.":
    "Pour les SOL mis en staking depuis ce portefeuille, à partir de maintenant. Pour les récompenses plus anciennes, appuyez une fois sur « Chercher les achats ».",
  "If you switch on writing down staking rewards: what your staked SOL earned each month.":
    "Si vous activez la notation des récompenses de staking : ce que vos SOL en staking ont rapporté chaque mois.",
  "Write down swaps every day": "Noter les échanges chaque jour",
  "Coins you trade for others in this wallet, starting today. For earlier ones, press “Find purchases” once. Coins you send or receive aren't trades, so they are left out.":
    "Les cryptos que vous échangez contre d'autres dans ce portefeuille, à partir d'aujourd'hui. Pour les précédents, appuyez une fois sur « Chercher les achats ». Les cryptos que vous envoyez ou recevez ne sont pas des échanges, elles sont donc laissées de côté.",
  "Folioheron can't read swaps in this wallet":
    "Folioheron ne peut pas lire les échanges de ce portefeuille",
  "Swaps written down": "Échanges notés",
  "Traded in {0}: {1}. It's under Purchases and sales. Nobody knows what this cost that day, so write it down yourself: {2}.":
    "Échange dans {0} : {1}. Il est dans Achats et ventes. Personne ne sait combien ceci coûtait ce jour-là, notez-le vous-même : {2}.",
  "Traded in {0}: {1}. It's under Purchases and sales.":
    "Échange dans {0} : {1}. Il est dans Achats et ventes.",
  "If you switch on writing down swaps: which coins you traded in that wallet, when, and what they were worth.":
    "Si vous activez la note des échanges : quelles cryptos vous avez échangées dans ce portefeuille, quand et ce qu'elles valaient.",
  "Say on or off": "Dites activé ou désactivé",
  Neutral: "Neutre",
  "Almost long-term": "Bientôt à long terme",
  "Coins you bought are almost long-term":
    "Des cryptos que vous avez achetées seront bientôt à long terme",
  "This goes by the purchases you wrote down, the ones you bought first counting as sold first. Less than $10 doesn't set it off. It's a record to help you, not tax advice.":
    "Cela se base sur les achats que vous avez notés, les premiers achetés comptant comme vendus en premier. Moins de $10 ne la déclenche pas. C'est un relevé pour vous aider, pas un conseil fiscal.",
  "{0} will soon be long-term": "{0} sera bientôt à long terme",
  "{0} coins will soon be long-term": "{0} cryptos seront bientôt à long terme",
  "{0} will be long-term tomorrow.": "{0} sera à long terme demain.",
  "{0} will be long-term in {1} days.": "{0} sera à long terme dans {1} jours.",
  "Long-term within {0} days: {1}.": "À long terme d'ici {0} jours : {1}.",
  "If you sell before then, the US usually taxes a gain more.":
    "Si vous vendez avant, les États-Unis taxent en général davantage un gain.",
  "Your note": "Votre note",
  "Your note about {0}": "Votre note sur {0}",
  "Write a note about {0}": "Écrire une note sur {0}",
  "Change note": "Modifier la note",
  "Save note": "Enregistrer la note",
  "Delete note": "Supprimer la note",
  "It's saved in your Folioheron account. Leave out names, and never write down a password or recovery phrase.":
    "Elle est enregistrée dans votre compte Folioheron. N'y mettez pas de noms, et n'écrivez jamais un mot de passe ou une phrase de récupération.",
  "That looks like a private key or a recovery phrase, which can spend your coins. Never write it down here.":
    "Cela ressemble à une clé privée ou à une phrase de récupération, qui permet de dépenser vos cryptos. Ne l'écrivez jamais ici.",
  "A note can have up to 1000 characters": "Une note peut avoir jusqu'à 1000 caractères",
  "Write a note": "Écrivez une note",
  "You can have up to {0} notes": "Vous pouvez avoir jusqu'à {0} notes",
  "Losses you could use": "Pertes que vous pourriez utiliser",
  "Selling a coin at a loss can lower your US taxes for the year. Here is what you could sell. Nothing is sold.":
    "Vendre une crypto à perte peut réduire vos impôts de l'année aux États-Unis. Voici ce que vous pourriez vendre. Rien n'est vendu.",
  "A sale has to happen by December 31 to count for this year.":
    "Une vente doit avoir lieu au plus tard le 31 décembre pour compter cette année.",
  "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss.":
    "Les cryptos achetées en premier comptent comme vendues en premier. Pour chaque crypto, voici donc combien vous vendriez, en commençant par les plus anciennes, pour la perte la plus grande.",
  "Think before you buy the same coin back. US law still let such a loss count in December 2026. A bill in Congress would stop that when you buy the coin within 30 days before or after the sale, and it would reach back to sales after September 14, 2026. Waiting 31 days avoids the question.":
    "Réfléchissez avant de racheter la même crypto. En décembre 2026, la loi américaine laissait encore compter une telle perte. Un projet de loi au Congrès l'empêcherait si vous achetez la crypto dans les 30 jours avant ou après la vente, et il vaudrait aussi pour les ventes après le 14 septembre 2026. Attendre 31 jours évite la question.",
  "Losses first count against gains of the same year, then against up to $3,000 of other income, or $1,500 if you're married and file separately. What is left counts in later years.":
    "Les pertes se déduisent d'abord des gains de la même année, puis d'autres revenus jusqu'à $3,000, ou $1,500 pour un couple marié qui déclare séparément. Le reste compte les années suivantes.",
  "Since 2025 the IRS looks at each wallet or account on its own, so selling in one place can come out differently.":
    "Depuis 2025, l'IRS regarde chaque portefeuille ou compte séparément : vendre à un seul endroit peut donner un autre résultat.",
  "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.":
    "Seules les ventes notées dans Folioheron comptent ici, pas les actions ni le reste de ce que vous avez vendu. Ceci est un relevé pour vous aider, pas un conseil fiscal.",
  "Count {0}": "Compter {0}",
  "Of the {0} {1} you have": "Sur les {0} {1} que vous avez",
  "All you have": "Tout ce que vous avez",
  "You'd get {0}": "Vous recevriez {0}",
  "Against this year's gains": "Contre les gains de cette année",
  "Your sales in {0} made {1} so far": "Vos ventes de {0} ont rapporté {1} jusqu'ici",
  "Your sales in {0} made no gain so far": "Vos ventes de {0} n'ont rien rapporté jusqu'ici",
  "Against other income": "Contre d'autres revenus",
  "Such as your salary. Up to $3,000 a year, with losses you already took.":
    "Comme votre salaire. Jusqu'à $3,000 par an, avec les pertes déjà subies.",
  "Left for later years": "Reste pour les années suivantes",
  "It counts the same way in the next years": "Cela compte de la même façon les années suivantes",
  "Some of your coins or sales have no purchase written down. Nobody knows what those made or lost, so they aren't counted here.":
    "Certaines de vos cryptos ou ventes n'ont pas d'achat noté. Personne ne sait ce qu'elles ont gagné ou perdu, elles ne sont donc pas comptées ici.",
  "None of your coins would sell at a loss today, so there is nothing to use.":
    "Aucune de vos cryptos ne se vendrait à perte aujourd'hui, il n'y a donc rien à utiliser.",
  "Loss you could take today": "Perte que vous pourriez prendre aujourd'hui",
  "What you'd sell": "Ce que vous vendriez",
  "Untick a coin you'd rather keep.": "Décochez une crypto que vous préférez garder.",
  "24-hour rise": "Hausse en 24 heures",
  "When a token gains a percentage": "Quand une crypto monte d'un pourcentage",
  "{0} rises {1}% in 24 hours": "{0} monte de {1}% en 24 heures",
  "{0} rose {1}%": "{0} a monté de {1}%",
  "{0} rose {1}% in 24 hours and is now at {2}.":
    "{0} a monté de {1}% en 24 heures et vaut maintenant {2}.",
  "Remind me on": "Me le rappeler le",
  "At 9 in the morning, under Alerts and on devices with alerts on. The reminder doesn't show what you wrote.":
    "À 9 heures du matin, dans Alertes et sur les appareils où les alertes sont activées. Le rappel ne montre pas ce que vous avez écrit.",
  "Reminder on {0}": "Rappel le {0}",
  "Choose a day from tomorrow on, within five years":
    "Choisissez un jour à partir de demain, dans les cinq ans",
  "You wanted to be reminded of it today.": "Vous vouliez un rappel aujourd'hui.",
  "Open the coin to read what you wrote.": "Ouvrez la crypto pour lire ce que vous avez écrit.",
  "First bought, first sold": "Premier achat, première vente",
  "Average cost": "Coût moyen",
  "How the cost counts": "Façon de compter le coût",
  "Tax report at average cost": "Rapport fiscal au coût moyen",
  "What you made by selling, where each coin cost the average of all you had, and what came in as rewards.":
    "Ce que vous avez gagné en vendant, où chaque crypto a coûté la moyenne de toutes celles que vous aviez, et ce qui est arrivé en récompenses.",
  "Gain or loss in {0}": "Gain ou perte en {0}",
  Sales: "Ventes",
  "What you sold each for, less the average of what all you had of it cost.":
    "Le prix de vente de chacune, moins la moyenne de ce qu'ont coûté toutes celles que vous aviez.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Many countries tax that as income.":
    "{0} sont arrivés en récompenses en {1}, comptés à leur valeur du jour. Beaucoup de pays les imposent comme un revenu.",
  "Each coin you sell counts as costing the average of all you had of it that day, wherever it was. Buying more changes the average, and selling doesn't.":
    "Chaque crypto vendue compte au coût moyen de toutes celles que vous aviez ce jour-là, où qu'elles soient. En acheter d'autres change la moyenne, pas en vendre.",
  "Canada works this way. The United Kingdom has rules of its own, which you can choose above. Other countries differ, so check which method yours wants.":
    "Le Canada fonctionne ainsi. Le Royaume-Uni a ses propres règles, que vous pouvez choisir ci-dessus. D'autres pays font autrement, vérifiez donc quelle méthode le vôtre demande.",
  "Canada also doesn't count a loss right away when you buy the same coin within 30 days before or after the sale. Folioheron lists such sales, but still counts the loss in full.":
    "Le Canada ne compte pas non plus tout de suite une perte si vous achetez la même crypto dans les 30 jours avant ou après la vente. Folioheron montre ces ventes, mais compte toujours la perte en entier.",
  "All amounts are in US dollars. Your country probably wants them in its own money, at the rate of each day.":
    "Tous les montants sont en dollars américains. Votre pays les veut sans doute dans sa propre monnaie, au taux de chaque jour.",
  "Years run from January to December. A few countries have a tax year of their own.":
    "Les années vont de janvier à décembre. Quelques pays ont leur propre année fiscale.",
  "This sale is at a loss, and you bought the same coin within 30 days of it: {0}.":
    "Cette vente est à perte, et vous avez acheté la même crypto à moins de 31 jours : {0}.",
  "You sold this coin at a loss within 30 days of this purchase: {0}.":
    "Vous avez vendu cette crypto à perte à moins de 31 jours de cet achat : {0}.",
  "Canada doesn't count such a loss right away. The United States still did in December 2026, but a bill in Congress would change that for sales after September 14, 2026.":
    "Le Canada ne compte pas une telle perte tout de suite. Les États-Unis la comptaient encore en décembre 2026, mais un projet de loi au Congrès changerait cela pour les ventes après le 14 septembre 2026.",
  "Sold at a loss and bought within 30 days": "Vendues à perte et achetées à moins de 31 jours",
  "Sold {0}, bought {1}": "Vendue le {0}, achetée le {1}",
  "Canada doesn't count these losses right away if you still had the coin 30 days after the sale. The totals above count them in full.":
    "Le Canada ne compte pas ces pertes tout de suite si vous aviez encore la crypto 30 jours après la vente. Les totaux ci-dessus les comptent en entier.",
  "The United States still counted such losses in December 2026, and so do the totals above. A bill in Congress would change that for sales after September 14, 2026, so check before you file.":
    "Les États-Unis comptaient encore ces pertes en décembre 2026, et les totaux ci-dessus aussi. Un projet de loi au Congrès changerait cela pour les ventes après le 14 septembre 2026, alors vérifiez avant de déclarer.",
  "Each amount is turned from US dollars into {0} at the rate of its own day, an average of what several central banks published. Some countries want the rate of their own tax office instead.":
    "Chaque montant est converti de dollars américains en {0} au taux de son propre jour, une moyenne de ce que plusieurs banques centrales ont publié. Certains pays demandent le taux de leur propre administration fiscale.",
  "Tax report": "Rapport fiscal",
  "For a report in another currency, choose it in <0>Settings</0>.":
    "Pour un rapport dans une autre devise, choisissez-la dans les <0>Paramètres</0>.",
  "There is no exchange rate for one of the days you bought or sold":
    "Il n'y a pas de taux de change pour un des jours où vous avez acheté ou vendu",
  "There are no exchange rates just now. Try again in a minute, or look at it in US dollars.":
    "Il n'y a pas de taux de change en ce moment. Réessayez dans une minute ou regardez en dollars américains.",
  "All your notes": "Toutes vos notes",
  "Notes and reminders": "Notes et rappels",
  "Buy {0} of {1}, {2}": "Acheter {0} de {1}, {2}",
  "Coming up": "À venir",
  "Change the note about {0}": "Modifier la note sur {0}",
  "Everything you wrote about your coins, and what Folioheron will remind you of.":
    "Tout ce que vous avez écrit sur vos cryptos, et ce que Folioheron vous rappellera.",
  "You have no notes yet. Open a coin and choose “Write a note”, for example about why you bought it.":
    "Vous n'avez pas encore de notes. Ouvrez une crypto et choisissez « Écrire une note », par exemple sur la raison de votre achat.",
  "Your notes": "Vos notes",
  "Search your notes": "Chercher dans vos notes",
  "No note matches that.": "Aucune note ne correspond.",
  "To be reminded to buy a coin again and again, go to <0>Buying regularly</0>.":
    "Pour qu'on vous rappelle d'acheter une crypto régulièrement, allez dans <0>Acheter régulièrement</0>.",
  "One-year high": "Plus haut sur un an",
  "One-year low": "Plus bas sur un an",
  "When a token costs more than on any day in a year":
    "Quand une crypto coûte plus cher que n'importe quel jour depuis un an",
  "When a token costs less than on any day in a year":
    "Quand une crypto coûte moins cher que n'importe quel jour depuis un an",
  "{0} reaches its highest price in a year": "{0} atteint son prix le plus haut depuis un an",
  "{0} reaches its lowest price in a year": "{0} atteint son prix le plus bas depuis un an",
  "{0} is at its highest price in a year": "{0} est à son prix le plus haut depuis un an",
  "{0} is at its lowest price in a year": "{0} est à son prix le plus bas depuis un an",
  "{0} is at {1}. In the year before, its highest price was {2}.":
    "{0} est à {1}. L'année d'avant, son prix le plus haut était de {2}.",
  "{0} is at {1}. In the year before, its lowest price was {2}.":
    "{0} est à {1}. L'année d'avant, son prix le plus bas était de {2}.",
  "It compares the price now with one price for each day of the year before. After it told you, it waits until the price has gone back by 5%.":
    "Elle compare le prix actuel à un prix pour chaque jour de l'année précédente. Après vous avoir prévenu, elle attend que le prix ait reculé de 5%.",
  "What was it worth that day?": "Combien cela valait-il ce jour-là ?",
  "What did you {0} in total?": "Combien avez-vous {0} au total ?",
  "That was {0} at the rate of that day.": "Cela faisait {0} au taux de ce jour-là.",
  "There is no exchange rate for that day. Enter it in US dollars.":
    "Il n'y a pas de taux de change pour ce jour-là. Saisissez-le en dollars américains.",
  "There are no exchange rates just now. Try again in a minute, or enter it in US dollars.":
    "Il n'y a pas de taux de change en ce moment. Réessayez dans une minute ou saisissez-le en dollars américains.",
  "Choose a currency from the list": "Choisissez une devise dans la liste",
  "That is too much. Check what you typed.": "C'est trop. Vérifiez ce que vous avez saisi.",
  "Dollar coin slips": "Crypto-dollar qui décroche",
  "When a coin you have that should stay at $1, such as USDC, falls below it":
    "Quand une crypto que vous avez et qui devrait rester à $1, comme USDC, passe en dessous",
  "A dollar coin you have slips below $1": "Une crypto-dollar que vous avez passe sous $1",
  "It watches every coin you have that was at $1 on most days of the past year, so you don't have to pick one. You hear about it at $0.99, and again if it falls to $0.95.":
    "Elle surveille toutes les cryptos que vous avez qui étaient à $1 la plupart des jours de l'année passée, vous n'avez donc rien à choisir. Vous êtes prévenu à $0.99, puis de nouveau si elle tombe à $0.95.",
  "{0} slipped below $1": "{0} est passé sous $1",
  "{0} is at {1}.": "{0} est à {1}.",
  "It is meant to stay at $1.": "Cette crypto devrait rester à $1.",
  "This can pass by itself, but such a coin can also fall further.":
    "Cela peut passer tout seul, mais une telle crypto peut aussi baisser davantage.",
  "Year in review": "Bilan de l'année",
  "What you bought, sold, earned and paid in fees":
    "Ce que vous avez acheté, vendu, gagné et payé en frais",
  "Network fees": "Frais de réseau",
  "Folioheron goes through everything your wallets did for this, which can take a minute.":
    "Pour cela, Folioheron parcourt tout ce que vos portefeuilles ont fait, ce qui peut prendre une minute.",
  "Add up my fees": "Additionner mes frais",
  "For one transaction": "Pour une transaction",
  "For {0} transactions": "Pour {0} transactions",
  "Some couldn't be read, so it was more than this.":
    "Certains n'ont pas pu être lus, c'était donc plus que cela.",
  "See all fees": "Voir tous les frais",
  Rewards: "Récompenses",
  "In one purchase": "En un achat",
  "In {0} purchases": "En {0} achats",
  "In one sale": "En une vente",
  "In {0} sales": "En {0} ventes",
  "Made by selling": "Gagné en vendant",
  "Without one sale of unknown cost": "Sans une vente au coût inconnu",
  "Without {0} sales of unknown cost": "Sans {0} ventes au coût inconnu",
  "Came in once": "Reçues une fois",
  "Came in {0} times": "Reçues {0} fois",
  "What stood out": "Ce qui ressort",
  "You spent the most on": "Ce pour quoi vous avez le plus dépensé",
  "Selling this made the most": "La vente qui a le plus rapporté",
  "Selling this lost the most": "La vente qui a le plus perdu",
  "New to you": "Nouveau pour vous",
  "You first got {0} in {1}.": "Vous avez eu {0} pour la première fois en {1}.",
  "You first got {0} and {1} more in {2}.":
    "Vous avez eu {0} et {1} autres pour la première fois en {2}.",
  "This page adds up what you wrote down. Import a file or add a purchase under <0>Purchases and sales</0>.":
    "Cette page additionne ce que vous avez noté. Importez un fichier ou ajoutez un achat dans <0>Achats et ventes</0>.",
  "It counts what you wrote down or imported. A swap is a sale and a purchase. What a sale made goes by the average cost of the coin, so the <0>tax report</0> can say something else.":
    "Cela compte ce que vous avez noté ou importé. Un échange est une vente et un achat. Le gain d'une vente se calcule avec le coût moyen de la crypto, le <0>rapport fiscal</0> peut donc dire autre chose.",
  "Each coin you sell is matched with those you bought the same day, then with those you bought in the 30 days after, and then with all the others at their average cost. This is what HMRC asks for.":
    "Chaque crypto vendue est associée à celles achetées le même jour, puis à celles achetées dans les 30 jours suivants, puis à toutes les autres à leur coût moyen. C'est ce que demande HMRC.",
  "So buying a coin again within 30 days of selling it changes what that sale made.":
    "Racheter une crypto dans les 30 jours après l'avoir vendue change donc le gain de cette vente.",
  "The tax year runs from April 6 to April 5. 2025/26 is the one that began on April 6, 2025.":
    "L'année fiscale va du 6 avril au 5 avril. 2025/26 est celle qui a commencé le 6 avril 2025.",
  "For 2026/27 the first £3,000 of all your gains together is tax-free. You may have to report what you sold even when you owe nothing, so check gov.uk.":
    "Pour 2026/27, les premières £3,000 de tous vos gains réunis sont exonérées. Il se peut que vous deviez déclarer vos ventes même sans rien devoir, consultez donc gov.uk.",
  "A loss only counts once you report it to HMRC. You have up to four years after the end of the tax year for that.":
    "Une perte ne compte qu'une fois déclarée à HMRC. Vous avez jusqu'à quatre ans après la fin de l'année fiscale pour le faire.",
  "UK rules": "Règles du Royaume-Uni",
  "UK tax report": "Rapport fiscal du Royaume-Uni",
  "What you made by selling, matched with your purchases the way HMRC wants it, and what came in as rewards.":
    "Ce que vous avez gagné en vendant, associé à vos achats comme le demande HMRC, et ce que vous avez reçu en récompenses.",
  "Cost of those bought the same day": "Coût de celles achetées le même jour",
  "Cost of those bought on {0}, within 30 days after":
    "Coût de celles achetées le {0}, dans les 30 jours suivants",
  "Average cost of the others": "Coût moyen des autres",
  "From one sale": "D'une vente",
  "From {0} sales": "De {0} ventes",
  Gains: "Gains",
  Losses: "Pertes",
  "Of the sales that made something": "Des ventes qui ont rapporté",
  "Of the sales that lost something": "Des ventes à perte",
  "Together these sold for {0}. All sales of a coin on one day count as one, which can take more than one line here.":
    "Ensemble, elles se sont vendues {0}. Toutes les ventes d'une crypto en un jour comptent pour une, qui peut prendre plus d'une ligne ici.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. HMRC usually taxes that as income.":
    "{0} sont arrivés en récompenses en {1}, comptés à leur valeur du jour. HMRC les impose en général comme un revenu.",
  "Addresses, the names you give things, notes and messages are locked before they are stored, with a key that isn't in the database. Someone with a copy of the database alone can't read them. Which coins, how many and what you paid aren't locked, as Folioheron calculates with them.":
    "Les adresses, les noms que vous donnez, les notes et les messages sont chiffrés avant d'être enregistrés, avec une clé qui n'est pas dans la base de données. Une copie de la base de données seule ne permet pas de les lire. Quelles cryptos vous avez, combien et ce que vous avez payé ne sont pas chiffrés, car Folioheron s'en sert pour ses calculs.",
  "Look around freely. Sign in to star coins, set alerts and keep a portfolio.":
    "Regardez librement. Connectez-vous pour suivre des cryptos, créer des alertes et tenir un portfolio.",
  "See the market": "Voir le marché",
  "That coin isn't on the list. Sign in to add it by its address.":
    "Cette crypto n'est pas dans la liste. Connectez-vous pour l'ajouter par son adresse.",
  "Your email address": "Votre adresse e-mail",
  "Email me a code": "Envoyez-moi un code",
  "We sent a code to <0></0>. It can take a minute.":
    "Nous avons envoyé un code à <0></0>. Cela peut prendre une minute.",
  "Can't find it? Look in your spam or junk folder, and mark it there as not spam. Then the next one arrives in your inbox.":
    "Vous ne le trouvez pas ? Regardez dans vos spams ou courriers indésirables et marquez-le comme « non-spam ». Le prochain arrivera alors dans votre boîte de réception.",
  "The 6 digits": "Les 6 chiffres",
  "Another address, or a new code": "Une autre adresse, ou un nouveau code",
  "or with your wallet": "ou avec votre portefeuille",
  "That code isn't right.": "Ce code n'est pas le bon.",
  "With a wallet, you sign a message to prove it's yours. It's free and moves no funds.":
    "Avec un portefeuille, vous signez un message pour prouver qu'il est à vous. C'est gratuit et cela ne déplace aucun fonds.",
  "Sign in to see this page": "Connectez-vous pour voir cette page",
  "Paste a wallet's address to see the real tokens and amounts in it. Nothing to sign.":
    "Collez l'adresse d'un portefeuille pour voir les tokens et montants réels qu'il contient. Rien à signer.",
  "Press “Sign in” in Folioheron": "Appuyez sur « Se connecter » dans Folioheron",
  "Choose your wallet there. It opens and shows a message: “Sign in to Folioheron. This is free and moves no funds.”":
    "Choisissez-y votre portefeuille. Il s'ouvre et affiche un message : « Sign in to Folioheron. This is free and moves no funds. » Cela veut dire que se connecter est gratuit et ne déplace aucun fonds.",
  "Folioheron never asks for your name or phone number. Read <0>what it does keep</0>.":
    "Folioheron ne demande jamais votre nom ni votre téléphone. Lisez <0>ce qu'il conserve</0>.",
  "Leave out email addresses. A note is no place for who someone is.":
    "N'y mettez pas d'adresse e-mail. Une note n'est pas faite pour dire qui est quelqu'un.",
  "Signing in is free and gives no access to your coins. Folioheron never asks to move your funds.":
    "Se connecter est gratuit et ne donne aucun accès à vos cryptos. Folioheron ne demande jamais à déplacer vos fonds.",
  "Your name, phone number or home address.":
    "Votre nom, votre téléphone ou l'adresse de votre domicile.",
  "What you sign in with: the address of your wallet, or your email address. It's how Folioheron knows you when you come back.":
    "Ce avec quoi vous vous connectez : l'adresse de votre portefeuille ou votre adresse e-mail. C'est ainsi que Folioheron vous reconnaît à votre retour.",
  "If you ask for a code by email: that address and a scrambled form of the code, for a few minutes.":
    "Si vous demandez un code par e-mail : cette adresse et une forme brouillée du code, pendant quelques minutes.",
  "Wallet and email addresses, the names you give things, notes and messages are locked before they are stored, with a key that isn't in the database. Someone with a copy of the database alone can't read them. Which coins, how many and what you paid aren't locked, as Folioheron calculates with them.":
    "Les adresses de portefeuille et d'e-mail, les noms que vous donnez aux choses, les notes et les messages sont verrouillés avant d'être enregistrés, avec une clé qui n'est pas dans la base de données. Quelqu'un qui n'a qu'une copie de la base ne peut pas les lire. Les cryptos que vous avez, leur quantité et ce que vous avez payé ne sont pas verrouillés, car Folioheron calcule avec.",
  "That doesn't look like an email address": "Cela ne ressemble pas à une adresse e-mail",
  "That's a lot of codes. Use the last one you got, or try again later.":
    "Cela fait beaucoup de codes. Utilisez le dernier reçu, ou réessayez plus tard.",
  "The email couldn't be sent. Try again in a minute.":
    "L'e-mail n'a pas pu être envoyé. Réessayez dans une minute.",
  "You asked for this code to sign in to Folioheron. It works for {0} minutes.":
    "Vous avez demandé ce code pour vous connecter à Folioheron. Il fonctionne pendant {0} minutes.",
  "Never give it to anyone, also not to someone who says they are from Folioheron.":
    "Ne le donnez à personne, pas même à quelqu'un qui dit être de Folioheron.",
  "If you didn't ask for it, you can ignore this email. Nobody gets in without the code.":
    "Si vous ne l'avez pas demandé, vous pouvez ignorer cet e-mail. Personne n'entre sans le code.",
  "{0} is your Folioheron code": "{0} est votre code Folioheron",
  "Folioheron shows what people's digital coins are worth. Many people sign in with their own <0>wallet</0>, an app that keeps your coins. For the demo, we lend you a practice one.":
    "Folioheron montre ce que valent les cryptos des gens. Beaucoup se connectent avec leur propre <0>portefeuille</0>, une application qui garde vos cryptos. Pour la démo, nous vous en prêtons un d'entraînement.",
  "Sign in": "Se connecter",
  "No password to remember. If you have an account with a wallet, sign in with that first, then add your email address in Settings.":
    "Aucun mot de passe à retenir. Si vous avez un compte avec un portefeuille, connectez-vous d'abord avec lui, puis ajoutez votre adresse e-mail dans Réglages.",
  "After this, you can sign in with your email address too.":
    "Ensuite, vous pourrez aussi vous connecter avec votre adresse e-mail.",
  "Add it": "L'ajouter",
  "Add an email address": "Ajouter une adresse e-mail",
  "Connect a wallet": "Connecter un portefeuille",
  "Email address": "Adresse e-mail",
  "Get a code by email instead of using a wallet.":
    "Recevez un code par e-mail au lieu d'utiliser un portefeuille.",
  "Not needed. It's another way to sign in, and Folioheron can read what's in it.":
    "Pas nécessaire. C'est une autre façon de se connecter, et Folioheron peut lire ce qu'il contient.",
  "How you sign in": "Comment vous vous connectez",
  "Yes, remove it": "Oui, le retirer",
  "To see the coins in your wallet, add it under <0>Wallets</0>.":
    "Pour voir les cryptos de votre portefeuille, ajoutez-le sous <0>Portefeuilles</0>.",
  "That email address already has an account of its own. Sign in with it to use that one.":
    "Cette adresse e-mail a déjà son propre compte. Connectez-vous avec elle pour l'utiliser.",
  "That wallet already has an account of its own. Sign in with it to use that one.":
    "Ce portefeuille a déjà son propre compte. Connectez-vous avec lui pour l'utiliser.",
  "That's your only way to sign in, so it has to stay.":
    "C'est votre seul moyen de vous connecter, il doit donc rester.",
  "That code isn't right. Try again.": "Ce code n'est pas le bon. Réessayez.",
  "That signature wasn't accepted. Try again.": "Cette signature n'a pas été acceptée. Réessayez.",
  "Send me news from Folioheron.": "Envoyez-moi des nouvelles de Folioheron.",
  "News from Folioheron": "Nouvelles de Folioheron",
  "An email now and then about what's new. Every one has a link to stop them.":
    "Un e-mail de temps en temps sur les nouveautés. Chacun contient un lien pour ne plus en recevoir.",
  Newsletter: "Lettre d'information",
  "Write to everyone who asked for news.": "Écrivez à tous ceux qui ont demandé des nouvelles.",
  Write: "Écrire",
  "Done. You won't get any more news from us.":
    "C'est fait. Vous ne recevrez plus de nouvelles de notre part.",
  "Your account stays as it is. If you change your mind, switch it on again in <0>Settings</0>.":
    "Votre compte reste tel quel. Si vous changez d'avis, réactivez-les dans <0>Réglages</0>.",
  "One moment...": "Un instant...",
  "That link isn't complete. You can stop the emails in Settings too.":
    "Ce lien n'est pas complet. Vous pouvez aussi arrêter les e-mails dans Réglages.",
  "Say yes or no": "Dites oui ou non",
  "If you ask for news from Folioheron: since when, and which emails you got. A link in each of them stops it, and so does Settings.":
    "Si vous demandez des nouvelles de Folioheron : depuis quand, et quels e-mails vous avez reçus. Un lien dans chacun d'eux les arrête, et Réglages aussi.",
  "Famous wallets": "Portefeuilles célèbres",
  "All famous wallets": "Tous les portefeuilles célèbres",
  "What well-known owners hold, and when they move a lot of it":
    "Ce que détiennent des propriétaires connus, et quand ils en déplacent beaucoup",
  "Big moves": "Gros déplacements",
  "Coins that leave aren't always sold. They may have been lent out, or gone to another wallet of the same owner that isn't listed here.":
    "Les cryptos qui partent ne sont pas toujours vendues. Elles ont peut-être été prêtées, ou sont allées vers un autre portefeuille du même propriétaire, qui n'est pas dans la liste.",
  "Folioheron looks about every 15 minutes, and sends you a notification.":
    "Folioheron regarde toutes les 15 minutes environ et vous envoie une notification.",
  "From ${0} million": "À partir de {0} M$",
  "How big": "De quelle taille",
  "Looked at {0}": "Consulté {0}",
  "None of $1 million or more since Folioheron started to look.":
    "Aucun de 1 million de dollars ou plus depuis que Folioheron a commencé à regarder.",
  "Tell me about big moves": "Prévenez-moi des gros déplacements",
  "The owner said that these are theirs. <0>See where</0>.":
    "Le propriétaire a dit lui-même qu'ils sont à lui. <0>Voir où</0>.",
  "The wallets": "Les portefeuilles",
  "What it holds": "Ce qu'il détient",
  "{0} came in ({1})": "{0} reçus ({1})",
  "{0} left ({1})": "{0} envoyés ({1})",
  Following: "Suivi",
  "No big move seen yet": "Aucun gros déplacement vu pour l'instant",
  "Only wallets whose owner said in public that they are theirs. They count about fifty well-known coins, and may have others. None of it counts in your own total.":
    "Seulement des portefeuilles dont le propriétaire a dit en public qu'ils sont à lui. Une cinquantaine de cryptos connues sont comptées, et ils peuvent en avoir d'autres. Rien de cela ne compte dans votre total.",
  "{0} made a big move": "{0} a fait un gros déplacement",
  "{0}, worth {1}, left its wallets.": "{0}, d'une valeur de {1}, ont quitté ses portefeuilles.",
  "{0}, worth {1}, came into its wallets.":
    "{0}, d'une valeur de {1}, sont arrivés dans ses portefeuilles.",
  "There is no such famous wallet": "Ce portefeuille célèbre n'existe pas",
  "Choose how big a move has to be": "Choisissez la taille qu'un déplacement doit avoir",
  "These wallets can't be read just now. Try again in a minute.":
    "Impossible de lire ces portefeuilles pour l'instant. Réessayez dans une minute.",
  "The country's Bitcoin reserve, published by its Bitcoin Office.":
    "La réserve de Bitcoin du pays, publiée par son Bureau du Bitcoin.",
  "The company behind the dollar coin USDT. This is its main Bitcoin wallet.":
    "L'entreprise derrière l'USDT, la crypto du dollar. Voici son principal portefeuille Bitcoin.",
  "The largest exchange. These are big wallets it published, mostly with its customers' coins.":
    "La plus grande plateforme d'échange. Ce sont de gros portefeuilles qu'elle a publiés, surtout avec les cryptos de ses clients.",
  "An exchange. These are the wallets where it stores coins, mostly its customers'.":
    "Une plateforme d'échange. Ce sont les portefeuilles où elle conserve des cryptos, surtout celles de ses clients.",
  "The treasury of the largest place to swap coins on Ethereum. Holders of UNI vote on it.":
    "La trésorerie du plus grand lieu d'échange de cryptos sur Ethereum. Les détenteurs d'UNI votent à son sujet.",
  "The treasury of a network on top of Ethereum. Holders of ARB vote on it.":
    "La trésorerie d'un réseau bâti sur Ethereum. Les détenteurs d'ARB votent à son sujet.",
  "The treasury of the largest staking service. Holders of LDO vote on it.":
    "La trésorerie du plus grand service de staking. Les détenteurs de LDO votent à son sujet.",
  "A founder of Ethereum. This is the public wallet, called vitalik.eth.":
    "L'une des personnes qui ont fondé Ethereum. C'est le portefeuille public, appelé vitalik.eth.",
  "Folioheron: crypto portfolio tracker and alerts":
    "Folioheron : suivi de portfolio crypto et alertes",
  "All your crypto in one place: what it's worth, what you paid for it, and alerts when something happens. Free, and it never touches your coins.":
    "Toutes vos cryptos au même endroit : ce qu'elles valent, ce que vous les avez payées, et des alertes quand il se passe quelque chose. C'est gratuit, et Folioheron ne touche jamais à vos cryptos.",
  "Crypto prices: the 1,000 largest coins": "Prix des cryptos : les 1,000 plus grandes",
  "Prices, market caps and charts of the 1,000 largest cryptocurrencies, with top gainers and losers, categories and free price alerts.":
    "Prix, capitalisations et graphiques des 1,000 plus grandes cryptos, avec les plus fortes hausses et baisses, des catégories et des alertes de prix gratuites.",
  "{0} ({1}) price and chart": "{0} ({1}) : prix et graphique",
  "What {0} ({1}) costs today, with its chart, market cap, supply, highest price ever and a check for warning signs. Set a free price alert.":
    "Ce que coûte {0} ({1}) aujourd'hui, avec son graphique, sa capitalisation, son offre, son prix le plus haut et une vérification des signaux d'alerte. Créez une alerte de prix gratuite.",
  "Put any two cryptocurrencies side by side: how each one did over a day, a month or a year, and how large they are.":
    "Mettez deux cryptos côte à côte : leur évolution sur un jour, un mois ou un an, et leur taille.",
  "Famous crypto wallets and what they hold":
    "Portefeuilles crypto célèbres et ce qu'ils détiennent",
  "What Binance, Tether, El Salvador and other well-known owners hold right now, and an alert when they move a lot of it.":
    "Ce que détiennent en ce moment Binance, Tether, le Salvador et d'autres propriétaires connus, et une alerte quand ils en déplacent beaucoup.",
  "{0}: crypto wallets and big moves": "{0} : portefeuilles crypto et gros déplacements",
  "What the known crypto wallets of {0} hold right now, coin by coin, and when a lot of it moves.":
    "Ce que détiennent en ce moment les portefeuilles connus de {0}, crypto par crypto, et quand il s'en déplace beaucoup.",
  "How Folioheron works and how to start, explained in plain words, with the most used crypto terms.":
    "Comment fonctionne Folioheron et comment commencer, expliqué simplement, avec les mots les plus utilisés.",
  "What Folioheron keeps about you, what it never asks for, and how to delete all of it yourself.":
    "Ce que Folioheron garde sur vous, ce qu'il ne demande jamais, et comment tout supprimer vous-même.",
  "Getting started": "Premiers pas",
  "You don't need a wallet for any of this. {0} of {1} done.":
    "Rien de tout cela ne demande un portefeuille. {0} sur {1} faits.",
  "Hide this": "Masquer",
  "Add your first coin": "Ajoutez votre première crypto",
  "Search for a coin you have and type in how much. Folioheron does the rest.":
    "Cherchez une crypto que vous avez et indiquez combien. Folioheron fait le reste.",
  "Write down what you paid": "Notez ce que vous avez payé",
  "Press a coin in your portfolio and add when you bought it. You then see what you made or lost.":
    "Appuyez sur une crypto de votre portfolio et ajoutez quand vous l'avez achetée. Vous voyez alors ce que vous avez gagné ou perdu.",
  "Set your first alert": "Créez votre première alerte",
  "Choose a coin and a price, and Folioheron tells you when it gets there.":
    "Choisissez une crypto et un prix, et Folioheron vous prévient quand elle l'atteint.",
  "Follow something": "Suivez quelque chose",
  "Star a coin in Market Watch, or hear about it when a famous wallet moves a lot.":
    "Mettez une étoile à une crypto dans le marché, ou soyez prévenu quand un portefeuille célèbre déplace beaucoup.",
  "You don't need a wallet. If you ever get one, add its address here, and your coins show up by themselves.":
    "Vous n'avez pas besoin de portefeuille. Si vous en avez un jour un, ajoutez son adresse ici et vos cryptos apparaissent toutes seules.",
  "Start without a wallet": "Commencer sans portefeuille",
  "You only need an email address. This is all there is to it:":
    "Il suffit d'une adresse e-mail. Voici comment faire :",
  "If you have coins in a wallet, or want one, the next part is for you.":
    "Si vous avez des cryptos dans un portefeuille, ou si vous en voulez un, la suite est pour vous.",
  "Press \u201cSign in\u201d and type in your email address. You get a code of 6 digits, so there is no password to remember.":
    "Appuyez sur « Se connecter » et indiquez votre adresse e-mail. Vous recevez un code à 6 chiffres, donc aucun mot de passe à retenir.",
  "Under Portfolio, search for a coin you have and type in how much. It doesn't matter where you keep it.":
    "Dans Portfolio, cherchez une crypto que vous avez et indiquez combien. Peu importe où vous la gardez.",
  "Write down what you paid and when. Folioheron then shows what you made or lost.":
    "Notez ce que vous avez payé et quand. Folioheron montre alors ce que vous avez gagné ou perdu.",
  "Under Alerts, choose a price to hear about. In Settings you can have it sent to your phone.":
    "Dans Alertes, choisissez un prix à surveiller. Dans Paramètres, vous pouvez le recevoir sur votre téléphone.",
  "Famous wallets you follow": "Portefeuilles célèbres que vous suivez",
  "None yet. Follow one, and you hear about it when it moves a lot.":
    "Aucun pour l'instant. Suivez-en un, et vous serez prévenu quand il déplace beaucoup.",
  "Moves from ${0} million": "Déplacements à partir de {0} M$",
  "Stop following {0}": "Ne plus suivre {0}",
  "The treasury of the service behind names such as vitalik.eth. Holders of ENS vote on it.":
    "La réserve du service à l'origine de noms comme vitalik.eth. Les détenteurs d'ENS votent dessus.",
  "Amounts are turned into it at today's rate, also what you paid in the past. The tax report can use the rate of each day. What you paid, and the price of a new alert, can be typed in that currency as well. Other notifications and downloads stay in US dollars.":
    "Les montants sont convertis au taux d'aujourd'hui, y compris ce que vous avez payé dans le passé. Le rapport fiscal peut utiliser le taux de chaque jour. Vous pouvez aussi y saisir ce que vous avez payé et le prix d'une nouvelle alerte. Les autres notifications et téléchargements restent en dollars américains.",
  "Price in {0}": "Prix en {0}",
  "Folioheron doesn't know that currency": "Folioheron ne connaît pas cette devise",
  "Above what I paid": "Au-dessus de ce que j'ai payé",
  "Below what I paid": "En dessous de ce que j'ai payé",
  "When a coin of yours is up by a percentage since you bought it":
    "Quand une de vos cryptos a monté d'un pourcentage depuis votre achat",
  "When a coin of yours is down by a percentage since you bought it":
    "Quand une de vos cryptos a baissé d'un pourcentage depuis votre achat",
  "{0} is {1}% above what you paid": "{0} est à {1}% au-dessus de ce que vous avez payé",
  "{0} is {1}% below what you paid": "{0} est à {1}% en dessous de ce que vous avez payé",
  "{0} is at {1}, {2}% above what you paid on average.":
    "{0} est à {1}, soit {2}% au-dessus de ce que vous avez payé en moyenne.",
  "{0} is at {1}, {2}% below what you paid on average.":
    "{0} est à {1}, soit {2}% en dessous de ce que vous avez payé en moyenne.",
  "It goes by the purchases you wrote down for the coin, at their average price. Without one, it can't tell you anything.":
    "Elle se base sur les achats de la crypto que vous avez notés, à leur prix moyen. Sans aucun achat, elle ne peut rien vous dire.",
  "Percent above what you paid": "Pour cent au-dessus de ce que vous avez payé",
  "Percent below what you paid": "Pour cent en dessous de ce que vous avez payé",
  "Waiting for a purchase of this coin": "En attente d'un achat de cette crypto",
  "· You paid {0} on average": "· Vous avez payé {0} en moyenne",
  "Share this": "Partager",
  "Share this page": "Partager cette page",
  "Link to this page": "Lien vers cette page",
  "Share it on": "Partager sur",
  "This browser didn't allow that. Select the link and copy it yourself.":
    "Ce navigateur ne l'a pas permis. Sélectionnez le lien et copiez-le vous-même.",
  "Whoever opens it sees this page, and nothing about you or your coins.":
    "La personne qui l'ouvre voit cette page, et rien sur vous ni sur vos cryptos.",
  Email: "E-mail",
  "Latest big moves": "Derniers gros mouvements",
  "When famous wallets moved $1 million or more, the newest first":
    "Quand des portefeuilles célèbres ont déplacé 1 million de dollars ou plus, le plus récent en premier",
  "The latest big crypto moves by famous wallets":
    "Les derniers gros mouvements de cryptos des portefeuilles célèbres",
  "Every time Binance, Tether, El Salvador or another famous wallet moved $1 million or more, the newest first.":
    "Chaque fois que Binance, Tether, le Salvador ou un autre portefeuille célèbre a déplacé 1 million de dollars ou plus, le plus récent en premier.",
  "No move this big seen yet. Folioheron looks about every 15 minutes.":
    "Aucun mouvement de cette taille pour l'instant. Folioheron regarde environ toutes les 15 minutes.",
  "These are the latest {0}. Older ones are on the page of each wallet.":
    "Voici les {0} derniers. Les plus anciens sont sur la page de chaque portefeuille.",
  "Open a wallet to be told about its next big move.":
    "Ouvrez un portefeuille pour être averti de son prochain gros mouvement.",
  Visitors: "Visiteurs",
  "How many come, and what they open.": "Combien viennent, et ce qu'ils ouvrent.",
  Show: "Afficher",
  "Folioheron counts how often each page is opened and how many visits come from well-known websites such as Google, and nothing about who it was. No cookie or number is used to recognize you, and for a coin in your portfolio it doesn't count which one it was.":
    "Folioheron compte combien de fois chaque page est ouverte et combien de visites viennent de sites connus comme Google, et rien sur la personne. Aucun cookie ni numéro ne sert à vous reconnaître, et pour une crypto de votre portfolio, il ne compte pas laquelle c'était.",
  "Crypto in plain words: short guides": "La crypto en mots simples : petits guides",
  "What Bitcoin, a stablecoin, a wallet and network fees are, and how to spot a scam. Each explained in about two minutes.":
    "Ce que sont Bitcoin, un stablecoin, un portefeuille et les frais de réseau, et comment repérer une arnaque. Chacun expliqué en deux minutes environ.",
  "Short guides": "Petits guides",
  "Crypto in plain words, about two minutes each":
    "La crypto en mots simples, environ deux minutes chacun",
  "All guides": "Tous les guides",
  "This explains how things work. It isn't advice on what to buy.":
    "Ceci explique comment les choses fonctionnent. Ce n'est pas un conseil sur quoi acheter.",
  "More guides": "D'autres guides",
  "Want to know more? Read the <0>short guides</0>.":
    "Envie d'en savoir plus ? Lisez les <0>petits guides</0>.",
  "Explained in plain words": "Expliqué en mots simples",
  "If you use your email address, Resend delivers what goes there: codes, and the news and alerts you asked for. It sees your address and that message. Alerts name the coin, but never how much you have. Your address is used for nothing else.":
    "Si vous utilisez votre adresse e-mail, Resend livre ce qui y est envoyé : les codes, ainsi que les nouvelles et les alertes que vous avez demandées. Il voit votre adresse et ce message. Les alertes nomment la crypto, mais jamais combien vous en avez. Votre adresse ne sert à rien d'autre.",
  "If you switch on alerts by email: the language to write them in. A link in each of them stops it.":
    "Si vous activez les alertes par e-mail : la langue dans laquelle les écrire. Un lien dans chacune les arrête.",
  "Where alerts reach you": "Où les alertes vous parviennent",
  "Emails from Folioheron": "E-mails de Folioheron",
  "Done. You won't get alerts by email any more. They are still in Folioheron.":
    "C'est fait. Vous ne recevrez plus d'alertes par e-mail. Elles restent dans Folioheron.",
  "Alerts by email": "Alertes par e-mail",
  "Add your email address in <0>Settings</0> to get your alerts there too.":
    "Ajoutez votre adresse e-mail dans les <0>Paramètres</0> pour y recevoir aussi vos alertes.",
  "They go to {0}. How much you have is left out.":
    "Elles vont à {0}. Elles ne disent pas combien vous avez.",
  "Get them at {0} too, without how much you have.":
    "Recevez-les aussi à {0}, sans dire combien vous avez.",
  "This is the last email for today. If there is more, you find it in Folioheron.":
    "C'est le dernier e-mail d'aujourd'hui. S'il y a autre chose, vous le trouverez dans Folioheron.",
  "You get this because you switched on alerts by email in Folioheron.":
    "Vous recevez ceci car vous avez activé les alertes par e-mail dans Folioheron.",
  "Open Folioheron": "Ouvrir Folioheron",
  "Stop these emails": "Ne plus recevoir ces e-mails",
  "Alerts by email are on": "Les alertes par e-mail sont activées",
  "Add your email address in Settings first":
    "Ajoutez d'abord votre adresse e-mail dans les Paramètres",
  "No more emails can go out today. Try again tomorrow.":
    "Plus aucun e-mail ne peut partir aujourd'hui. Réessayez demain.",
  "You have two accounts": "Vous avez deux comptes",
  "That email address already opens another account. In that one there is:":
    "Cette adresse e-mail ouvre déjà un autre compte. Il contient :",
  "That wallet already opens another account. In that one there is:":
    "Ce portefeuille ouvre déjà un autre compte. Il contient :",
  "You can join the two. Everything moves to the account you have open now, and the other one is gone. What is in both isn't counted twice.":
    "Vous pouvez réunir les deux. Tout passe dans le compte ouvert en ce moment, et l'autre disparaît. Ce qui se trouve dans les deux n'est pas compté deux fois.",
  "If you chose something different in each, such as a goal, what you chose here stays. This can't be undone.":
    "Si vous avez fait un choix différent dans chacun, comme un objectif, celui d'ici est gardé. C'est irréversible.",
  "The wallet you sign in to the other account with won't open this one.":
    "Le portefeuille avec lequel vous ouvrez l'autre compte n'ouvrira pas celui-ci.",
  "The email address you sign in to the other account with won't open this one.":
    "L'adresse e-mail avec laquelle vous ouvrez l'autre compte n'ouvrira pas celui-ci.",
  "Join my accounts": "Réunir mes comptes",
  "Keep them apart": "Les garder séparés",
  "Done. Your two accounts are one now.": "C'est fait. Vos deux comptes n'en font plus qu'un.",
  "That took too long, or something changed meanwhile. Start again.":
    "Cela a pris trop de temps, ou quelque chose a changé entre-temps. Recommencez.",
  "Both accounts have a long note about the same coin. Make one of them shorter first.":
    "Les deux comptes ont une longue note sur la même crypto. Raccourcissez-en une d'abord.",
  "Together they have more than {0} portfolios. Delete some first.":
    "Ensemble, ils ont plus de {0} portfolios. Supprimez-en d'abord.",
  "Together they follow more than {0} wallets. Remove some first.":
    "Ensemble, ils suivent plus de {0} portefeuilles. Retirez-en d'abord.",
  "Together they have more than {0} alerts. Delete some first.":
    "Ensemble, ils ont plus de {0} alertes. Supprimez-en d'abord.",
  "Together they have more than fits in one account. Delete what you don't need first.":
    "Ensemble, ils contiennent plus que ce qu'un compte peut garder. Supprimez d'abord ce qui ne vous sert pas.",
  Portfolios: "Portfolios",
  "Crypto today: biggest winners and losers": "Crypto aujourd'hui : plus fortes hausses et baisses",
  "What happened in crypto in the last 24 hours: the coins that rose and fell the most, the size of the market, and the largest moves by famous wallets.":
    "Ce qui s'est passé dans les cryptos ces dernières 24 heures : celles qui ont le plus monté et baissé, la taille du marché et les plus gros mouvements de portefeuilles célèbres.",
  "A coin that rose a lot can fall just as fast. This is no advice to buy or sell.":
    "Une crypto qui a beaucoup monté peut retomber tout aussi vite. Ceci n'est pas un conseil d'achat ou de vente.",
  "All coins together are worth {0}, {1} less than a day ago.":
    "Toutes les cryptos réunies valent {0}, soit {1} de moins qu'il y a un jour.",
  "All coins together are worth {0}, {1} more than a day ago.":
    "Toutes les cryptos réunies valent {0}, soit {1} de plus qu'il y a un jour.",
  "All coins together are worth {0}, about the same as a day ago.":
    "Toutes les cryptos réunies valent {0}, à peu près comme il y a un jour.",
  "Biggest losers": "Les plus fortes baisses du jour",
  "Biggest winners": "Les plus fortes hausses du jour",
  "Bitcoin hardly moved, at {0}.": "Le Bitcoin a à peine bougé, à {0}.",
  "Bitcoin went down {0}, to {1}.": "Le Bitcoin a baissé de {0}, à {1}.",
  "Bitcoin went up {0}, to {1}.": "Le Bitcoin a monté de {0}, à {1}.",
  "Crypto today": "Crypto aujourd'hui",
  "No move of $1 million or more in the last day.":
    "Aucun mouvement d'un million de dollars ou plus depuis un jour.",
  "The largest coins": "Les plus grandes cryptos",
  "The last 24 hours": "Les dernières 24 heures",
  "What famous wallets moved": "Ce que les portefeuilles célèbres ont déplacé",
  "Winners and losers are among the 1,000 largest coins, with at least {0} traded in a day. Changes are over the last 24 hours.":
    "Les hausses et les baisses sont choisies parmi les 1 000 plus grandes cryptos, avec au moins {0} échangés en un jour. Les variations portent sur les dernières 24 heures.",
  "What is staking?": "Qu'est-ce que le staking ?",
  "How to read a price chart": "Comment lire un graphique de prix",
  Converter: "Convertisseur",
  "Crypto converter": "Convertisseur de cryptos",
  "What Bitcoin, Ethereum or any of 1,000 coins is worth right now in dollars, euros, pesos and more than seventy currencies, and how much of a coin your money buys.":
    "Ce que valent en ce moment Bitcoin, Ethereum ou l'une des 1 000 cryptos en dollars, en euros et dans plus de soixante-dix devises, et combien votre argent permet d'en acheter.",
  "{0} ({1}) to {2} converter": "Convertir {0} ({1}) en {2}",
  "What any amount of {0} ({1}) is worth in {2} right now, and how much {0} your {2} buys.":
    "Ce que vaut en ce moment n'importe quelle quantité de {0} ({1}) en {2}, et combien de {0} vos {2} permettent d'acheter.",
  "Amount in {0}": "Montant en {0}",
  "Type a number, such as 0.5.": "Saisissez un nombre, par exemple 0.5.",
  "Nobody knows a price of {0} right now.": "Personne ne connaît de prix pour {0} en ce moment.",
  "There is no exchange rate for this currency just now. Try another one.":
    "Il n'y a pas de taux de change pour cette devise en ce moment. Essayez-en une autre.",
  "1 {0} is {1}": "1 {0} vaut {1}",
  "in US dollars, in a day": "en dollars, en un jour",
  "{0} to {1}": "{0} en {1}",
  "Other currencies": "Autres devises",
  "More about {0}": "En savoir plus sur {0}",
  "Prices are an average of many exchanges, and currency rates are renewed every hour. An exchange or a card adds its own fee, so what you get or pay will differ a little.":
    "Les prix sont une moyenne de nombreuses plateformes, et les taux de change sont renouvelés toutes les heures. Une plateforme ou une carte ajoute ses propres frais, donc ce que vous recevez ou payez sera un peu différent.",
  "What a coin is worth in your money, and what your money buys":
    "Ce que vaut une crypto dans votre monnaie, et ce que votre argent achète",
  "Turn it into euros, pesos and more": "Convertir en euros, en dollars et plus",
  "Share by private link": "Partager par lien privé",
  "Whoever has the link sees which coins are in {0} and how it is divided right now, in percent.":
    "Toute personne qui a le lien voit quelles cryptos sont dans {0} et leur répartition en ce moment, en pourcentage.",
  "Whoever has the link sees which coins are in all your portfolios together and how they are divided right now, in percent.":
    "Toute personne qui a le lien voit quelles cryptos sont dans l'ensemble de vos portfolios et leur répartition en ce moment, en pourcentage.",
  "Never amounts, your wallets or who you are. Search engines don't list it.":
    "Jamais les montants, vos portefeuilles ni qui vous êtes. Les moteurs de recherche ne l'affichent pas.",
  "Also show how much it gained since you bought, in percent":
    "Montrer aussi le gain depuis vos achats, en pourcentage",
  "Private link": "Lien privé",
  "Anyone it is passed on to can open it as well, until you turn it off.":
    "Toute personne à qui il est transmis peut l'ouvrir aussi, jusqu'à ce que vous le désactiviez.",
  "Everyone who has this link sees nothing anymore. If you share again, that is a new link.":
    "Les personnes qui ont ce lien ne verront plus rien. Si vous partagez à nouveau, ce sera un nouveau lien.",
  "Turn the link off": "Désactiver le lien",
  "See what others see": "Voir ce que voient les autres",
  "Stop sharing": "Ne plus partager",
  "Make a link": "Créer un lien",
  "A shared portfolio": "Un portfolio partagé",
  "How it is divided": "Répartition",
  "How it is divided right now, in percent": "Sa répartition en ce moment, en pourcentage",
  "Smaller amounts of other coins": "Petites quantités d'autres cryptos",
  "This one is from the demo, so its coins are made up.":
    "Celui-ci vient de la démo, ses cryptos sont donc inventées.",
  "In 24 hours": "En 24 heures",
  "Since the coins were bought": "Depuis l'achat des cryptos",
  "There is nothing in it right now.": "Il est vide en ce moment.",
  "Whoever shared this chose to show percentages only. What someone else has is no advice to buy it.":
    "La personne qui partage ceci a choisi de ne montrer que des pourcentages. Ce que possède quelqu'un d'autre n'est pas un conseil d'achat.",
  "Folioheron shows what your own coins are worth, all in one place. It's free.":
    "Folioheron montre ce que valent vos propres cryptos, au même endroit. C'est gratuit.",
  "Look at Folioheron": "Découvrir Folioheron",
  "This link was turned off, or part of it is missing.":
    "Ce lien a été désactivé, ou il en manque une partie.",
  "Say whether it shows the gain": "Indiquez s'il montre le gain",
  "If you share a portfolio by private link: that link. Whoever has it sees which coins are in the portfolio and their share in percent, and how much it gained if you allow that. Never amounts, wallets or who you are. Turning the link off deletes it.":
    "Si vous partagez un portfolio par lien privé : ce lien. Toute personne qui l'a voit quelles cryptos sont dans le portfolio et leur part en pourcentage, et le gain si vous l'autorisez. Jamais les montants, les portefeuilles ni qui vous êtes. Désactiver le lien le supprime.",
  "Choose a CSV or Excel file from:": "Choisissez un fichier CSV ou Excel de :",
  "Gemini:": "Gemini :",
  "OKX:": "OKX :",
  "Bybit:": "Bybit :",
  "the Exchange Transaction History, on the website under Settings, Statements and History. Choose it just as you downloaded it.":
    "l'historique des transactions (Exchange Transaction History), sur le site web, sous Settings, Statements and History. Choisissez-le tel que vous l'avez téléchargé.",
  "the Trading history, on the website under Assets, Order center. For deposits and rewards, also the Funding history.":
    "l'historique de trading (Trading history), sur le site web, sous Assets, Order center. Pour les dépôts et les récompenses, aussi l'historique des fonds (Funding history).",
  "the Transaction Log of your Unified Trading Account, on the website under Account, Data Export. For deposits and rewards, also that of your Funding Account.":
    "le journal des transactions (Transaction Log) de votre Unified Trading Account, sur le site web, sous Account, Data Export. Pour les dépôts et les récompenses, aussi celui de votre Funding Account.",
  "Folioheron doesn't know this kind of file. The list above says which one to download from your exchange. A table with the columns Date, Type, Coin, Amount and Total works too.":
    "Folioheron ne connaît pas ce type de fichier. La liste ci-dessus indique lequel télécharger depuis votre plateforme. Un tableau avec les colonnes Date, Type, Coin, Amount et Total convient aussi.",
  "That's a zip file. Unpack it, and choose the file that was in it.":
    "C'est un fichier zip. Décompressez-le, puis choisissez le fichier qu'il contient.",
  "The dates in this file can be read in two ways. Choose the Excel file just as you downloaded it from Gemini.":
    "Les dates de ce fichier peuvent se lire de deux façons. Choisissez le fichier Excel tel que vous l'avez téléchargé depuis Gemini.",
  "Cost {0}": "Coût {0}",
  "You bought some within the last 30 days, so this loss may not count right away.":
    "Vous en avez acheté au cours des 30 derniers jours, cette perte pourrait donc ne pas compter tout de suite.",
  "Your gains this tax year": "Vos gains de cette année fiscale",
  "With this sale. {0} is above the tax-free {1}.":
    "Avec cette vente. {0} dépassent les {1} exonérés d'impôt.",
  "With this sale. Up to {0} is tax-free.": "Avec cette vente. Jusqu'à {0}, c'est exonéré d'impôt.",
  "Half of it counts": "La moitié compte",
  "Can be taken off half of your other gains.":
    "Peut être déduite de la moitié de vos autres gains.",
  "Added to your income for the year.": "S'ajoute à vos revenus de l'année.",
  "What you'd get, less what those coins cost by HMRC's rules.":
    "Ce que vous recevriez, moins le coût de ces cryptos selon les règles de HMRC.",
  "What you'd get, less the average of what your coins cost.":
    "Ce que vous recevriez, moins le coût moyen de vos cryptos.",
  "United States": "États-Unis",
  "United Kingdom": "Royaume-Uni",
  Canada: "Canada",
  "Whose taxes": "Impôts de quel pays",
  "What you'd gain or lose, worked out the way HMRC wants it. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, calculé comme le demande HMRC. Rien n'est vendu.",
  "What you'd sell is matched with what you bought today, and then with all your other coins of that kind at their average cost.":
    "Ce que vous vendriez est rapproché de ce que vous avez acheté aujourd'hui, puis de toutes vos autres unités de cette crypto à leur coût moyen.",
  "Buying the same coin again within 30 days changes what the sale made, as it is then matched with that purchase first.":
    "Racheter la même crypto dans les 30 jours change le résultat de la vente, car elle est alors d'abord rapprochée de cet achat.",
  "The first £3,000 you gain in a tax year is tax-free, after taking off your losses. It is the same for 2026/27 and 2027/28. Above that you pay 18% or 24%, depending on your income.":
    "Les premières 3 000 £ gagnées dans une année fiscale sont exonérées d'impôt, une fois vos pertes déduites. C'est pareil pour 2026/27 et 2027/28. Au-delà, vous payez 18% ou 24%, selon vos revenus.",
  "Purchases count at the Bank of England's rate of their day, and today's price at its latest rate.":
    "Les achats comptent au taux de la Bank of England de leur jour, et le prix d'aujourd'hui à son dernier taux.",
  "Purchases count at the Bank of Canada's rate of their day, and today's price at its latest rate.":
    "Les achats comptent au taux de la Banque du Canada de leur jour, et le prix d'aujourd'hui à son dernier taux.",
  "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.":
    "Folioheron ne calcule pas l'impôt lui-même, car il dépend de vos revenus. C'est un relevé pour vous aider, pas un conseil fiscal.",
  "What you'd gain or lose, worked out the way Canada wants it. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, calculé comme le demande le Canada. Rien n'est vendu.",
  "Each coin you'd sell counts as costing the average of all you have of it, wherever it is and however long you kept it.":
    "Chaque unité que vous vendriez compte au coût moyen de toutes celles que vous avez, où qu'elles soient et quelle que soit la durée de détention.",
  "Half of what you gain is added to your income. Half of a loss can only be taken off gains, of this year or another.":
    "La moitié de vos gains s'ajoute à vos revenus. La moitié d'une perte ne peut être déduite que de gains, de cette année ou d'une autre.",
  "A loss doesn't count right away when you buy the same coin within 30 days before or after the sale, and still have it 30 days after.":
    "Une perte ne compte pas tout de suite si vous achetez la même crypto dans les 30 jours avant ou après la vente et que vous l'avez encore 30 jours après.",
  "When you trade a lot, the tax office can see it as a business. Then all of it counts, not half.":
    "Si vous tradez beaucoup, le fisc peut y voir une activité commerciale. Alors tout compte, pas la moitié.",
  "Folioheron doesn't work out the tax itself, as that depends on your income and your province. This is a record to help you, not tax advice.":
    "Folioheron ne calcule pas l'impôt lui-même, car il dépend de vos revenus et de votre province. C'est un relevé pour vous aider, pas un conseil fiscal.",
  "There are no exchange rates just now. Try again in a minute.":
    "Il n'y a pas de taux de change pour le moment. Réessayez dans une minute.",
  "What if I had bought?": "Et si j'avais acheté ?",
  "What if I had bought crypto?": "Et si j'avais acheté des cryptos ?",
  "What if I had bought {0}?": "Et si j'avais acheté {0} ?",
  "What if you had bought {0} of {1} on {2}?": "Et si vous aviez acheté pour {0} de {1} le {2} ?",
  "What if you had bought it years ago?": "Et si vous l'aviez acheté il y a des années ?",
  "What if it was {0}?": "Et si c'était {0} ?",
  "Pick a coin, an amount and a day, and see what it would be worth now. With real prices, for 1,000 coins and more than seventy currencies.":
    "Choisissez une crypto, un montant et un jour, et voyez ce que cela vaudrait maintenant. Avec de vrais prix, pour 1 000 cryptos et plus de soixante-dix devises.",
  "Pick a coin, an amount and a day, and see what it would be worth now":
    "Choisissez une crypto, un montant et un jour, et voyez ce que cela vaudrait maintenant",
  "Pick an amount and a day, and see what {0} bought back then would be worth now.":
    "Choisissez un montant et un jour, et voyez ce que vaudrait maintenant {0} acheté à l'époque.",
  "You would have bought": "Vous auriez acheté",
  "at {0} each": "à {0} l'unité",
  "One {0} now": "Un {0} maintenant",
  "The answer": "La réponse",
  "The purchase": "L'achat",
  "{0} would be {1} now": "{0} vaudraient {1} maintenant",
  "since {0}, if you had kept your {1}": "depuis le {0}, si vous aviez gardé vos {1}",
  "There is no price of {0} from {1}. The first one after it is from {2}, so this counts from then.":
    "Il n'y a pas de prix de {0} pour le {1}. Le premier ensuite est du {2}, donc le calcul part de là.",
  "Type a number, such as 100.": "Saisissez un nombre, comme 100.",
  "Choose a day between {0} and today.": "Choisissez un jour entre le {0} et aujourd'hui.",
  "There is no exchange rate for that day in this currency. Try US dollars.":
    "Il n'y a pas de taux de change de ce jour pour cette devise. Essayez les dollars américains.",
  "Bought on": "Acheté le",
  "1 year ago": "Il y a 1 an",
  "{0} years ago": "Il y a {0} ans",
  "Other coins": "Autres cryptos",
  "{0} in {1} on {2}": "{0} en {1} le {2}",
  "What {0} ({1}) was worth in {2} on a day in the past, at the exchange rate of that day.":
    "Ce que valait {0} ({1}) en {2} un jour passé, au taux de change de ce jour.",
  "At the price of": "Au prix du",
  "At the price of {0}": "Au prix du {0}",
  "Back to today": "Revenir à aujourd'hui",
  "Nobody recorded a price of {0} on {1}.": "Personne n'a relevé de prix de {0} le {1}.",
  "1 {0} was {1} on {2}": "1 {0} valait {1} le {2}",
  "The price around noon, universal time, at that day's rate of this central bank: {0}.":
    "Le prix vers midi, temps universel, au taux de ce jour de cette banque centrale : {0}.",
  "The price around noon, universal time.": "Le prix vers midi, temps universel.",
  "Selling a coin at a loss can lower your UK Capital Gains Tax. Here is what you could sell. Nothing is sold.":
    "Vendre une crypto à perte peut réduire votre impôt sur les plus-values au Royaume-Uni. Voici ce que vous pourriez vendre. Rien n'est vendu.",
  "Selling a coin at a loss can lower your taxes on gains in Canada. Here is what you could sell. Nothing is sold.":
    "Vendre une crypto à perte peut réduire vos impôts sur les gains au Canada. Voici ce que vous pourriez vendre. Rien n'est vendu.",
  "The UK tax year ends on April 5. A sale has to happen by then to count for this one.":
    "L'année fiscale du Royaume-Uni se termine le 5 avril. Une vente doit avoir lieu d'ici là pour compter dans celle-ci.",
  "All losses of a tax year come off the gains of that same year first, also off the first £3,000, which would have been tax-free anyway. So a loss helps most in a year with larger gains.":
    "Toutes les pertes d'une année fiscale se déduisent d'abord des gains de cette même année, y compris des premières £3 000, qui auraient de toute façon été exonérées. Une perte aide donc surtout une année où les gains sont plus élevés.",
  "Losses left over from earlier years only come off gains above £3,000, so nothing of those is wasted.":
    "Les pertes restant des années précédentes ne se déduisent que des gains au-dessus de £3 000, donc rien n'en est perdu.",
  "A loss only counts once you tell HMRC about it, within 4 years after the end of the tax year. It never comes off your salary.":
    "Une perte ne compte qu'une fois déclarée à HMRC, dans les 4 ans qui suivent la fin de l'année fiscale. Elle ne se déduit jamais de votre salaire.",
  "Don't buy the same coin back within 30 days. The sale would then be matched with that purchase, and most of the loss would be gone.":
    "Ne rachetez pas la même crypto dans les 30 jours. La vente serait alors associée à cet achat, et l'essentiel de la perte disparaîtrait.",
  "Half of a loss comes off half of your gains. It never comes off your salary or other income.":
    "La moitié d'une perte se déduit de la moitié de vos gains. Elle ne se déduit jamais de votre salaire ni d'autres revenus.",
  "What is left can come off gains of the three years before, or of any later year.":
    "Ce qui reste peut se déduire des gains des trois années précédentes, ou de n'importe quelle année suivante.",
  "Don't buy the same coin within 30 days before or after the sale if you still have it 30 days after. The loss then doesn't count now, and is added to what the coins you kept cost.":
    "N'achetez pas la même crypto dans les 30 jours avant ou après la vente si vous l'avez encore 30 jours après. La perte ne compte alors pas maintenant, et s'ajoute au coût des cryptos que vous avez gardées.",
  "Of that, above the tax-free part": "Dont au-dessus de la part exonérée",
  "The first £3,000 of gains is tax-free, so only this lowers your tax.":
    "Les premières £3 000 de gains sont exonérées, donc seul ce montant réduit votre impôt.",
  "Less income to pay tax on": "Moins de revenu imposable",
  "Only half of a gain counts as income, and so half of the loss.":
    "Seule la moitié d'un gain compte comme revenu, et donc la moitié de la perte.",
  "Left for other years": "Reste pour d'autres années",
  "It comes off gains above £3,000 in the next years":
    "Se déduit des gains au-dessus de £3 000 les années suivantes",
  "It comes off gains of the three years before, or any later year":
    "Se déduit des gains des trois années précédentes, ou de n'importe quelle année suivante",
  "Each amount is turned from US dollars into {0} at the rate of its own day from the {1}. On days without one, the last rate before it counts. For days before the first rate we have from it, it is an average of several central banks.":
    "Chaque montant est converti de dollars américains en {0} au cours de son propre jour selon la {1}. Les jours sans cours, c'est le dernier cours précédent qui compte. Pour les jours avant le premier cours que nous avons de cette banque, c'est une moyenne de plusieurs banques centrales.",
  "Coins you kept for more than a year are tax-free in Germany, and a loss on them doesn't count either. For the others, all of the gain is taxed like your salary.":
    "En Allemagne, les cryptos gardées plus d'un an ne sont pas imposées, et une perte sur elles ne compte pas non plus. Pour les autres, tout le gain est imposé comme votre salaire.",
  "When your gains from private sales in a year stay under €1,000 together, none of it is taxed. From €1,000 on, all of it is. Until 2023 that was €600. It is one limit for everything you sold privately, not only coins.":
    "Si vos gains de ventes privées d'une année restent sous 1 000 € au total, rien n'est imposé. À partir de 1 000 €, tout l'est. Jusqu'en 2023, c'était 600 €. C'est une seule limite pour tout ce que vous avez vendu à titre privé, pas seulement les cryptos.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own. The average cost is allowed too, if you stay with it for that wallet.":
    "Les cryptos achetées en premier comptent comme vendues en premier, dans chaque portefeuille ou plateforme à part. Le coût moyen est aussi permis, si vous le gardez pour ce portefeuille.",
  "Rewards and staking are taxed apart from this, unless they stay under €256 in a year. Coins you got that way have a year of their own, from the day they came in.":
    "Les récompenses et le staking sont imposés à part, sauf s'ils restent sous 256 € par an. Les cryptos reçues ainsi ont leur propre année, à partir du jour de leur arrivée.",
  "A loss comes off gains of the same kind only, of this year or another. For that it has to be in your tax return.":
    "Une perte ne se déduit que de gains du même type, de cette année ou d'une autre. Pour cela, elle doit figurer dans votre déclaration d'impôts.",
  "The finance ministry proposed in September 2026 to tax coins bought from 2027 on however long you keep them. That wasn't law at the end of December 2026, so check it before you sell.":
    "En septembre 2026, le ministère des finances a proposé d'imposer les cryptos achetées à partir de 2027, quelle que soit la durée de détention. Fin décembre 2026, ce n'était pas une loi : vérifiez avant de vendre.",
  "Half of the gain on coins you kept for at least 12 months doesn't count, without the day you bought and the day you sold. That is for people who live in Australia for tax.":
    "La moitié du gain sur les cryptos gardées au moins 12 mois ne compte pas, sans le jour d'achat ni celui de vente. Cela vaut pour les résidents fiscaux d'Australie.",
  "Losses come off first, before that half is taken. Here they come off gains without a discount first, as that lowers your tax the most.":
    "Les pertes se déduisent d'abord, avant de prendre cette moitié. Ici, elles se déduisent d'abord des gains sans abattement, car c'est ce qui réduit le plus votre impôt.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own. You may choose other ones when your records show which coins you sold.":
    "Les cryptos achetées en premier comptent comme vendues en premier, dans chaque portefeuille ou plateforme à part. Vous pouvez en choisir d'autres si vos documents montrent lesquelles vous avez vendues.",
  "The tax year runs from July 1 to June 30. 2025–26 is the one that began on July 1, 2025.":
    "L'année fiscale va du 1er juillet au 30 juin. 2025–26 est celle qui a commencé le 1er juillet 2025.",
  "From July 1, 2027 the discount makes way for one that follows inflation, with a tax of at least 30% on such gains. What coins gained before that day still gets the old discount. This report doesn't know those new rules yet.":
    "À partir du 1er juillet 2027, l'abattement laisse place à un autre qui suit l'inflation, avec un impôt d'au moins 30 % sur ces gains. Ce que les cryptos ont gagné avant ce jour garde l'ancien abattement. Ce rapport ne connaît pas encore ces nouvelles règles.",
  "From July 1, 2027 the discount makes way for one that follows inflation, with a tax of at least 30% on such gains. What coins gained before that day still gets the old discount. This page doesn't know those new rules yet.":
    "À partir du 1er juillet 2027, l'abattement laisse place à un autre qui suit l'inflation, avec un impôt d'au moins 30 % sur ces gains. Ce que les cryptos ont gagné avant ce jour garde l'ancien abattement. Cette page ne connaît pas encore ces nouvelles règles.",
  "The ATO can refuse a loss when you sell a coin and soon buy it back only for the tax.":
    "L'ATO peut refuser une perte quand vous vendez une crypto et la rachetez vite uniquement pour l'impôt.",
  "Kept up to a year {0}": "Gardées jusqu'à un an {0}",
  "Tax-free {0}": "Non imposé {0}",
  "{0} {1} become tax-free on {2}": "{0} {1} ne seront plus imposés le {2}",
  "Under 12 months {0}": "Moins de 12 mois {0}",
  "12 months or more {0}": "12 mois ou plus {0}",
  "{0} {1} get the discount from {2}": "{0} {1} ont droit à l'abattement dès le {2}",
  "What you'd gain or lose, and what of it Germany leaves tax-free. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, et la part que l'Allemagne n'impose pas. Rien n'est vendu.",
  "The coins you bought first count as sold first, wherever they are. Germany looks at each wallet or exchange on its own, so selling in one place can come out differently. The tax report does that with sales you write down.":
    "Les cryptos achetées en premier comptent comme vendues en premier, où qu'elles soient. L'Allemagne regarde chaque portefeuille ou plateforme à part, donc vendre à un seul endroit peut donner un autre résultat. Le rapport fiscal le fait avec les ventes que vous notez.",
  "Purchases count at the European Central Bank's rate of their day, and today's price at its latest rate.":
    "Les achats comptent au cours de leur jour de la Banque centrale européenne, et le prix d'aujourd'hui à son dernier cours.",
  "What you'd gain or lose, and how much of it Australia counts. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, et la part que l'Australie compte. Rien n'est vendu.",
  "The coins you bought first count as sold first, wherever they are. You may choose other ones when your records show which coins you sold.":
    "Les cryptos achetées en premier comptent comme vendues en premier, où qu'elles soient. Vous pouvez en choisir d'autres si vos documents montrent lesquelles vous avez vendues.",
  "Purchases count at the Reserve Bank of Australia's rate of their day, or at an average of several central banks before 2023. Today's price counts at its latest rate.":
    "Les achats comptent au cours de leur jour de la Banque de réserve d'Australie, ou avant 2023 à une moyenne de plusieurs banques centrales. Le prix d'aujourd'hui compte à son dernier cours.",
  "Added to your income": "Ajouté à vos revenus",
  "With all sales of this tax year. {0} of losses is left.":
    "Avec toutes les ventes de cette année fiscale. Il reste {0} de pertes.",
  "With all sales of this tax year, after losses and the discount.":
    "Avec toutes les ventes de cette année fiscale, après les pertes et l'abattement.",
  "Taxed this year": "Imposé cette année",
  "With all sales of this year. From {0} on, all of it counts.":
    "Avec toutes les ventes de cette année. À partir de {0}, tout compte.",
  "All sales of this year make {0}. Under {1} nothing is taxed.":
    "Toutes les ventes de cette année donnent {0}. Sous {1}, rien n'est imposé.",
  "Counts for taxes.": "Compte pour l'impôt.",
  "Tax-free": "Non imposé",
  "Kept for more than a year.": "Gardées plus d'un an.",
  "Kept for less than 12 months": "Gardées moins de 12 mois",
  "All of a gain counts.": "Tout le gain compte.",
  "Kept for 12 months or more": "Gardées 12 mois ou plus",
  "Half of a gain counts, once losses are off.":
    "La moitié du gain compte, une fois les pertes déduites.",
  "Selling a coin at a loss can lower your German taxes on other sales. Here is what you could sell. Nothing is sold.":
    "Vendre une crypto à perte peut réduire votre impôt allemand sur d'autres ventes. Voici ce que vous pourriez vendre. Rien n'est vendu.",
  "Only coins you kept for a year or less count. After that a loss is worth nothing for your taxes.":
    "Seules comptent les cryptos gardées un an ou moins. Après, une perte ne vaut plus rien pour l'impôt.",
  "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss that counts.":
    "Les cryptos achetées en premier comptent comme vendues en premier. Pour chaque crypto, voici donc combien vous vendriez, en commençant par les plus anciennes, pour la plus grande perte qui compte.",
  "When your gains from private sales in a year stay under €1,000 together, none of it is taxed. A loss can bring you under that.":
    "Si vos gains de ventes privées d'une année restent sous 1 000 € au total, rien n'est imposé. Une perte peut vous faire passer dessous.",
  "Selling a coin at a loss can lower your taxes on gains in Australia. Here is what you could sell. Nothing is sold.":
    "Vendre une crypto à perte peut réduire votre impôt sur les gains en Australie. Voici ce que vous pourriez vendre. Rien n'est vendu.",
  "The tax year ends on June 30. A sale has to happen by then to count for this one.":
    "L'année fiscale se termine le 30 juin. Une vente doit avoir lieu d'ici là pour compter dans celle-ci.",
  "A loss only comes off gains, never off your salary. What is left counts in later years.":
    "Une perte ne se déduit que de gains, jamais de votre salaire. Ce qui reste compte les années suivantes.",
  "Losses come off before the discount of 50% is taken. So against gains on coins you kept for 12 months or more, a loss saves you half as much.":
    "Les pertes se déduisent avant l'abattement de 50 %. Face à des gains sur des cryptos gardées 12 mois ou plus, une perte vous fait donc économiser moitié moins.",
  "Don't sell a coin and buy it back soon only for the tax. The ATO can refuse such a loss.":
    "Ne vendez pas une crypto pour la racheter vite uniquement pour l'impôt. L'ATO peut refuser une telle perte.",
  "Under {0} nothing is taxed anyway.": "Sous {0}, rien n'est imposé de toute façon.",
  "Less than the loss when it comes off gains that get the discount.":
    "Moins que la perte quand elle se déduit de gains avec abattement.",
  "It comes off gains of the same kind only": "Elle ne se déduit que de gains du même type",
  "German rules": "Règles allemandes",
  "Australian rules": "Règles australiennes",
  "All sales with a known cost": "Toutes les ventes au coût connu",
  Discount: "Abattement",
  "Half of the gain on coins you kept for 12 months or more, once losses are off.":
    "La moitié du gain sur les cryptos gardées 12 mois ou plus, une fois les pertes déduites.",
  "From {0} on, all of it counts.": "À partir de {0}, tout compte.",
  "Under {0} nothing is taxed.": "Sous {0}, rien n'est imposé.",
  "{0} of losses is left for later years.": "Il reste {0} de pertes pour les années suivantes.",
  "After losses and the discount.": "Après les pertes et l'abattement.",
  "Taxed in {0}": "Imposé en {0}",
  "What you sold them for, less what they cost.":
    "Ce que leur vente a rapporté, moins ce qu'elles ont coûté.",
  "Coins you kept for more than a year. Neither a gain nor a loss on them counts.":
    "Cryptos gardées plus d'un an. Ni un gain ni une perte sur elles ne compte.",
  "Half of what is left of these gains counts, once losses are off.":
    "La moitié de ce qui reste de ces gains compte, une fois les pertes déduites.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Germany taxes that as income, unless it stays under €256 in the year with other income of that kind.":
    "{0} sont arrivés en récompenses en {1}, comptés à leur valeur du jour. L'Allemagne les impose comme un revenu, sauf s'ils restent sous 256 € dans l'année avec d'autres revenus de ce type.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Australia usually taxes that as income.":
    "{0} sont arrivés en récompenses en {1}, comptés à leur valeur du jour. L'Australie les impose en général comme un revenu.",
  "German tax report": "Rapport fiscal allemand",
  "Australian tax report": "Rapport fiscal australien",
  Germany: "Allemagne",
  Australia: "Australie",
  "The coins you bought first count as sold first, wherever they are. Spain takes all your wallets and exchanges together.":
    "Les cryptos achetées en premier comptent comme vendues en premier, où qu'elles soient. L'Espagne réunit tous vos portefeuilles et plateformes.",
  "How long you kept a coin doesn't matter. What you gain in a year goes with your savings income, taxed at 19% up to €6,000, 21% up to €50,000, 23% up to €200,000, and more above that.":
    "La durée de détention ne compte pas. Ce que vous gagnez dans l'année rejoint vos revenus de l'épargne, imposés à 19 % jusqu'à 6 000 €, 21 % jusqu'à 50 000 €, 23 % jusqu'à 200 000 €, et plus au-delà.",
  "Losses come off gains of the same year first, then off up to a quarter of your interest, dividends and staking. What is left counts in the next four years.":
    "Les pertes se déduisent d'abord des gains de la même année, puis d'un quart au plus de vos intérêts, dividendes et staking. Le reste compte les quatre années suivantes.",
  "Buying a coin back soon after selling it at a loss can delay that loss. It isn't clear which waiting time goes for coins, two months or a year, so ask before you count on it.":
    "Racheter une crypto peu après l'avoir vendue à perte peut retarder cette perte. On ne sait pas clairement quel délai vaut pour les cryptos, deux mois ou un an : renseignez-vous avant d'y compter.",
  "Staking counts as savings income in the year it came in. Coins someone gave you for free count apart from that.":
    "Le staking compte comme revenu de l'épargne l'année où il est arrivé. Les cryptos reçues gratuitement comptent à part.",
  "If your coins at foreign exchanges were worth more than €50,000 at the end of the year, you may have to report them on form 721.":
    "Si vos cryptos sur des plateformes étrangères valaient plus de 50 000 € à la fin de l'année, vous devrez peut-être les déclarer sur le formulaire 721.",
  "Folioheron takes a sale and a purchase of about the same value on the same day as a swap. Check the list of swaps: if you had money in between, that sale does count.":
    "Folioheron considère une vente et un achat d'à peu près la même valeur le même jour comme un échange. Vérifiez la liste des échanges : si vous avez eu de l'argent entre les deux, cette vente compte.",
  "Swapping a coin for a dollar coin such as USDC isn't taxed either. If only the sale is written down, it counts here as if you got money, so write down the purchase of the dollar coin too.":
    "Échanger une crypto contre une crypto en dollars comme l'USDC n'est pas imposé non plus. Si seule la vente est notée, elle compte ici comme si vous aviez reçu de l'argent : notez donc aussi l'achat de la crypto en dollars.",
  "France looks at all your coins as one. A sale costs the part of everything you paid that it is of everything your coins were worth just before.":
    "La France considère toutes vos cryptos comme un tout. Une vente coûte la part de tout ce que vous avez payé qu'elle représente dans la valeur de toutes vos cryptos juste avant.",
  "So every coin you own has to be written down, wherever it is. A missing one makes the result wrong.":
    "Chaque crypto que vous possédez doit donc être notée, où qu'elle soit. S'il en manque une, le résultat est faux.",
  "Swapping one coin for another isn't taxed. Selling for money, or paying with a coin, is.":
    "Échanger une crypto contre une autre n'est pas imposé. Vendre contre de l'argent, ou payer avec une crypto, l'est.",
  "When all your sales of a year bring in €305 or less together, none of it is taxed. Above that, the whole gain is taxed at 31.4% since 2026, or like your other income if you choose that.":
    "Quand toutes vos ventes d'une année rapportent ensemble 305 € ou moins, rien n'est imposé. Au-delà, tout le gain est imposé à 31,4 % depuis 2026, ou comme vos autres revenus si vous le choisissez.",
  "A loss only comes off gains of the same year. What is left is lost.":
    "Une perte ne se déduit que des gains de la même année. Le reste est perdu.",
  "The gains go on form 2086, line by line, and the result on form 2042 C. Accounts at foreign exchanges go on form 3916-bis.":
    "Les gains vont sur le formulaire 2086, ligne par ligne, et le résultat sur le 2042 C. Les comptes sur des plateformes étrangères vont sur le 3916-bis.",
  "What your coins were worth goes by their price around noon on the day of the sale.":
    "La valeur de vos cryptos suit leur prix vers midi le jour de la vente.",
  "Coins you kept for 365 days or more are tax-free in Portugal, and a loss on them doesn't count either. For the others, the gain of the year is taxed at 28%, or like your other income if you choose that.":
    "Les cryptos gardées 365 jours ou plus ne sont pas imposées au Portugal, et une perte sur elles ne compte pas non plus. Pour les autres, le gain de l'année est imposé à 28 %, ou comme vos autres revenus si vous le choisissez.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own.":
    "Les cryptos achetées en premier comptent comme vendues en premier, dans chaque portefeuille ou plateforme séparément.",
  "Swapping one coin for another isn't taxed. The new coin takes over what the old one cost, and its 365 days begin again.":
    "Échanger une crypto contre une autre n'est pas imposé. La nouvelle reprend le coût de l'ancienne, et ses 365 jours recommencent.",
  "Losses come off gains of the same year. What is left only counts in the next five years if you choose to have them taxed like your other income.":
    "Les pertes se déduisent des gains de la même année. Le reste ne compte les cinq années suivantes que si vous choisissez l'imposition avec vos autres revenus.",
  "The 365 days don't help when the exchange or the buyer is in a country without a tax agreement with Portugal.":
    "Les 365 jours n'aident pas si la plateforme ou l'acheteur se trouve dans un pays sans convention fiscale avec le Portugal.",
  "Staking paid in coins is usually only taxed when you sell those. Here they cost what they were worth on the day they came in, so ask how to report them.":
    "Le staking payé en cryptos n'est en général imposé que lorsque vous les vendez. Ici, elles coûtent ce qu'elles valaient le jour de leur arrivée : demandez comment les déclarer.",
  "Each coin you sell counts as costing the average of all you had of it that day, in reais, wherever it was.":
    "Chaque crypto vendue compte au coût moyen de toutes celles que vous aviez ce jour-là, en reais, où qu'elles soient.",
  "In a month in which all your sales together bring in R$35,000 or less, no gain is taxed. Above that, all gains of that month are, at 15% up to R$5 million and more above it.":
    "Un mois où toutes vos ventes rapportent ensemble 35 000 R$ ou moins, aucun gain n'est imposé. Au-delà, tous les gains du mois le sont, à 15 % jusqu'à 5 millions de R$ et plus au-dessus.",
  "The tax is due by the last working day of the next month, with a DARF under code 1897.":
    "L'impôt est dû au plus tard le dernier jour ouvré du mois suivant, avec un DARF sous le code 1897.",
  "A loss doesn't come off gains, so each sale that made something counts in full.":
    "Une perte ne se déduit pas des gains : chaque vente qui a rapporté compte donc en entier.",
  "All of this is for coins at an exchange in Brazil or in your own wallet. For coins at an exchange abroad there is no R$35,000: their gains are taxed at 15% once a year, after losses abroad.":
    "Tout cela vaut pour les cryptos sur une plateforme au Brésil ou dans votre propre portefeuille. Sur une plateforme à l'étranger, les 35 000 R$ n'existent pas : les gains sont imposés à 15 % une fois par an, après les pertes à l'étranger.",
  "Under 365 days {0}": "Moins de 365 jours {0}",
  "Gain or loss {0}": "Gain ou perte {0}",
  "What you'd gain or lose, worked out the way Spain wants it. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, calculé comme le veut l'Espagne. Rien n'est vendu.",
  "Swapping a coin for another one counts as a sale too.":
    "Échanger une crypto contre une autre compte aussi comme une vente.",
  "What you'd gain or lose, worked out the way France wants it. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, calculé comme le veut la France. Rien n'est vendu.",
  "This is for selling for money. Swapping one coin for another isn't taxed, also when the other is a dollar coin such as USDC.":
    "Cela vaut pour une vente contre de l'argent. Échanger une crypto contre une autre n'est pas imposé, même si l'autre est une crypto en dollars comme l'USDC.",
  "What you'd gain or lose, and what of it Portugal leaves tax-free. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, et ce que le Portugal n'impose pas. Rien n'est vendu.",
  "The coins you bought first count as sold first, wherever they are. Portugal looks at each wallet or exchange on its own, so selling in one place can come out differently. The tax report does that with sales you write down.":
    "Les cryptos achetées en premier comptent comme vendues en premier, où qu'elles soient. Le Portugal regarde chaque portefeuille ou plateforme séparément : vendre à un seul endroit peut donc donner un autre résultat. Le rapport fiscal le fait avec les ventes que vous notez.",
  "This is for selling for money. Swapping one coin for another isn't taxed, but the new coin's 365 days begin again.":
    "Cela vaut pour une vente contre de l'argent. Échanger une crypto contre une autre n'est pas imposé, mais les 365 jours de la nouvelle recommencent.",
  "What you'd gain or lose, worked out the way Brazil wants it. Nothing is sold.":
    "Ce que vous gagneriez ou perdriez, calculé comme le veut le Brésil. Rien n'est vendu.",
  "So spreading sales over several months can leave more of them tax-free.":
    "Répartir les ventes sur plusieurs mois peut donc en laisser davantage non imposées.",
  "Purchases count at the Central Bank of Brazil's rate of their day, and today's price at its latest rate.":
    "Les achats comptent au taux de la Banque centrale du Brésil de leur jour, et le prix d'aujourd'hui au dernier taux publié.",
  "What you'd get, less its part of what all your coins cost.":
    "Ce que vous recevriez, moins sa part de ce qu'ont coûté toutes vos cryptos.",
  "With sales of {0} or less in a year, nothing is taxed.":
    "Avec {0} de ventes ou moins dans l'année, rien n'est imposé.",
  "With all sales of this year, after losses.":
    "Avec toutes les ventes de cette année, après les pertes.",
  "You have {0} of coins without a purchase written down. What they cost is missing, so the gain here is too high. Open the coin and add when you bought it.":
    "Vous avez {0} de cryptos sans achat noté. Leur coût manque, le gain affiché ici est donc trop élevé. Ouvrez la crypto et ajoutez la date d'achat.",
  "France counts the same part of every sale as a gain, whichever coin you sell.":
    "La France compte la même part de chaque vente comme un gain, quelle que soit la crypto vendue.",
  "Taxed this month": "Imposé ce mois-ci",
  "This month's sales would be {0}. Above {1}, gains are taxed.":
    "Les ventes de ce mois seraient de {0}. Au-dessus de {1}, les gains sont imposés.",
  "This month's sales would be {0}. Up to {1}, nothing is taxed.":
    "Les ventes de ce mois seraient de {0}. Jusqu'à {1}, rien n'est imposé.",
  "There are no past prices just now. Try again in a minute.":
    "Il n'y a pas de prix passés pour l'instant. Réessayez dans une minute.",
  "With all sales of this year. {0} of losses is left.":
    "Avec toutes les ventes de cette année. Il reste {0} de pertes.",
  "What you'd get, less what those coins cost.":
    "Ce que vous recevriez, moins ce que ces cryptos ont coûté.",
  "Kept for less than 365 days": "Gardées moins de 365 jours",
  "Kept for 365 days or more.": "Gardées 365 jours ou plus.",
  "Selling a coin at a loss can lower your Spanish taxes on savings. Here is what you could sell. Nothing is sold.":
    "Vendre une crypto à perte peut réduire vos impôts espagnols sur l'épargne. Voici ce que vous pourriez vendre. Rien n'est vendu.",
  "In France, a sale only counts as a loss when all your coins together are worth less than they cost. Nothing is sold.":
    "En France, une vente ne compte comme une perte que si toutes vos cryptos ensemble valent moins que leur coût. Rien n'est vendu.",
  "France looks at all your coins as one. So selling a coin that lost money can still count as a gain.":
    "La France considère toutes vos cryptos comme un tout. Vendre une crypto qui a perdu de la valeur peut donc quand même compter comme un gain.",
  "Selling a coin at a loss can lower your Portuguese taxes on other sales. Here is what you could sell. Nothing is sold.":
    "Vendre une crypto à perte peut réduire vos impôts portugais sur d'autres ventes. Voici ce que vous pourriez vendre. Rien n'est vendu.",
  "Only coins you kept for less than 365 days count. After that a loss is worth nothing for your taxes.":
    "Seules comptent les cryptos gardées moins de 365 jours. Après, une perte ne vaut rien pour vos impôts.",
  "Sell for money. A swap for another coin isn't a sale in Portugal, so it doesn't give you a loss.":
    "Vendez contre de l'argent. Un échange contre une autre crypto n'est pas une vente au Portugal et ne donne donc pas de perte.",
  "In Brazil a loss mostly doesn't lower your taxes. Here is what you could sell at a loss. Nothing is sold.":
    "Au Brésil, une perte ne réduit le plus souvent pas vos impôts. Voici ce que vous pourriez vendre à perte. Rien n'est vendu.",
  "For coins at an exchange in Brazil or in your own wallet, a loss doesn't come off gains.":
    "Pour les cryptos sur une plateforme au Brésil ou dans votre propre portefeuille, une perte ne se déduit pas des gains.",
  "For coins at an exchange abroad it does: it comes off gains abroad of the same year, and what is left counts in later years.":
    "Pour les cryptos sur une plateforme à l'étranger, si : elle se déduit des gains à l'étranger de la même année, et le reste compte les années suivantes.",
  "A sale at a loss also counts for the R$35,000 of a month, so it can make gains of that month taxed.":
    "Une vente à perte compte aussi dans les 35 000 R$ du mois et peut donc rendre imposables les gains de ce mois.",
  "Left over": "Reste",
  "It comes off a part of your interest and dividends, or later gains":
    "Il se déduit d'une partie de vos intérêts et dividendes, ou de gains futurs",
  "It only counts in later years if you choose that":
    "Il ne compte les années suivantes que si vous le choisissez",
  "Your coins are worth {0} together and cost {1}. So today every sale would count as a gain, also of a coin that lost money.":
    "Vos cryptos valent ensemble {0} et ont coûté {1}. Aujourd'hui, toute vente compterait donc comme un gain, même celle d'une crypto qui a perdu de la valeur.",
  Lost: "Perdu",
  "A loss doesn't count in other years.": "Une perte ne compte pas les autres années.",
  "Spanish rules": "Règles espagnoles",
  "French rules": "Règles françaises",
  "Portuguese rules": "Règles portugaises",
  "Brazilian rules": "Règles brésiliennes",
  "Spanish tax report": "Rapport fiscal espagnol",
  "French tax report": "Rapport fiscal français",
  "Portuguese tax report": "Rapport fiscal portugais",
  "Brazilian tax report": "Rapport fiscal brésilien",
  "What you made by selling, where all your coins count as one, and what came in as rewards.":
    "Ce que vous avez gagné en vendant, toutes vos cryptos comptant comme un tout, et ce qui est arrivé en récompenses.",
  "All your coins were worth {0} then, and had cost {1}":
    "Toutes vos cryptos valaient alors {0} et avaient coûté {1}",
  "Swaps, which aren't taxed": "Échanges, non imposés",
  "{0} {1} for {2} {3}": "{0} {1} contre {2} {3}",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Spain taxes staking with your savings income.":
    "{0} sont arrivés en récompenses en {1}, comptés à leur valeur du jour. L'Espagne impose le staking avec vos revenus de l'épargne.",
  "Coins you kept for 365 days or more. Neither a gain nor a loss on them counts.":
    "Cryptos gardées 365 jours ou plus. Ni le gain ni la perte ne comptent.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Portugal usually only taxes that once you sell the coins.":
    "{0} sont arrivés en récompenses en {1}, comptés à leur valeur du jour. Le Portugal ne les impose en général qu'à la vente des cryptos.",
  "{0} of losses found no gain this year.": "{0} de pertes n'ont pas trouvé de gain cette année.",
  "What is left of your gains after your losses.": "Ce qui reste de vos gains après vos pertes.",
  "You sold more of some coins than you wrote down buying. What those cost is missing, so the gain here is too high. Open the coin and add when you bought it.":
    "Vous avez vendu plus de certaines cryptos que vous n'en avez noté à l'achat. Leur coût manque, le gain affiché ici est donc trop élevé. Ouvrez la crypto et ajoutez la date d'achat.",
  "Nobody has a price for {0} on some of the days you sold. They count as worth nothing here, which makes the gain too low.":
    "Personne n'a de prix pour {0} certains jours où vous avez vendu. Ici, ils comptent comme sans valeur, ce qui rend le gain trop faible.",
  "Sold for money": "Vendu contre de l'argent",
  "Swaps between coins aren't in it.": "Sans les échanges entre cryptos.",
  "All sales of the year together": "Toutes les ventes de l'année ensemble",
  "With sales above {0} in a year, the whole gain is taxed.":
    "Avec plus de {0} de ventes dans l'année, tout le gain est imposé.",
  "What you sold each for, less its part of what all your coins cost.":
    "Le prix de vente de chacune, moins sa part de ce qu'ont coûté toutes vos cryptos.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. France usually taxes that as income.":
    "{0} sont arrivés en récompenses en {1}, comptés à leur valeur du jour. La France les impose en général comme un revenu.",
  "Gains of months with sales of {0} or less.": "Gains des mois avec {0} de ventes ou moins.",
  "Gains of the other months. Losses don't come off them.":
    "Gains des autres mois. Les pertes ne s'en déduisent pas.",
  "Brazil looks at each month on its own. This goes for coins at an exchange in Brazil or in your own wallet.":
    "Le Brésil regarde chaque mois séparément. Cela vaut pour les cryptos sur une plateforme au Brésil ou dans votre propre portefeuille.",
  "Sold for {0}, with gains of {1}": "Vendu pour {0}, avec {1} de gains",
  "{0} taxed": "{0} imposés",
  "Nothing taxed": "Rien d'imposé",
  "The United States counts the coins you bought first, and Canada the average cost. The other countries here have rules of their own.":
    "Les États-Unis comptent les cryptos achetées en premier, et le Canada le coût moyen. Les autres pays d'ici ont leurs propres règles.",
  Spain: "Espagne",
  France: "France",
  Portugal: "Portugal",
  Brazil: "Brésil",
  "Two weeks before you have kept coins long enough to pay less tax in your country":
    "Deux semaines avant d'avoir gardé des cryptos assez longtemps pour payer moins d'impôts dans votre pays",
  "Coins you bought are almost tax-free in Germany":
    "Des cryptos achetées seront bientôt non imposées en Allemagne",
  "Coins you bought almost get the discount in Australia":
    "Des cryptos achetées auront bientôt l'abattement en Australie",
  "Coins you bought are almost tax-free in Portugal":
    "Des cryptos achetées seront bientôt non imposées au Portugal",
  "The US usually taxes a gain less on coins you kept for more than a year.":
    "Les États-Unis imposent en général moins le gain sur des cryptos gardées plus d'un an.",
  "In Germany, coins you kept for more than a year are tax-free.":
    "En Allemagne, les cryptos gardées plus d'un an ne sont pas imposées.",
  "In Australia, half of the gain doesn't count on coins you kept for at least 12 months.":
    "En Australie, la moitié du gain ne compte pas sur des cryptos gardées au moins 12 mois.",
  "In Portugal, coins you kept for 365 days or more are tax-free.":
    "Au Portugal, les cryptos gardées 365 jours ou plus ne sont pas imposées.",
  "{0} will soon be tax-free": "{0} sera bientôt non imposé",
  "{0} coins will soon be tax-free": "{0} cryptos seront bientôt non imposées",
  "{0} will be tax-free tomorrow.": "{0} sera non imposé demain.",
  "{0} will be tax-free in {1} days.": "{0} sera non imposé dans {1} jours.",
  "Tax-free within {0} days: {1}.": "Non imposés d'ici {0} jours : {1}.",
  "{0} will soon get the discount": "{0} aura bientôt l'abattement",
  "{0} coins will soon get the discount": "{0} cryptos auront bientôt l'abattement",
  "{0} will get the discount tomorrow.": "{0} aura l'abattement demain.",
  "{0} will get the discount in {1} days.": "{0} aura l'abattement dans {1} jours.",
  "Discount within {0} days: {1}.": "Abattement d'ici {0} jours : {1}.",
  "If you sell before then, Germany can tax a gain like your salary.":
    "Si vous vendez avant, l'Allemagne peut imposer un gain comme votre salaire.",
  "If you sell before then, Australia counts all of a gain and not half.":
    "Si vous vendez avant, l'Australie compte tout le gain et non la moitié.",
  "If you sell before then, Portugal usually taxes a gain at 28%.":
    "Si vous vendez avant, le Portugal impose en général un gain à 28 %.",
  "What if I had bought crypto every month?": "Et si j'avais acheté des cryptos chaque mois ?",
  "What if I had bought {0} every week?": "Et si j'avais acheté {0} chaque semaine ?",
  "What if I had bought {0} every two weeks?":
    "Et si j'avais acheté {0} toutes les deux semaines ?",
  "What if I had bought {0} every month?": "Et si j'avais acheté {0} chaque mois ?",
  "What if you had bought {0} of {1} every week?":
    "Et si vous aviez acheté pour {0} de {1} chaque semaine ?",
  "What if you had bought {0} of {1} every two weeks?":
    "Et si vous aviez acheté pour {0} de {1} toutes les deux semaines ?",
  "What if you had bought {0} of {1} every month?":
    "Et si vous aviez acheté pour {0} de {1} chaque mois ?",
  "See what buying a coin for the same amount every week or month would have made, and whether buying all at once did better. With real prices, for 1,000 coins and more than seventy currencies.":
    "Voyez ce qu'aurait donné l'achat d'une crypto pour le même montant chaque semaine ou chaque mois, et si tout acheter d'un coup était mieux. Avec de vrais prix, pour 1 000 cryptos et plus de soixante-dix devises.",
  "See what buying {0} for the same amount every week or month would have made, and whether buying all at once did better.":
    "Voyez ce qu'aurait donné l'achat de {0} pour le même montant chaque semaine ou chaque mois, et si tout acheter d'un coup était mieux.",
  "See what buying for the same amount, again and again, would have made":
    "Voyez ce qu'aurait donné un achat du même montant, encore et encore",
  "There are no exchange rates for those days in this currency. Try US dollars.":
    "Il n'y a pas de taux de change pour ces jours dans cette devise. Essayez en dollars américains.",
  "Each time, in {0}": "À chaque fois, en {0}",
  "More to look at": "À voir aussi",
  "Get a reminder to buy": "Recevoir un rappel d'achat",
  "Crypto taxes by country": "Les impôts sur les cryptos par pays",
  "How do these taxes work?": "Comment fonctionnent ces impôts ?",
  "Work out your own gains with Folioheron": "Calculez vos propres gains avec Folioheron",
  "This goes for people who live there and buy coins for themselves, by the rules as we knew them on {0}. It leaves out exceptions and isn't tax advice.":
    "Cela vaut pour les personnes qui y habitent et achètent des cryptos pour elles-mêmes, selon les règles connues le {0}. Les exceptions n'y sont pas, et ce n'est pas un conseil fiscal.",
  "Check with the tax office": "Vérifier auprès du service des impôts",
  "Profit calculator": "Calculateur de gains",
  "Crypto profit calculator": "Calculateur de gains en crypto",
  "Work out what you would gain or lose when you sell a coin, with the fees of your platform, and the price at which you get your money back. In more than seventy currencies.":
    "Calculez ce que vous gagneriez ou perdriez en vendant une crypto, avec les frais de votre plateforme, et le prix auquel vous récupérez votre argent. Dans plus de soixante-dix devises.",
  "See what you would gain or lose when you sell, with the fees":
    "Voyez ce que vous gagneriez ou perdriez en vendant, avec les frais",
  "Work out your profit": "Calculer votre gain",
  "You get back": "Vous récupérez",
  "Coins you buy": "Cryptos que vous achetez",
  "You lose nothing from a price of": "Vous ne perdez rien à partir d'un prix de",
  "You would lose {0} of what you paid": "Vous perdriez {0} de ce que vous avez payé",
  "You would gain {0} on what you paid": "Vous gagneriez {0} sur ce que vous avez payé",
  "Taxes aren't in this. Your platform says how much it keeps when you buy and sell.":
    "Les impôts ne sont pas compris. Votre plateforme indique ce qu'elle garde quand vous achetez et vendez.",
  "If the price does something else": "Si le prix évolue autrement",
  "Selling price": "Prix de vente",
  "Your purchase and sale": "Votre achat et votre vente",
  "You pay, in {0}": "Vous payez, en {0}",
  "Price of one coin when you buy": "Prix d'une crypto à l'achat",
  "Price of one coin when you sell": "Prix d'une crypto à la vente",
  "Fee when you buy, in %": "Frais à l'achat, en %",
  "Fee when you sell, in %": "Frais à la vente, en %",
  "Type a number in every field, such as 100. A fee can be 0, and is less than 100.":
    "Saisissez un nombre dans chaque champ, comme 100. Les frais peuvent être de 0, et sont inférieurs à 100.",
  "As large as Bitcoin?": "Aussi gros que Bitcoin ?",
  "What if it was as large as Bitcoin?": "Et si elle était aussi grosse que Bitcoin ?",
  "What if a coin was as large as Bitcoin?": "Et si une crypto était aussi grosse que Bitcoin ?",
  "See what one coin would cost if it was as large as Bitcoin, or as any other of the 1,000 largest cryptocurrencies.":
    "Voyez ce que coûterait une crypto si elle était aussi grosse que Bitcoin, ou que n'importe laquelle des 1,000 plus grandes cryptomonnaies.",
  "What if {0} was as large as {1}?": "Et si {0} était aussi gros que {1} ?",
  "See what one {0} would cost if all of them together were worth as much as {1}.":
    "Voyez ce que coûterait un {0} si tous ensemble valaient autant que {1}.",
  "Nobody knows how large one of these coins is, so this can't be worked out.":
    "Personne ne connaît la taille de l'une de ces cryptos, ce calcul est donc impossible.",
  "Price now": "Prix actuel",
  "Market cap of {0}": "Capitalisation de {0}",
  "{0} of it would be": "{0} de cette crypto deviendraient",
  "One {0} would cost {1}": "Un {0} coûterait {1}",
  "{0} times today's price": "{0} fois le prix d'aujourd'hui",
  "This is only a sum, with as many coins around as now. It doesn't say that it will happen: most coins never get near the size of the largest ones.":
    "Ce n'est qu'un calcul, avec autant de cryptos en circulation qu'aujourd'hui. Il ne dit pas que cela arrivera : la plupart des cryptos n'approchent jamais la taille des plus grandes.",
  "What is a market cap?": "Qu'est-ce qu'une capitalisation ?",
  "{0} at the size of other coins": "{0} à la taille d'autres cryptos",
  "As large as": "Aussi gros que",
  "Times today's": "Fois le prix actuel",
  "See what one coin would cost at the size of another":
    "Voyez ce que coûterait une crypto à la taille d'une autre",
  "The two coins": "Les deux cryptos",
  "The other way round": "Dans l'autre sens",
  "Compare the two": "Comparer les deux",
  "Crypto words, explained simply": "Les mots de la crypto, expliqués simplement",
  "What market cap, blockchain, staking, airdrop, halving and other crypto words mean, each in two or three plain sentences.":
    "Ce que veulent dire capitalisation, blockchain, staking, airdrop, halving et d'autres mots de la crypto, chacun en deux ou trois phrases simples.",
  "In alphabetical order": "Par ordre alphabétique",
  "Go to a word": "Aller à un mot",
  "More crypto words": "Plus de mots de la crypto",
  "Crypto words": "Mots de la crypto",
  "From airdrop to whale: look up a word you came across.":
    "D'airdrop à baleine : cherchez un mot que vous avez croisé.",
  "What do these words mean?": "Que veulent dire ces mots ?",
  "A crypto price box for your website": "Un encadré de prix crypto pour votre site",
  "Show the price of Bitcoin or any of the 1,000 largest coins on your own website or blog. Free, without scripts or cookies, in four languages and more than seventy currencies.":
    "Affichez le prix de Bitcoin ou de l'une des 1,000 plus grandes cryptos sur votre site ou blog. Gratuit, sans scripts ni cookies, en quatre langues et plus de soixante-dix devises.",
  "A price box for your website": "Un encadré de prix pour votre site",
  "Price of {0} by Folioheron": "Prix de {0} par Folioheron",
  "Same as the visitor's device": "Comme l'appareil du visiteur",
  "How it looks": "Son apparence",
  "Only the 1,000 largest coins can be in a price box.":
    "Seules les 1,000 plus grandes cryptos peuvent figurer dans un encadré.",
  "Language of the box": "Langue de l'encadré",
  "This is what it looks like": "Voici le résultat",
  "Code for your website": "Code pour votre site",
  "Copy the code": "Copier le code",
  "This browser didn't allow that. Select the code and copy it yourself.":
    "Ce navigateur ne l'a pas permis. Sélectionnez le code et copiez-le vous-même.",
  "How to use it": "Comment l'utiliser",
  "Paste the code where the box should be. In WordPress, add a block called “Custom HTML” and paste it there.":
    "Collez le code à l'endroit voulu. Dans WordPress, ajoutez un bloc « HTML personnalisé » et collez-le dedans.",
  "The box has no scripts and no cookies, and doesn't follow your visitors. Whoever clicks it goes to the coin on Folioheron.":
    "L'encadré n'a ni scripts ni cookies, et ne suit pas vos visiteurs. Un clic mène à la crypto sur Folioheron.",
  "Show a price on your own website": "Afficher un prix sur votre site",
  "Show this price on your website": "Afficher ce prix sur votre site",
  "Coin not found": "Crypto introuvable",
  "The price is read each time someone opens your page, and the box says what time it is from.":
    "Le prix est lu chaque fois que quelqu'un ouvre votre page, et l'encadré indique son heure.",
  "Network fees right now: Bitcoin, Ethereum, Solana and more":
    "Frais de réseau en ce moment : Bitcoin, Ethereum, Solana et autres",
  "What it costs to send a coin or a stablecoin right now on Bitcoin, Ethereum, Solana, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche, side by side.":
    "Ce que coûte l'envoi d'une crypto ou d'un stablecoin en ce moment sur Bitcoin, Ethereum, Solana, Base, Arbitrum, Optimism, Polygon, BNB Chain et Avalanche, côte à côte.",
  "What does it cost to send right now?": "Combien coûte un envoi en ce moment ?",
  "Network fees side by side, the cheapest first":
    "Les frais de réseau côte à côte, les moins chers d'abord",
  "Less than {0}": "Moins de {0}",
  "Not known just now": "Inconnu pour le moment",
  "Not possible": "Impossible",
  "Paid in {0}": "Payés en {0}",
  "Sending its own coin": "Envoyer sa propre crypto",
  "Sending a stablecoin": "Envoyer un stablecoin",
  "Read from the networks themselves {0}.": "Lu auprès des réseaux eux-mêmes {0}.",
  "These are estimates. Your wallet shows the exact fee before you agree to it.":
    "Ce sont des estimations. Votre portefeuille affiche les frais exacts avant que vous les acceptiez.",
  "Before you send": "Avant d'envoyer",
  "Cheap only helps if it arrives. Send on a network that the other side says they accept, or your coins can be lost.":
    "Le moins cher ne sert que si l'envoi arrive. Utilisez un réseau que le destinataire dit accepter, sinon vos cryptos peuvent être perdues.",
  "Keep a little of the network's own coin in your wallet. Without it you can't send anything there.":
    "Gardez un peu de la crypto propre au réseau dans votre portefeuille. Sans elle, vous ne pouvez rien y envoyer.",
  "Taking coins out of an exchange costs what the exchange asks, which is often more than this.":
    "Retirer des cryptos d'une plateforme coûte ce qu'elle demande, souvent plus que ceci.",
  "Swapping coins or using an app usually costs several times as much.":
    "Échanger des cryptos ou utiliser une application coûte en général plusieurs fois plus.",
  "On Solana, sending a token to someone who never had it costs about 0.002 SOL more, to make room for it.":
    "Sur Solana, envoyer un jeton à quelqu'un qui ne l'a jamais eu coûte environ 0.002 SOL de plus, pour lui faire de la place.",
  "What are network fees?": "Que sont les frais de réseau ?",
  "What you paid in fees so far": "Ce que vous avez payé en frais jusqu'ici",
  "Stablecoin check: which ones are at $1 right now?":
    "Vérification des stablecoins : lesquels sont à $1 en ce moment ?",
  "Whether USDT, USDC, DAI and the other dollar stablecoins are worth a dollar right now, which ones have drifted away, and how low each went this week.":
    "Si USDT, USDC, DAI et les autres stablecoins en dollars valent un dollar en ce moment, lesquels s'en sont éloignés et jusqu'où chacun est descendu cette semaine.",
  "At $1": "À $1",
  "Slightly off": "Légèrement à côté",
  "Away from $1": "Loin de $1",
  "Lowest in 7 days": "Plus bas sur 7 jours",
  "Stablecoin check": "Vérification des stablecoins",
  "Are the coins that should be worth a dollar worth a dollar?":
    "Les cryptos censées valoir un dollar valent-elles un dollar ?",
  "All {0} are at $1 right now.": "Les {0} sont tous à $1 en ce moment.",
  "{0} of {1} are at $1 right now.": "{0} sur {1} sont à $1 en ce moment.",
  "Prices from CoinGecko, {0}.": "Prix de CoinGecko, {0}.",
  "Up to half a cent more or less counts as $1, as trading alone does that.":
    "Jusqu'à un demi-cent de plus ou de moins compte comme $1, car les échanges suffisent à causer cela.",
  "Not at $1": "Pas à $1",
  "At $1, the largest first": "À $1, les plus grands d'abord",
  "Being at $1 today doesn't make a stablecoin safe. What counts is what stands behind it, and whether you can always change it back.":
    "Être à $1 aujourd'hui ne rend pas un stablecoin sûr. Ce qui compte, c'est ce qui le garantit, et si vous pouvez toujours le rééchanger.",
  "Small ones drift more easily, because few people trade them. Some that fell far never came back.":
    "Les petits s'écartent plus facilement, car peu de gens les échangent. Certains, tombés très bas, ne sont jamais remontés.",
  "This shows the dollar stablecoins among the 1,000 largest coins. Those for euros or other currencies aren't here.":
    "Voici les stablecoins en dollars parmi les 1,000 plus grandes cryptos. Ceux en euros ou en d'autres devises n'y sont pas.",
  "What is a stablecoin?": "Qu'est-ce qu'un stablecoin ?",
  "Get an alert when one of yours slips below $1":
    "Recevez une alerte quand l'un des vôtres passe sous $1",
  "Are stablecoins at $1?": "Les stablecoins sont-ils à $1 ?",
  "Show the prices of up to five coins on your own website or blog, for free":
    "Affichez gratuitement les prix de cinq cryptos au plus sur votre site ou blog",
  "Coins in the box, up to {0}": "Cryptos dans l'encadré, {0} au plus",
  "How far are Bitcoin and other coins from their record?":
    "À quelle distance de leur record sont Bitcoin et les autres cryptos ?",
  "The 100 largest coins with the highest price each ever had, when that was, how far below it they are today, and how much they would have to rise to get back.":
    "Les 100 plus grandes cryptos avec le prix le plus haut de chacune, sa date, l'écart d'aujourd'hui et la hausse qu'il faudrait pour y revenir.",
  "How far from their record?": "À quelle distance de leur record ?",
  "The largest coins, next to the most each ever cost":
    "Les plus grandes cryptos, à côté du maximum que chacune a coûté",
  "The largest first": "Les plus grandes d'abord",
  "Closest to their record first": "Les plus proches de leur record d'abord",
  "Furthest from their record first": "Les plus éloignées de leur record d'abord",
  "At its record": "À son record",
  "Back there with {0}": "Y revient avec {0}",
  "The records aren't here yet. Try again in a few minutes.":
    "Les records ne sont pas encore là. Réessayez dans quelques minutes.",
  "Half of these {0} coins are {1} or more below their record.":
    "La moitié de ces {0} cryptos sont à {1} ou plus sous leur record.",
  "Within {0} of it: {1}.": "À {0} ou moins : {1}.",
  "Stablecoins are left out, as they are meant to stay where they are.":
    "Les stablecoins n'y sont pas, car leur prix n'est pas censé bouger.",
  Order: "Ordre",
  Record: "Record",
  "Below it": "En dessous",
  "Being far below its record doesn't make a coin cheap. Many coins never get back there.":
    "Être loin sous son record ne rend pas une crypto bon marché. Beaucoup n'y reviennent jamais.",
  "The way back is longer than the way down: after losing half, a coin has to double.":
    "Remonter est plus long que descendre : après avoir perdu la moitié, une crypto doit doubler.",
  "Records from a coin's first days can mislead, as a few people may have paid far too much then.":
    "Les records des premiers jours d'une crypto peuvent tromper, car quelques personnes ont pu payer bien trop cher.",
  "What if it grew as large as Bitcoin?": "Et si elle devenait aussi grande que Bitcoin ?",
  "Portfolio checkup": "Bilan du portfolio",
  "What stands out about your coins, in plain words.":
    "Ce qui ressort de vos cryptos, en mots simples.",
  "Signs of a scam: {0}": "Signes d'arnaque : {0}",
  "Don't follow links that came with such a coin, and don't try to sell it on a site you don't know. Its page says what was found.":
    "Ne suivez pas les liens arrivés avec une telle crypto, et n'essayez pas de la vendre sur un site que vous ne connaissez pas. Sa page dit ce qui a été trouvé.",
  "Look at {0}": "Voir {0}",
  "Everything is in one coin: {0}": "Tout est dans une seule crypto : {0}",
  "{0} is in one coin: {1}": "{0} est dans une seule crypto : {1}",
  "No coin is more than {0} of everything": "Aucune crypto ne dépasse {0} du total",
  "It is meant to stay at $1. If it ever lost that, most of the harm would be here.":
    "Son prix est censé rester à $1. Si elle le perdait un jour, c'est ici que serait l'essentiel des dégâts.",
  "If {0} lost half its price, you would lose {1} of everything.":
    "Si {0} perdait la moitié de son prix, vous perdriez {1} du total.",
  "The largest is {0} with {1}. Trouble with one coin leaves most of the rest alone.":
    "La plus grande est {0} avec {1}. Un problème sur une crypto épargne presque tout le reste.",
  "These usually rise and fall together: {0}":
    "Celles-ci montent et baissent souvent ensemble : {0}",
  "They are {0} of what you have. On a bad day for one, the others tend to fall too, so they protect you less than their number suggests.":
    "Elles font {0} de ce que vous avez. Un mauvais jour pour l'une, les autres baissent souvent aussi : elles vous protègent donc moins que leur nombre ne le laisse croire.",
  "Your worst day would have been {0}: down {1}":
    "Votre pire jour aurait été le {0} : {1} de moins",
  "That is the largest fall in a day over the last {0} days, had you had the same coins as now. With what you have today it would be {1}.":
    "C'est la plus forte baisse en un jour des {0} derniers jours, si vous aviez eu les mêmes cryptos que maintenant. Avec ce que vous avez aujourd'hui, ce serait {1}.",
  "{0} is in coins outside the thousand largest":
    "{0} est dans des cryptos hors des mille plus grandes",
  "{0}. Coins this small can lose nearly everything in days, and may be hard to sell at the price you see.":
    "{0}. Des cryptos aussi petites peuvent perdre presque tout en quelques jours, et être difficiles à vendre au prix affiché.",
  "Far from the mix you want: {0}": "Loin de la répartition voulue : {0}",
  "You wrote down a share for each coin, and these are five points or more away.":
    "Vous avez noté une part pour chaque crypto, et celles-ci en sont à cinq points ou plus.",
  "{0} is in stablecoins": "{0} est dans des stablecoins",
  "Nothing is in stablecoins": "Rien n'est dans des stablecoins",
  "That part hardly moves when the market does, so everything together falls and rises less.":
    "Cette part ne bouge presque pas quand le marché bouge, donc l'ensemble baisse et monte moins.",
  "So everything moves with the market, up as well as down.":
    "Tout bouge donc avec le marché, à la hausse comme à la baisse.",
  "Worth a look": "À regarder",
  "Nothing stands out.": "Rien ne ressort.",
  "One thing is worth a look.": "Une chose est à regarder.",
  "{0} things are worth a look.": "{0} choses sont à regarder.",
  "How this is worked out": "Comment c'est calculé",
  "Which coins move together, and the worst day, come from one price a day over the last {0} days. The next {0} can be different.":
    "Les cryptos qui bougent ensemble et le pire jour viennent d'un prix par jour sur les {0} derniers jours. Les {0} prochains peuvent être différents.",
  '"Worth a look" starts at {0} in one coin or in coins that move together, a fall of {1} in a day, or {2} in small coins.':
    "« À regarder » commence à {0} dans une crypto ou dans des cryptos qui bougent ensemble, une baisse de {1} en un jour, ou {2} dans de petites cryptos.",
  "These are observations, not advice. What suits you depends on you.":
    "Ce sont des observations, pas des conseils. Ce qui vous convient dépend de vous.",
  "Check a crypto address before you send": "Vérifiez une adresse crypto avant d'envoyer",
  "Paste a Bitcoin, Ethereum, Solana or other crypto address to see which network it belongs to, whether it was mistyped, and whether it is the one you were given. It never leaves your browser.":
    "Collez une adresse Bitcoin, Ethereum, Solana ou autre pour voir à quel réseau elle appartient, si elle contient une faute et si c'est bien celle qu'on vous a donnée. Elle ne quitte jamais votre navigateur.",
  "Check an address before you send": "Vérifiez une adresse avant d'envoyer",
  "See which network it belongs to and whether something is wrong with it":
    "Voyez à quel réseau elle appartient et si quelque chose cloche",
  "This address is for Bitcoin's test network": "Cette adresse est du réseau de test de Bitcoin",
  "Coins there have no value. Real bitcoins can't arrive at it.":
    "Les cryptos y sont sans valeur. De vrais bitcoins ne peuvent pas y arriver.",
  "An address on Ethereum and networks like it": "Une adresse d'Ethereum et des réseaux semblables",
  "It is the same on {0}. Coins arrive on the network you send them on, so ask which one the other side wants. Exchanges often take only some.":
    "C'est la même sur {0}. Les cryptos arrivent sur le réseau où vous les envoyez : demandez donc lequel l'autre personne attend. Les plateformes n'en acceptent souvent que certains.",
  "An address on {0}": "Une adresse sur {0}",
  "Only send coins to it on the {0} network. Anything else is lost.":
    "N'y envoyez des cryptos que sur le réseau {0}. Tout le reste est perdu.",
  "It wasn't mistyped": "Elle ne contient pas de faute",
  "Such an address has a check built in, and that is right.":
    "Une telle adresse contient un contrôle intégré, et il est bon.",
  "Don't use it: a letter is wrong or missing":
    "Ne l'utilisez pas : une lettre est fausse ou manque",
  "The check built into it doesn't fit. Copy the address again from where you got it.":
    "Le contrôle intégré ne correspond pas. Copiez à nouveau l'adresse là où vous l'avez trouvée.",
  "A typing mistake can't be seen here": "Une faute de frappe ne se voit pas ici",
  "Addresses on Solana have no check built in, so compare the whole address.":
    "Les adresses Solana n'ont pas de contrôle intégré : comparez donc l'adresse entière.",
  "Its letters are all small or all large. With both, a check is built in. Compare the whole address.":
    "Ses lettres sont toutes minuscules ou toutes majuscules. Avec les deux, il y a un contrôle. Comparez l'adresse entière.",
  "your wallet": "votre portefeuille",
  "Nobody has the key to this address": "Personne n'a la clé de cette adresse",
  "Whatever is sent there is gone for good.": "Ce qui y est envoyé est perdu pour toujours.",
  "This is the contract of {0}, not a wallet": "C'est le contrat de {0}, pas un portefeuille",
  "Coins sent to a contract are usually lost. Ask for the address of the wallet.":
    "Les cryptos envoyées à un contrat sont en général perdues. Demandez l'adresse du portefeuille.",
  "It is in your list of wallets: {0}": "Elle est dans votre liste de portefeuilles : {0}",
  "Every letter is the same.": "Toutes les lettres sont identiques.",
  "{0} made this address public": "{0} a rendu cette adresse publique",
  "It looks like {0}, but it is another address":
    "Elle ressemble à {0}, mais c'est une autre adresse",
  "It begins and ends the same and differs in the middle. Scammers make such addresses and hope that people only look at the ends.":
    "Elle commence et finit pareil, mais diffère au milieu. Des escrocs créent de telles adresses en espérant qu'on ne regarde que les extrémités.",
  Different: "Différent",
  "That looks like a private key or a recovery phrase":
    "Cela ressemble à une clé privée ou à une phrase de récupération",
  "Whoever has it can take your coins. Never paste it anywhere, not even here. We took it out of the field, and it wasn't sent to anyone.":
    "Quiconque l'a peut prendre vos cryptos. Ne la collez nulle part, pas même ici. Nous l'avons retirée du champ, et elle n'a été envoyée à personne.",
  "{0} is a name, not an address": "{0} est un nom, pas une adresse",
  "Your wallet looks up the address behind it. Copy that one from your wallet and check it here.":
    "Votre portefeuille cherche l'adresse qui se cache derrière. Copiez-la depuis votre portefeuille et vérifiez-la ici.",
  "Don't use it: the length is wrong": "Ne l'utilisez pas : la longueur est fausse",
  "An address on Ethereum has {0} letters and digits, and this one has {1}.":
    "Une adresse Ethereum a {0} lettres et chiffres, et celle-ci en a {1}.",
  "Folioheron doesn't know this kind of address": "Folioheron ne connaît pas ce type d'adresse",
  "Something may be missing, or it belongs to a network that isn't known here. Copy it again to be sure.":
    "Il manque peut-être quelque chose, ou elle vient d'un réseau inconnu ici. Copiez-la à nouveau pour être sûr.",
  "Both are the same, letter by letter": "Les deux sont identiques, lettre par lettre",
  "Don't send: these are two different addresses":
    "N'envoyez pas : ce sont deux adresses différentes",
  "They differ from letter {0} on.": "Elles diffèrent à partir de la lettre {0}.",
  Address: "Adresse",
  "Paste the address here": "Collez l'adresse ici",
  "Compare with another (optional)": "Comparer avec une autre (facultatif)",
  "Such as the one your wallet shows now": "Par exemple celle que montre votre portefeuille",
  "Everything is checked in your browser. The address isn't sent to Folioheron.":
    "Tout est vérifié dans votre navigateur. L'adresse n'est pas envoyée à Folioheron.",
  "The two next to each other": "Les deux, l'une à côté de l'autre",
  "Compare the whole address, not only how it begins and ends.":
    "Comparez l'adresse entière, pas seulement son début et sa fin.",
  "Ask the receiver for the address. Don't copy it from your past transactions, where scammers place lookalikes.":
    "Demandez l'adresse au destinataire. Ne la copiez pas de vos transactions passées, où des escrocs glissent des imitations.",
  "After pasting, look again. Some harmful programs swap an address while it is being copied.":
    "Après avoir collé, regardez encore. Certains programmes malveillants changent l'adresse pendant la copie.",
  "Send a small amount first, and the rest once it has arrived.":
    "Envoyez d'abord un petit montant, puis le reste une fois qu'il est arrivé.",
  "Nobody can bring back what was sent. This page can't tell whether the person behind an address is honest.":
    "Personne ne peut récupérer ce qui a été envoyé. Cette page ne peut pas dire si la personne derrière une adresse est honnête.",
  "How to spot a crypto scam": "Comment repérer une arnaque crypto",
  "How bumpy is a coin?": "À quel point une crypto est-elle instable ?",
  "How bumpy is it?": "À quel point est-elle instable ?",
  "How bumpy is {0}?": "À quel point {0} est-il instable ?",
  "See the best and worst day of any of 1,000 coins in the last year, its deepest fall, and how much it moves on a usual day next to Bitcoin.":
    "Voyez le meilleur et le pire jour de n'importe laquelle de 1 000 cryptos sur un an, sa plus forte chute et ses mouvements un jour ordinaire à côté de Bitcoin.",
  "The best and worst day of {0} in the last year, its deepest fall, and how much it moves on a usual day next to Bitcoin.":
    "Le meilleur et le pire jour de {0} sur un an, sa plus forte chute et ses mouvements un jour ordinaire à côté de Bitcoin.",
  "On a usual day {0} moves {1}, up or down.":
    "Un jour ordinaire, {0} bouge de {1}, à la hausse ou à la baisse.",
  "That is about as much as Bitcoin.": "C'est à peu près autant que Bitcoin.",
  "That is {0} times as much as Bitcoin.": "C'est {0} fois plus que Bitcoin.",
  "That is less than Bitcoin, which moves {0}.": "C'est moins que Bitcoin, qui bouge de {0}.",
  "Too few prices of {0} are known to say how bumpy it is.":
    "Trop peu de prix de {0} sont connus pour dire à quel point il est instable.",
  "Usual day": "Jour ordinaire",
  "Best day": "Meilleur jour",
  "Worst day": "Pire jour",
  "Deepest fall": "Plus forte chute",
  "Days that moved more than {0}": "Jours à plus de {0} de mouvement",
  "The last year, from day to day": "L'année écoulée, d'un jour à l'autre",
  "{0} would have become {1} on the worst day.": "{0} seraient devenus {1} le pire jour.",
  "Bought at the top, before the deepest fall, it would have gone down to {0}.":
    "Achetés au plus haut, avant la plus forte chute, ils seraient tombés à {0}.",
  "This goes by one price a day in dollars, around noon universal time. Within a day a price can swing further.":
    "Ceci se base sur un prix par jour en dollars, vers midi en temps universel. Dans la journée, un prix peut varier davantage.",
  "A bumpy coin can fall as fast as it rises. Only put in what you could do without for years.":
    "Une crypto instable peut chuter aussi vite qu'elle monte. N'y mettez que ce dont vous pouvez vous passer pendant des années.",
  "A calm year doesn't promise another one.": "Une année calme n'en promet pas une autre.",
  "From {0} to {1}": "Du {0} au {1}",
  "Is the crypto market fearful or greedy?": "Le marché crypto est-il craintif ou avide ?",
  "Is the market fearful or greedy?": "Le marché est-il craintif ou avide ?",
  "One number from 0 to 100 for the mood of the crypto market today, with the four things it is made of explained in plain words, and how it was over the last year.":
    "Un nombre de 0 à 100 pour l'humeur du marché crypto aujourd'hui, avec les quatre éléments qui le composent expliqués simplement, et son évolution sur un an.",
  "Market mood": "Humeur du marché",
  Mood: "Humeur",
  "Whether the market looks fearful or greedy, going by prices":
    "Si le marché paraît craintif ou avide, d'après les prix",
  "{0} of 100": "{0} sur 100",
  "Worked out {0}": "Calculé {0}",
  "What it is made of": "De quoi il est fait",
  "Four things count a quarter each, from 0 for fear to 100 for greed.":
    "Quatre éléments comptent chacun pour un quart, de 0 pour la peur à 100 pour l'avidité.",
  "Bitcoin against its own average": "Bitcoin face à sa propre moyenne",
  "It costs {0} more than its average of the last 90 days.":
    "Il coûte {0} de plus que sa moyenne des 90 derniers jours.",
  "It costs {0} less than its average of the last 90 days.":
    "Il coûte {0} de moins que sa moyenne des 90 derniers jours.",
  "How many large coins are rising": "Combien de grandes cryptos montent",
  "{0} of the {1} largest cost more than a month ago.":
    "{0} des {1} plus grandes coûtent plus qu'il y a un mois.",
  "How calm it is": "À quel point c'est calme",
  "Bitcoin moved more in the last month than on usual days of the year.":
    "Bitcoin a plus bougé ce dernier mois que les jours ordinaires de l'année.",
  "Bitcoin moved less in the last month than on usual days of the year.":
    "Bitcoin a moins bougé ce dernier mois que les jours ordinaires de l'année.",
  "How far Bitcoin is from its high": "À quelle distance Bitcoin est de son plus haut",
  "It is at its highest price in a year.": "Il est à son prix le plus haut en un an.",
  "It is {0} below its highest price in a year.": "Il est {0} sous son prix le plus haut en un an.",
  "A week ago": "Il y a une semaine",
  "A month ago": "Il y a un mois",
  "Half a year ago": "Il y a six mois",
  "Over the last year it was between {0} and {1}.": "Sur un an, il était entre {0} et {1}.",
  "It says how prices behaved, and not what happens next. It is no sign to buy or sell.":
    "Il dit comment les prix se sont comportés, pas ce qui va suivre. Ce n'est pas un signal pour acheter ou vendre.",
  "Stablecoins and copies of other coins are left out. The line goes by the coins that are large today.":
    "Les stablecoins et les copies d'autres cryptos sont exclus. La courbe se base sur les cryptos qui sont grandes aujourd'hui.",
  "Others have such a number too, and make it from other things. So theirs can differ.":
    "D'autres ont aussi un tel nombre, calculé avec d'autres éléments. Le leur peut donc différer.",
  "CoinGecko's, which Market Watch shows as fear and greed, is at {0} now.":
    "Celui de CoinGecko, affiché sur la page du marché comme peur et avidité, est à {0} en ce moment.",
  "When is the next Bitcoin halving?": "Quand aura lieu le prochain halving de Bitcoin ?",
  "A countdown to the day when half as many new bitcoins are made, why that matters, and what the price did after each of the earlier halvings.":
    "Un compte à rebours jusqu'au jour où deux fois moins de nouveaux bitcoins sont créés, pourquoi c'est important et ce qu'a fait le prix après chaque halving passé.",
  "From then on, half as many new bitcoins are made":
    "À partir de ce jour, deux fois moins de nouveaux bitcoins sont créés",
  "New bitcoins in each block now": "Nouveaux bitcoins par bloc aujourd'hui",
  "After it": "Après",
  "Blocks to go": "Blocs restants",
  "Bitcoins that exist already": "Bitcoins déjà créés",
  "{0} of all there will ever be": "{0} de tous ceux qui existeront",
  "Any hour now": "D'une heure à l'autre",
  "In about 1 day": "Dans environ 1 jour",
  "In about {0} days": "Dans environ {0} jours",
  "Around {0}": "Vers {0}",
  "{0} of the way from the last halving": "{0} du chemin depuis le dernier halving",
  "It comes with block {0}, and the newest is {1}. Since the last halving a block took {2} minutes on average, so the day can still move.":
    "Il arrive avec le bloc {0}, et le plus récent est le {1}. Depuis le dernier halving, un bloc a pris {2} minutes en moyenne, donc le jour peut encore changer.",
  "What the price did after earlier ones": "Ce qu'a fait le prix après les précédents",
  Halving: "Halving",
  "Price that day": "Prix ce jour-là",
  "A year later": "Un an après",
  "Two years later": "Deux ans après",
  "Down to {0} a block": "Passé à {0} par bloc",
  "Prices around noon, universal time. The first halving was before prices were kept here.":
    "Prix vers midi, temps universel. Nous n'avons pas le prix du premier halving.",
  "Computers around the world add a block of transactions about every ten minutes. Whoever finds it gets new bitcoins.":
    "Des ordinateurs du monde entier ajoutent un bloc de transactions toutes les dix minutes environ. Celui qui le trouve reçoit de nouveaux bitcoins.",
  "Every 210,000 blocks, which is about four years, that reward is cut in half. There will never be more than 21 million bitcoins.":
    "Tous les 210 000 blocs, soit environ quatre ans, cette récompense est divisée par deux. Il n'y aura jamais plus de 21 millions de bitcoins.",
  "The bitcoins you have aren't cut in half. Only fewer new ones are added.":
    "Les bitcoins que vous avez ne sont pas divisés par deux. Il s'en ajoute seulement moins de nouveaux.",
  "Four times are too few to learn a rule from. Everyone knows the date, so the price may already count on it.":
    "Quatre fois, c'est trop peu pour en tirer une règle. Tout le monde connaît la date, le prix en tient donc peut-être déjà compte.",
  "Bitcoin's network can't be read just now. Try again in a minute.":
    "Le réseau Bitcoin est illisible pour le moment. Réessayez dans une minute.",
  "What is Bitcoin?": "Qu'est-ce que Bitcoin ?",
  "Cheap to send": "Envoi bon marché",
  "When the network fee on Bitcoin or Ethereum falls to an amount":
    "Quand les frais de réseau de Bitcoin ou d'Ethereum descendent à un montant",
  "Sending on {0} costs {1} or less": "Envoyer sur {0} coûte {1} ou moins",
  "Sending on {0} is cheap now": "Envoyer sur {0} est bon marché maintenant",
  "A plain transaction on {0} costs about {1}. Your alert was set for {2} or less.":
    "Une transaction simple sur {0} coûte environ {1}. Votre alerte était réglée sur {2} ou moins.",
  "A plain transaction costs about {0} now.":
    "Une transaction simple coûte environ {0} en ce moment.",
  "Sending a stablecoin on Ethereum costs about three times as much, and using an app more. You hear about it twice a day at most.":
    "Envoyer un stablecoin sur Ethereum coûte environ trois fois plus, et utiliser une application encore plus. Vous êtes prévenu deux fois par jour au maximum.",
  "Fee in {0}": "Frais en {0}",
  "Fired, ready again once sending costs more":
    "Déclenchée, prête à nouveau quand l'envoi coûtera plus",
  "Get an alert when sending gets cheap": "Recevez une alerte quand l'envoi devient bon marché",
  "Pick a network": "Choisissez un réseau",
  "Enter an amount": "Saisissez un montant",
  "A sheet for your family": "Une fiche pour vos proches",
  "What you have and where, on paper, for whoever may need it one day":
    "Ce que vous avez et où, sur papier, pour qui en aura besoin un jour",
  "And {0} more worth next to nothing": "Et {0} de plus qui ne valent presque rien",
  "And 1 more worth next to nothing": "Et 1 de plus qui ne vaut presque rien",
  "Anything else": "Autre chose",
  "As of {0}": "Au {0}",
  "Before you sell, ask someone you trust and know in person, and find out about taxes.":
    "Avant de vendre, demandez à quelqu'un de confiance que vous connaissez en personne, et renseignez-vous sur les impôts.",
  "Ethereum and networks like it": "Ethereum et les réseaux similaires",
  "How to get to {0}": "Comment accéder à {0}",
  "How to get to it": "Comment y accéder",
  "Keep it like a will. It shows what you have. Leave a field empty for lines to write on by hand.":
    "Gardez-la comme un testament : elle montre ce que vous avez. Laissez un champ vide pour avoir des lignes à remplir à la main.",
  "My crypto, and where it is": "Mes cryptos, et où elles sont",
  Print: "Imprimer",
  "Public address on {0}": "Adresse publique sur {0}",
  "Read this first": "À lire d'abord",
  "Show how much there is": "Afficher les montants",
  "Someone you trust who knows about this, and how to reach them":
    "Une personne de confiance qui s'y connaît, et comment la joindre",
  "That looks like a private key or a recovery phrase, so it was removed. Only write where it is kept.":
    "Cela ressemble à une clé privée ou à une phrase de récupération, le texte a donc été effacé. Écrivez seulement où elle est rangée.",
  "The account is on Coinbase, under my usual email":
    "Le compte est sur Coinbase, avec mon e-mail habituel",
  "The device is in the desk, and the envelope with the phrase in the safe":
    "L'appareil est dans le bureau, et l'enveloppe avec la phrase dans le coffre",
  "There is no hurry. The coins stay where they are, though their value goes up and down.":
    "Rien ne presse. Les cryptos restent où elles sont, même si leur valeur monte et descend.",
  "There is nothing to write down yet. Add a wallet or a coin first.":
    "Il n'y a encore rien à noter. Ajoutez d'abord un portefeuille ou une crypto.",
  "The sheet": "La fiche",
  "This sheet can't move any coins. For a wallet you need its device, or its recovery phrase. For an exchange, write to it through its own website. Most have a way for families.":
    "Cette fiche ne peut déplacer aucune crypto. Pour un portefeuille, il faut son appareil ou sa phrase de récupération. Pour une plateforme, écrivez-lui via son propre site. La plupart ont une procédure pour les familles.",
  "Together {0}": "Au total {0}",
  "What only you know": "Ce que vous seul savez",
  "What you would like to happen with it": "Ce que vous aimeriez qu'on en fasse",
  "Who can help": "Qui peut aider",
  "Whoever has a wallet's recovery phrase can take everything in it. Never type it on a website, photograph it or tell it to anyone who calls or writes, whoever they say they are.":
    "Quiconque a la phrase de récupération d'un portefeuille peut tout prendre. Ne la tapez jamais sur un site, ne la photographiez pas et ne la dites à personne qui appelle ou écrit, qui que ce soit.",
  "Write where things are kept, never the recovery phrase, a private key or a password. What you type stays on this page: it isn't saved or sent, and is gone when you leave.":
    "Écrivez où les choses sont rangées, jamais la phrase de récupération, une clé privée ou un mot de passe. Ce que vous tapez reste sur cette page : rien n'est enregistré ni envoyé, et tout disparaît quand vous partez.",
  "Written down by hand, for example an exchange": "Noté à la main, par exemple une plateforme",
  "Wallet on {0}": "Portefeuille sur {0}",
  "Staking calculator": "Calculateur de staking",
  "See what staking Ethereum, Solana and other coins could earn in a year, at the rates of today, and what is left of it when the price falls.":
    "Voyez ce que le staking d'Ethereum, de Solana et d'autres cryptos pourrait rapporter en un an, aux taux du jour, et ce qu'il en reste quand le prix baisse.",
  "A month, on average": "Par mois, en moyenne",
  "Together after a year": "Au total après un an",
  "A price drop that eats it all": "Baisse du prix qui annule tout",
  "About {0} in a year": "Environ {0} en un an",
  "If the price and the rate stay as they are. You are paid in the coin, not in money.":
    "Si le prix et le taux restent les mêmes. Vous êtes payé dans la crypto, pas en argent.",
  "Large networks pay a few percent a year. A site that promises much more is often a scam.":
    "Les grands réseaux versent quelques pour cent par an. Un site qui promet bien plus est souvent une arnaque.",
  "If the price changes in that year": "Si le prix change pendant cette année",
  "The price": "Le prix",
  "You would have": "Vous auriez",
  "Stays the same": "Reste le même",
  "What staking earns now": "Ce que rapporte le staking en ce moment",
  "In a year, going by the last 30 days, after what these services keep. Where there are several, it is the one in the middle.":
    "Sur un an, d'après les 30 derniers jours, après ce que gardent ces services. Quand il y en a plusieurs, c'est celui du milieu.",
  "Rates by DefiLlama, read on {0}. This is no advice to use any of these services.":
    "Taux de DefiLlama, relevés le {0}. Ceci n'est pas un conseil d'utiliser l'un de ces services.",
  "See what a coin could earn in a year, and what a price drop does to that":
    "Voyez ce qu'une crypto pourrait rapporter en un an, et ce qu'une baisse du prix y change",
  "What you stake": "Ce que vous mettez en staking",
  "Another coin": "Une autre crypto",
  "It earns, in % a year": "Elle rapporte, en % par an",
  "You stake, in {0}": "Vous mettez en staking, en {0}",
  "Type an amount, and what the coin earns in a year, such as 3.":
    "Saisissez un montant et ce que la crypto rapporte en un an, par exemple 3.",
  "Before you stake": "Avant de faire du staking",
  "You often can't get staked coins back at once. It can take days or weeks, and the price can fall while you wait.":
    "Souvent, vous ne pouvez pas récupérer tout de suite les cryptos en staking. Cela peut prendre des jours ou des semaines, et le prix peut baisser entre-temps.",
  "Whoever stakes for you can fail or be hacked, and rewards may be taxed. No honest service asks for your recovery phrase.":
    "Ceux qui font du staking pour vous peuvent faire faillite ou être piratés, et les récompenses peuvent être imposées. Aucun service honnête ne demande votre phrase de récupération.",
  "Today's staking rates can't be read just now. You can type one yourself.":
    "Les taux de staking du jour sont illisibles pour l'instant. Vous pouvez en saisir un vous-même.",
  "Bitcoin month by month": "Bitcoin mois par mois",
  "How much Bitcoin's price rose or fell in each month since 2013, year by year, and how often each month of the calendar ended higher.":
    "De combien le prix du Bitcoin a monté ou baissé chaque mois depuis 2013, année par année, et combien de fois chaque mois du calendrier a fini plus haut.",
  "{0} of {1} years": "{0} années sur {1}",
  "Are some months better than others?": "Certains mois sont-ils meilleurs que d'autres ?",
  "Best month": "Meilleur mois",
  "Worst month": "Pire mois",
  "Bitcoin ended higher in {0} of {1} months.": "Le Bitcoin a fini plus haut {0} mois sur {1}.",
  "Ended higher": "A fini plus haut",
  "From the first day of a month to the first day of the next, around noon in London. Prices from DefiLlama, and today's from CoinGecko. What happened before says little about what comes next.":
    "Du premier jour d'un mois au premier jour du suivant, vers midi à Londres. Prix de DefiLlama, et celui du jour de CoinGecko. Ce qui s'est passé avant dit peu de choses sur la suite.",
  "How much the price rose or fell in each month since 2013":
    "De combien le prix a monté ou baissé chaque mois depuis 2013",
  "How often each month ended higher, and the change in the middle: as many years were better as were worse. With so few years, chance plays a large part.":
    "Combien de fois chaque mois a fini plus haut, et la variation du milieu : autant d'années ont été meilleures que pires. Avec si peu d'années, le hasard joue beaucoup.",
  "In short": "En bref",
  "In the middle": "Au milieu",
  "so far": "pour l'instant",
  "These months together": "Ces mois ensemble",
  "The whole year": "Toute l'année",
  "Which coins have many more to come?": "De quelles cryptos en reste-t-il beaucoup à venir ?",
  "The 100 largest coins with how many of each are out already and how many are still to come, which can weigh on the price.":
    "Les 100 plus grandes cryptos, avec la part déjà en circulation et celle encore à venir, ce qui peut peser sur le prix.",
  "{0} of these {1} coins have more than a quarter still to come.":
    "Pour {0} de ces {1} cryptos, plus d'un quart est encore à venir.",
  "Coins to come often belong to the team and early investors, who paid far less than today's price.":
    "Les jetons à venir appartiennent souvent à l'équipe et aux premiers investisseurs, qui ont payé bien moins que le prix du jour.",
  "Most still to come first": "D'abord celles qui en ont le plus à venir",
  "Fewest still to come first": "D'abord celles qui en ont le moins à venir",
  "It matters how fast they come. Bitcoin's last coins take more than a hundred years, while others release most of theirs in a few.":
    "La vitesse compte. Les derniers bitcoins mettront plus de cent ans à arriver, alors que d'autres cryptos en libèrent la plupart en quelques années.",
  "New coins are often sold by whoever gets them. If no more people want to buy, that pushes the price down.":
    "Ceux qui reçoivent les nouveaux jetons les vendent souvent. S'il n'y a pas plus d'acheteurs, cela fait baisser le prix.",
  "no fixed limit": "sans limite fixe",
  "Projects report these numbers themselves.": "Les projets donnent eux-mêmes ces chiffres.",
  "Stablecoins are left out, as they are made and destroyed all the time.":
    "Les stablecoins n'y sont pas, car on en crée et en détruit sans cesse.",
  "Still to come": "Encore à venir",
  "The largest coins, and how many of each aren't out yet":
    "Les plus grandes cryptos, et la part de chacune qui n'est pas encore sortie",
  "The numbers aren't here yet. Try again in a few minutes.":
    "Les chiffres ne sont pas encore là. Réessayez dans quelques minutes.",
  "Without a fixed limit, only coins that exist but can't be sold yet are counted. New ones can be added to those forever.":
    "Sans limite fixe, seuls comptent les jetons qui existent mais ne peuvent pas encore être vendus. De nouveaux peuvent toujours s'y ajouter.",
  "Worth at today's price": "Valeur au prix du jour",
  "locked for now": "bloqués pour l'instant",
  "not made yet": "pas encore créés",
  "Locked coins exist already, and are released bit by bit. Those not made yet are the most that could still come, and some never will: BNB, for one, destroys coins for good.":
    "Les jetons bloqués existent déjà et sortent peu à peu. Ceux qui ne sont pas encore créés sont le maximum qui pourrait venir, et certains ne viendront jamais : BNB, par exemple, en détruit définitivement.",
  "All tools": "Tous les outils",
  "Free crypto calculators and tools": "Calculateurs et outils crypto gratuits",
  "Every calculator and list in one place: profit, staking, converter, network fees, stablecoins, the Bitcoin halving and more. Free, and most work without an account.":
    "Tous les calculateurs et listes au même endroit : gains, staking, convertisseur, frais de réseau, stablecoins, halving du Bitcoin et plus encore. Gratuit, et la plupart fonctionnent sans compte.",
  "Every calculator and list in one place. Most work without an account.":
    "Tous les calculateurs et listes au même endroit. La plupart fonctionnent sans compte.",
  "{0} tools": "{0} outils",
  "1 tool": "1 outil",
  "Find a tool": "Trouver un outil",
  "Nothing fits that. Try one word, such as fees.":
    "Rien ne correspond. Essayez un seul mot, comme frais.",
  "These ask you to sign in, or to look around in the demo.":
    "Ceux-ci demandent de vous connecter ou d'ouvrir la démo.",
  "Try fees, tax or staking": "Essayez frais, impôts ou staking",
  "Work something out": "Calculer quelque chose",
  "See how the market is doing": "Voir comment va le marché",
  "Look into a coin or an address": "Examiner une crypto ou une adresse",
  "Learn and share": "Apprendre et partager",
  "For your own coins": "Pour vos propres cryptos",
  "What you gain or lose when you sell, with the fees.":
    "Ce que vous gagnez ou perdez en vendant, frais compris.",
  "What a coin is worth in dollars, euros or another currency.":
    "Ce que vaut une crypto en dollars, en euros ou dans une autre devise.",
  "What a coin could earn in a year, like interest.":
    "Ce qu'une crypto pourrait rapporter en un an, comme des intérêts.",
  "What a purchase on a day in the past would be worth now.":
    "Ce que vaudrait aujourd'hui un achat fait un jour du passé.",
  "The same small amount, week after week or month after month.":
    "La même petite somme, semaine après semaine ou mois après mois.",
  "The price a coin would have with the market cap of another.":
    "Le prix qu'aurait une crypto avec la capitalisation d'une autre.",
  "The thousand largest coins with their prices.": "Les mille plus grandes cryptos avec leur prix.",
  "The biggest winners and losers of the last 24 hours.":
    "Les plus fortes hausses et baisses des dernières 24 heures.",
  "The mood from 0 to 100, and how it was over the last year.":
    "L'humeur de 0 à 100, et son évolution depuis un an.",
  "Network fees, also called gas, on Bitcoin, Ethereum, Solana and more.":
    "Frais de réseau, aussi appelés gas, sur Bitcoin, Ethereum, Solana et d'autres.",
  "Whether USDT, USDC and others are where they should be.":
    "Si l'USDT, l'USDC et les autres sont là où ils devraient être.",
  "The highest price each large coin ever had.":
    "Le prix le plus haut jamais atteint par chaque grande crypto.",
  "How many of each large coin aren't out yet.":
    "La part de chaque grande crypto qui n'est pas encore sortie.",
  "A countdown, and what the price did after earlier ones.":
    "Un compte à rebours, et ce qu'a fait le prix après les précédents.",
  "What well-known people and companies hold.":
    "Ce que détiennent des personnes et des entreprises connues.",
  "The latest large amounts those wallets sent or received.":
    "Les dernières grosses sommes envoyées ou reçues par ces portefeuilles.",
  "Typing mistakes, the wrong network, and signs of a scam.":
    "Fautes de frappe, mauvais réseau et signes d'arnaque.",
  "Price, size and change next to each other, with a chart.":
    "Prix, taille et variation côte à côte, avec un graphique.",
  "How much its price jumps around, which says how risky it is.":
    "À quel point son prix bouge, ce qui dit si elle est risquée.",
  "A small box with a live price, free to use.": "Un petit cadre avec le prix en direct, gratuit.",
  "Whether you'd have done better just holding Bitcoin.":
    "Si vous auriez mieux fait de garder seulement du Bitcoin.",
  "Your gain or loss on each coin, and the tax on it.":
    "Votre gain ou perte sur chaque crypto, et l'impôt dessus.",
  "Coins you could sell at a loss to pay less tax.":
    "Des cryptos à vendre à perte pour payer moins d'impôts.",
  "Your sales of a year, ready for your tax return.":
    "Vos ventes d'une année, prêtes pour votre déclaration d'impôts.",
  "Everything you bought and sold, in one list.":
    "Tout ce que vous avez acheté et vendu, dans une seule liste.",
  "How much of each coin you want, and what to buy or sell for that.":
    "La part de chaque crypto que vous voulez, et quoi acheter ou vendre pour y arriver.",
  "A plan with reminders for your next purchase.":
    "Un plan avec des rappels pour votre prochain achat.",
  "How your year went, with its best and worst moments.":
    "Votre année, avec ses meilleurs et ses pires moments.",
  "What sending and swapping cost you.": "Ce que vous ont coûté les envois et les échanges.",
  "A page to print that says which coins you have and where.":
    "Une page à imprimer qui dit quelles cryptos vous avez et où.",
  "Why you bought a coin, and when to look at it again.":
    "Pourquoi vous avez acheté une crypto, et quand la revoir.",
  "The pictures and collectibles in your wallets.":
    "Les images et objets de collection de vos portefeuilles.",
  "A message when a price, a fee or your total gets where you want it.":
    "Un message quand un prix, des frais ou votre total atteint ce que vous voulez.",
  "What if a crash came?": "Et si un krach arrivait ?",
  "What the crashes of the past would do to the coins you have now.":
    "Ce que les krachs du passé feraient aux cryptos que vous avez aujourd'hui.",
  "{0} months": "{0} mois",
  "{0} of what you have had no price yet back then. It is counted as if it fell like Ethereum, though newer and smaller coins often fall further.":
    "{0} de ce que vous avez n'avait pas encore de prix à l'époque. C'est compté comme si cela avait baissé comme Ethereum, mais les cryptos plus récentes et plus petites baissent souvent davantage.",
  "{0} to {1}.": "Du {0} au {1}.",
  "Bitcoin slid for over a year after its record.":
    "Le Bitcoin a baissé pendant plus d'un an après son record.",
  "Bitcoin took to get back": "Le Bitcoin a mis pour revenir",
  "Counted like Ethereum": "Comptée comme Ethereum",
  "Each coin gets the change its own price had between Bitcoin's highest and lowest day of that crash.":
    "Chaque crypto reçoit la variation de son propre prix entre le jour le plus haut et le plus bas du Bitcoin lors de ce krach.",
  "No crash is like the last one. This shows what has happened before, not what will happen. Only put in what you can afford to lose.":
    "Aucun krach ne ressemble au précédent. Ceci montre ce qui s'est déjà passé, pas ce qui arrivera. Ne mettez que ce que vous pouvez vous permettre de perdre.",
  "Not back yet": "Pas encore revenu",
  "Rates rose, and Terra, Celsius and the exchange FTX collapsed one after another.":
    "Les taux ont monté, et Terra, Celsius et la plateforme FTX se sont effondrés l'un après l'autre.",
  "The crash of 2018": "Le krach de 2018",
  "The crash of 2022": "Le krach de 2022",
  "The fall since October 2025": "La baisse depuis octobre 2025",
  "The first big craze ended, and most small coins never came back.":
    "Le premier grand engouement a pris fin, et la plupart des petites cryptos ne sont jamais revenues.",
  "The pandemic hit every market at once, within weeks.":
    "La pandémie a frappé tous les marchés à la fois, en quelques semaines.",
  "The shock of March 2020": "Le choc de mars 2020",
  "To get back, it has to rise": "Pour revenir, il faut une hausse de",
  "You have {0} now.": "Vous avez {0} aujourd'hui.",
  "You would have left": "Il vous resterait",
  "Did I buy at a good time?": "Ai-je acheté au bon moment ?",
  "{0} each": "{0} pièce",
  "{0} for {1}": "{0} pour {1}",
  "Each purchase next to the lowest and highest price of that year.":
    "Chaque achat à côté du prix le plus bas et le plus haut de cette année-là.",
  "Highest in {0}: {1}": "Plus haut en {0} : {1}",
  "Highest this year so far {0}": "Plus haut cette année jusqu'ici : {0}",
  "Left out, as their past prices aren't known: {0}":
    "Laissés de côté, car leurs prix passés ne sont pas connus : {0}",
  "Lowest {0}": "Plus bas : {0}",
  "Near the highest": "Près du plus haut",
  "Near the lowest": "Près du plus bas",
  "Nobody can know the lowest day beforehand. Buying a small amount regularly takes the guessing out of it.":
    "Personne ne peut connaître à l'avance le jour le plus bas. Acheter un peu régulièrement évite d'avoir à deviner.",
  "On a scale from 0, the lowest price of the year, to 100, the highest, you are at {0}. Larger purchases count for more.":
    "Sur une échelle de 0, le prix le plus bas de l'année, à 100, le plus haut, vous êtes à {0}. Les achats plus importants comptent davantage.",
  "Show all {0}": "Afficher les {0}",
  "The lowest and highest go by one price a day. Rewards, gifts and stablecoins aren't in this.":
    "Le plus bas et le plus haut se basent sur un prix par jour. Les récompenses, les cadeaux et les stablecoins ne sont pas comptés.",
  "There are no past prices for the coins you bought, so nothing can be said yet.":
    "Il n'y a pas de prix passés pour les cryptos que vous avez achetées, donc rien ne peut encore être dit.",
  "There is nothing to compare yet. Write down what you bought, other than stablecoins.":
    "Il n'y a encore rien à comparer. Notez ce que vous avez acheté, hors stablecoins.",
  "You bought at about the middle": "Vous avez acheté à peu près au milieu",
  "You mostly bought when prices were high":
    "Vous avez surtout acheté quand les prix étaient hauts",
  "You mostly bought when prices were low": "Vous avez surtout acheté quand les prix étaient bas",
  "Your purchases": "Vos achats",
  "Borrowing money against your coins? Work out at which price the lender would sell them, and how far the price can fall before that.":
    "Vous empruntez en mettant vos cryptos en garantie ? Calculez à quel prix le prêteur les vendrait, et de combien le prix peut baisser avant cela.",
  "Crypto loan calculator": "Calculateur de prêt crypto",
  "{0} of what they are worth": "{0} de leur valeur",
  "A lender that goes bankrupt may not give your coins back. That happened with Celsius and BlockFi in 2022.":
    "Un prêteur qui fait faillite peut ne pas vous rendre vos cryptos. C'est arrivé avec Celsius et BlockFi en 2022.",
  "Coins you put up": "Cryptos mises en garantie",
  "Each lender has its own level, often lower for small coins. It is called the liquidation threshold or liquidation LTV.":
    "Chaque prêteur a son propre niveau, souvent plus bas pour les petites cryptos. On l'appelle seuil de liquidation ou LTV de liquidation.",
  "If the price falls": "Si le prix baisse",
  "Interest makes the loan larger every day, so the price at which your coins are sold rises too. Lenders often keep a fee when they sell.":
    "Les intérêts augmentent le prêt chaque jour, donc le prix auquel vos cryptos sont vendues monte aussi. Les prêteurs gardent souvent des frais quand ils vendent.",
  "Price of one coin": "Prix d'une crypto",
  "Price of one coin now": "Prix d'une crypto maintenant",
  "See at which price a lender would sell the coins you put up for a loan":
    "Voyez à quel prix un prêteur vendrait les cryptos que vous mettez en garantie",
  "At which price a lender would sell the coins you put up for a loan.":
    "À quel prix un prêteur vendrait les cryptos que vous mettez en garantie.",
  "The last one is what Bitcoin lost from November 2021 to November 2022.":
    "La dernière est ce que le Bitcoin a perdu de novembre 2021 à novembre 2022.",
  "The lender sells": "Le prêteur vend",
  "The lender sells once it is": "Le prêteur vend quand il atteint",
  "The lender sells at, in %": "Le prêteur vend à, en %",
  "Your loan is now": "Votre prêt représente maintenant",
  "The price can fall {0} until then.": "Le prix peut baisser de {0} d'ici là.",
  "This loan is too large for these coins. The lender would sell them right away.":
    "Ce prêt est trop élevé pour ces cryptos. Le prêteur les vendrait tout de suite.",
  "To get through a fall of {0}, borrow at most":
    "Pour supporter une baisse de {0}, empruntez au plus",
  "Type a number in every field. The lender sells at 100% or less.":
    "Saisissez un nombre dans chaque champ. Le prêteur vend à 100 % ou moins.",
  "What happens": "Ce qui se passe",
  "You borrow, in {0}": "Vous empruntez, en {0}",
  "You keep them, the loan is {0}": "Vous les gardez, le prêt est à {0}",
  "Your coins are sold at {0} each": "Vos cryptos sont vendues à {0} pièce",
  "Your loan": "Votre prêt",
  "Many more are still to come: {0}": "Il en reste beaucoup à venir : {0}",
  "{0} of all {1} is locked for now.": "{0} de tout {1} est bloqué pour l'instant.",
  "{0} of all {1} isn't made yet.": "{0} de tout {1} n'est pas encore créé.",
  "When new coins reach the market faster than people buy them, the price tends to fall.":
    "Quand de nouvelles cryptos arrivent sur le marché plus vite que les gens n'en achètent, le prix a tendance à baisser.",
  "Is this a crypto scam?": "Est-ce une arnaque crypto ?",
  "Got a message, a call or an offer about crypto that you aren't sure about? Tick what fits, and see right away whether it looks like a scam and what to do now.":
    "Vous avez reçu un message, un appel ou une offre sur la crypto et vous avez un doute ? Cochez ce qui correspond et voyez tout de suite si cela ressemble à une arnaque et quoi faire.",
  "For a message, a call, a website or an offer you aren't sure about":
    "Pour un message, un appel, un site ou une offre qui vous fait douter",
  "Tick what fits a message, call or offer, and see whether to stay away.":
    "Cochez ce qui correspond à un message, un appel ou une offre et voyez s'il faut vous en éloigner.",
  "What fits?": "Qu'est-ce qui correspond ?",
  "What you tick stays on this device.": "Ce que vous cochez reste sur cet appareil.",
  "Start again": "Recommencer",
  "Stop. This is almost certainly a scam": "Stop. C'est presque certainement une arnaque",
  "Don't pay, don't answer and don't click on anything. This is why:":
    "Ne payez pas, ne répondez pas et ne cliquez sur rien. Voici pourquoi :",
  "This looks like a scam": "Cela ressemble à une arnaque",
  "Several signs come together here. Don't do anything until you talked with someone you trust.":
    "Plusieurs signes se réunissent ici. Ne faites rien avant d'en avoir parlé à une personne de confiance.",
  "Be careful": "Soyez prudent",
  "This can be innocent, but many scams start this way.":
    "Cela peut être anodin, mais beaucoup d'arnaques commencent ainsi.",
  "Tick everything that fits": "Cochez tout ce qui correspond",
  "If nothing does, that is a good sign but no proof. If something feels wrong, wait and ask someone you trust.":
    "Si rien ne correspond, c'est bon signe, mais pas une preuve. Si quelque chose vous gêne, attendez et demandez à une personne de confiance.",
  "If you already paid or shared something": "Si vous avez déjà payé ou partagé quelque chose",
  "Stop paying, also when they say that one last payment frees your money.":
    "Arrêtez de payer, même si l'on vous dit qu'un dernier paiement débloquera votre argent.",
  "If someone has your recovery phrase, move what is left to a new wallet with a new phrase right away.":
    "Si quelqu'un a votre phrase de récupération, déplacez tout de suite ce qui reste vers un nouveau portefeuille avec une nouvelle phrase.",
  "Call your bank and your exchange. A payment that hasn't gone through yet can sometimes be stopped.":
    "Appelez votre banque et votre plateforme. Un paiement qui n'est pas encore passé peut parfois être arrêté.",
  "Keep the messages and addresses, and report it to the police. It happens to careful people too.":
    "Gardez les messages et les adresses, et signalez-le à la police. Cela arrive aussi aux personnes prudentes.",
  "Someone asks for my recovery phrase, my secret key or a code I got":
    "Quelqu'un me demande ma phrase de récupération, ma clé secrète ou un code que j'ai reçu",
  "Whoever has these can take everything. No company, wallet maker or helper ever needs them.":
    "Celui qui les a peut tout prendre. Aucune entreprise, aucun fabricant de portefeuille ni assistant n'en a jamais besoin.",
  "I have to send coins first, and will get more back":
    "Je dois d'abord envoyer des cryptos, et j'en recevrai davantage",
  "Nobody gives away money like this. What you send is gone, and nothing comes back.":
    "Personne ne donne de l'argent ainsi. Ce que vous envoyez est perdu, et rien ne revient.",
  "A profit is promised, or they say I can't lose":
    "On promet un gain, ou on dit que je ne peux pas perdre",
  "Prices go up and down, and nobody can promise a profit. Only scams do.":
    "Les prix montent et descendent, et personne ne peut promettre un gain. Seules les arnaques le font.",
  "I have to pay a fee or a tax before I can take my money out":
    "Je dois payer des frais ou une taxe avant de pouvoir retirer mon argent",
  "The money on the screen isn't real. After this fee there is always another one.":
    "L'argent affiché à l'écran n'est pas réel. Après ces frais, il y en a toujours d'autres.",
  "They say my account is in danger, and I must move my coins or let them see my screen":
    "On me dit que mon compte est en danger et que je dois déplacer mes cryptos ou partager mon écran",
  "A real bank, exchange or police officer never asks for this. Hang up, and call the number on their own website.":
    "Une vraie banque, plateforme ou un vrai policier ne demande jamais cela. Raccrochez et appelez le numéro indiqué sur leur propre site.",
  "They offer to get back coins I lost, for a fee":
    "On propose de récupérer des cryptos que j'ai perdues, contre des frais",
  "This is a second scam, aimed at people who were robbed before. Nobody can undo a crypto payment.":
    "C'est une deuxième arnaque, qui vise des personnes déjà volées. Personne ne peut annuler un paiement en crypto.",
  "I have to pay a fine, a bill or bail with crypto, or at a crypto machine":
    "Je dois payer une amende, une facture ou une caution en crypto, ou à un distributeur crypto",
  "No tax office, court, police or power company asks for crypto.":
    "Aucun service des impôts, tribunal, policier ou fournisseur d'électricité ne demande de crypto.",
  "It comes from someone I only know online":
    "Cela vient de quelqu'un que je ne connais qu'en ligne",
  "Many scammers chat kindly for weeks or months before they bring up money.":
    "Beaucoup d'escrocs discutent gentiment pendant des semaines ou des mois avant de parler d'argent.",
  "I have to decide quickly": "Je dois décider vite",
  "Hurry keeps you from asking someone else. A good offer is still there tomorrow.":
    "La précipitation vous empêche de demander conseil. Une bonne offre sera encore là demain.",
  "They tell me not to talk about it with my family or bank":
    "On me dit de ne pas en parler à ma famille ni à ma banque",
  "Whoever asks this knows that others would see through it.":
    "Celui qui demande cela sait que d'autres verraient clair dans son jeu.",
  "A famous person or a company seems to recommend it":
    "Une célébrité ou une entreprise semble le recommander",
  "Faces, voices and whole videos are easy to fake, and so are accounts with many followers.":
    "Les visages, les voix et des vidéos entières sont faciles à truquer, tout comme les comptes très suivis.",
  "It came with a link, a file or a QR code I didn't ask for":
    "C'est arrivé avec un lien, un fichier ou un QR code que je n'ai pas demandé",
  "It can lead to a copy of a real website that takes what you type. Type the address yourself instead.":
    "Cela peut mener à une copie d'un vrai site qui vole ce que vous tapez. Tapez plutôt l'adresse vous-même.",
  "I won something, or coins I never bought showed up":
    "J'ai gagné quelque chose, ou des cryptos que je n'ai jamais achetées sont apparues",
  "It is bait. Whatever you do to collect it can give them your coins.":
    "C'est un appât. Ce que vous faites pour le récupérer peut leur donner vos cryptos.",
  "It is an easy job that is paid in crypto": "C'est un travail facile payé en crypto",
  "First you are paid a little, and then you have to put in money of your own.":
    "On vous paie d'abord un peu, puis vous devez mettre votre propre argent.",
  "See why": "Voir pourquoi",
  "Selling plan": "Plan de vente",
  "{0} from now": "{0} par rapport à maintenant",
  Add: "Ajouter",
  "Add a coin to your portfolio first. Then you can plan at which prices to sell some.":
    "Ajoutez d'abord une crypto à votre portfolio. Vous pourrez ensuite prévoir à quels prix en vendre une partie.",
  "Add a price": "Ajouter un prix",
  "At {0}": "À {0}",
  "Choose a price above {0}, what it costs now":
    "Choisissez un prix supérieur à {0}, son prix actuel",
  "Enter a share from 1 to 100": "Indiquez un pourcentage de 1 à 100",
  "How much of it, in %": "Quelle part, en %",
  "If every price is reached, you get {0}.": "Si tous les prix sont atteints, vous recevez {0}.",
  "It costs {0} now.": "Prix actuel : {0}.",
  "Prices are checked every 15 minutes, so a short jump in between can be missed.":
    "Les prix sont vérifiés toutes les 15 minutes : une brève hausse entre-temps peut passer inaperçue.",
  "Reached on {0}": "Atteint le {0}",
  "Remove the price {0} for {1}": "Retirer le prix {0} pour {1}",
  "See what a sale would cost": "Voir ce que coûterait une vente",
  "Sell {0} {1} for {2}": "Vendre {0} {1} pour {2}",
  "Sell at, in US dollars": "Vendre à, en dollars",
  "Selling can mean paying tax.": "Une vente peut entraîner un impôt.",
  "That is {0} {1}, for {2} at that price.": "Cela fait {0} {1}, pour {2} à ce prix.",
  "Together this is more {0} than you have. Remove a price, or sell less at one.":
    "Au total, cela fait plus de {0} que vous n'en avez. Retirez un prix, ou vendez-en moins à l'un d'eux.",
  "Write down at which prices you want to sell some, and hear when one is reached.":
    "Notez à quels prix vous voulez en vendre une partie, et soyez prévenu quand l'un d'eux est atteint.",
  "You hear about each price once, in <0>Alerts</0> and on devices with alerts on. Folioheron never sells anything by itself.":
    "Vous êtes prévenu une fois pour chaque prix, dans <0>Alertes</0> et sur les appareils où les alertes sont activées. Folioheron ne vend jamais rien de lui-même.",
  "You keep {0} {1}.": "Vous gardez {0} {1}.",
  "Enter a price above zero": "Indiquez un prix supérieur à zéro",
  "Enter how much you want to sell": "Indiquez combien vous voulez vendre",
  "Choose a coin you have": "Choisissez une crypto que vous avez",
  "Choose a price above what the coin costs now":
    "Choisissez un prix supérieur au prix actuel de la crypto",
  "You can have up to {0} steps": "Vous pouvez avoir jusqu'à {0} prix",
  "{0} reached {1}": "{0} a atteint {1}",
  "Your plan was to sell {0} at this price. Folioheron never sells anything by itself.":
    "Votre plan était de vendre {0} à ce prix. Folioheron ne vend jamais rien de lui-même.",
  "Save a loan and get a warning before your coins are sold":
    "Enregistrez un prêt et soyez prévenu avant que vos cryptos soient vendues",
  "Loan watch": "Surveiller un prêt",
  "{0} borrowed against {1} {2}": "{0} empruntés contre {1} {2}",
  "{0} more": "de {0} de plus",
  "Add a loan": "Ajouter un prêt",
  "Change the {0} loan": "Modifier le prêt garanti par {0}",
  "Coin you put up": "Crypto mise en garantie",
  "How many you put up": "Combien vous en mettez en garantie",
  "In a crash, prices can fall faster than a warning reaches you. Don't rely on Folioheron alone.":
    "Lors d'un krach, les prix peuvent chuter plus vite qu'un avertissement ne vous parvient. Ne comptez pas uniquement sur Folioheron.",
  "Interest makes the loan larger every day. Change what you owe here now and then, or the warning comes too late.":
    "Les intérêts augmentent le prêt chaque jour. Mettez à jour de temps en temps ce que vous devez, sinon l'avertissement arrivera trop tard.",
  "Save a loan and get a warning before the lender would sell your coins.":
    "Enregistrez un prêt et soyez prévenu avant que le prêteur ne vende vos cryptos.",
  "Stop watching the {0} loan": "Ne plus surveiller le prêt garanti par {0}",
  "The lender can sell your coins now. Check with your lender right away.":
    "Le prêteur peut vendre vos cryptos dès maintenant. Contactez-le tout de suite.",
  "The lender sells at": "Le prêteur vend à",
  "The price can fall {0} more": "Le prix peut encore baisser de {0}",
  "The price of this coin isn't known just now, so nobody can say how close it is.":
    "Le prix de cette crypto n'est pas connu pour l'instant : impossible de dire si la limite est proche.",
  "This is close. Paying some back or adding coins gives you more room.":
    "C'est proche. Rembourser une partie ou ajouter des cryptos vous donne plus de marge.",
  "Try other numbers in the loan calculator":
    "Essayer d'autres chiffres dans le calculateur de prêt",
  "Warnings come in <0>Alerts</0>, and to devices with alerts on. Prices are checked every 15 minutes.":
    "Les avertissements arrivent dans <0>Alertes</0> et sur les appareils où les alertes sont activées. Les prix sont vérifiés toutes les 15 minutes.",
  "Warn me when the price can only fall": "Me prévenir quand le prix ne peut plus baisser que",
  "Watch this loan": "Surveiller ce prêt",
  "What you owe, in US dollars": "Ce que vous devez, en dollars",
  "You get a warning once that is {0} or less.": "Vous serez prévenu quand ce sera {0} ou moins.",
  "Enter how many coins you put up": "Indiquez combien de cryptos vous mettez en garantie",
  "Enter how much you owe": "Indiquez combien vous devez",
  "Enter a percentage from 1 to 100": "Indiquez un pourcentage de 1 à 100",
  "Choose when to be warned": "Choisissez quand être prévenu",
  "You can have up to {0} loans": "Vous pouvez avoir jusqu'à {0} prêts",
  "This loan isn't there anymore": "Ce prêt n'existe plus",
  "Your lender can sell your {0} now": "Votre prêteur peut maintenant vendre vos {0}",
  "Your {0} loan is getting close": "Votre prêt garanti par {0} approche de la limite",
  "{0} is at {1}. By what you saved, the lender sells at {2}. Check with your lender right away.":
    "{0} est à {1}. D'après ce que vous avez enregistré, le prêteur vend à {2}. Contactez-le tout de suite.",
  "If {0} falls another {1}%, to {2}, the lender sells your coins. Paying some back or adding coins gives you more room.":
    "Si {0} baisse encore de {1}%, à {2}, le prêteur vend vos cryptos. Rembourser une partie ou ajouter des cryptos vous donne plus de marge.",
  "Did I beat inflation?": "Ai-je battu l'inflation ?",
  "For each purchase, Folioheron looks at how much prices rose since that month. Your coins had to grow by as much, or your money buys less than before.":
    "Pour chaque achat, Folioheron regarde de combien les prix ont augmenté depuis ce mois-là. Vos cryptos devaient progresser d'autant, sinon votre argent achète moins qu'avant.",
  "How far each coin is ahead of rising prices, or behind.":
    "L'avance ou le retard de chaque crypto sur la hausse des prix.",
  "Keeping up with prices took": "Pour suivre les prix, il fallait",
  "No, not so far": "Non, pas pour l'instant",
  "Prices in the shops since {0}": "Prix dans les magasins depuis le {0}",
  "Rewards and staking cost you nothing, so all they are worth counts as a gain here.":
    "Les récompenses et le staking ne vous ont rien coûté : toute leur valeur compte ici comme un gain.",
  "Taxes aren't taken off. They can be owed on gains that only kept up with prices.":
    "Les impôts ne sont pas déduits. Ils peuvent être dus même sur des gains qui ont seulement suivi les prix.",
  "The numbers are the consumer price index of the U.S. Bureau of Labor Statistics, through the Federal Reserve Bank of St. Louis. Folioheron uses the FRED® API but is not endorsed or certified by that bank.":
    "Les chiffres sont l'indice des prix à la consommation du Bureau of Labor Statistics américain, via la Federal Reserve Bank of St. Louis. Folioheron utilise l'API FRED® mais n'est ni approuvé ni certifié par cette banque.",
  "There is nothing to compare yet. Write down what you bought, and for how much.":
    "Il n'y a encore rien à comparer. Notez ce que vous avez acheté, et à quel prix.",
  "These are prices in American shops, up to {0}. In other countries they rose more or less.":
    "Ce sont les prix des magasins américains, jusqu'en {0}. Dans d'autres pays, ils ont augmenté plus ou moins.",
  "What cost $100 back then costs {0} now.":
    "Ce qui coûtait 100 $ à l'époque coûte maintenant {0}.",
  "Whether your coins grew faster than prices in the shops.":
    "Vos cryptos ont-elles progressé plus vite que les prix dans les magasins ?",
  "Yes, you beat inflation": "Oui, vous avez battu l'inflation",
  "You are {0} short of what it took to keep up with prices.":
    "Il vous manque {0} pour avoir suivi la hausse des prix.",
  "You made {0} more than it took to keep up with prices.":
    "Vous avez gagné {0} de plus que ce qu'il fallait pour suivre les prix.",
  "Your coins made": "Vos cryptos ont rapporté",
  "Prices in the shops can't be read just now. Try again in a minute.":
    "Impossible de lire les prix des magasins pour l'instant. Réessayez dans une minute.",
  "Crypto calendar": "Calendrier crypto",
  "Tax deadlines in seven countries, the days the Fed decides on interest rates, new inflation numbers and the next Bitcoin halving, to add to your own calendar.":
    "Les dates limites d'impôts dans sept pays, les jours où la Fed décide des taux d'intérêt, les nouveaux chiffres de l'inflation et le prochain halving de Bitcoin, à ajouter à votre agenda.",
  "Add these to my calendar": "Ajouter à mon agenda",
  "Days can still move, and some people have more or less time. Check with your tax office before you count on one.":
    "Les dates peuvent encore changer, et certaines personnes ont plus ou moins de temps. Vérifiez auprès de votre administration fiscale avant de vous y fier.",
  Everything: "Tout",
  "France and Brazil haven't said yet until when their tax returns for 2026 can be sent. In both it is usually in May or early June.":
    "La France et le Brésil n'ont pas encore dit jusqu'à quand la déclaration de 2026 peut être envoyée. Dans les deux pays, c'est en général en mai ou début juin.",
  "In {0} days": "Dans {0} jours",
  "Nothing is known for this yet.": "Rien n'est encore connu pour cela.",
  "Tax deadlines, interest rates, inflation and the next Bitcoin halving":
    "Dates limites d'impôts, taux d'intérêt, inflation et prochain halving de Bitcoin",
  "The button saves a file. Open it, and your phone or computer asks to add the days to your own calendar.":
    "Le bouton enregistre un fichier. Ouvrez-le, et votre téléphone ou ordinateur vous proposera d'ajouter les jours à votre agenda.",
  "The days come from the tax offices, the Federal Reserve and the U.S. Bureau of Labor Statistics, as they were at the end of December 2026.":
    "Les dates viennent des administrations fiscales, de la Réserve fédérale et du Bureau des statistiques du travail des États-Unis, telles qu'elles étaient fin décembre 2026.",
  Today: "Aujourd'hui",
  Tomorrow: "Demain",
  "What to show": "Que montrer",
  "Tax deadlines, interest rates, inflation numbers and the next halving.":
    "Dates limites d'impôts, taux d'intérêt, chiffres de l'inflation et prochain halving.",
  Taxes: "Impôts",
  "Interest rates": "Taux d'intérêt",
  Inflation: "Inflation",
  Bitcoin: "Bitcoin",
  "For what you sold in 2026.": "Pour ce que vous avez vendu en 2026.",
  "United Kingdom: last day for your online tax return":
    "Royaume-Uni : dernier jour pour la déclaration en ligne",
  "For the tax year that ended on April 5, 2026.":
    "Pour l'année fiscale qui s'est terminée le 5 avril 2026.",
  "Spain: last day for form 721": "Espagne : dernier jour pour le formulaire 721",
  "For coins at foreign exchanges that were worth more than €50,000 at the end of 2026.":
    "Pour les cryptos sur des plateformes étrangères qui valaient plus de 50 000 € fin 2026.",
  "United Kingdom: the tax year ends": "Royaume-Uni : fin de l'année fiscale",
  "What you sell after this day counts for the next one.":
    "Ce que vous vendez après ce jour compte pour la suivante.",
  "United States: last day for your tax return": "États-Unis : dernier jour pour la déclaration",
  "For what you sold in 2026. You can ask for more time to send it, but not to pay.":
    "Pour ce que vous avez vendu en 2026. Vous pouvez demander plus de temps pour l'envoyer, mais pas pour payer.",
  "Canada: last day for your tax return": "Canada : dernier jour pour la déclaration",
  "Spain: last day for your tax return": "Espagne : dernier jour pour la déclaration",
  "Portugal: last day for your tax return": "Portugal : dernier jour pour la déclaration",
  "Australia: the tax year ends": "Australie : fin de l'année fiscale",
  "Germany: last day for your tax return": "Allemagne : dernier jour pour la déclaration",
  "For what you sold in 2026. July 31 is a Saturday, so you have until Monday.":
    "Pour ce que vous avez vendu en 2026. Le 31 juillet est un samedi, vous avez donc jusqu'au lundi.",
  "Australia: last day for your tax return": "Australie : dernier jour pour la déclaration",
  "For the tax year that ended on June 30. October 31 is a Sunday, so you have until Monday.":
    "Pour l'année fiscale qui s'est terminée le 30 juin. Le 31 octobre est un dimanche, vous avez donc jusqu'au lundi.",
  "The tax year ends in most countries": "Fin de l'année fiscale dans la plupart des pays",
  "The last day for sales that should still count for 2027, as in the United States, Canada, Germany, Spain, France, Portugal and Brazil.":
    "Le dernier jour pour les ventes qui doivent encore compter pour 2027, comme aux États-Unis, au Canada, en Allemagne, en Espagne, en France, au Portugal et au Brésil.",
  "The Fed decides on American interest rates": "La Fed décide des taux d'intérêt américains",
  "At 2 PM in New York. Crypto often moves more than usual in the hours around it.":
    "À 14 h à New York. Les cryptos bougent souvent plus que d'habitude dans les heures qui l'entourent.",
  "New American inflation numbers": "Nouveaux chiffres de l'inflation américaine",
  "At 8:30 AM in New York. They change what people expect of interest rates.":
    "À 8 h 30 à New York. Ils changent ce que l'on attend des taux d'intérêt.",
  "The next Bitcoin halving, more or less": "Le prochain halving de Bitcoin, à peu près",
  "From then on, half as many new bitcoins are made. The day moves as blocks come faster or slower.":
    "À partir de là, deux fois moins de nouveaux bitcoins sont créés. Le jour change selon que les blocs arrivent plus ou moins vite.",
  "Where are my coins kept?": "Où sont conservées mes cryptos ?",
  "How much is at exchanges, and what you'd lose if one failed.":
    "Combien est sur des plateformes, et ce que vous perdriez si l'une faisait faillite.",
  "At an exchange": "Sur une plateforme",
  "In a wallet app of my own": "Dans une application de portefeuille à moi",
  "On a device of my own, such as a Ledger": "Sur un appareil à moi, comme un Ledger",
  "Under {0}": "Moins de {0}",
  "At exchanges": "Sur des plateformes",
  "In your own wallet apps": "Dans vos applications de portefeuille",
  "On your own devices": "Sur vos appareils",
  "Not said yet": "Pas encore indiqué",
  "Say below where each is kept": "Indiquez ci-dessous où chacune est conservée",
  "{0} of what you have is at exchanges": "{0} de ce que vous avez est sur des plateformes",
  "Nothing at an exchange so far": "Rien sur une plateforme pour l'instant",
  "Nothing at an exchange. You have the keys to all of it.":
    "Rien sur une plateforme. Vous avez les clés de tout.",
  "If an exchange failed": "Si une plateforme faisait faillite",
  "{0}: you could lose {1}, or {2} of what you have.":
    "{0} : vous pourriez perdre {1}, soit {2} de ce que vous avez.",
  "Where {0} is kept": "Où {0} est conservé",
  "There are no coins here yet. Add a wallet or a coin first.":
    "Il n'y a pas encore de cryptos ici. Ajoutez d'abord un portefeuille ou une crypto.",
  "Your wallets and portfolios": "Vos portefeuilles et portfolios",
  "At an exchange, the exchange has the keys. If it fails or closes your account, getting your coins back can take years, and some people get only part of them.":
    "Sur une plateforme, c'est elle qui a les clés. Si elle fait faillite ou ferme votre compte, récupérer vos cryptos peut prendre des années, et certains n'en récupèrent qu'une partie.",
  "In a wallet of your own nobody can stop you, but nobody can help you either. Whoever loses the recovery phrase loses the coins.":
    "Dans un portefeuille à vous, personne ne peut vous bloquer, mais personne ne peut vous aider non plus. Qui perd la phrase de récupération perd ses cryptos.",
  "Coins at two exchanges in one portfolio count as one. Make a portfolio for each, with the name of the exchange, to see them apart.":
    "Les cryptos de deux plateformes dans un même portfolio comptent comme une seule. Créez un portfolio pour chacune, au nom de la plateforme, pour les voir séparément.",
  "Crypto safety checklist": "Liste de sécurité crypto",
  "Are your coins safe? Thirteen simple steps against theft and loss, for coins at an exchange and in a wallet of your own, with how to do each. Tick what you have done.":
    "Vos cryptos sont-elles en sécurité ? Treize étapes simples contre le vol et la perte, pour les cryptos sur une plateforme et dans un portefeuille à vous, avec comment faire chacune. Cochez ce qui est fait.",
  "Simple steps so that nobody can take your coins, and you can't lose them":
    "Des étapes simples pour que personne ne prenne vos cryptos et que vous ne les perdiez pas",
  "Simple steps against theft and loss, to tick when they're done.":
    "Des étapes simples contre le vol et la perte, à cocher une fois faites.",
  "How far you are": "Où vous en êtes",
  "{0} of {1} done": "{0} sur {1} faites",
  "All done. Well protected!": "Tout est fait. Bien protégé !",
  "Next: {0}": "Ensuite : {0}",
  "Look at this list again once a year, and when you get a new phone or computer.":
    "Revoyez cette liste une fois par an, et quand vous changez de téléphone ou d'ordinateur.",
  "What you tick stays on this device. Nobody else can see it.":
    "Ce que vous cochez reste sur cet appareil. Personne d'autre ne peut le voir.",
  "For everyone": "Pour tout le monde",
  "If you have coins at an exchange": "Si vous avez des cryptos sur une plateforme",
  "If you have a wallet of your own": "Si vous avez un portefeuille à vous",
  "My email has a password I use nowhere else, and two-step login":
    "Mon email a un mot de passe que je n'utilise nulle part ailleurs, et la connexion en deux étapes",
  "Whoever gets into your email can ask for new passwords everywhere else. You find two-step login in the security settings of your email.":
    "Qui entre dans votre email peut demander de nouveaux mots de passe partout ailleurs. La connexion en deux étapes se trouve dans les réglages de sécurité de votre email.",
  "A password manager remembers my passwords": "Un gestionnaire retient mes mots de passe",
  "It makes a long password for each website, and you only have to remember one. It also doesn't fill in a password on a fake website.":
    "Il crée un long mot de passe pour chaque site, et vous n'en retenez qu'un. Il ne le remplit pas non plus sur un faux site.",
  "My phone and computer update themselves":
    "Mon téléphone et mon ordinateur se mettent à jour tout seuls",
  "Updates close the holes that thieves use. Switch on automatic updates in the settings.":
    "Les mises à jour ferment les failles qu'utilisent les voleurs. Activez les mises à jour automatiques dans les réglages.",
  "I never give anyone a code, a password or my screen":
    "Je ne donne jamais à personne un code, un mot de passe ou mon écran",
  "No real company calls to ask for these. Hang up, and call the number on their own website.":
    "Aucune vraie entreprise n'appelle pour les demander. Raccrochez, et appelez le numéro de son propre site.",
  "Logging in takes a second step from an app or a key":
    "La connexion demande une deuxième étape avec une application ou une clé",
  "Codes by text message are better than nothing, but thieves can take over a phone number. An app such as Google Authenticator or a passkey is safer.":
    "Les codes par SMS valent mieux que rien, mais des voleurs peuvent détourner un numéro de téléphone. Une application comme Google Authenticator ou une clé d'accès est plus sûre.",
  "Coins can only be sent to addresses I approved":
    "Les cryptos ne peuvent partir que vers des adresses que j'ai approuvées",
  "Many exchanges have a list of allowed addresses, often with a day of waiting for new ones. That gives you time if someone gets in.":
    "Beaucoup de plateformes ont une liste d'adresses autorisées, souvent avec un jour d'attente pour les nouvelles. Cela vous laisse du temps si quelqu'un entre.",
  "I open the exchange from a bookmark or its own app":
    "J'ouvre la plateforme depuis un favori ou sa propre application",
  "Fake websites buy ads above the real one in search results. Save the right address once, and always use that.":
    "De faux sites achètent des annonces au-dessus du vrai dans les résultats de recherche. Enregistrez une fois la bonne adresse, et utilisez toujours celle-là.",
  "My recovery phrase is on paper or metal, not on a phone or computer":
    "Ma phrase de récupération est sur papier ou métal, pas sur un téléphone ou un ordinateur",
  "A photo or a file can be copied without you noticing. If yours was ever in one, make a new wallet and move your coins there.":
    "Une photo ou un fichier peut être copié sans que vous le remarquiez. Si la vôtre y a déjà été, créez un nouveau portefeuille et déplacez-y vos cryptos.",
  "A second copy of it is in another safe place":
    "Une deuxième copie est dans un autre endroit sûr",
  "A fire or a flood can take one of them. Choose a place only you or someone you fully trust can get to.":
    "Un incendie ou une inondation peut en emporter une. Choisissez un endroit accessible à vous seul ou à quelqu'un de toute confiance.",
  "Larger amounts are on a device made for it":
    "Les montants importants sont sur un appareil fait pour cela",
  "A Ledger, Trezor or similar device keeps the keys away from the internet. Buy it from its maker, never second-hand.":
    "Un Ledger, un Trezor ou un appareil semblable garde les clés loin d'internet. Achetez-le chez son fabricant, jamais d'occasion.",
  "I check the whole address and send a small amount first":
    "Je vérifie l'adresse entière et j'envoie d'abord un petit montant",
  "A payment can't be undone. Thieves send you tiny amounts from addresses that look like yours, hoping you copy the wrong one.":
    "Un paiement ne peut pas être annulé. Des voleurs vous envoient de minuscules montants depuis des adresses qui ressemblent à la vôtre, en espérant que vous copiiez la mauvaise.",
  "I took back old permissions": "J'ai retiré les anciennes autorisations",
  "Websites you used once may still be allowed to take coins from your wallet. Wallets in Folioheron shows them for each wallet.":
    "Des sites utilisés une seule fois peuvent encore avoir le droit de prendre des cryptos dans votre portefeuille. La page Portefeuilles de Folioheron les montre pour chacun.",
  "Someone I trust knows how to find everything":
    "Une personne de confiance sait comment tout trouver",
  "Without that, the coins can be lost to your family. Say where things are, not what the phrase is.":
    "Sans cela, votre famille peut perdre les cryptos. Dites où sont les choses, pas quelle est la phrase.",
  "Your wallets": "Vos portefeuilles",
  "Why you bought it": "Pourquoi vous l'avez achetée",
  "What would make you sell": "Ce qui vous ferait vendre",
  "At $5,000, or if the team stops working on it":
    "À 5 000 $, ou si l'équipe arrête d'y travailler",
  "You see both again before you sell, when prices make it hard to think clearly.":
    "Vous revoyez les deux avant de vendre, quand les prix empêchent d'y voir clair.",
  "Write down <0>why you bought it and what would make you sell</0>, and you see it here before you sell.":
    "Notez <0>pourquoi vous l'avez achetée et ce qui vous ferait vendre</0>, et vous le reverrez ici avant de vendre.",
  "Before you sell": "Avant de vendre",
  "Before you sell, this is what you wrote": "Avant de vendre, voici ce que vous avez écrit",
  "Learn crypto in 10 minutes": "Apprendre la crypto en 10 minutes",
  "Six short lessons for complete beginners, each with one question: what crypto is, where to keep it, why prices jump, how to buy your first coin, scams and taxes. Free, without an account.":
    "Six courtes leçons pour grands débutants, avec une question chacune : ce qu'est la crypto, où la garder, pourquoi les prix bougent, comment acheter sa première crypto, les arnaques et les impôts. Gratuit, sans compte.",
  "Six short lessons for complete beginners, with one question each":
    "Six courtes leçons pour grands débutants, avec une question chacune",
  "Lesson {0} of {1}": "Leçon {0} sur {1}",
  "That's right.": "C'est juste.",
  "Not quite. Try another answer.": "Pas tout à fait. Essayez une autre réponse.",
  "{0} of {1} questions right": "{0} bonnes réponses sur {1}",
  "All six right. Now you know the basics!": "Les six sont justes. Vous connaissez les bases !",
  "Want to look around first? The demo has pretend coins at real prices.":
    "Envie de regarder d'abord ? La démo a des cryptos fictives à des prix réels.",
  "Look at the demo": "Voir la démo",
  "What is crypto?": "Qu'est-ce que la crypto ?",
  "Crypto is money that exists only on computers, without a bank behind it. Thousands of computers all over the world keep the same list of who has what. That list is called a blockchain.":
    "La crypto est de l'argent qui n'existe que sur des ordinateurs, sans banque derrière. Des milliers d'ordinateurs dans le monde tiennent la même liste de qui possède quoi. Cette liste s'appelle une blockchain.",
  "Bitcoin was the first, in 2009. Today there are thousands of others, called coins or tokens. Most of them are small, and many disappear again.":
    "Bitcoin a été la première, en 2009. Il y en a aujourd'hui des milliers d'autres, appelées cryptos ou tokens. La plupart sont petites, et beaucoup disparaissent.",
  "Who keeps track of who has which coins?": "Qui tient le compte de qui possède quelles cryptos ?",
  "One large bank": "Une grande banque",
  "Thousands of computers that all keep the same list":
    "Des milliers d'ordinateurs qui tiennent tous la même liste",
  "The government": "L'État",
  "Nobody is in charge of the list alone. That is why nobody can secretly change it, and also why nobody can undo a mistake for you.":
    "Personne ne dirige la liste seul. C'est pourquoi personne ne peut la changer en secret, et aussi pourquoi personne ne peut réparer une erreur pour vous.",
  "Where do you keep it?": "Où la garder ?",
  "The easiest way is an exchange, a company where you buy and sell coins, a bit like a bank. It holds the coins for you. If it fails, you can lose them.":
    "Le plus simple est une plateforme, une entreprise où l'on achète et vend des cryptos, un peu comme une banque. Elle les garde pour vous. Si elle fait faillite, vous pouvez les perdre.",
  "The other way is a wallet of your own, an app or a small device. You get a recovery phrase of 12 or 24 words. Whoever has those words has the coins, and whoever loses them loses the coins.":
    "L'autre façon est un portefeuille à vous, une application ou un petit appareil. Vous recevez une phrase de récupération de 12 ou 24 mots. Qui a ces mots a les cryptos, et qui les perd perd les cryptos.",
  "What is a crypto wallet?": "Qu'est-ce qu'un portefeuille crypto ?",
  "Who should you give your recovery phrase to?": "À qui donner votre phrase de récupération ?",
  "The helpdesk, when they ask for it": "À l'assistance, quand elle la demande",
  "A friend who knows about crypto": "À un ami qui s'y connaît en crypto",
  Nobody: "À personne",
  "Whoever has the words can take everything. No real company or helper ever needs them.":
    "Qui a les mots peut tout prendre. Aucune vraie entreprise ni aucun vrai assistant n'en a jamais besoin.",
  "Why do prices jump so much?": "Pourquoi les prix bougent-ils autant ?",
  "A coin is worth what people pay for it at that moment. When many want to buy, the price goes up. When many want to sell, it falls, sometimes by half within weeks.":
    "Une crypto vaut ce que les gens la paient à ce moment-là. Quand beaucoup veulent acheter, le prix monte. Quand beaucoup veulent vendre, il baisse, parfois de moitié en quelques semaines.",
  "Bitcoin has lost more than three quarters of its value several times. It came back from earlier crashes, but most smaller coins never did, and nobody can promise it for the next one.":
    "Bitcoin a perdu plus des trois quarts de sa valeur plusieurs fois. Il s'est remis des krachs passés, mais la plupart des petites cryptos jamais, et personne ne peut le promettre pour le prochain.",
  "How much should you put in?": "Combien y mettre ?",
  "Only what you could lose without getting into trouble":
    "Seulement ce que vous pourriez perdre sans vous mettre en difficulté",
  "Everything, before the price goes up": "Tout, avant que le prix monte",
  "What you can borrow": "Ce que vous pouvez emprunter",
  "Nobody knows what a price will do next. Money for the rent or for emergencies doesn't belong in crypto.":
    "Personne ne sait ce qu'un prix va faire ensuite. L'argent du loyer ou des urgences n'a pas sa place dans la crypto.",
  "How do you buy your first coin?": "Comment acheter votre première crypto ?",
  "You open an account at a well-known exchange, show who you are and send money from your bank. You don't need a whole bitcoin. A few dollars' worth is fine to start with.":
    "Vous ouvrez un compte sur une plateforme connue, prouvez qui vous êtes et envoyez de l'argent depuis votre banque. Pas besoin d'un bitcoin entier. Quelques dollars suffisent pour commencer.",
  "Look at the fees before you buy. And you don't have to buy everything at once. Many people buy a small amount every month, so that one bad day matters less.":
    "Regardez les frais avant d'acheter. Et rien n'oblige à tout acheter d'un coup. Beaucoup de gens achètent un peu chaque mois, pour qu'un mauvais jour compte moins.",
  "One bitcoin costs too much for you. What now?":
    "Un bitcoin coûte trop cher pour vous. Que faire ?",
  "Then you can't have any": "Alors vous ne pouvez pas en avoir",
  "You can buy a small part of one": "Vous pouvez en acheter une petite partie",
  "Buy another coin, as a low price means it is cheap":
    "Achetez une autre crypto, car un prix bas veut dire qu'elle est bon marché",
  "Every bitcoin can be split into 100 million parts. And the price of one coin doesn't say whether it is cheap: that also depends on how many there are.":
    "Chaque bitcoin peut être divisé en 100 millions de parts. Et le prix d'une crypto ne dit pas si elle est bon marché : cela dépend aussi du nombre qu'il en existe.",
  "How do you stay safe?": "Comment rester en sécurité ?",
  "Scammers love crypto, because a payment can't be undone. They promise profits, pretend to be a helpdesk or a famous person, or chat with you for weeks before they bring up money.":
    "Les escrocs adorent la crypto, car un paiement ne peut pas être annulé. Ils promettent des gains, se font passer pour une assistance ou une célébrité, ou discutent avec vous pendant des semaines avant de parler d'argent.",
  "Two rules stop almost all of them. Never send coins to get more back. And never let anyone hurry you.":
    "Deux règles en arrêtent presque tous. N'envoyez jamais de cryptos pour en recevoir plus. Et ne laissez jamais personne vous presser.",
  "Someone promises to double the coins you send. What is it?":
    "Quelqu'un promet de doubler les cryptos que vous envoyez. Qu'est-ce que c'est ?",
  "A scam, always": "Une arnaque, toujours",
  "Fine, if a famous person says it": "Normal, si une célébrité le dit",
  "Worth trying with a small amount": "À essayer avec un petit montant",
  "Nobody gives away money like this. Videos and voices of famous people are often fake.":
    "Personne ne donne de l'argent ainsi. Les vidéos et les voix de célébrités sont souvent fausses.",
  "What about taxes?": "Et les impôts ?",
  "In most countries you pay tax on what you gain when you sell. Swapping one coin for another often counts as selling too. Just having coins usually doesn't.":
    "Dans la plupart des pays, on paie des impôts sur ce qu'on gagne en vendant. Échanger une crypto contre une autre compte souvent comme une vente aussi. Simplement en avoir, en général non.",
  "So write down from the first day what you bought, when, and what you paid. Finding that out years later is hard.":
    "Notez donc dès le premier jour ce que vous avez acheté, quand et à quel prix. Le retrouver des années plus tard est difficile.",
  "How do crypto taxes work?": "Comment marchent les impôts sur les cryptos ?",
  "What should you write down from the first day?": "Que faut-il noter dès le premier jour ?",
  "Nothing, until the tax office asks": "Rien, tant que le fisc ne demande pas",
  "Only what you sold": "Seulement ce que vous avez vendu",
  "What you bought, when, and what you paid": "Ce que vous avez acheté, quand et à quel prix",
  "Without what you paid, you can't show what you gained, and you may pay too much. Folioheron can keep this list for you.":
    "Sans ce que vous avez payé, vous ne pouvez pas montrer votre gain, et vous risquez de payer trop. Folioheron peut tenir cette liste pour vous.",
  "What did I spend?": "Qu'ai-je dépensé ?",
  "Coins you paid with or gave away, and what they'd be worth now.":
    "Les cryptos avec lesquelles vous avez payé ou que vous avez données, et ce qu'elles vaudraient maintenant.",
  "What happened to them?": "Que sont-elles devenues ?",
  "I paid for something with them": "J'ai payé quelque chose avec",
  "I gave them away": "Je les ai données",
  spend: "dépensé",
  give: "donné",
  Spent: "Dépensé",
  "Gave away": "Donné",
  gift: "cadeau",
  "{0} {1} {2}, worth {3}": "{0} : {1} {2}, d'une valeur de {3}",
  "Paid with coins": "Payé en cryptos",
  "Given away": "Donné",
  Altogether: "En tout",
  "Those coins would be worth the same today.": "Ces cryptos vaudraient la même chose aujourd'hui.",
  "Those coins would be worth {0} today, {1} more.":
    "Ces cryptos vaudraient {0} aujourd'hui, soit {1} de plus.",
  "Those coins would be worth {0} today, {1} less.":
    "Ces cryptos vaudraient {0} aujourd'hui, soit {1} de moins.",
  "Coins without a price today aren't in that.":
    "Les cryptos sans prix aujourd'hui ne sont pas comptées.",
  "Gain when you spent them:": "Gain au moment de les dépenser :",
  "{0} today": "{0} aujourd'hui",
  "By year": "Par année",
  "Everything you spent": "Tout ce que vous avez dépensé",
  "Add another one": "En ajouter un autre",
  "Nothing here yet": "Rien pour l'instant",
  "Open the coin in your <0>portfolio</0>, choose Add a sale, and say that you paid with the coins or gave them away. If you wrote it down as a sale before, choose Edit next to it.":
    "Ouvrez la crypto dans votre <0>portfolio</0>, choisissez Ajouter une vente, et indiquez que vous avez payé avec ou que vous l'avez donnée. Si vous l'aviez déjà notée comme une vente, choisissez Modifier à côté.",
  "Do I owe tax on this?": "Dois-je payer un impôt là-dessus ?",
  "Paying with coins counts as selling them in most countries, for what they were worth that day. So a coffee can have a small gain or loss.":
    "Dans la plupart des pays, payer en cryptos revient à les vendre, à leur valeur du jour. Un café peut donc entraîner un petit gain ou une petite perte.",
  "Giving coins away isn't a sale in the United States, Germany, France and Portugal. In the United Kingdom, Canada, Australia and Brazil it usually is. Spain taxes the gain, but ignores a loss.":
    "Donner des cryptos n'est pas une vente aux États-Unis, en Allemagne, en France et au Portugal. Au Royaume-Uni, au Canada, en Australie et au Brésil, c'en est généralement une. L'Espagne taxe le gain, mais ignore une perte.",
  "Gifts to a husband, wife or charity often have rules of their own, and there can be a gift tax too.":
    "Les dons à un époux, une épouse ou une association ont souvent leurs propres règles, et il peut aussi y avoir des droits de donation.",
  "The <0>tax report</0> follows these rules for the country you choose.":
    "Le <0>rapport fiscal</0> suit ces règles pour le pays que vous choisissez.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale. A large gift can need a Form 709.":
    "Les cryptos que vous avez marquées comme données ne sont pas dans ce rapport, car un don n'est pas une vente. Un don important peut nécessiter le formulaire 709.",
  "Giving coins away counts as a sale in Canada too, for what they were worth that day. A gift to your husband or wife can be different.":
    "Au Canada, donner des cryptos compte aussi comme une vente, à leur valeur du jour. Un don à votre époux ou épouse peut être traité autrement.",
  "Giving coins away counts as a sale too, for what they were worth that day. A gift to your husband, wife, civil partner or a charity doesn't, so leave those out.":
    "Donner des cryptos compte aussi comme une vente, à leur valeur du jour. Un don à votre époux, épouse, partenaire civil ou à une association n'en est pas une, alors ne les comptez pas.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale in Germany. Gift tax is something else, and can apply to a large gift.":
    "Les cryptos que vous avez marquées comme données ne sont pas dans ce rapport, car en Allemagne un don n'est pas une vente. Les droits de donation sont autre chose, et peuvent s'appliquer à un don important.",
  "Giving coins away counts as a sale too, for what they were worth that day.":
    "Donner des cryptos compte aussi comme une vente, à leur valeur du jour.",
  "Giving coins away counts when they had gained, for what they were worth that day. A loss on a gift doesn't count, so it isn't here.":
    "Donner des cryptos compte quand elles avaient pris de la valeur, à leur valeur du jour. Une perte sur un don ne compte pas, elle n'est donc pas ici.",
  "Giving coins away isn't taxed as a sale. Those coins do take their part of what everything cost with them. Gift tax is something else.":
    "Donner des cryptos n'est pas taxé comme une vente. Ces cryptos emportent toutefois leur part du prix total d'acquisition. Les droits de donation sont autre chose.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale. Stamp duty can apply to whoever gets them.":
    "Les cryptos que vous avez marquées comme données ne sont pas dans ce rapport, car un don n'est pas une vente. La personne qui les reçoit peut devoir un droit de timbre.",
  "Giving coins away counts as a sale too, for what they were worth that day. When a gift is declared at what the coins cost you there may be no gain, so ask how to report it.":
    "Donner des cryptos compte aussi comme une vente, à leur valeur du jour. Si le don est déclaré au prix que les cryptos vous ont coûté, il peut n'y avoir aucun gain, alors demandez comment le déclarer.",
  "What needs fixing?": "Que faut-il corriger ?",
  "What is missing in your records, and how to put it right.":
    "Ce qui manque dans vos notes, et comment le corriger.",
  "What is missing in your records, with a button to put each right.":
    "Ce qui manque dans vos notes, avec un bouton pour corriger chaque point.",
  "What did your {0} cost?": "Combien vous a coûté votre {0} ?",
  "Nobody wrote down buying {0} of it. Until then your gain or loss leaves it out, and selling it would look like pure gain in a tax report.":
    "L'achat de {0} n'est pas noté. D'ici là, votre gain ou perte n'en tient pas compte, et leur vente semblerait être un pur gain dans un rapport fiscal.",
  "Add the purchase": "Ajouter l'achat",
  "When did you buy the {0} you sold?": "Quand avez-vous acheté le {0} que vous avez vendu ?",
  "You sold {0} more than you wrote down buying before it. Without that purchase the gain looks too high in a tax report.":
    "Vous avez vendu {0} de plus que ce que vous aviez noté avoir acheté avant. Sans cet achat, le gain semble trop élevé dans un rapport fiscal.",
  "Where did your {0} go?": "Où est passé votre {0} ?",
  "Your purchases and sales leave {0} more than you have. Maybe you sold them, or they are in a place Folioheron doesn't know yet.":
    "Vos achats et ventes laissent {0} de plus que ce que vous avez. Peut-être les avez-vous vendus, ou sont-ils à un endroit que Folioheron ne connaît pas encore.",
  "Say what happened": "Dire ce qui s'est passé",
  "Was your {0} really free?": "Votre {0} était-il vraiment gratuit ?",
  "{0} is written down as bought for nothing. That is right for a gift. If you paid, change the purchase.":
    "{0} est noté comme acheté pour rien. C'est juste pour un cadeau. Si vous avez payé, modifiez l'achat.",
  "Look at the purchase": "Voir l'achat",
  "Nothing needs fixing. Your records are complete.": "Rien à corriger. Vos notes sont complètes.",
  "One thing needs fixing.": "Il y a une chose à corriger.",
  "{0} things need fixing. What concerns the most money comes first.":
    "Il y a {0} choses à corriger. Ce qui concerne le plus d'argent vient en premier.",
  "Who has the keys to your coins?": "Qui détient les clés de vos cryptos ?",
  "You haven't said that for one wallet or portfolio. It shows what you would lose if an exchange failed.":
    "Vous ne l'avez pas dit pour un portefeuille ou un portfolio. Cela montre ce que vous perdriez si une plateforme faisait faillite.",
  "You haven't said that for {0} wallets or portfolios. It shows what you would lose if an exchange failed.":
    "Vous ne l'avez pas dit pour {0} portefeuilles ou portfolios. Cela montre ce que vous perdriez si une plateforme faisait faillite.",
  "Say where they are": "Dire où elles sont",
  "There are no coins in your portfolio yet. Add some first.":
    "Il n'y a pas encore de cryptos dans votre portfolio. Ajoutez-en d'abord.",
  "Folioheron compares the coins you have with the purchases and sales you wrote down, in all your portfolios together.":
    "Folioheron compare les cryptos que vous avez avec les achats et ventes que vous avez notés, dans tous vos portfolios réunis.",
  "Left out are amounts worth less than a dollar, coins without a price, and coins with signs of a scam. Those mostly came unasked.":
    "Sont laissés de côté les montants de moins d'un dollar, les cryptos sans prix et celles qui présentent des signes d'arnaque. La plupart sont arrivées sans qu'on les demande.",
  "Now that is {0}.": "Actuellement : {0}.",
  "Not sure when you bought something? The history in your exchange or wallet app says so, and Folioheron suggests that day's price.":
    "Vous ne savez plus quand vous avez acheté ? L'historique de votre plateforme ou de votre portefeuille le dit, et Folioheron propose le prix de ce jour-là.",
  "Since your last visit": "Depuis votre dernière visite",
  "You were last here {0}.": "Votre dernière visite remonte à : {0}.",
  "What moved": "Ce qui a bougé",
  "No coin moved much.": "Aucune crypto n'a beaucoup bougé.",
  "What arrived": "Ce qui est arrivé",
  "No coins arrived.": "Aucune crypto n'est arrivée.",
  "Your alerts": "Vos alertes",
  "None went off.": "Aucune ne s'est déclenchée.",
  "See all {0}": "Voir les {0}",
  "Money to set aside for taxes": "Argent à mettre de côté pour les impôts",
  "An estimate of what this year's sales may cost you.":
    "Une estimation de ce que les ventes de cette année peuvent vous coûter.",
  "How much should I set aside?": "Combien mettre de côté ?",
  "What your sales and rewards may cost you, so that the money is there.":
    "Ce que vos ventes et récompenses peuvent vous coûter, pour que l'argent soit là.",
  "Your tax rate": "Votre taux d'imposition",
  "On your income": "Sur vos revenus",
  "On your gains": "Sur vos gains",
  "On coins kept for more than a year": "Sur les cryptos gardées plus d'un an",
  "Type a number from 0 to 100.": "Saisissez un nombre de 0 à 100.",
  "These are only a start. Type your own: the rate on the last part of your income, which is on your last tax return. It stays in this browser.":
    "Ce n'est qu'un point de départ. Saisissez le vôtre : le taux sur la dernière tranche de vos revenus, indiqué sur votre dernier avis d'imposition. Il reste dans ce navigateur.",
  "Gains that are taxed": "Gains imposés",
  "Gains on coins kept for a year or less": "Gains sur les cryptos gardées un an ou moins",
  "Gains on coins kept for more than a year": "Gains sur les cryptos gardées plus d'un an",
  "Half of your gains": "La moitié de vos gains",
  "{0} so far": "{0} jusqu'ici",
  "Last tax year, {0}": "Dernière année fiscale, {0}",
  "{0} at {1}": "{0} à {1}",
  "Nothing you wrote down for this year is taxed.":
    "Rien de ce que vous avez noté pour cette année n'est imposé.",
  "Some sales have no purchase written down, so they aren't in this. <0>Put that right</0>":
    "Certaines ventes n'ont pas d'achat noté, elles ne sont donc pas comptées. <0>Corriger cela</0>",
  "This is an estimate. Folioheron only knows the sales and rewards you wrote down, not the rest of your income, your deductions or what you paid already.":
    "C'est une estimation. Folioheron ne connaît que les ventes et récompenses que vous avez notées, pas le reste de vos revenus, vos déductions ni ce que vous avez déjà payé.",
  "A good habit: after each sale, move this much to a savings account in your own currency. Coins can fall before the tax is due, and the tax doesn't fall with them.":
    "Une bonne habitude : après chaque vente, placez cette somme sur un compte d'épargne dans votre propre monnaie. Les cryptos peuvent baisser avant l'échéance de l'impôt, et l'impôt ne baisse pas avec elles.",
  "Most people pay 15% on coins they kept for more than a year. It is 0% with a low income and 20% with a very high one. Your state may want its own part, so add that to both rates.":
    "La plupart des gens paient 15 % sur les cryptos gardées plus d'un an. C'est 0 % avec de faibles revenus et 20 % avec des revenus très élevés. Votre État peut demander sa part, ajoutez-la donc aux deux taux.",
  "In Canada half of a gain is added to your income. The rate differs by province.":
    "Au Canada, la moitié d'un gain s'ajoute à vos revenus. Le taux varie selon la province.",
  "Gains are taxed at 18%, or at 24% above the basic rate band. The first {0} of all your gains in a year is already left out here.":
    "Les gains sont imposés à 18 %, ou à 24 % au-delà de la tranche de base. Les premiers {0} de tous vos gains de l'année sont déjà déduits ici.",
  "Below the yearly limit for private sales nothing is taxed, and rewards are free below {0}. Both are left out here. Your other income of the same kind counts toward them too.":
    "Sous la limite annuelle des ventes privées, rien n'est imposé, et les récompenses sont exonérées en dessous de {0}. Les deux sont déjà pris en compte ici. Vos autres revenus du même type comptent aussi dans ces limites.",
  "The discount for coins you kept for 12 months or more is already taken off. Your rate depends on your income, and 2% for Medicare usually comes on top.":
    "La réduction pour les cryptos gardées 12 mois ou plus est déjà appliquée. Votre taux dépend de vos revenus, et 2 % pour Medicare s'ajoutent en général.",
  "Spain taxes savings income in steps, from 19% to 30%, which are worked out here. Interest and dividends you get go up the same steps, so with those it can be more.":
    "L'Espagne impose les revenus de l'épargne par tranches, de 19 % à 30 %, calculées ici. Vos intérêts et dividendes montent les mêmes tranches, donc avec eux cela peut être plus.",
  "The flat tax on gains is 31.4%. Rewards are usually taxed like your other income, with social charges on top.":
    "Le prélèvement forfaitaire sur les gains est de 31,4 %. Les récompenses sont en général imposées comme vos autres revenus, avec les prélèvements sociaux en plus.",
  "Portugal taxes gains on coins you kept for less than 365 days at 28%.":
    "Le Portugal impose à 28 % les gains sur les cryptos gardées moins de 365 jours.",
  "Brazil wants the tax by the last working day of the month after the sale, so don't wait for the end of the year. Above R$5 million of gains in a month the rate goes up.":
    "Le Brésil veut l'impôt au plus tard le dernier jour ouvré du mois suivant la vente, n'attendez donc pas la fin de l'année. Au-delà de 5 millions de réaux de gains en un mois, le taux augmente.",
  "Practice with pretend money": "S'entraîner avec de l'argent fictif",
  "Buy and sell coins at real prices without risking anything.":
    "Achetez et vendez des cryptos aux vrais prix, sans rien risquer.",
  "Buy and sell crypto with $10,000 of pretend money at real prices, and see whether you beat simply holding Bitcoin. Free, without an account.":
    "Achetez et vendez des cryptos avec 10 000 $ fictifs aux vrais prix, et voyez si vous faites mieux qu'en gardant simplement du Bitcoin. Gratuit et sans compte.",
  "How many dollars do you want to spend?": "Combien de dollars voulez-vous dépenser ?",
  "How many dollars' worth do you want to sell?": "Pour combien de dollars voulez-vous vendre ?",
  "That is more than you have. The most is {0}.":
    "C'est plus que ce que vous avez. Le maximum est {0}.",
  "That is {0} {1}.": "Cela fait {0} {1}.",
  "You have {0} for this.": "Vous avez {0} pour cela.",
  All: "Tout",
  "Buy with pretend money": "Acheter avec de l'argent fictif",
  "Sell for pretend money": "Vendre contre de l'argent fictif",
  "Your practice coins": "Vos cryptos d'entraînement",
  "You have no practice coins now. Buy one to see how it does.":
    "Vous n'avez pas de cryptos d'entraînement pour l'instant. Achetez-en une pour voir ce qu'elle fait.",
  "at its last known price": "à son dernier prix connu",
  "Sell {0}": "Vendre {0}",
  "Buy {0}": "Acheter {0}",
  "What you did": "Ce que vous avez fait",
  "Real prices, pretend dollars. Nothing here is ever bought, and you can't lose anything.":
    "De vrais prix, des dollars fictifs. Rien n'est jamais acheté ici, et vous ne pouvez rien perdre.",
  "Your practice total": "Votre total d'entraînement",
  "since you started with {0}, {1}": "depuis vos débuts avec {0}, {1}",
  "All of it in Bitcoin would be {0} now.": "Le tout en Bitcoin vaudrait {0} aujourd'hui.",
  "Everyone starts with {0} of pretend money. Pick a coin, buy some, and come back in a few days to see what it did.":
    "Tout le monde commence avec {0} fictifs. Choisissez une crypto, achetez-en un peu et revenez dans quelques jours voir ce qu'elle a fait.",
  "{0} left to spend": "Il reste {0} à dépenser",
  "Buy a coin": "Acheter une crypto",
  "Start over": "Recommencer",
  "Start over?": "Recommencer ?",
  "That is as many trades as fit here. Start over to go on.":
    "Il n'y a plus de place pour d'autres opérations. Recommencez pour continuer.",
  "What is different with real money": "Ce qui change avec du vrai argent",
  "Exchanges take a fee for each trade, often between 0.1% and 1.5%. Here there is none, so trading a lot looks better than it is.":
    "Les plateformes prennent des frais à chaque opération, souvent entre 0,1 % et 1,5 %. Ici il n'y en a pas, donc faire beaucoup d'opérations semble mieux que ça ne l'est.",
  "Selling at a gain is taxed in most countries, and with real money a fall feels very different.":
    "Vendre avec un gain est imposé dans la plupart des pays, et avec du vrai argent une chute se vit tout autrement.",
  "Good luck in practice doesn't mean the same will happen with your savings.":
    "Avoir de la chance à l'entraînement ne veut pas dire qu'il en sera de même avec vos économies.",
  "This is only kept in this browser, apart from your real coins. On another device you start fresh.":
    "Ceci n'est gardé que dans ce navigateur, à part de vos vraies cryptos. Sur un autre appareil, vous repartez de zéro.",
  "Which coin do you want to buy?": "Quelle crypto voulez-vous acheter ?",
  "There is no price for this coin just now. Try again in a minute.":
    "Il n'y a pas de prix pour cette crypto en ce moment. Réessayez dans une minute.",
  "Your practice coins and trades go away, and you get {0} of pretend money again. Your real coins stay as they are.":
    "Vos cryptos et opérations d'entraînement disparaissent, et vous retrouvez {0} fictifs. Vos vraies cryptos restent telles quelles.",
  "A folder for your accountant": "Un dossier pour votre comptable",
  "Your tax report and all records in one download.":
    "Votre rapport fiscal et toutes vos données en un seul téléchargement.",
  "One download with everything they need for a tax year.":
    "Un seul téléchargement avec tout ce qu'il lui faut pour une année fiscale.",
  "Where do you pay taxes?": "Où payez-vous vos impôts ?",
  "Nothing to hand over yet": "Rien à remettre pour l'instant",
  "You have no sales or rewards written down, so there is nothing to report. Come back after your first sale.":
    "Vous n'avez noté ni vente ni récompense, il n'y a donc rien à déclarer. Revenez après votre première vente.",
  "One thing in your records needs fixing first, or the report may be wrong. <0>See what</0>":
    "Une chose est à corriger d'abord dans vos données, sinon le rapport peut être faux. <0>Voir quoi</0>",
  "Some things in your records need fixing first, or the report may be wrong. <0>See what</0>":
    "Certaines choses sont à corriger d'abord dans vos données, sinon le rapport peut être faux. <0>Voir quoi</0>",
  "What is in this folder": "Ce que contient ce dossier",
  "A page to read first, with the totals, how they were worked out and what is missing.":
    "Une page à lire en premier, avec les totaux, leur mode de calcul et ce qui manque.",
  "The tax report for Excel, with each sale and reward of that year.":
    "Le rapport fiscal pour Excel, avec chaque vente et récompense de l'année.",
  "Every purchase, sale and move of all years for Excel.":
    "Tous les achats, ventes et transferts de toutes les années pour Excel.",
  "Download the folder for {0}": "Télécharger le dossier {0}",
  "Before you send it": "Avant de l'envoyer",
  "It is a zip file. Open it and look through it yourself first. Your accountant can open it the same way.":
    "C'est un fichier zip. Ouvrez-le et parcourez-le d'abord vous-même. Votre comptable peut l'ouvrir de la même façon.",
  "What you have now isn't in it, and neither are your name or email address. It does show what you paid and received, and the names you gave your wallets.":
    "Il ne contient ni ce que vous avez maintenant, ni votre nom, ni votre adresse e-mail. Il montre ce que vous avez payé et reçu, et les noms donnés à vos portefeuilles.",
  "Email isn't private. If your accountant has a safe place to upload files, use that.":
    "L'e-mail n'est pas privé. Si votre comptable a un espace sûr pour déposer des fichiers, utilisez-le.",
  "Nobody needs your recovery phrase or passwords to do your taxes. Never give them away.":
    "Personne n'a besoin de votre phrase de récupération ni de vos mots de passe pour vos impôts. Ne les donnez jamais.",
  "{0}: some of what there is now has no purchase written down.":
    "{0} : une partie de ce qu'il y a maintenant n'a pas d'achat noté.",
  "{0}: {1} more was sold than bought before it, so the gain can look too high.":
    "{0} : il a été vendu {1} de plus que ce qui avait été acheté avant, le gain peut donc sembler trop élevé.",
  "{0}: the purchases and sales leave {1} more than there is.":
    "{0} : les achats et ventes laissent {1} de plus que ce qu'il y a.",
  "{0}: {1} is written down as bought for nothing.": "{0} : {1} est noté comme acheté pour rien.",
  "Crypto records for the tax year {0}": "Données crypto de l'année fiscale {0}",
  "Made with Folioheron on {0}.": "Fait avec Folioheron le {0}.",
  "All amounts are in US dollars.": "Tous les montants sont en dollars américains.",
  "Received for what was sold": "Reçu pour ce qui a été vendu",
  "What that had cost": "Ce que cela avait coûté",
  "This is before any allowance, exemption or discount.":
    "Ceci est avant tout abattement, exonération ou réduction.",
  "The cost isn't known for some of what was sold, so it isn't in the gain.":
    "Le coût d'une partie de ce qui a été vendu n'est pas connu, elle n'est donc pas dans le gain.",
  "The sales and rewards of this tax year, line by line.":
    "Les ventes et récompenses de cette année fiscale, ligne par ligne.",
  "Every purchase, sale and move of all years, in US dollars, to check the report against.":
    "Tous les achats, ventes et transferts de toutes les années, en dollars, pour vérifier le rapport.",
  "The headings in both files are in English.": "Les en-têtes des deux fichiers sont en anglais.",
  "What is missing": "Ce qui manque",
  "Folioheron found nothing missing in the records it has.":
    "Folioheron n'a rien trouvé de manquant dans les données qu'il a.",
  "Wallets and exchanges that were never added to Folioheron aren't in here.":
    "Les portefeuilles et plateformes jamais ajoutés à Folioheron n'y sont pas.",
  "How this was worked out": "Comment cela a été calculé",
  "A short crypto quiz": "Un petit quiz crypto",
  "Ten questions, with a plain explanation after each one":
    "Dix questions, avec une explication simple après chacune",
  "What if I had never sold?": "Et si je n'avais jamais vendu ?",
  "What have my coins earned?": "Qu'ont rapporté mes cryptos ?",
  "Do my coins move together?": "Mes cryptos évoluent-elles ensemble ?",
  "Which apps can still move my coins?":
    "Quelles applications peuvent encore déplacer mes cryptos ?",
  "Ten questions about crypto for beginners, with a plain explanation after each answer: wallets, scams, fees, stablecoins and taxes. Free, without an account.":
    "Dix questions sur la crypto pour débutants, avec une explication simple après chaque réponse : portefeuilles, arnaques, frais, stablecoins et impôts. Gratuit et sans compte.",
  Right: "Bonne réponse",
  "Your answer": "Votre réponse",
  "Your result": "Votre résultat",
  "Good to read again": "Bon à relire",
  "Do it again": "Recommencer",
  "Question {0} of {1}": "Question {0} sur {1}",
  "Not quite.": "Pas tout à fait.",
  "Next question": "Question suivante",
  "See your result": "Voir votre résultat",
  "When it came in": "À son arrivée",
  "A month, over the last {0}": "Par mois, sur les {0} derniers",
  "The first reward came in on {0}.": "La première récompense est arrivée le {0}.",
  "The last {0} months": "Les {0} derniers mois",
  "{0} {1}, in one reward": "{0} {1}, en une récompense",
  "{0} {1}, in {2} rewards": "{0} {1}, en {2} récompenses",
  "Your rewards and staking, by month and by coin.":
    "Vos récompenses et votre staking, par mois et par crypto.",
  "You have no rewards written down yet.": "Vous n'avez encore noté aucune récompense.",
  "To write one down, open the coin in your portfolio, choose Add a purchase and say that it was a reward. Files from exchanges bring theirs along.":
    "Pour en noter une, ouvrez la crypto dans votre portfolio, choisissez Ajouter un achat et indiquez que c'était une récompense. Les fichiers des plateformes apportent déjà les leurs.",
  "Some coins, such as stETH, grow by themselves in your wallet. That isn't here, as nothing says when it came in.":
    "Certaines cryptos, comme stETH, augmentent toutes seules dans votre portefeuille. Cela n'apparaît pas ici, car rien n'indique quand c'est arrivé.",
  "In many countries a reward counts as income on the day you get it, for what it was worth then.":
    "Dans de nombreux pays, une récompense compte comme un revenu le jour où vous la recevez, pour ce qu'elle valait alors.",
  "You received": "Vous avez reçu",
  "They'd be worth now": "Elles vaudraient maintenant",
  "It made no difference.": "Cela n'a rien changé.",
  "Selling was the better choice.": "Vendre était le meilleur choix.",
  "Keeping them would have been better.": "Il aurait mieux valu les garder.",
  "The coins you sold would be worth {0} more today.":
    "Les cryptos que vous avez vendues vaudraient aujourd'hui {0} de plus.",
  "The coins you sold would be worth {0} less today.":
    "Les cryptos que vous avez vendues vaudraient aujourd'hui {0} de moins.",
  "That one sale turned out well.": "Cette seule vente a été une bonne décision.",
  "{0} of {1} sales turned out better than keeping the coins.":
    "{0} ventes sur {1} ont donné un meilleur résultat que garder les cryptos.",
  "With them you would have {0} in coins now, and not {1}.":
    "Avec elles, vous auriez maintenant {0} en cryptos, et non {1}.",
  "Sold {0} {1} for {2}": "{0} {1} vendus pour {2}",
  "Good that you sold": "Vous avez bien fait de vendre",
  "Keeping would have been better": "Il aurait mieux valu garder",
  "About the same": "À peu près pareil",
  "Each sale": "Chaque vente",
  "{0} {1} on {2}": "{0} {1} le {2}",
  "There is no price for it today.": "Il n'y a pas de prix pour elle aujourd'hui.",
  "What the coins you sold would be worth if you had kept them.":
    "Ce que vaudraient les cryptos que vous avez vendues si vous les aviez gardées.",
  "What your sold coins would be worth now.":
    "Ce que vaudraient maintenant les cryptos que vous avez vendues.",
  "You have no sales written down, so you kept everything.":
    "Vous n'avez noté aucune vente : vous avez donc tout gardé.",
  "What this leaves out": "Ce que cela ne compte pas",
  "What you did with the money. If you bought another coin with it, that one may have done better or worse.":
    "Ce que vous avez fait de l'argent. Si vous avez acheté une autre crypto avec, elle a pu faire mieux ou moins bien.",
  "Coins you paid with or gave away. Those are under What did I spend?, as you got something else for them.":
    "Les cryptos avec lesquelles vous avez payé ou que vous avez données. Elles sont dans Qu'ai-je dépensé ?, car vous ne les avez pas échangées contre de l'argent.",
  "Looking back is easy. Nobody knew the price of today when you sold, and it says nothing about what comes next.":
    "Après coup, c'est facile. Personne ne connaissait le prix d'aujourd'hui quand vous avez vendu, et cela ne dit rien de la suite.",
  "Your coins move almost as one.": "Vos cryptos évoluent presque comme une seule.",
  "Your coins mostly move together.": "Vos cryptos évoluent ensemble la plupart du temps.",
  "Your coins move together a little.": "Vos cryptos évoluent un peu ensemble.",
  "Your coins go their own way.": "Vos cryptos suivent chacune leur propre chemin.",
  "Having several of them hardly spreads your risk. When one falls, expect the others to fall too.":
    "En avoir plusieurs ne répartit presque pas votre risque. Quand l'une baisse, attendez-vous à ce que les autres baissent aussi.",
  "They spread your risk less than it looks. On a bad day most of them fall.":
    "Elles répartissent votre risque moins qu'il n'y paraît. Un mauvais jour, la plupart baissent.",
  "They spread your risk somewhat, but don't count on it. In a crash nearly all coins fall.":
    "Elles répartissent un peu votre risque, mais n'y comptez pas trop. Lors d'un krach, presque toutes les cryptos baissent.",
  "That spreads your risk, for now. In a crash nearly all coins still fall together.":
    "Cela répartit votre risque, pour l'instant. Lors d'un krach, presque toutes les cryptos baissent quand même ensemble.",
  "Almost as one": "Presque comme une seule",
  "Mostly together": "Le plus souvent ensemble",
  "A little": "Un peu",
  "Its own way": "À sa façon",
  "On their worst day of the last {0}, {1}, {2} of these {3} coins fell.":
    "Lors de leur pire jour sur les {0} derniers, le {1}, {2} de ces {3} cryptos ont baissé.",
  "{0}% of what you have is in stablecoins. They stay close to $1, so they do soften a fall.":
    "{0}% de ce que vous avez est en stablecoins. Elles restent proches de $1, elles amortissent donc bien une baisse.",
  "You have no stablecoins, which would soften a fall.":
    "Vous n'avez pas de stablecoins, qui amortiraient une baisse.",
  "{0} and {1}": "{0} et {1}",
  "Went the same way on {0} of {1} days": "Sont allées dans le même sens {0} jours sur {1}",
  "Each coin next to the others": "Chaque crypto à côté des autres",
  "The most alike": "Les plus semblables",
  "Two by two": "Deux par deux",
  "The least alike": "Les moins semblables",
  "Whether your coins spread your risk, or all fall at once.":
    "Si vos cryptos répartissent votre risque ou baissent toutes en même temps.",
  "Whether your coins really spread your risk.":
    "Si vos cryptos répartissent vraiment votre risque.",
  "This needs at least two coins with a known price over the last months. Stablecoins don't count.":
    "Il faut au moins deux cryptos dont le prix est connu sur les derniers mois. Les stablecoins ne comptent pas.",
  "Folioheron compares how the prices of your {0} largest coins changed from day to day over the last {1} days. Coins you have more of count for more.":
    "Folioheron compare l'évolution des prix de vos {0} plus grosses cryptos d'un jour à l'autre sur les {1} derniers jours. Celles que vous avez le plus comptent davantage.",
  "The next months can be different. This isn't advice to buy or sell.":
    "Les prochains mois peuvent être différents. Ce n'est pas un conseil d'achat ou de vente.",
  "Looking at wallet {0} of {1}. Each can take half a minute.":
    "Examen du portefeuille {0} sur {1}. Chacun peut prendre une demi-minute.",
  "None of your wallets could be read just now.":
    "Aucun de vos portefeuilles n'a pu être lu pour l'instant.",
  "Nobody can take anything out of your wallets right now.":
    "Personne ne peut rien retirer de vos portefeuilles pour l'instant.",
  "One permission is worth a look.": "Une autorisation mérite votre attention.",
  "{0} permissions are worth a look.": "{0} autorisations méritent votre attention.",
  "A personal address may take your coins. Apps don't work like that, but thieves do. Look at that one first.":
    "Une adresse personnelle peut prendre vos cryptos. Les applications ne fonctionnent pas ainsi, mais les voleurs si. Regardez celle-là en premier.",
  "This one is next.": "C'est le suivant.",
  "Permissions your wallets gave, and which of them to cancel.":
    "Les autorisations données par vos portefeuilles, et celles à annuler.",
  "You have no wallet on Ethereum or a network like it. Only those can give such permissions, so there is nothing to check.":
    "Vous n'avez aucun portefeuille sur Ethereum ou un réseau semblable. Seuls ceux-là peuvent donner ces autorisations, il n'y a donc rien à vérifier.",
  "What is a permission?": "Qu'est-ce qu'une autorisation ?",
  "Cancel what you no longer use. If you need the app again, it simply asks again.":
    "Annulez ce que vous n'utilisez plus. Si vous avez encore besoin de l'application, elle vous redemandera simplement.",
  "Permissions that were given by only signing a message can be missing here, and so can those on Solana.":
    "Les autorisations données en signant simplement un message peuvent manquer ici, tout comme celles sur Solana.",
  "You sent coins to the wrong address. Who can get them back?":
    "Vous avez envoyé des cryptos à la mauvaise adresse. Qui peut les récupérer ?",
  "Your bank": "Votre banque",
  "The maker of your wallet app": "Le créateur de votre application de portefeuille",
  "Only whoever has that address": "Seulement la personne qui possède cette adresse",
  "Nobody else can undo a payment. So send a small amount first, and compare the address before you send the rest.":
    "Personne d'autre ne peut annuler un paiement. Envoyez donc d'abord un petit montant, et comparez l'adresse avant d'envoyer le reste.",
  "Where is the best place for your recovery phrase?":
    "Quel est le meilleur endroit pour votre phrase de récupération ?",
  "On paper, in a safe place at home": "Sur papier, dans un endroit sûr chez vous",
  "In a photo on your phone": "Dans une photo sur votre téléphone",
  "In an email to yourself": "Dans un e-mail à vous-même",
  "Photos and emails are copied to the internet, where someone can find them. Paper can't be broken into from far away.":
    "Les photos et les e-mails sont copiés sur internet, où quelqu'un peut les trouver. Le papier ne se pirate pas à distance.",
  "A coin that always goes up slowly": "Une crypto qui monte toujours lentement",
  "A coin that is meant to stay at $1": "Une crypto conçue pour rester à $1",
  "A coin from a government": "Une monnaie d'un État",
  "One stablecoin should always be worth about one dollar. Most hold to that, but some have lost it, and a few never came back.":
    "Une stablecoin devrait toujours valoir environ un dollar. La plupart s'y tiennent, mais certaines ont décroché, et quelques-unes ne sont jamais revenues.",
  "Your coin fell by 50%. How much must it rise to be back where it was?":
    "Votre crypto a baissé de 50%. De combien doit-elle monter pour revenir où elle était ?",
  "From $100 to $50 is half off. From $50 back to $100 is double. That is why a deep fall takes so long to make up.":
    "De $100 à $50, c'est la moitié. De $50 à $100, c'est le double. C'est pourquoi une forte baisse est si longue à rattraper.",
  "One coin costs $0.01 and another costs $1,000. Which one is cheaper?":
    "Une crypto coûte $0.01 et une autre $1,000. Laquelle est la moins chère ?",
  "The one at $0.01": "Celle à $0.01",
  "You can't tell from the price alone": "Le prix seul ne permet pas de le dire",
  "The one at $1,000, as it is worth more": "Celle à $1,000, car elle vaut plus",
  "It depends on how many coins there are. A trillion coins at one cent are worth 10 billion dollars together, and need a lot of money to rise.":
    "Cela dépend du nombre de cryptos qui existent. Mille milliards d'unités à un centime valent ensemble 10 milliards de dollars, et il faut beaucoup d'argent pour les faire monter.",
  "Someone from “support” writes to you first and wants to share your screen. What do you do?":
    "Quelqu'un du « support » vous écrit en premier et veut que vous partagiez votre écran. Que faites-vous ?",
  "Stop, and look up the company's real website yourself":
    "M'arrêter et chercher moi-même le vrai site de l'entreprise",
  "Let them help, but watch closely": "Laisser faire, mais en regardant de près",
  "Give them only your password": "Donner seulement mon mot de passe",
  "A real helpdesk doesn't write to you first. With your screen, a thief can see everything they need.":
    "Un vrai service d'aide ne vous écrit pas en premier. Avec votre écran, un voleur voit tout ce qu'il lui faut.",
  "What is a network fee?": "Que sont les frais de réseau ?",
  "A tax for the government": "Un impôt pour l'État",
  "What Folioheron asks": "Ce que demande Folioheron",
  "What you pay the network for handling your payment":
    "Ce que vous payez au réseau pour traiter votre paiement",
  "It goes to the computers that keep the list. It is higher when many people send at the same time, so waiting can save money.":
    "Ils vont aux ordinateurs qui tiennent la liste des paiements. Ils sont plus élevés quand beaucoup de gens envoient en même temps, donc attendre peut faire économiser.",
  "You swap Bitcoin for Ethereum and never touch dollars. Can there be tax?":
    "Vous échangez du Bitcoin contre de l'Ethereum sans passer par des dollars. Peut-il y avoir un impôt ?",
  "Yes, in many countries a swap counts as a sale":
    "Oui, dans de nombreux pays un échange compte comme une vente",
  "No, only dollars are taxed": "Non, seuls les dollars sont imposés",
  "Only if you lose money": "Seulement si vous perdez de l'argent",
  "In the United States and many other countries you sold the Bitcoin that day, for what it was worth. So write swaps down too.":
    "Aux États-Unis et dans beaucoup d'autres pays, vous avez vendu le Bitcoin ce jour-là, pour ce qu'il valait. Notez donc aussi les échanges.",
  "You have ten different coins. Is your risk well spread?":
    "Vous avez dix cryptos différentes. Votre risque est-il bien réparti ?",
  "Yes, ten is plenty": "Oui, dix suffisent largement",
  "Not really, as most coins fall together":
    "Pas vraiment, car la plupart des cryptos baissent ensemble",
  "Yes, if they are all small coins": "Oui, si ce sont toutes de petites cryptos",
  "On a bad day for Bitcoin nearly every other coin falls too, and small ones often fall more.":
    "Un mauvais jour pour le Bitcoin, presque toutes les autres cryptos baissent aussi, et les petites souvent davantage.",
  "A website promises 2% profit every day, guaranteed. What does that tell you?":
    "Un site promet 2% de gain chaque jour, garanti. Qu'est-ce que cela vous dit ?",
  "That they are good at trading": "Qu'ils sont doués pour le trading",
  "That you should start small": "Qu'il faut commencer petit",
  "That it is a scam": "Que c'est une arnaque",
  "2% a day would turn $1,000 into more than a million within a year. Nobody can guarantee a profit, and whoever says so is lying.":
    "2% par jour transformeraient $1,000 en plus d'un million en un an. Personne ne peut garantir un gain, et quiconque le prétend ment.",
  "All of them right. You know your way around!": "Tout est juste. Vous vous y connaissez !",
  "Well done. You know most of what matters.": "Bravo. Vous savez presque tout ce qui compte.",
  "A good start. The lessons fill in the rest.": "Un bon début. Les leçons complètent le reste.",
  "Now you know where to begin. The lessons explain it all from the start.":
    "Vous savez maintenant par où commencer. Les leçons expliquent tout depuis le début.",
  "Nothing stands out so far, but not everything could be read.":
    "Rien de particulier pour l'instant, mais tout n'a pas pu être lu.",
  "Is money moving to smaller coins?": "L'argent va-t-il vers les plus petites cryptos ?",
  "Could I live off my coins?": "Pourrais-je vivre de mes cryptos ?",
  "Has my coin changed its name?": "Ma crypto a-t-elle changé de nom ?",
  "What if I buy more?": "Et si j'en achète plus ?",
  "Download every daily price": "Télécharger le prix de chaque jour",
  "Bitcoin's share of the crypto market over the last year, also called Bitcoin dominance, and how many large coins did better than Bitcoin. Explained in plain words.":
    "La part de Bitcoin dans le marché crypto sur un an, aussi appelée dominance de Bitcoin, et combien de grandes cryptos ont fait mieux que lui. Expliqué avec des mots simples.",
  "Yes, smaller coins are gaining": "Oui, les plus petites cryptos gagnent du terrain",
  "No, Bitcoin is gaining": "Non, c'est Bitcoin qui gagne du terrain",
  "Not really, it is about the same": "Pas vraiment, c'est à peu près pareil",
  "Bitcoin's share went from {0} to {1} in three months. Some call this altcoin season.":
    "La part de Bitcoin est passée de {0} à {1} en trois mois. Certains parlent de saison des altcoins.",
  "Bitcoin's share went from {0} to {1} in three months. The others together did worse than Bitcoin.":
    "La part de Bitcoin est passée de {0} à {1} en trois mois. Les autres ensemble ont fait moins bien que Bitcoin.",
  "Bitcoin's share went from {0} to {1} in three months, which is hardly a change.":
    "La part de Bitcoin est passée de {0} à {1} en trois mois, ce qui change à peine.",
  "In the last month": "Au cours du dernier mois",
  "In the last three months": "Au cours des trois derniers mois",
  "In the last year": "Au cours de la dernière année",
  "Bitcoin's share over the last year": "La part de Bitcoin sur un an",
  "The scale doesn't start at zero, so small changes look larger.":
    "L'échelle ne commence pas à zéro, donc les petits changements paraissent plus grands.",
  "How many did better than Bitcoin?": "Combien ont fait mieux que Bitcoin ?",
  "{0} of {1} coins": "{0} cryptos sur {1}",
  "Bitcoin next to the other large coins, also called Bitcoin dominance":
    "Bitcoin face aux autres grandes cryptos, ce qu'on appelle aussi la dominance de Bitcoin",
  "Smaller coins usually rise more in good times and fall more in bad ones. Many of those that did well once never came back.":
    "Les plus petites cryptos montent souvent plus dans les bons moments et baissent plus dans les mauvais. Beaucoup de celles qui ont bien marché une fois ne sont jamais revenues.",
  "This is an estimate. It goes by coins that are large today and by how many there are now, so coins that failed since are missing. Stablecoins and copies of other coins don't count.":
    "C'est une estimation. Elle se base sur les cryptos qui sont grandes aujourd'hui et sur leur nombre actuel, donc celles qui ont échoué depuis manquent. Les stablecoins et les copies d'autres cryptos ne comptent pas.",
  "Of the whole market, with all of those, Bitcoin is {0}.":
    "Sur l'ensemble du marché, avec toutes celles-là, Bitcoin représente {0}.",
  "It says what prices did, and not what happens next. It is no sign to buy or sell.":
    "Cela dit ce que les prix ont fait, pas ce qui va suivre. Ce n'est pas un signal pour acheter ou vendre.",
  "This can't be worked out just now. Try again in a minute.":
    "Impossible de calculer cela pour le moment. Réessayez dans une minute.",
  "Bitcoin's share of the market over the last year, also called dominance.":
    "La part de Bitcoin dans le marché sur un an, aussi appelée dominance.",
  "Work out how long your crypto would last if you sold a little every month, also if prices fall, and how much you could take without running out.":
    "Calculez combien de temps vos cryptos dureraient si vous en vendiez un peu chaque mois, même si les prix baissent, et combien vous pourriez prendre sans tout épuiser.",
  "How long they would last if you sold a little every month.":
    "Combien de temps elles dureraient si vous en vendiez un peu chaque mois.",
  "How long they would last if you sold a little every month":
    "Combien de temps elles dureraient si vous en vendiez un peu chaque mois",
  "Prices halve right at the start": "Les prix sont divisés par deux dès le début",
  "The price stays where it is": "Le prix reste où il est",
  "The price falls 10% every year": "Le prix baisse de 10% chaque année",
  "More than {0} years": "Plus de {0} ans",
  "About {0} years": "Environ {0} ans",
  "Less than a month": "Moins d'un mois",
  "Your coins would last": "Vos cryptos dureraient",
  "To make them last {0} years, take at most {1} a month at first.":
    "Pour qu'elles durent {0} ans, prenez au plus {1} par mois au début.",
  "If it goes differently": "Si cela se passe autrement",
  "Your coins last": "Vos cryptos durent",
  "Use the total of my portfolio": "Utiliser le total de mon portfolio",
  "Your plan": "Votre plan",
  "Your coins are worth": "Vos cryptos valent",
  "You need each month": "Il vous faut chaque mois",
  "The price of your coins": "Le prix de vos cryptos",
  "rises {0}% a year": "monte de {0}% par an",
  "falls {0}% a year": "baisse de {0}% par an",
  "stays the same": "reste le même",
  "Life gets more expensive each year, in %": "La vie devient plus chère chaque année, en %",
  "Type a number in every field.": "Saisissez un nombre dans chaque champ.",
  "Nobody knows how prices will move. This is arithmetic and no promise, and crypto has lost more than half of its value several times.":
    "Personne ne sait comment les prix vont évoluer. C'est un calcul et non une promesse, et les cryptos ont déjà perdu plus de la moitié de leur valeur plusieurs fois.",
  "A crash in the first years does the most harm, as you have to sell more coins for the same money. Many people keep a year or two of expenses outside of crypto for that.":
    "Un krach dans les premières années fait le plus de dégâts, car il faut vendre plus de cryptos pour la même somme. C'est pourquoi beaucoup gardent un an ou deux de dépenses en dehors des cryptos.",
  "Selling can mean paying tax, and exchanges keep a fee. Add both to what you need each month.":
    "Vendre peut entraîner un impôt, et les plateformes prennent des frais. Ajoutez les deux à ce qu'il vous faut chaque mois.",
  "MATIC became POL, Toncoin became Gram and Fantom became Sonic. See which coins were renamed or swapped for a new one, and whether you have to do anything.":
    "MATIC est devenu POL, Toncoin est devenu Gram et Fantom est devenu Sonic. Voyez quelles cryptos ont été renommées ou remplacées, et si vous avez quelque chose à faire.",
  "Coins that were renamed or swapped, such as MATIC, and what to do.":
    "Des cryptos renommées ou remplacées, comme MATIC, et quoi faire.",
  "Nothing to do": "Rien à faire",
  "Can still be swapped": "Peut encore être échangée",
  "Not every way works any more": "Tous les moyens ne marchent plus",
  "Swapping has ended": "L'échange est terminé",
  "{0} moved": "{0} a changé de réseau",
  "{0} is now {1}": "{0} est maintenant {1}",
  "{0} became {1}": "{0} est devenu {1}",
  "{0} old for {1} new": "{0} anciennes pour {1} nouvelles",
  "Read more about {0} at {1}": "En savoir plus sur {0} sur {1}",
  "Coins that were renamed or swapped for a new one, and what you have to do":
    "Des cryptos renommées ou remplacées par une nouvelle, et ce que vous avez à faire",
  "Search by the old or the new name": "Rechercher par l'ancien ou le nouveau nom",
  "{0} found": "{0} trouvées",
  "Not on this list. It only has well-known coins, so look on the website of the coin too.":
    "Absente de cette liste. Elle ne contient que des cryptos connues, alors regardez aussi sur le site de la crypto.",
  "Stay safe when you swap": "Restez prudent quand vous échangez",
  "Scammers love these changes. Never follow a link from a message, an ad or a coin that showed up in your wallet. Go to the website of the project yourself.":
    "Les escrocs adorent ces changements. Ne suivez jamais un lien d'un message, d'une publicité ou d'une crypto apparue dans votre portefeuille. Allez vous-même sur le site du projet.",
  "Nobody needs your recovery phrase for a swap. If someone says it has to happen today, take your time.":
    "Personne n'a besoin de votre phrase de récupération pour un échange. Si quelqu'un dit que cela doit se faire aujourd'hui, prenez votre temps.",
  "A swap can count as a sale for your taxes in some countries. Write down the day and how many coins you got.":
    "Dans certains pays, un échange peut compter comme une vente pour vos impôts. Notez le jour et combien de cryptos vous avez reçues.",
  "Checked on {0}. Things may have changed since.": "Vérifié le {0}. Cela a pu changer depuis.",
  "Only the name changed. Your coins and your address are the same. There is nothing to swap or claim, so whoever asks you to is a scammer.":
    "Seul le nom a changé. Vos cryptos et votre adresse sont les mêmes. Il n'y a rien à échanger ni à réclamer, donc quiconque vous le demande est un escroc.",
  "On MANTRA's own network and at exchanges it happened by itself. Each coin became four, worth a quarter each. The old coin on Ethereum could only be moved until January 15, 2026.":
    "Sur le réseau de MANTRA et sur les plateformes, cela s'est fait tout seul. Chaque crypto en est devenue quatre, qui valent un quart chacune. L'ancienne sur Ethereum ne pouvait être déplacée que jusqu'au 15 janvier 2026.",
  "Many exchanges swapped it for you. In your own wallet you do it yourself, on Vaulta's page. There is no last day.":
    "Beaucoup de plateformes l'ont échangée pour vous. Dans votre propre portefeuille, vous le faites vous-même, sur la page de Vaulta. Il n'y a pas de date limite.",
  "The old Fantom network was switched off on June 30, 2026, and coins still on it can't be swapped any more. FTM on Ethereum still can.":
    "L'ancien réseau Fantom a été éteint le 30 juin 2026, et les cryptos qui y sont restées ne peuvent plus être échangées. Les FTM sur Ethereum le peuvent encore.",
  "On the Polygon network it happened by itself. MATIC on Ethereum you swap yourself, on Polygon's page. There is no last day so far.":
    "Sur le réseau Polygon, cela s'est fait tout seul. Les MATIC sur Ethereum, vous les échangez vous-même, sur la page de Polygon. Il n'y a pas de date limite pour l'instant.",
  "You swap it yourself, and waiting costs you: since September 2025 a part is kept back, and it grows by one percentage point every three months. In the autumn of 2026 it was 5%.":
    "Vous l'échangez vous-même, et attendre vous coûte : depuis septembre 2025, une part est retenue, et elle augmente d'un point de pourcentage tous les trois mois. À l'automne 2026, elle était de 5%.",
  "You don't have to. Both are stablecoins at about $1, and DAI goes on. Some exchanges, such as Binance, only have the new one.":
    "Vous n'y êtes pas obligé. Les deux sont des stablecoins à environ $1, et DAI continue. Certaines plateformes, comme Binance, n'ont que la nouvelle.",
  "Swapping was stopped in September 2026 after a theft from the swap itself. Wait until the project says that it works again, and don't use any other page for it.":
    "L'échange a été arrêté en septembre 2026 après un vol dans le système d'échange lui-même. Attendez que le projet dise qu'il fonctionne à nouveau, et n'utilisez aucune autre page pour cela.",
  "It happened by itself, and your wallet still works. You may only have to change the name of the network in it.":
    "Cela s'est fait tout seul, et votre portefeuille fonctionne toujours. Vous devrez peut-être seulement y changer le nom du réseau.",
  "In your own wallet you swap it yourself. The page for it was promised until July 2025, so ask Galxe whether it still works.":
    "Dans votre propre portefeuille, vous l'échangez vous-même. La page prévue était promise jusqu'en juillet 2025, alors demandez à Galxe si elle fonctionne encore.",
  "It moved from Ethereum to Solana, so you need a Solana wallet for the new one. You swap it yourself, and there is no last day.":
    "Elle est passée d'Ethereum à Solana, il vous faut donc un portefeuille Solana pour la nouvelle. Vous l'échangez vous-même, et il n'y a pas de date limite.",
  "The name stayed, but it moved from Ethereum to Enjin's own network. You swap it yourself, best in the Enjin wallet. Ask your exchange which of the two it takes before you send any.":
    "Le nom est resté, mais elle est passée d'Ethereum au réseau d'Enjin. Vous l'échangez vous-même, de préférence dans le portefeuille d'Enjin. Demandez à votre plateforme laquelle des deux elle accepte avant d'en envoyer.",
  "EFI on Ethereum you swap yourself, best in the Enjin wallet. On its own network it happened by itself.":
    "Les EFI sur Ethereum, vous les échangez vous-même, de préférence dans le portefeuille d'Enjin. Sur leur propre réseau, cela s'est fait tout seul.",
  "You swap it yourself, on Golem's page. There is no last day.":
    "Vous l'échangez vous-même, sur la page de Golem. Il n'y a pas de date limite.",
  "Swapping has ended. It was open for years, until those who run Aave voted to close it.":
    "L'échange est terminé. Il est resté ouvert pendant des années, jusqu'à ce que ceux qui dirigent Aave votent sa fermeture.",
  "Your new average price, before you buy.": "Votre nouveau prix moyen, avant d'acheter.",
  "That is what it costs now.": "C'est ce qu'elle coûte maintenant.",
  "The price has to rise {0} until your coins are worth what you paid.":
    "Le prix doit monter de {0} pour que vos cryptos valent ce que vous avez payé.",
  "The price can fall {0} until your coins are worth less than you paid.":
    "Le prix peut baisser de {0} avant que vos cryptos valent moins que ce que vous avez payé.",
  "Your average price now": "Votre prix moyen actuel",
  "You'd get": "Vous recevriez",
  "You'd have": "Vous auriez",
  "Your new average price: {0}": "Votre nouveau prix moyen : {0}",
  "If you spent another amount": "Si vous dépensiez une autre somme",
  "You spend": "Vous dépensez",
  "New average price": "Nouveau prix moyen",
  "Your purchase": "Votre achat",
  "You spend, in {0}": "Vous dépensez, en {0}",
  "Price of one coin, in {0}": "Prix d'une unité, en {0}",
  "Folioheron doesn't know what your {0} cost.": "Folioheron ne sait pas ce qu'ont coûté vos {0}.",
  "This goes by {0} of your {1} {2}, as nobody wrote down what the others cost.":
    "Cela se base sur {0} de vos {1} {2}, car personne n'a noté ce qu'ont coûté les autres.",
  "See your new average price before you buy. Nothing is bought.":
    "Voyez votre nouveau prix moyen avant d'acheter. Rien n'est acheté.",
  "Add a coin to your portfolio first. Then you can see what buying more would do.":
    "Ajoutez d'abord une crypto à votre portfolio. Vous verrez ensuite ce que changerait un nouvel achat.",
  "A lower average looks good, but it also means more of your money is in this one coin. If it keeps falling, you lose more.":
    "Une moyenne plus basse paraît bien, mais elle signifie aussi que plus de votre argent est dans cette seule crypto. Si elle continue de baisser, vous perdez davantage.",
  "An exchange keeps a fee, so you'd get a little less. Add the fee to the price to be exact.":
    "Une plateforme prend des frais, vous recevriez donc un peu moins. Ajoutez les frais au prix pour être exact.",
  "Some countries don't go by an average for taxes. What if I sold today? shows it the way yours does.":
    "Certains pays n'utilisent pas de moyenne pour les impôts. Et si je vendais aujourd'hui ? le montre comme le vôtre.",
  Day: "Jour",
  "Price in US dollars": "Prix en dollars",
  "What one {0} cost around noon UTC each day. From DefiLlama.":
    "Ce que coûtait une unité de {0} chaque jour vers midi UTC. Source : DefiLlama.",
  "Nobody recorded prices for this coin.": "Personne n'a enregistré de prix pour cette crypto.",
  "What will my exchange charge me?": "Combien ma plateforme va-t-elle me prendre ?",
  "Compare what Coinbase, Kraken, Binance and other crypto exchanges keep of the same purchase, and see how to pay less.":
    "Comparez ce que Coinbase, Kraken, Binance et d'autres plateformes crypto gardent sur le même achat, et voyez comment payer moins.",
  "What Coinbase, Kraken, Binance and others keep of the same purchase.":
    "Ce que Coinbase, Kraken, Binance et d'autres gardent sur le même achat.",
  "What each one keeps of the same purchase, if you're new there":
    "Ce que chacune garde sur le même achat, si vous y êtes nouveau",
  "Buy at once": "Acheter tout de suite",
  "Name a price and wait": "Fixer un prix et attendre",
  "Simple screen": "Écran simple",
  "Fees at {0}": "Frais sur {0}",
  "You buy for": "Vous achetez pour",
  "Type an amount above zero.": "Saisissez un montant supérieur à zéro.",
  "How to pay less": "Comment payer moins",
  "Most exchanges have two screens. The simple one with a big Buy button usually costs the most. The other is called Advanced, Pro or Trade, and the same account works there.":
    "La plupart des plateformes ont deux écrans. Le simple, avec un gros bouton Acheter, coûte en général le plus cher. L'autre s'appelle Advanced, Pro ou Trade, et le même compte y fonctionne.",
  "On the simple screen a part of the cost often hides in the price. Compare the price you are offered with the one on Market Watch before you press Buy.":
    "Sur l'écran simple, une partie du coût se cache souvent dans le prix. Comparez le prix proposé avec celui du marché ici, sur Folioheron, avant d'acheter.",
  "Naming a price and waiting is called a limit order. It costs less, but it may never be filled.":
    "Fixer un prix et attendre s'appelle un ordre à cours limité. Il coûte moins, mais il peut ne jamais être exécuté.",
  "Paying by card costs extra nearly everywhere, often 2% to 4%. A bank transfer is usually free.":
    "Payer par carte coûte plus cher presque partout, souvent 2% à 4%. Un virement bancaire est en général gratuit.",
  "Taking coins out to your own wallet costs a fee too, and it differs a lot between exchanges.":
    "Retirer des cryptos vers votre propre portefeuille coûte aussi des frais, très différents d'une plateforme à l'autre.",
  "Folioheron isn't paid by any of them. A low fee doesn't make an exchange safe, and not every one takes people from your country.":
    "Aucune d'elles ne paie Folioheron. Des frais bas ne rendent pas une plateforme sûre, et toutes n'acceptent pas les personnes de votre pays.",
  "Not for people in the United States": "Pas pour les personnes aux États-Unis",
  "In the United States": "Aux États-Unis",
  "In Latin America": "En Amérique latine",
  "In many countries": "Dans de nombreux pays",
  "In Europe": "En Europe",
  "In the EU and the UK": "Dans l'UE et au Royaume-Uni",
  "In Brazil, India and some other countries": "Au Brésil, en Inde et dans quelques autres pays",
  "In the United States and some other countries": "Aux États-Unis et dans quelques autres pays",
  "In Brazil": "Au Brésil",
  "A Bitcoin fund or the coin itself?": "Un fonds Bitcoin ou la crypto elle-même ?",
  "What Bitcoin funds at banks and brokers, such as IBIT and FBTC, cost each year, next to buying and keeping the coin yourself.":
    "Ce que coûtent chaque année les fonds Bitcoin des banques et courtiers, comme IBIT et FBTC, face à l'achat et à la garde de la crypto vous-même.",
  "What funds such as IBIT cost each year, also called ETFs.":
    "Ce que coûtent chaque année des fonds comme IBIT, aussi appelés ETF.",
  "What a fund at your bank or broker costs, next to owning the coin":
    "Ce que coûte un fonds chez votre banque ou courtier, face à la crypto elle-même",
  "Years you keep it": "Années de conservation",
  "What an exchange charges you, in %": "Ce qu'une plateforme vous prend, en %",
  "A fund like {0}, over {1} years": "Un fonds comme {0}, sur {1} ans",
  "{0}% every year, taken out of the fund a little each day":
    "{0}% chaque année, prélevés sur le fonds un peu chaque jour",
  "The coin itself": "La crypto elle-même",
  "Sold in the United States": "Vendus aux États-Unis",
  "Sold in Europe": "Vendus en Europe",
  Fund: "Fonds",
  "Each year": "Par an",
  "Over {0} years": "Sur {0} ans",
  "What else is different": "Les autres différences",
  "With a fund you own a share of a fund that holds bitcoins. You can't send or spend them. There is no recovery phrase to lose either.":
    "Avec un fonds, vous possédez une part d'un fonds qui détient des bitcoins. Vous ne pouvez ni les envoyer ni les dépenser. Il n'y a pas non plus de phrase de récupération à perdre.",
  "With the coin in your own wallet nobody can freeze it, and nobody can help you if you lose the phrase.":
    "Avec la crypto dans votre propre portefeuille, personne ne peut la geler, et personne ne peut vous aider si vous perdez la phrase.",
  "A fund can sit in many retirement or savings accounts, which can save you tax. In some countries, coins kept for long are taxed less than funds. Look up the rules in yours.":
    "Un fonds peut être placé dans de nombreux comptes retraite ou d'épargne, ce qui peut réduire vos impôts. Dans certains pays, les cryptos gardées longtemps sont moins taxées que les fonds. Vérifiez les règles du vôtre.",
  "Funds trade when the stock market is open. Bitcoin's price also moves at night and on weekends.":
    "Les fonds s'échangent quand la bourse est ouverte. Le prix de Bitcoin bouge aussi la nuit et le week-end.",
  "Your broker may add its own fee, and you pay a little more than you'd get when selling, for both.":
    "Votre courtier peut ajouter ses propres frais, et dans les deux cas vous payez un peu plus que ce que vous toucheriez en vendant.",
  "These amounts go by a price that stays the same. If it rises, a yearly fee takes more. This is no advice to buy either.":
    "Ces montants supposent un prix qui ne change pas. S'il monte, des frais annuels prennent davantage. Ceci n'est pas un conseil d'acheter l'un ou l'autre.",
  "Is it worth mining Bitcoin at home?": "Miner du Bitcoin chez soi, est-ce rentable ?",
  "Enter what your electricity costs and see whether a Bitcoin mining machine would make or lose money today, and how long it takes to pay for itself.":
    "Indiquez le prix de votre électricité et voyez si une machine à miner du Bitcoin gagnerait ou perdrait de l'argent aujourd'hui, et en combien de temps elle se rembourse.",
  "What a machine earns today, less what its electricity costs.":
    "Ce qu'une machine rapporte aujourd'hui, moins le coût de son électricité.",
  "What a machine earns today, less what its electricity costs":
    "Ce qu'une machine rapporte aujourd'hui, moins le coût de son électricité",
  "{0} days": "{0} jours",
  "You'd make about {0} a month": "Vous gagneriez environ {0} par mois",
  "You'd lose about {0} a month": "Vous perdriez environ {0} par mois",
  "The machine would be paid for after: {0}. That is if nothing changed, though it always does.":
    "La machine serait remboursée après : {0}. Cela si rien ne changeait, or tout change toujours.",
  "The electricity costs more than the bitcoins are worth, so the machine never pays for itself.":
    "L'électricité coûte plus que ce que valent les bitcoins, donc la machine n'est jamais remboursée.",
  "Type what the machine costs to see how long it takes to pay for itself.":
    "Indiquez le prix de la machine pour voir en combien de temps elle se rembourse.",
  "How that adds up": "Le calcul en détail",
  "Mined each day": "Miné par jour",
  "Electricity each day": "Électricité par jour",
  "Electricity may cost at most, per kWh": "Prix maximum de l'électricité, par kWh",
  "Mined in a year": "Miné en un an",
  "Bitcoins you could buy for the price of the machine":
    "Bitcoins que vous pourriez acheter pour le prix de la machine",
  "Your machine": "Votre machine",
  Machine: "Machine",
  "Electricity per kWh, in {0}": "Électricité par kWh, en {0}",
  "Price of the machine, in {0}": "Prix de la machine, en {0}",
  "It uses {0} watts all day and night. The price per kWh is on your electricity bill.":
    "Elle consomme {0} watts jour et nuit. Le prix du kWh figure sur votre facture d'électricité.",
  "The more machines there are in the world, the less each one earns. In most years that share shrank quickly, so a machine earns less every month.":
    "Plus il y a de machines dans le monde, moins chacune gagne. La plupart des années, cette part a vite diminué, donc une machine gagne souvent moins chaque mois.",
  "In 2028 the new bitcoins in each block are cut in half, and so is what you'd earn.":
    "En 2028, les nouveaux bitcoins de chaque bloc sont divisés par deux, tout comme ce que vous gagneriez.",
  "The large machines are as loud as a vacuum cleaner, get as hot as a heater and need a strong circuit of their own. One with Hyd in its name also needs water cooling.":
    "Les grandes machines sont aussi bruyantes qu'un aspirateur, chauffent comme un radiateur et ont besoin d'un circuit électrique puissant rien que pour elles. Celles qui ont Hyd dans leur nom demandent aussi un refroidissement à eau.",
  "Be careful with websites that mine for you, called cloud mining. Many of them are scams.":
    "Méfiez-vous des sites qui minent à votre place, ce qu'on appelle le cloud mining. Beaucoup sont des arnaques.",
  "Bitcoins you mine are taxed as income in many countries.":
    "Dans de nombreux pays, les bitcoins que vous minez sont imposés comme un revenu.",
  "This goes by how hard mining is now and takes off {0}% for the group you mine in, called a pool. Fees that people pay for transactions add about one percent, which is left out.":
    "Le calcul part de la difficulté actuelle du minage et retire {0}% pour le groupe avec lequel vous minez, appelé pool. Les frais que les gens paient pour leurs transactions ajoutent environ un pour cent, laissé de côté ici.",
  "Prices of machines are from {0}.": "Les prix des machines datent du {0}.",
  "Pick a day of the year": "Choisissez un jour de l'année",
  "Bitcoin on this day": "Bitcoin ce jour-là",
  "What Bitcoin cost on today's date in every year since 2013, or on any other day you pick, and what happened in crypto on that day.":
    "Ce que coûtait Bitcoin à la date d'aujourd'hui chaque année depuis 2013, ou un autre jour de votre choix, et ce qui s'est passé ce jour-là dans la crypto.",
  "The price on the same date in earlier years, and what happened.":
    "Le prix à la même date les années précédentes, et ce qui s'est passé.",
  "What it cost on the same date in earlier years, and what happened":
    "Ce qu'il coûtait à la même date les années précédentes, et ce qui s'est passé",
  "Since then": "Depuis",
  "There is no price for this day.": "Il n'y a pas de prix pour ce jour.",
  "Pick a day": "Choisissez un jour",
  "What happened": "Ce qui s'est passé",
  "What happened on {0}": "Ce qui s'est passé le {0}",
  "Nothing big that is on our list.": "Rien d'important dans notre liste.",
  "Before that: {0}": "Avant : {0}",
  "After that: {0}": "Après : {0}",
  "Bitcoin's price on {0}": "Le prix de Bitcoin le {0}",
  "Each price is from around noon in London.": "Chaque prix est celui d'environ midi à Londres.",
  "If you show prices in another currency, all of them go by what a dollar costs today.":
    "Si vous affichez les prix dans une autre devise, tous utilisent le cours du dollar d'aujourd'hui.",
  "What a price did in the past says nothing about what it does next.":
    "Ce qu'un prix a fait dans le passé ne dit rien de la suite.",
  Milestones: "Paliers",
  "When all your coins together pass a round number, such as $10,000":
    "Quand toutes vos cryptos ensemble dépassent un chiffre rond, comme $10,000",
  "All your coins together pass a round number":
    "Toutes vos cryptos ensemble dépassent un chiffre rond",
  "You hear about each number once, such as $1,000, $2,500, $5,000 and $10,000, in the currency you see now. It goes by what you have, so buying more counts too.":
    "Vous êtes prévenu une fois par chiffre, comme $1,000, $2,500, $5,000 et $10,000, dans la devise affichée en ce moment. Cela se base sur ce que vous avez, donc acheter davantage compte aussi.",
  "Your coins passed {0}": "Vos cryptos ont dépassé {0}",
  "Together they are worth {0} now.": "Ensemble, elles valent {0} maintenant.",
  "The next round number is {0}.": "Le prochain chiffre rond est {0}.",
  "The website bitcoin.org was registered.": "Le site bitcoin.org a été enregistré.",
  "Satoshi Nakamoto published the paper that describes Bitcoin.":
    "Satoshi Nakamoto a publié le document qui décrit Bitcoin.",
  "The first Bitcoin block was made.": "Le premier bloc de Bitcoin a été créé.",
  "The first Bitcoin payment: Satoshi Nakamoto sent 10 bitcoins to Hal Finney.":
    "Le premier paiement en Bitcoin : Satoshi Nakamoto a envoyé 10 bitcoins à Hal Finney.",
  "Two pizzas were bought for 10,000 bitcoins. Fans call it Bitcoin Pizza Day.":
    "Deux pizzas ont été achetées pour 10,000 bitcoins. Les fans parlent du Bitcoin Pizza Day.",
  "One bitcoin cost $1 for the first time.": "Un bitcoin a coûté $1 pour la première fois.",
  "The first Bitcoin halving, from 50 to 25 new bitcoins a block.":
    "Le premier halving de Bitcoin, de 50 à 25 nouveaux bitcoins par bloc.",
  "US police closed Silk Road, a black market that ran on Bitcoin.":
    "La police américaine a fermé Silk Road, un marché noir qui fonctionnait en Bitcoin.",
  "Mt. Gox, once the largest exchange, filed for bankruptcy.":
    "Mt. Gox, autrefois la plus grande plateforme, a déposé le bilan.",
  "Ethereum started.": "Ethereum a démarré.",
  "The DAO, a large fund on Ethereum, was hacked.":
    "The DAO, un grand fonds sur Ethereum, a été piraté.",
  "The second Bitcoin halving, from 25 to 12.5 new bitcoins a block.":
    "Le deuxième halving de Bitcoin, de 25 à 12.5 nouveaux bitcoins par bloc.",
  "Almost 120,000 bitcoins were stolen from the exchange Bitfinex.":
    "Près de 120,000 bitcoins ont été volés à la plateforme Bitfinex.",
  "Bitcoin Cash split off from Bitcoin.": "Bitcoin Cash s'est séparé de Bitcoin.",
  "Bitcoin came close to $20,000, its record for three years.":
    "Bitcoin s'est approché de $20,000, son record pendant trois ans.",
  "Coins worth about $500 million were stolen from Coincheck in Japan.":
    "Des cryptos d'une valeur d'environ $500 millions ont été volées à Coincheck, au Japon.",
  "Facebook announced Libra, a coin of its own that never came.":
    "Facebook a annoncé Libra, sa propre crypto qui n'est jamais arrivée.",
  "Bitcoin lost more than a third in a day as Covid scared the markets.":
    "Bitcoin a perdu plus d'un tiers en un jour, quand le Covid a effrayé les marchés.",
  "The third Bitcoin halving, from 12.5 to 6.25 new bitcoins a block.":
    "Le troisième halving de Bitcoin, de 12.5 à 6.25 nouveaux bitcoins par bloc.",
  "MicroStrategy announced its first purchase of Bitcoin.":
    "MicroStrategy a annoncé son premier achat de Bitcoin.",
  "Bitcoin went above $20,000 for the first time.":
    "Bitcoin a dépassé $20,000 pour la première fois.",
  "Tesla said that it had bought Bitcoin for $1.5 billion.":
    "Tesla a annoncé avoir acheté pour $1.5 milliard de Bitcoin.",
  "Coinbase went on the stock market.": "Coinbase est entré en bourse.",
  "Ethereum began to destroy a part of every network fee.":
    "Ethereum a commencé à détruire une partie de chaque frais de réseau.",
  "Bitcoin became legal tender in El Salvador.": "Bitcoin a obtenu cours légal au Salvador.",
  "China declared all crypto trading illegal.":
    "La Chine a déclaré illégal tout commerce de cryptos.",
  "The first US fund that follows Bitcoin futures started.":
    "Le premier fonds américain qui suit les contrats à terme sur Bitcoin a démarré.",
  "Bitcoin reached about $69,000, its record for more than two years.":
    "Bitcoin a atteint environ $69,000, son record pendant plus de deux ans.",
  "The stablecoin TerraUSD fell far below $1 and never came back.":
    "Le stablecoin TerraUSD est tombé bien en dessous de $1 et n'est jamais remonté.",
  "The lender Celsius stopped paying out its customers.":
    "Le prêteur Celsius a cessé de rembourser ses clients.",
  "Ethereum stopped mining and moved to staking, known as the Merge.":
    "Ethereum a abandonné le minage pour le staking, un passage connu sous le nom de La Fusion (the Merge).",
  "The exchange FTX filed for bankruptcy.": "La plateforme FTX a déposé le bilan.",
  "The stablecoin USDC fell below $0.90 for a short time.":
    "Le stablecoin USDC est passé sous $0.90 pendant peu de temps.",
  "A US judge ruled that XRP sold on exchanges is no security.":
    "Une juge américaine a décidé que le XRP vendu sur les plateformes n'est pas un titre financier.",
  "Binance pleaded guilty in the US and its founder stepped down.":
    "Binance a plaidé coupable aux États-Unis et son fondateur a démissionné.",
  "The US allowed funds that hold Bitcoin.":
    "Les États-Unis ont autorisé les fonds qui détiennent du Bitcoin.",
  "Sam Bankman-Fried, the founder of FTX, got 25 years in prison.":
    "Sam Bankman-Fried, fondateur de FTX, a été condamné à 25 ans de prison.",
  "The fourth Bitcoin halving, from 6.25 to 3.125 new bitcoins a block.":
    "Le quatrième halving de Bitcoin, de 6.25 à 3.125 nouveaux bitcoins par bloc.",
  "Funds that hold ether started trading in the US.":
    "Les fonds qui détiennent de l'ether ont commencé à s'échanger aux États-Unis.",
  "Bitcoin went above $100,000 for the first time.":
    "Bitcoin a dépassé $100,000 pour la première fois.",
  "Ether worth about $1.5 billion was stolen from the exchange Bybit.":
    "De l'ether d'une valeur d'environ $1.5 milliard a été volé à la plateforme Bybit.",
  "The US president ordered a national Bitcoin reserve.":
    "Le président américain a ordonné une réserve nationale de Bitcoin.",
  "Ethereum got its large update called Pectra.":
    "Ethereum a reçu sa grande mise à jour, appelée Pectra.",
  "The US got its first law for stablecoins, the GENIUS Act.":
    "Les États-Unis ont adopté leur première loi sur les stablecoins, le GENIUS Act.",
  "Bitcoin went above $126,000, a new record.": "Bitcoin a dépassé $126,000, un nouveau record.",
  "More borrowed bets were wiped out in a day than ever before.":
    "Jamais autant de paris faits avec de l'argent emprunté n'avaient été liquidés en un jour.",
  "24-hour drop": "Baisse en 24 heures",
  Varies: "Variable",
  "When you buy, and about the same again if you sell. Keeping it costs nothing.":
    "À l'achat, et à peu près autant si vous vendez. La garder ne coûte rien.",
  "After less than a year the fund has cost you more than buying the coin.":
    "En moins d'un an, le fonds vous aura coûté plus cher que l'achat de la crypto.",
  "After about {0} years the fund has cost you more than buying the coin.":
    "Après environ {0} ans, le fonds vous aura coûté plus cher que l'achat de la crypto.",
  "Is this crypto website real?": "Ce site crypto est-il un vrai ?",
  "Paste a link to see whether it is the official address of Coinbase, Binance, MetaMask, Ledger or another well-known name, or only looks like it. The link never leaves your browser.":
    "Collez un lien pour voir si c'est l'adresse officielle de Coinbase, Binance, MetaMask, Ledger ou d'un autre nom connu, ou si elle y ressemble seulement. Le lien ne quitte jamais votre navigateur.",
  "Is this website real?": "Ce site est-il un vrai ?",
  "See whether a link leads to a well-known exchange or wallet, or to a copy":
    "Voyez si un lien mène à une plateforme ou un portefeuille connu, ou à une copie",
  "Whether a link leads to a real exchange or wallet, or to a copy.":
    "Si un lien mène à une vraie plateforme, à un vrai portefeuille, ou à une copie.",
  "{0} is only written in front. What counts is the end, and that is {1}.":
    "{0} est seulement écrit devant. C'est la fin qui compte, et c'est {1}.",
  "An exchange or a wallet wouldn't ask you to sign in on such a page.":
    "Une plateforme ou un portefeuille ne vous demanderait pas de vous connecter sur une telle page.",
  "Anyone can make a page there for free": "N'importe qui peut y créer une page gratuitement",
  "Before you sign in, look at the top of your browser once more: the same has to be there.":
    "Avant de vous connecter, regardez encore une fois en haut de votre navigateur : la même adresse doit y être.",
  "Being on this list only means that the address is right, not that we recommend it.":
    "Être sur cette liste veut seulement dire que l'adresse est la bonne, pas que nous la recommandons.",
  "But an email can show any sender, also a false one. Don't click on links in it. Go to the website yourself.":
    "Mais un e-mail peut afficher n'importe quel expéditeur, même un faux. Ne cliquez pas sur ses liens. Allez vous-même sur le site.",
  "Companies use their name. Don't type anything there.":
    "Les entreprises utilisent leur nom. N'y tapez rien.",
  "Copy the whole link again, such as https://example.com":
    "Copiez de nouveau le lien entier, comme https://example.com",
  "Don't open it to find out. Ask whoever sent it for the whole address.":
    "Ne l'ouvrez pas pour le savoir. Demandez l'adresse complète à la personne qui l'a envoyé.",
  "Don't sign in there: it isn't an address of {0} we know":
    "Ne vous y connectez pas : ce n'est pas une adresse de {0} que nous connaissons",
  "Everything before the @ is ignored. This leads to {0}, not to {1}.":
    "Tout ce qui précède le @ est ignoré. Cela mène à {0}, pas à {1}.",
  "Everything is checked in your browser. The link isn't opened or sent to anyone.":
    "Tout est vérifié dans votre navigateur. Le lien n'est ni ouvert ni envoyé à qui que ce soit.",
  "Folioheron doesn't know {0}": "Folioheron ne connaît pas {0}",
  "Go to the real {0}": "Aller sur le vrai {0}",
  "How to stay safe": "Comment vous protéger",
  "It can belong to someone else who is honest. If you were looking for {0}, go to {1}.":
    "Elle peut appartenir à quelqu'un d'autre d'honnête. Si vous cherchiez {0}, allez sur {1}.",
  "It has accents or letters of another alphabet in it":
    "Elle contient des accents ou des lettres d'un autre alphabet",
  "It has the name {0} in it, but isn't an address of theirs we know":
    "Elle contient le nom {0}, mais ce n'est pas une de leurs adresses que nous connaissons",
  "It has the name in it, but {0} uses {1}. Anyone can buy an address with a famous name in it.":
    "Elle contient le nom, mais {0} utilise {1}. N'importe qui peut acheter une adresse avec un nom célèbre dedans.",
  "It is a number instead of a name": "C'est un numéro au lieu d'un nom",
  "It is spelled almost like {0}, but not quite. Scammers buy such addresses and hope that nobody looks closely.":
    "Elle s'écrit presque comme {0}, mais pas tout à fait. Les escrocs achètent de telles adresses en espérant que personne n'y regarde de près.",
  "Link or email address": "Lien ou adresse e-mail",
  "No real website asks for your recovery phrase, also not to check or save it.":
    "Aucun vrai site ne demande votre phrase de récupération, même pour la vérifier ou la sauvegarder.",
  "Paste it here, without opening it": "Collez-le ici, sans l'ouvrir",
  "Read an address from the end. In login.example.com the owner is example.com, and whatever is before that can be anything.":
    "Lisez une adresse en partant de la fin. Dans login.example.com, le propriétaire est example.com, et ce qui précède peut être n'importe quoi.",
  "Some look just like ours, so the address can seem to be another one.":
    "Certaines ressemblent trait pour trait aux nôtres, l'adresse peut donc sembler en être une autre.",
  "That doesn't mean it is bad, and it doesn't mean it is safe. Search for its name together with the word “scam”, and ask someone you trust.":
    "Cela ne veut pas dire que c'est un mauvais site, ni qu'il est sûr. Cherchez son nom avec le mot « arnaque », et demandez à une personne de confiance.",
  "That isn't the address of a website": "Ce n'est pas l'adresse d'un site",
  "The first result of a search can be an advert that a scammer paid for. Save the real address as a bookmark and use that.":
    "Le premier résultat d'une recherche peut être une publicité payée par un escroc. Enregistrez la vraie adresse dans vos favoris et utilisez celle-là.",
  "The real addresses": "Les vraies adresses",
  "The small lock in the browser only says that nobody can listen in. Fake websites have it too.":
    "Le petit cadenas du navigateur dit seulement que personne ne peut écouter. Les faux sites l'ont aussi.",
  "This is a real address of {0}": "C'est une vraie adresse de {0}",
  "This short link hides where it leads": "Ce lien court cache où il mène",
  "What is after the @ belongs to {0}": "Ce qui suit le @ appartient à {0}",
  Exchanges: "Plateformes",
  Others: "Autres",
  "Get paid in crypto with a QR code": "Faites-vous payer en crypto avec un code QR",
  "Make a payment request for Bitcoin, Ethereum, USDC, Solana and more: type your address and an amount in your own money, and let the other side scan the code. Free, without an account.":
    "Créez une demande de paiement en Bitcoin, Ethereum, USDC, Solana et plus : tapez votre adresse et un montant dans votre monnaie, et laissez l'autre personne scanner le code. Gratuit et sans compte.",
  "Get paid in crypto": "Se faire payer en crypto",
  "A payment request with a code that the other side scans":
    "Une demande de paiement avec un code que l'autre personne scanne",
  "A payment request with a code that the other side scans.":
    "Une demande de paiement avec un code que l'autre personne scanne.",
  "about {0}": "environ {0}",
  "Code to scan with a wallet": "Code à scanner avec un portefeuille",
  coins: "cryptos",
  "Compare the address on the request with the one in your wallet before you show it to anyone. A payment to a wrong address can't be undone.":
    "Comparez l'adresse de la demande avec celle de votre portefeuille avant de la montrer. Un paiement vers une mauvaise adresse ne peut pas être annulé.",
  "Copied. Paste it into an email or a chat.": "Copié. Collez-le dans un e-mail ou une discussion.",
  "Copy as a message": "Copier comme message",
  "Counted in": "Compté en",
  "How much": "Combien",
  "If the address belongs to an exchange, it only takes certain coins and networks. For XRP it also needs a number, called a tag, which isn't in this code.":
    "Si l'adresse est celle d'une plateforme, elle n'accepte que certaines cryptos et certains réseaux. Pour XRP, il faut aussi un numéro, appelé tag, qui n'est pas dans ce code.",
  "In many countries, being paid in crypto counts as income for your taxes.":
    "Dans beaucoup de pays, être payé en crypto compte comme un revenu pour vos impôts.",
  "In your wallet or at your exchange, choose “Receive” and copy the address there.":
    "Dans votre portefeuille ou sur votre plateforme, choisissez « Recevoir » et copiez l'adresse.",
  "Only on the {0} network": "Uniquement sur le réseau {0}",
  "Only the address, if a wallet can't read it":
    "Seulement l'adresse, si un portefeuille n'arrive pas à le lire",
  "Please pay {0}": "Merci de payer {0}",
  "Please send {0} on the {1} network to this address:":
    "Merci d'envoyer {0} sur le réseau {1} à cette adresse :",
  "Prices change by the minute. The number of coins stays as it was when you made the request.":
    "Les prix changent à chaque minute. Le nombre de cryptos reste celui du moment où vous avez fait la demande.",
  "That isn't an address coins can be sent to":
    "Ce n'est pas une adresse où l'on peut envoyer des cryptos",
  "The address and the amount": "L'adresse et le montant",
  "The code only holds the address. Type the amount yourself.":
    "Le code ne contient que l'adresse. Tapez vous-même le montant.",
  "The request is made in your browser. Nothing you type is sent to Folioheron.":
    "La demande est créée dans votre navigateur. Rien de ce que vous tapez n'est envoyé à Folioheron.",
  "This browser didn't allow that.": "Ce navigateur ne l'a pas permis.",
  "Type how much you want to get.": "Tapez combien vous voulez recevoir.",
  "Wait until the coins show up in your own wallet before you hand anything over. A picture of a payment proves nothing.":
    "Attendez que les cryptos apparaissent dans votre propre portefeuille avant de remettre quoi que ce soit. L'image d'un paiement ne prouve rien.",
  "We don't know the price right now. Count it in {0} instead.":
    "Nous ne connaissons pas le prix pour l'instant. Comptez plutôt en {0}.",
  "What the code holds": "Ce que contient le code",
  "What you are owed": "Ce que l'on vous doit",
  "What you want to get": "Ce que vous voulez recevoir",
  "Your own address, where the coins should arrive":
    "Votre propre adresse, où les cryptos doivent arriver",
  "Your payment request": "Votre demande de paiement",
  "Answer a few simple questions about your savings and debts, and see an amount you could lose without it hurting you. Nothing you type leaves your browser.":
    "Répondez à quelques questions simples sur votre épargne et vos dettes, et voyez un montant que vous pourriez perdre sans en souffrir. Rien de ce que vous tapez ne quitte votre navigateur.",
  "How much should I put into crypto?": "Combien mettre dans les cryptos ?",
  "How much should I put in?": "Combien devrais-je mettre ?",
  "About your money": "À propos de votre argent",
  "A credit card or a loan like it often costs 15 to 30% a year. Paying it back earns you just that, for certain. No coin can promise as much.":
    "Une carte de crédit ou un prêt du même genre coûte souvent 15 à 30% par an. Le rembourser vous fait gagner exactement cela, à coup sûr. Aucune crypto ne peut en promettre autant.",
  "All your crypto": "Toutes vos cryptos",
  "An amount you could lose without it hurting you":
    "Un montant que vous pourriez perdre sans en souffrir",
  "An amount you could lose without it hurting you.":
    "Un montant que vous pourriez perdre sans en souffrir.",
  "Bitcoin has lost about {0}% of its value several times, and many smaller coins never came back. Only put in what you could do without.":
    "Bitcoin a perdu environ {0}% de sa valeur plusieurs fois, et beaucoup de petites cryptos ne s'en sont jamais remises. Ne mettez que ce dont vous pourriez vous passer.",
  "If you are more careful, or bolder": "Si vous êtes plus prudent, ou plus audacieux",
  "I have expensive debts, such as on a credit card":
    "J'ai des dettes qui coûtent cher, par exemple sur une carte de crédit",
  "In a crash like earlier ones, {0} of your crypto could be gone. If that would keep you awake at night, put in less.":
    "Dans un krach comme les précédents, {0} de vos cryptos pourraient disparaître. Si cela devait vous empêcher de dormir, mettez moins.",
  "It is {0}% of what you could invest. Even the bolder advice stops at 5%, which would be {1} for you.":
    "C'est {0}% de ce que vous pourriez investir. Même les conseils les plus audacieux s'arrêtent à 5%, soit {1} pour vous.",
  "Lost in a crash of {0}%": "Perdu dans un krach de {0}%",
  "Never borrow money to buy crypto, whoever tells you to.":
    "N'empruntez jamais d'argent pour acheter des cryptos, peu importe qui vous le conseille.",
  "Nothing yet: pay off your debts first": "Rien pour l'instant : remboursez d'abord vos dettes",
  "Nothing yet: put something aside first":
    "Rien pour l'instant : mettez d'abord de l'argent de côté",
  "Nothing you type is saved or sent to Folioheron.":
    "Rien de ce que vous tapez n'est enregistré ni envoyé à Folioheron.",
  Part: "Part",
  "Parts of the {0} that are left after your expenses and what you need soon":
    "Parts des {0} qui restent après vos dépenses et ce dont vous avez bientôt besoin",
  "This is a rule of thumb, not advice for you in person. It sets aside {0} months of expenses and what you need soon, and takes 3% of the rest.":
    "C'est une règle générale, pas un conseil personnel. Elle met de côté {0} mois de dépenses et ce dont vous avez bientôt besoin, et prend 3% du reste.",
  "Up to about {0}": "Jusqu'à environ {0}",
  "What you already have in crypto": "Ce que vous avez déjà en crypto",
  "What you'll need of them within five years": "Ce dont vous aurez besoin d'ici cinq ans",
  "What you spend in a month": "Ce que vous dépensez en un mois",
  "You already have enough in crypto": "Vous avez déjà assez de cryptos",
  "You don't have to buy at once. The same small amount every month means that you never put in everything on a bad day.":
    "Vous n'êtes pas obligé d'acheter en une fois. Avec la même petite somme chaque mois, vous ne mettez jamais tout un mauvais jour.",
  "You're {0} short of {1} months of expenses and what you need soon. Without that you might have to sell your coins just when they are down.":
    "Il vous manque {0} pour couvrir {1} mois de dépenses et ce dont vous avez bientôt besoin. Sans cela, vous devriez peut-être vendre vos cryptos juste quand elles sont au plus bas.",
  "Your savings are just enough for {0} months of expenses and what you need soon.":
    "Votre épargne suffit tout juste pour {0} mois de dépenses et ce dont vous avez bientôt besoin.",
  "Your savings, without crypto": "Votre épargne, sans les cryptos",
  "Crypto for your children": "Des cryptos pour vos enfants",
  "{0} left to set aside": "Il reste {0} à mettre de côté",
  "Add a coin to your portfolio first. Then you can set some of it aside.":
    "Ajoutez d'abord une crypto à votre portfolio. Vous pourrez ensuite en mettre une partie de côté.",
  "Add child": "Ajouter",
  "All that is left": "Tout ce qui reste",
  "How many {0}": "Combien de {0}",
  "It is only kept in this browser. You won't see it on another device, and it is gone if you clear your browser's data.":
    "C'est gardé uniquement dans ce navigateur. Vous ne le verrez pas sur un autre appareil, et cela disparaît si vous effacez les données du navigateur.",
  "Nickname of a child": "Surnom d'un enfant",
  "Nothing is set aside yet.": "Rien n'est encore mis de côté.",
  "Not in your portfolio": "Pas dans votre portfolio",
  "Really giving coins away can have to do with gift tax. Ask a tax adviser before you give a large amount.":
    "Donner vraiment des cryptos peut entraîner des droits de donation. Demandez à un conseiller fiscal avant de donner une grosse somme.",
  "Remove {0}?": "Retirer {0} ?",
  "Set aside": "Mettre de côté",
  "Set coins aside": "Mettre des cryptos de côté",
  "Set coins aside for {0}": "Mettre des cryptos de côté pour {0}",
  "Set some of your coins aside for each child, and watch them grow":
    "Mettez une partie de vos cryptos de côté pour chaque enfant, et regardez-les évoluer",
  "Set some of your coins aside for each child, and watch them grow.":
    "Mettez une partie de vos cryptos de côté pour chaque enfant, et regardez-les évoluer.",
  "Since {0}": "Depuis le {0}",
  "Such as Bean or Little Star": "Par exemple Puce ou Petite Étoile",
  "Take {0} back from {1}": "Reprendre {0} à {1}",
  "This is a note to yourself. The coins stay in your wallet, still count in your total and still belong to you, also for your taxes.":
    "C'est une note pour vous. Les cryptos restent dans votre portefeuille, comptent toujours dans votre total et vous appartiennent toujours, aussi pour vos impôts.",
  "This stays in this browser and isn't sent to Folioheron.":
    "Cela reste dans ce navigateur et n'est pas envoyé à Folioheron.",
  "What you set aside is forgotten. Your coins stay where they are.":
    "Ce que vous avez mis de côté est oublié. Vos cryptos restent où elles sont.",
  "Worth {0} on the days you set it aside": "Valait {0} les jours où vous l'avez mis de côté",
  "Worth {0} today": "Vaut {0} aujourd'hui",
  "You only have {0} left to set aside.": "Il ne vous reste que {0} à mettre de côté.",
  "You set aside {0} {1}, but only have {2}. Take some back below.":
    "Vous avez mis de côté {0} {1}, mais vous n'en avez que {2}. Reprenez-en une partie ci-dessous.",
  "What happens to my coins if I die?": "Que deviennent mes cryptos si je meurs ?",
  "It failed. Nothing was sent": "Elle a échoué. Rien n'a été envoyé",
  "It is still on its way": "Elle est encore en route",
  "Nothing was really sent": "En réalité, rien n'a été envoyé",
  "New coins for whoever added a block": "De nouvelles cryptos pour qui a ajouté un bloc",
  "Someone gave an app permission": "Quelqu'un a donné une autorisation à une application",
  "Someone swapped one thing for another": "Quelqu'un a échangé une chose contre une autre",
  "Someone sent something": "Quelqu'un a envoyé quelque chose",
  "Someone collected something": "Quelqu'un a récupéré quelque chose",
  "Coins moved between others": "Des cryptos ont circulé entre d'autres",
  "No coins were moved": "Aucune crypto n'a été déplacée",
  "The coins stayed where they were. The network keeps the fee also when something fails.":
    "Les cryptos sont restées où elles étaient. Le réseau garde les frais même en cas d'échec.",
  "The network has seen it, but hasn't written it down yet. That usually takes from a few seconds to an hour. Nobody can count on it before that.":
    "Le réseau l'a vue, mais ne l'a pas encore inscrite. Cela prend d'habitude de quelques secondes à une heure. Avant cela, personne ne peut compter dessus.",
  "It is an amount of zero, made to look like a payment. Scammers do this so that an address of theirs shows up in your list, and you copy it by mistake.":
    "C'est un montant de zéro, fait pour ressembler à un paiement. Des escrocs font cela pour qu'une de leurs adresses apparaisse dans votre liste et que vous la copiiez par erreur.",
  "This is how new coins come into the world. Nobody sent them.":
    "C'est ainsi que naissent de nouvelles cryptos. Personne ne les a envoyées.",
  "No coins were moved. The app can now take that coin when it is asked to.":
    "Aucune crypto n'a été déplacée. L'application peut maintenant prendre cette crypto quand on le lui demande.",
  "They gave one thing and got another in the same moment.":
    "Une chose a été donnée et une autre reçue au même moment.",
  "It went through, and nobody can undo it.": "Elle est passée, et personne ne peut l'annuler.",
  "They got something and gave nothing for it, such as a reward or a withdrawal.":
    "Quelque chose a été reçu sans rien donner en échange, comme une récompense ou un retrait.",
  "Whoever paid for it neither gave nor got anything, as with an app that works for others.":
    "Qui l'a payée n'a rien donné ni reçu, comme une application qui travaille pour d'autres.",
  "It asked an app to do something, such as a vote or a setting.":
    "Elle a demandé quelque chose à une application, comme un vote ou un réglage.",
  "It may take all of that coin, without a limit":
    "Elle peut prendre toute cette crypto, sans limite",
  "It may take a certain amount of that coin":
    "Elle peut prendre une certaine quantité de cette crypto",
  "That is normal for apps you use. If it was your wallet and you don't know the app, take it back.":
    "C'est normal pour les applications que vous utilisez. Si c'était votre portefeuille et que vous ne connaissez pas l'application, retirez l'autorisation.",
  "Anyone can make a coin with any name":
    "N'importe qui peut créer une crypto avec n'importe quel nom",
  "One of these isn't on our list of checked coins. It can be a new coin, or a worthless copy of a real one.":
    "L'une d'elles n'est pas dans notre liste de cryptos vérifiées. C'est peut-être une nouvelle crypto, ou une copie sans valeur d'une vraie.",
  "One of these is probably change": "L'un de ces montants est sans doute de la monnaie rendue",
  "Bitcoin works like banknotes: whoever pays gets the rest back, often at a new address. Nobody can see from outside which one that is.":
    "Bitcoin fonctionne comme des billets : qui paie reçoit le reste, souvent à une nouvelle adresse. Personne ne peut voir de l'extérieur laquelle c'est.",
  "Something may be missing": "Il manque peut-être quelque chose",
  "We couldn't see whether the network's own coin came back in the same transaction.":
    "Nous n'avons pas pu voir si la crypto du réseau lui-même est revenue dans la même transaction.",
  "Paid for by": "Payée par",
  "No longer allowed": "N'a plus l'autorisation",
  "Allowed to take it": "A l'autorisation de la prendre",
  When: "Quand",
  Fee: "Frais",
  "Someone took a permission back": "Quelqu'un a retiré une autorisation",
  "No coins were moved. That app can no longer take the coin.":
    "Aucune crypto n'a été déplacée. Cette application ne peut plus prendre la crypto.",
  "They gave": "Donné",
  "They got": "Reçu",
  "Who gave": "Qui a donné",
  "Who got it": "Qui l'a reçu",
  "And {0} smaller ones": "Et {0} plus petits",
  "The amounts in money are what it was worth on that day.":
    "Les montants en argent sont ce que cela valait ce jour-là.",
  "See every detail on {0}": "Voir tous les détails sur {0}",
  "Please paste the whole link": "Veuillez coller le lien entier",
  "The number of a transaction looks just like a private key, which you should never paste anywhere. So we took it out of the field, and only read links, such as https://etherscan.io/tx/…":
    "Le numéro d'une transaction ressemble à une clé privée, qu'il ne faut jamais coller nulle part. Nous l'avons donc retiré du champ, et ne lisons que des liens, comme https://etherscan.io/tx/…",
  "That link isn't about a transaction": "Ce lien ne mène pas à une transaction",
  "It may be about an address, a coin or a block. Click on the transaction there, and copy that link.":
    "Il mène peut-être à une adresse, une crypto ou un bloc. Cliquez là-bas sur la transaction, et copiez ce lien.",
  "That is on a test network": "C'est sur un réseau de test",
  "Coins there are only for trying things out, and worth nothing.":
    "Les cryptos y servent seulement à faire des essais, et ne valent rien.",
  "We can't read that link": "Nous ne pouvons pas lire ce lien",
  "We know the usual websites, such as Etherscan, mempool.space and Solscan. Your wallet or exchange shows a link to one of them next to each payment.":
    "Nous connaissons les sites habituels, comme Etherscan, mempool.space et Solscan. Votre portefeuille ou plateforme affiche un lien vers l'un d'eux à côté de chaque paiement.",
  "What is this transaction?": "Quelle est cette transaction ?",
  "Paste a link, and read in plain words who sent what, and what it cost":
    "Collez un lien, et lisez en mots simples qui a envoyé quoi, et à quel coût",
  "I sent coins to the wrong place": "J'ai envoyé des cryptos au mauvais endroit",
  "I was scammed, what now?": "On m'a arnaqué, que faire ?",
  "Link to the transaction": "Lien vers la transaction",
  "Show me an example: two pizzas for 10,000 bitcoins":
    "Montrez-moi un exemple : deux pizzas pour 10,000 bitcoins",
  "We only ask the network about this transaction, and don't save what you look up.":
    "Nous interrogeons seulement le réseau sur cette transaction, et n'enregistrons pas ce que vous cherchez.",
  "Asking the network…": "Nous interrogeons le réseau…",
  "Where do I find the link?": "Où trouver le lien ?",
  "Open the payment in your wallet or at your exchange, and look for “View on explorer”, “Transaction ID” or “TxID”. Tap it, and copy the address of the page that opens. We read Bitcoin, Solana, Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche.":
    "Ouvrez le paiement dans votre portefeuille ou sur votre plateforme, et cherchez « View on explorer » (voir dans l'explorateur), « Transaction ID » ou « TxID ». Touchez-le, et copiez l'adresse de la page qui s'ouvre. Nous lisons Bitcoin, Solana, Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain et Avalanche.",
  "What is this crypto transaction?": "Quelle est cette transaction crypto ?",
  "Paste a link from Etherscan, mempool.space, Solscan or another explorer, and read in plain words who sent what to whom, what it cost and whether it went through.":
    "Collez un lien d'Etherscan, mempool.space, Solscan ou d'un autre explorateur, et lisez en mots simples qui a envoyé quoi à qui, à quel coût et si elle est passée.",
  "Leaving it at a well-known exchange is fine for you":
    "Le laisser sur une plateforme connue vous convient",
  "For a small amount, that is simpler than a wallet, and you can get a new password if you forget it. Turn on two-step login. If the amount grows, look at this page again.":
    "Pour un petit montant, c'est plus simple qu'un portefeuille, et vous pouvez obtenir un nouveau mot de passe si vous l'oubliez. Activez la connexion en deux étapes. Si le montant augmente, revenez sur cette page.",
  "A wallet app on your phone": "Une application de portefeuille sur votre téléphone",
  "It is free and quick to set up. The key is on your phone, so keep no more in it than you'd carry in a real wallet.":
    "C'est gratuit et vite installé. La clé est sur votre téléphone, alors n'y gardez pas plus que dans un vrai portefeuille.",
  "A hardware wallet": "Un portefeuille matériel",
  "This is a small device that keeps the key away from the internet, so a virus on your computer or phone can't take your coins. It usually costs between $50 and $200.":
    "C'est un petit appareil qui garde la clé loin d'internet, si bien qu'un virus sur votre ordinateur ou téléphone ne peut pas prendre vos cryptos. Il coûte d'habitude entre $50 et $200.",
  "A hardware wallet, and an app for small amounts":
    "Un portefeuille matériel, et une application pour les petits montants",
  "Keep most of it on the device, and only what you use now and then in the app. The app then never sees the key to the rest.":
    "Gardez l'essentiel sur l'appareil, et dans l'application seulement ce que vous utilisez de temps en temps. L'application ne voit alors jamais la clé du reste.",
  "A wallet without words to write down": "Un portefeuille sans mots à noter",
  "Tangem uses two or three cards that you hold to your phone, and each one is a spare for the others. Zengo is an app that brings your wallet back with your email, your face and a file. In return, you depend more on the maker.":
    "Tangem utilise deux ou trois cartes que vous approchez de votre téléphone, chacune servant de secours aux autres. Zengo est une application qui récupère votre portefeuille avec votre e-mail, votre visage et un fichier. En échange, vous dépendez davantage du fabricant.",
  "Hardware wallets": "Portefeuilles matériels",
  Apps: "Applications",
  "In the order of the alphabet. Nobody pays us for being here. Checked on {0}.":
    "Par ordre alphabétique. Personne ne nous paie pour figurer ici. Vérifié le {0}.",
  "Which wallet suits me?": "Quel portefeuille me convient ?",
  "Four short questions, and an honest answer": "Quatre petites questions, et une réponse honnête",
  "Move my coins off an exchange": "Retirer mes cryptos d'une plateforme",
  "One more question, and the answer appears here.":
    "Encore une question, et la réponse apparaît ici.",
  "Good to know before you get one": "Bon à savoir avant d'en prendre un",
  "Buy a device from its maker, never used. If it comes with words already written down, it is a trap.":
    "Achetez l'appareil chez son fabricant, jamais d'occasion. S'il arrive avec des mots déjà notés, c'est un piège.",
  "Get an app through the link on the maker's website. There are fake ones in the app stores.":
    "Installez l'application par le lien sur le site du fabricant. Il y en a de fausses dans les boutiques d'applications.",
  "No wallet can bring your coins back if you lose both the device and the words.":
    "Aucun portefeuille ne peut vous rendre vos cryptos si vous perdez à la fois l'appareil et les mots.",
  "What you answer stays on this device. Nobody else can see it.":
    "Vos réponses restent sur cet appareil. Personne d'autre ne peut les voir.",
  "Which crypto wallet suits me?": "Quel portefeuille crypto me convient ?",
  "Answer four short questions, and see whether an app, a hardware wallet or an exchange fits you best, with the makers' real addresses.":
    "Répondez à quatre petites questions, et voyez si une application, un portefeuille matériel ou une plateforme vous convient le mieux, avec les vraies adresses des fabricants.",
  "To a wallet of your own, with a small test first so that nothing gets lost":
    "Vers un portefeuille à vous, avec un petit essai d'abord pour ne rien perdre",
  "The steps": "Les étapes",
  "All done. Your coins are yours alone now.":
    "C'est fait. Vos cryptos n'appartiennent plus qu'à vous.",
  "Which network?": "Quel réseau ?",
  "Coins you bought with a card or a bank transfer can be locked for a few days. That is normal.":
    "Les cryptos achetées par carte ou virement peuvent être bloquées quelques jours. C'est normal.",
  "The exchange may ask whose wallet it is. Many countries require that, and you can say that it is your own.":
    "La plateforme peut demander à qui est le portefeuille. Beaucoup de pays l'exigent, et vous pouvez dire que c'est le vôtre.",
  "Is someone telling you to move your coins, because they are in danger or to a “safe wallet” they gave you? Stop. That is a scam.":
    "Quelqu'un vous dit de déplacer vos cryptos, parce qu'elles sont en danger ou vers un « portefeuille sûr » qu'on vous a donné ? Arrêtez. C'est une arnaque.",
  "How to move crypto off an exchange": "Comment retirer ses cryptos d'une plateforme",
  "Step by step from Coinbase, Binance, Kraken or another exchange to your own wallet, starting with a small test amount so that nothing gets lost.":
    "Pas à pas de Coinbase, Binance, Kraken ou d'une autre plateforme vers votre propre portefeuille, en commençant par un petit montant d'essai pour ne rien perdre.",
  "What exchanges say about it": "Ce qu'en disent les plateformes",
  "Whether you can get them back, and whom to ask":
    "Si vous pouvez les récupérer, et à qui vous adresser",
  "What happened?": "Que s'est-il passé ?",
  "Pick what fits best, and the answer appears here.":
    "Choisissez ce qui correspond le mieux, et la réponse apparaît ici.",
  "Anyone who offers to bring your coins back for a fee is a scammer, also if they know all about your case. What you sent is there for everyone to see.":
    "Toute personne qui propose de récupérer vos cryptos contre des frais est un escroc, même si elle sait tout de votre cas. Ce que vous avez envoyé est visible par tous.",
  "I sent crypto to the wrong address": "J'ai envoyé des cryptos à la mauvaise adresse",
  "Whether you can get coins back that went to a wrong address, the wrong network or an exchange without a memo, and whom to ask.":
    "Si vous pouvez récupérer des cryptos parties vers une mauvaise adresse, le mauvais réseau ou une plateforme sans mémo, et à qui vous adresser.",
  Country: "Pays",
  "Choose your country": "Choisissez votre pays",
  "Another country in the EU": "Un autre pays de l'UE",
  "Another country": "Un autre pays",
  Phone: "Téléphone",
  "Go to your local police, and look for a page of your government about crimes on the internet. Make sure that the address is really theirs.":
    "Allez à la police près de chez vous, et cherchez une page de votre gouvernement sur les délits sur internet. Vérifiez que l'adresse est bien la sienne.",
  "What to do in the first hour, and where to report it":
    "Que faire dans la première heure, et où le signaler",
  "Take a deep breath. This happens to careful and clever people every day.":
    "Respirez profondément. Cela arrive chaque jour à des personnes prudentes et intelligentes.",
  "First: tick what happened": "D'abord : cochez ce qui s'est passé",
  "The most urgent is at the top. What you tick stays on this device.":
    "Le plus urgent est en haut. Ce que vous cochez reste sur cet appareil.",
  "Then, whatever happened": "Ensuite, quoi qu'il se soit passé",
  "Where to report it": "Où le signaler",
  "Will I get my money back?": "Vais-je récupérer mon argent ?",
  "Often not, and it is better to know that. The chances are best when you act within hours: with a bank or card payment, or when the coins are still at an exchange. Talk to someone you trust. You don't have to go through this alone.":
    "Souvent non, et il vaut mieux le savoir. Les chances sont meilleures si vous agissez en quelques heures : avec un paiement par banque ou par carte, ou quand les cryptos sont encore sur une plateforme. Parlez à quelqu'un de confiance. Vous n'avez pas à traverser cela dans la solitude.",
  "I was scammed with crypto. What now?": "On m'a arnaqué en crypto. Que faire ?",
  "What to do in the first hour after a crypto scam, what to keep as proof, and where to report it in your country.":
    "Que faire dans la première heure après une arnaque crypto, que garder comme preuve et où la signaler dans votre pays.",
  "That isn't a transaction": "Ce n'est pas une transaction",
  "The network didn't answer. Try again in a minute.":
    "Le réseau n'a pas répondu. Réessayez dans une minute.",
  "This network doesn't know that transaction. If you just sent it, try again in a minute.":
    "Ce réseau ne connaît pas cette transaction. Si vous venez de l'envoyer, réessayez dans une minute.",
  "Paste a link, and read who sent what and what it cost.":
    "Collez un lien, et lisez qui a envoyé quoi et à quel coût.",
  "The first hour, and where to report it in your country.":
    "La première heure, et où le signaler dans votre pays.",
  "Whether you can get them back, and whom to ask.":
    "Si vous pouvez les récupérer, et à qui vous adresser.",
  "Four questions, and the kind of wallet that fits you.":
    "Quatre questions, et le type de portefeuille qui vous convient.",
  "Step by step to a wallet of your own, with a small test first.":
    "Pas à pas vers un portefeuille à vous, avec un petit essai d'abord.",
  "How much crypto do you have, or want to have?":
    "Combien de cryptos avez-vous, ou voulez-vous avoir ?",
  "A little. Losing it wouldn't hurt": "Un peu. Les perdre ne ferait pas mal",
  "Some. Losing it would hurt": "Une certaine somme. La perdre ferait mal",
  "A lot. Losing it would be very bad": "Beaucoup. Les perdre serait très grave",
  "What do you want to do with it?": "Que voulez-vous en faire ?",
  "Keep it for years": "Les garder pendant des années",
  "Send some or pay with it now and then": "En envoyer ou payer avec de temps en temps",
  "Use it often, with crypto apps and websites":
    "Les utiliser souvent, avec des applications et sites crypto",
  "Which coins?": "Quelles cryptos ?",
  "Only Bitcoin": "Seulement Bitcoin",
  "Mostly Ethereum, and coins on it such as USDC":
    "Surtout Ethereum, et des cryptos de son réseau comme USDC",
  "Mostly Solana": "Surtout Solana",
  "Many different ones": "Beaucoup de différentes",
  "Could you keep 12 or 24 words on paper, safe and secret, for many years?":
    "Pourriez-vous garder 12 ou 24 mots sur papier, en sûreté et en secret, pendant de longues années ?",
  Yes: "Oui",
  "I'd rather not": "Je préfère éviter",
  "Get a wallet of your own": "Prenez un portefeuille à vous",
  "Take it from the maker's own website. An app is enough for a small amount, and a device is better for a large one.":
    "Prenez-le sur le site du fabricant lui-même. Une application suffit pour un petit montant, et un appareil vaut mieux pour un gros.",
  "Write down its recovery phrase on paper": "Notez sa phrase de récupération sur papier",
  "These 12 or 24 words are your coins. No photo, no email, no cloud. Whoever sees them can take everything, and without them nobody can help you.":
    "Ces 12 ou 24 mots sont vos cryptos. Pas de photo, pas d'e-mail, pas de cloud. Qui les voit peut tout prendre, et sans eux personne ne peut vous aider.",
  "Pick the same network on both sides": "Choisissez le même réseau des deux côtés",
  "In your wallet, tap Receive and choose the coin. The network it shows there has to be the one you choose at the exchange. This is where most mistakes happen.":
    "Dans votre portefeuille, touchez Recevoir et choisissez la crypto. Le réseau affiché là doit être celui que vous choisissez sur la plateforme. C'est ici qu'arrivent la plupart des erreurs.",
  "Copy the address, and compare it": "Copiez l'adresse, et comparez-la",
  "Never type it. After pasting it at the exchange, compare the first six and the last six characters with your wallet, as some viruses swap a copied address.":
    "Ne la tapez jamais. Après l'avoir collée sur la plateforme, comparez les six premiers et les six derniers caractères avec votre portefeuille, car certains virus remplacent une adresse copiée.",
  "Send a small amount first": "Envoyez d'abord un petit montant",
  "Take the smallest amount the exchange allows. You pay the fee twice, and that is worth it.":
    "Prenez le plus petit montant que la plateforme permet. Vous payez les frais deux fois, et cela en vaut la peine.",
  "Wait until you see it in your wallet": "Attendez de le voir dans votre portefeuille",
  "This can take from a minute to an hour. The exchange shows a link to the transaction, with which you can look it up.":
    "Cela peut prendre d'une minute à une heure. La plateforme affiche un lien vers la transaction, avec lequel vous pouvez la consulter.",
  "Send the rest to the same address": "Envoyez le reste à la même adresse",
  "Compare the address and the network once more. With a large amount, you can also do it in two or three parts.":
    "Comparez encore une fois l'adresse et le réseau. Pour un gros montant, vous pouvez aussi le faire en deux ou trois fois.",
  "Download your list of purchases from the exchange":
    "Téléchargez la liste de vos achats sur la plateforme",
  "You need it for your taxes, also years later, and an exchange can close. Moving coins to your own wallet isn't a sale in most countries.":
    "Vous en avez besoin pour vos impôts, même des années plus tard, et une plateforme peut fermer. Dans la plupart des pays, déplacer des cryptos vers son propre portefeuille n'est pas une vente.",
  "The Bitcoin network. Its addresses start with bc1, 1 or 3.":
    "Le réseau Bitcoin. Ses adresses commencent par bc1, 1 ou 3.",
  "Ethereum, also called ERC-20. Base and Arbitrum cost less, if your wallet shows them.":
    "Ethereum, aussi appelé ERC-20. Base et Arbitrum coûtent moins, si votre portefeuille les affiche.",
  "The Solana network.": "Le réseau Solana.",
  "They are on many networks. Pick one that your wallet shows, and keep a little of that network's own coin there to pay for fees later.":
    "Ils sont sur beaucoup de réseaux. Choisissez-en un que votre portefeuille affiche, et gardez-y un peu de la crypto de ce réseau pour payer des frais plus tard.",
  "You will probably have them": "Vous les aurez sans doute",
  "Perhaps, with someone's help": "Peut-être, avec l'aide de quelqu'un",
  "Most likely they are gone": "Elles sont très probablement perdues",
  "I sent them, and nothing has arrived": "Je les ai envoyées, et rien n'est arrivé",
  "They may still be on their way, or your wallet just doesn't show them.":
    "Elles sont peut-être encore en route, ou votre portefeuille ne les affiche pas.",
  "Look the transaction up. While it waits, there is nothing to do but be patient. Don't send it again.":
    "Consultez la transaction. Tant qu'elle attend, il n'y a qu'à patienter. Ne l'envoyez pas de nouveau.",
  "If it failed, the coins never left. You only lost the fee.":
    "Si elle a échoué, les cryptos ne sont jamais parties. Vous n'avez perdu que les frais.",
  "If it is done and the address is right, the coins are there. Choose the right network in your wallet, or add the coin to the list it shows.":
    "Si elle est faite et que l'adresse est juste, les cryptos y sont. Choisissez le bon réseau dans votre portefeuille, ou ajoutez la crypto à la liste affichée.",
  "To my own wallet, but on another network":
    "Vers mon propre portefeuille, mais sur un autre réseau",
  "Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche all use the same address, and your wallet has the key for each of them.":
    "Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain et Avalanche utilisent tous la même adresse, et votre portefeuille a la clé pour chacun.",
  "Open the network the coins were sent on in your wallet, or add it. They should show up.":
    "Ouvrez dans votre portefeuille le réseau sur lequel les cryptos ont été envoyées, ou ajoutez-le. Elles devraient apparaître.",
  "To move them on, you need a little of that network's own coin for the fee.":
    "Pour les déplacer, il vous faut un peu de la crypto de ce réseau pour les frais.",
  "If your wallet doesn't know that network, use another wallet of a well-known maker that does. Only ever type your recovery phrase into such a wallet itself, never on a website.":
    "Si votre portefeuille ne connaît pas ce réseau, prenez-en un autre d'un fabricant connu qui le connaît. Ne tapez votre phrase de récupération que dans le portefeuille lui-même, jamais sur un site.",
  "To an exchange, on a network it doesn't use for that coin":
    "Vers une plateforme, sur un réseau qu'elle n'utilise pas pour cette crypto",
  "Only the exchange has the key to that address. Some can get coins back, often for a fee, and others can't or won't.":
    "Seule la plateforme a la clé de cette adresse. Certaines peuvent récupérer des cryptos, souvent contre des frais, et d'autres ne peuvent ou ne veulent pas.",
  "Look for “deposit recovery” in the exchange's help, or write to its support from inside your account.":
    "Cherchez « deposit recovery » (récupérer un dépôt) dans l'aide de la plateforme, ou écrivez à son assistance depuis votre compte.",
  "Have the link to the transaction, the coin, the amount and the network ready.":
    "Préparez le lien vers la transaction, la crypto, la quantité et le réseau.",
  "Be patient. It can take weeks, and they may say no for a small amount or a rare coin.":
    "Soyez patient. Cela peut prendre des semaines, et ils refusent parfois pour un petit montant ou une crypto rare.",
  "To an exchange, without the memo or tag": "Vers une plateforme, sans le mémo ou le tag",
  "Coins such as XRP and XLM need that number so that the exchange knows whose they are. Without it, they are at the exchange, but not in your account.":
    "Des cryptos comme XRP et XLM ont besoin de ce numéro pour que la plateforme sache à qui elles sont. Sans lui, elles sont sur la plateforme, mais pas dans votre compte.",
  "Look for “missing memo” or “missing tag” in the exchange's help. Many have a form for it.":
    "Cherchez « missing memo » (mémo manquant) ou « missing tag » (tag manquant) dans l'aide de la plateforme. Beaucoup ont un formulaire pour cela.",
  "Have the link to the transaction ready, and proof that the coins came from you.":
    "Préparez le lien vers la transaction, et une preuve que les cryptos venaient de vous.",
  "To an address of someone else, or one with a mistake in it":
    "Vers l'adresse de quelqu'un d'autre, ou une adresse avec une erreur",
  "Nobody can undo it, no bank and no company. Only whoever has the key to that address could send them back.":
    "Personne ne peut l'annuler, ni une banque ni une entreprise. Seul qui a la clé de cette adresse pourrait les renvoyer.",
  "If you know whose address it is, ask them. They can simply send the coins back.":
    "Si vous savez à qui est l'adresse, demandez-lui. Cette personne peut simplement renvoyer les cryptos.",
  "If it belongs to an exchange, write to its support. They may be able to ask their customer.":
    "Si elle est à une plateforme, écrivez à son assistance. Elle pourra peut-être interroger son client.",
  "If nobody has the key, the coins stay there forever.":
    "Si personne n'a la clé, les cryptos y restent pour toujours.",
  "To the contract address of a coin": "Vers l'adresse du contrat d'une crypto",
  "That is the program behind the coin, and not a wallet. Most of these have no way to send anything back.":
    "C'est le programme derrière la crypto, et non un portefeuille. La plupart n'ont aucun moyen de renvoyer quoi que ce soit.",
  "Write to the makers of the coin through their own website. A few can free coins that got stuck.":
    "Écrivez aux créateurs de la crypto par leur propre site. Quelques-uns peuvent libérer des cryptos bloquées.",
  "Don't answer anyone who writes to you first about it.":
    "Ne répondez à personne qui vous écrit en premier à ce sujet.",
  "To someone who tricked me": "Vers quelqu'un qui m'a trompé",
  "Then this isn't a mistake but a crime, and the first hour counts.":
    "Alors ce n'est pas une erreur mais un délit, et la première heure compte.",
  "Don't send anything more, also not to get the first amount back.":
    "N'envoyez plus rien, même pour récupérer le premier montant.",
  "Tell the exchange you sent from right away. If the coins are still there, it can stop them.":
    "Prévenez tout de suite la plateforme d'où vous avez envoyé. Si les cryptos y sont encore, elle peut les arrêter.",
  "Someone has my recovery phrase or secret key":
    "Quelqu'un a ma phrase de récupération ou ma clé secrète",
  "Make a new wallet with a new phrase, on another device if you can, and send everything that is left there now. The most valuable coins go first.":
    "Créez un nouveau portefeuille avec une nouvelle phrase, sur un autre appareil si possible, et envoyez-y maintenant tout ce qui reste. Les cryptos les plus précieuses d'abord.",
  "Never use the old wallet again. A new password doesn't help, as the phrase opens it anywhere.":
    "N'utilisez plus jamais l'ancien portefeuille. Un nouveau mot de passe ne sert à rien, car la phrase l'ouvre partout.",
  "I connected my wallet to a website, or approved something there":
    "J'ai connecté mon portefeuille à un site, ou j'y ai approuvé quelque chose",
  "Take back what you allowed. Otherwise they can take coins from your wallet later on, too.":
    "Retirez ce que vous avez autorisé. Sinon, ils peuvent encore prendre des cryptos dans votre portefeuille plus tard.",
  "Move what is left to another wallet if you aren't sure what you signed.":
    "Déplacez ce qui reste vers un autre portefeuille si vous n'êtes pas sûr de ce que vous avez signé.",
  "They have a password or code of mine, or could see my screen":
    "Ils ont un mot de passe ou un code à moi, ou ont pu voir mon écran",
  "Turn off the internet on that device, and remove the program they had you install.":
    "Coupez internet sur cet appareil, et supprimez le programme qu'ils vous ont fait installer.",
  "From another device, change the password of your email first, then of your exchange and your bank. Sign out everywhere, and turn on two-step login.":
    "Depuis un autre appareil, changez d'abord le mot de passe de votre e-mail, puis ceux de votre plateforme et de votre banque. Déconnectez-vous partout, et activez la connexion en deux étapes.",
  "Call your exchange and your bank, and ask them to lock your account for now.":
    "Appelez votre plateforme et votre banque, et demandez-leur de bloquer votre compte pour l'instant.",
  "I paid from my bank account or with a card": "J'ai payé depuis mon compte bancaire ou par carte",
  "Call your bank now, at the number on your card. A payment can sometimes still be stopped or called back, but only for a short time.":
    "Appelez votre banque maintenant, au numéro inscrit sur votre carte. On peut parfois encore arrêter ou rappeler un paiement, mais seulement pendant peu de temps.",
  "Say clearly that it was fraud, and ask for the number of your case.":
    "Dites clairement que c'était une fraude, et demandez le numéro de votre dossier.",
  "I sent them crypto": "Je leur ai envoyé des cryptos",
  "Write to the exchange or wallet you sent it from, with the link to the transaction. Nobody can undo it, but some exchanges warn others.":
    "Écrivez à la plateforme ou au portefeuille d'où vous l'avez envoyé, avec le lien vers la transaction. Personne ne peut l'annuler, mais certaines plateformes en préviennent d'autres.",
  "Look at where the coins went. If that address belongs to an exchange, tell it as well. It can freeze coins that are still there, usually when the police ask.":
    "Regardez où sont allées les cryptos. Si cette adresse est à une plateforme, prévenez-la aussi. Elle peut geler des cryptos qui y sont encore, en général à la demande de la police.",
  "Stop talking to them, and don't pay anything more. A fee or tax to get your money back is part of the scam.":
    "Cessez de leur parler, et ne payez plus rien. Des frais ou une taxe pour récupérer votre argent font partie de l'arnaque.",
  "Keep everything before it disappears: messages, names, phone numbers, websites, addresses, amounts and links to the transactions. Take pictures of the screen.":
    "Gardez tout avant que cela ne disparaisse : messages, noms, numéros de téléphone, sites, adresses, montants et liens vers les transactions. Faites des captures d'écran.",
  "Report it, also if the amount is small. Reports are put together, and that is how such groups are found.":
    "Signalez-le, même si le montant est petit. Les signalements sont regroupés, et c'est ainsi qu'on trouve ces groupes.",
  "Don't believe anyone who offers to get your coins back for a fee, also when they say they are from the police. This is the second scam.":
    "Ne croyez personne qui propose de récupérer vos cryptos contre des frais, même en se disant de la police. C'est la deuxième arnaque.",
  Argentina: "Argentine",
  "The public prosecutors for crimes on the internet": "Le parquet chargé des délits sur internet",
  "Goes to the police, and helps by phone day and night":
    "Transmis à la police, avec une aide par téléphone jour et nuit",
  "A police report online, for twelve states. The others have a page of their own, or go to a police station.":
    "Une plainte en ligne, pour douze États. Les autres ont leur propre page, ou il faut aller au commissariat.",
  "The Canadian Anti-Fraud Centre and the federal police. Tell your local police too.":
    "Le Centre antifraude du Canada et la police fédérale. Prévenez aussi votre police locale.",
  Colombia: "Colombie",
  "A report to the police and the public prosecutors online":
    "Une plainte en ligne à la police et au parquet",
  "A report to the police online, for scams on the internet":
    "Une plainte en ligne à la police, pour les arnaques sur internet",
  "Free advice by phone, Monday to Friday": "Conseils gratuits par téléphone, du lundi au vendredi",
  "A report to the police of your state online": "Une plainte en ligne à la police de votre Land",
  Mexico: "Mexique",
  "Tells you by phone how and where to report it":
    "Vous dit par téléphone comment et où le signaler",
  "A report to the criminal police online, with your citizen card":
    "Une plainte en ligne à la police judiciaire, avec votre carte de citoyen",
  "A report to the police, which you can start online":
    "Une plainte à la police, que vous pouvez commencer en ligne",
  "Free advice by phone, every day from 8 AM to 11 PM":
    "Conseils gratuits par téléphone, tous les jours de 8 h à 23 h",
  "The police for England, Wales and Northern Ireland. It replaced Action Fraud.":
    "La police pour l'Angleterre, le pays de Galles et l'Irlande du Nord. Il a remplacé Action Fraud.",
  "If you live in Scotland": "Si vous vivez en Écosse",
  "The FBI's office for crimes on the internet. It never calls you, and never asks for money.":
    "Le bureau du FBI pour les délits sur internet. Il ne vous appelle jamais, et ne demande jamais d'argent.",
  "The government's office for consumers": "Le bureau du gouvernement pour les consommateurs",
  "Links to where each country takes reports":
    "Des liens vers l'endroit où chaque pays reçoit les plaintes",
  "{0} more questions, and the answer appears here.":
    "Encore {0} questions, et la réponse apparaît ici.",
  "a coin without a name": "une crypto sans nom",
  "a collectible without a name": "un objet de collection sans nom",
  "an address of the first kind": "une adresse du tout premier type",
  "less than a cent": "moins d'un centime",
  "not on our list of checked coins": "absente de notre liste de cryptos vérifiées",
  "Could I sell all of it?": "Pourrais-je tout vendre ?",
  "How much you have, next to how much is traded in a day.":
    "Ce que vous avez, comparé à ce qui s'échange en un jour.",
  "Is this coin still alive?": "Cette crypto est-elle encore vivante ?",
  "Signs that a coin was given up by its makers and buyers.":
    "Les signes qu'une crypto a été abandonnée par ses créateurs et ses acheteurs.",
  "What is my wallet asking me?": "Que me demande mon portefeuille ?",
  "What Connect, Sign and Approve mean, and when to say no.":
    "Ce que veulent dire Connecter, Signer et Approuver, et quand dire non.",
  "Is this free coin real?": "Cette crypto gratuite est-elle vraie ?",
  "Gifts, prizes and coins that show up on their own.":
    "Cadeaux, prix et cryptos qui apparaissent toutes seules.",
  "Would my backup work?": "Ma sauvegarde fonctionnerait-elle ?",
  "Test your recovery phrase before you need it.":
    "Testez votre phrase de récupération avant d'en avoir besoin.",
  "This alone can't move your coins": "À lui seul, cela ne peut pas déplacer vos cryptos",
  "Read it closely, as this can cost you coins":
    "Lisez-le bien, car cela peut vous coûter des cryptos",
  "Never do this": "Ne faites jamais cela",
  "Connect this website, or: Connect account": "Connecter ce site, ou : Connecter le compte",
  "The website gets to see your address, and with it everything you have there.":
    "Le site voit votre adresse et, avec elle, tout ce que vous y avez.",
  "You opened the website yourself, and want to use it with your wallet.":
    "Vous avez ouvert le site vous-même et voulez l'utiliser avec votre portefeuille.",
  "You came through an ad, a message or a link from a stranger. What follows after connecting is often the trap.":
    "Vous êtes arrivé par une publicité, un message ou le lien d'un inconnu. Le piège est souvent ce qui vient après la connexion.",
  "Sign this message, with a text I can read": "Signer ce message, avec un texte que je peux lire",
  "You prove that the address is yours, as with a signature. Websites use it to sign you in.":
    "Vous prouvez que l'adresse est à vous, comme avec une signature. Les sites s'en servent pour vous connecter.",
  "The text says that it is for signing in, and names the website you are on.":
    "Le texte dit que c'est pour se connecter, et nomme le site où vous êtes.",
  "It names another website, or talks about coins, amounts, a permit or an order.":
    "Il nomme un autre site, ou parle de cryptos, de montants, d'une autorisation ou d'un ordre.",
  "Sign something with the words Permit, Spender, Order or Value":
    "Signer quelque chose avec les mots Permit, Spender, Order ou Value",
  "It looks like signing in, costs no fee, and still allows someone to take coins of yours, now or later.":
    "Cela ressemble à une connexion, ne coûte aucuns frais, et permet pourtant à quelqu'un de prendre de vos cryptos, maintenant ou plus tard.",
  "You are just swapping or selling something there yourself, and the coin and the amount are right.":
    "Vous êtes en train d'y échanger ou d'y vendre quelque chose vous-même, et la crypto et le montant sont justes.",
  "You only wanted to sign in or collect something. Then it is a trap.":
    "Vous vouliez seulement vous connecter ou récupérer quelque chose. Alors c'est un piège.",
  "Approve, Spending cap or Permission to use my coins":
    "Approuver, plafond de dépenses ou autorisation d'utiliser mes cryptos",
  "The app may take that coin out of your wallet up to the amount shown, also later, until you take it back.":
    "L'application peut prendre cette crypto dans votre portefeuille jusqu'au montant affiché, plus tard aussi, jusqu'à ce que vous retiriez l'autorisation.",
  "You know the app and need it for a swap. Change the amount to what you use now, instead of unlimited.":
    "Vous connaissez l'application et en avez besoin pour un échange. Mettez le montant que vous utilisez maintenant, au lieu d'illimité.",
  "You don't know the app, or it is about all of your collectibles.":
    "Vous ne connaissez pas l'application, ou il s'agit de tous vos objets de collection.",
  "Confirm a transaction": "Confirmer une transaction",
  "Something leaves your wallet, and nobody can undo it. Most wallets show what goes out and what comes in.":
    "Quelque chose quitte votre portefeuille, et personne ne peut l'annuler. La plupart des portefeuilles montrent ce qui sort et ce qui entre.",
  "Only what you expect goes out, and the address is right.":
    "Il ne sort que ce que vous attendez, et l'adresse est la bonne.",
  "More goes out than comes in, or it was only supposed to be a check, an update or a gift.":
    "Il sort plus qu'il n'entre, ou ce ne devait être qu'une vérification, une mise à jour ou un cadeau.",
  "Add or switch to another network": "Ajouter un autre réseau ou y passer",
  "Your wallet looks at another network. Your coins stay where they are.":
    "Votre portefeuille regarde un autre réseau. Vos cryptos restent où elles sont.",
  "It is a well-known network, such as Base, Arbitrum or Polygon, and you want to use it.":
    "C'est un réseau connu, comme Base, Arbitrum ou Polygon, et vous voulez l'utiliser.",
  "You never heard of the network. A made-up one can show you coins that don't exist.":
    "Vous n'avez jamais entendu parler du réseau. Un réseau inventé peut vous montrer des cryptos qui n'existent pas.",
  "Add a coin to my list": "Ajouter une crypto à ma liste",
  "Your wallet shows that coin from now on. You don't get any by it.":
    "Votre portefeuille affiche désormais cette crypto. Vous n'en recevez pas pour autant.",
  "You own the coin, and took it from the website of its makers.":
    "Vous possédez cette crypto, et l'avez prise sur le site de ses créateurs.",
  "Someone tells you that it is worth a lot. Anyone can make a coin with any name.":
    "Quelqu'un vous dit qu'elle vaut cher. N'importe qui peut créer une crypto avec n'importe quel nom.",
  "Sign something that is only numbers and letters":
    "Signer quelque chose qui n'est que chiffres et lettres",
  "Nobody can see from it what you agree to. It can be anything, also giving away all you have.":
    "Personne ne peut y voir ce que vous acceptez. Cela peut être n'importe quoi, même donner tout ce que vous avez.",
  "Hardly ever. If you have to, use a wallet with little in it.":
    "Presque jamais. S'il le faut, utilisez un portefeuille qui contient peu.",
  "Nearly always. A good app shows you in words what you sign.":
    "Presque toujours. Une bonne application vous montre en toutes lettres ce que vous signez.",
  "Type in my recovery phrase or secret key": "Taper ma phrase de récupération ou ma clé secrète",
  "Whoever has these words has your coins. A wallet only asks for them when you set it up on a new device.":
    "Qui a ces mots a vos cryptos. Un portefeuille ne les demande que lorsque vous l'installez sur un nouvel appareil.",
  "Any website, form, chat or person that asks. Also when it looks like your wallet, says that it has to be checked, or wants to help you.":
    "Tout site, formulaire, chat ou personne qui les demande. Même si cela ressemble à votre portefeuille, dit qu'il faut le vérifier ou veut vous aider.",
  "This can be real": "Cela peut être vrai",
  "Most likely bait": "Très probablement un appât",
  "This is a scam": "C'est une arnaque",
  "Coins or pictures I never bought showed up in my wallet":
    "Des cryptos ou des images que je n'ai jamais achetées sont apparues dans mon portefeuille",
  "Anyone can send anything to your address. Having them there is harmless. Trying to sell or collect them is what costs people their coins.":
    "N'importe qui peut envoyer n'importe quoi à votre adresse. Les avoir là est sans danger. C'est en essayant de les vendre ou de les récupérer que les gens perdent leurs cryptos.",
  "Leave them alone, and hide them in your wallet if it can do that.":
    "N'y touchez pas, et masquez-les dans votre portefeuille s'il le permet.",
  "Never open a website that is named in the coin or in the picture.":
    "N'ouvrez jamais un site indiqué dans le nom de la crypto ou dans l'image.",
  "Don't trust the value your wallet shows. The makers can make up a price, and stop everyone else from selling.":
    "Ne vous fiez pas à la valeur que votre portefeuille affiche. Les créateurs peuvent inventer un prix et empêcher tous les autres de vendre.",
  "A website says I can claim free coins":
    "Un site dit que je peux récupérer des cryptos gratuites",
  "Real projects do give coins to people who used them early, but there are far more copies of such websites than real ones.":
    "De vrais projets donnent des cryptos à leurs premiers utilisateurs, mais il y a bien plus de copies de ces sites que de vrais.",
  "Go to the project's own website by typing its address, and look for the news there. If it isn't there, it isn't real.":
    "Allez sur le site du projet en tapant son adresse, et cherchez-y la nouvelle. Si elle n'y est pas, ce n'est pas vrai.",
  "Collecting should only cost the usual network fee. Nobody needs a permission to take your coins to give you some.":
    "Les récupérer ne devrait coûter que les frais de réseau habituels. Personne n'a besoin de l'autorisation de prendre vos cryptos pour vous en donner.",
  "If you still want to, use a new wallet with nothing else in it.":
    "Si vous y tenez, utilisez un nouveau portefeuille qui ne contient rien d'autre.",
  "I have to send coins first, and get back more":
    "Je dois d'abord envoyer des cryptos, et j'en reçois plus en retour",
  "Nobody gives away money like this, also no famous person or company. What you send is gone.":
    "Personne ne donne de l'argent ainsi, pas même une personne ou une entreprise célèbre. Ce que vous envoyez est perdu.",
  "Don't send anything. The comments and payments of others below it are made up as well.":
    "N'envoyez rien. Les commentaires et les paiements des autres affichés en dessous sont inventés aussi.",
  "Videos and voices of famous people are easy to fake, and accounts get stolen.":
    "Les vidéos et les voix de célébrités sont faciles à imiter, et des comptes sont volés.",
  "I need to type in my recovery phrase to collect it":
    "Je dois taper ma phrase de récupération pour les récupérer",
  "Those words are only for opening your own wallet. With them, they take everything.":
    "Ces mots ne servent qu'à ouvrir votre propre portefeuille. Avec eux, ils prennent tout.",
  "Close the page. If you already typed them in, move your coins to a new wallet right now.":
    "Fermez la page. Si vous les avez déjà tapés, déplacez tout de suite vos cryptos vers un nouveau portefeuille.",
  "Someone wrote to me that I won or was chosen":
    "Quelqu'un m'a écrit que j'ai gagné ou été choisi",
  "You can't win something you never took part in. Real projects don't write to people first.":
    "On ne gagne pas à un jeu auquel on n'a pas participé. Les vrais projets n'écrivent pas aux gens en premier.",
  "Don't answer, and don't click on the link. Block the sender.":
    "Ne répondez pas et ne cliquez pas sur le lien. Bloquez l'expéditeur.",
  "A person who offers to help you collect it belongs to the scam.":
    "La personne qui propose de vous aider à le récupérer fait partie de l'arnaque.",
  "My exchange gives me some for signing up or learning":
    "Ma plateforme m'en donne pour m'inscrire ou apprendre",
  "Well-known exchanges do this. It is advertising, and usually worth a few dollars.":
    "Des plateformes connues le font. C'est de la publicité, et cela vaut en général quelques dollars.",
  "Look it up in the exchange's own app, and not through a link in a message.":
    "Cherchez-le dans l'application de la plateforme elle-même, et non par le lien d'un message.",
  "Read what you have to do for it, such as trading a lot or leaving money there for months.":
    "Lisez ce qu'il faut faire pour cela, comme beaucoup négocier ou y laisser de l'argent pendant des mois.",
  "In many countries, such coins count as income for your taxes.":
    "Dans beaucoup de pays, ces cryptos comptent comme un revenu pour vos impôts.",
  "A project I used a lot gives coins to its users":
    "Un projet que j'ai beaucoup utilisé donne des cryptos à ses utilisateurs",
  "This is called an airdrop, and some were worth a lot. Scammers know the date as well as you do.":
    "Cela s'appelle un airdrop, et certains ont valu cher. Les escrocs connaissent la date aussi bien que vous.",
  "Only use the link on the project's own website. Copies appear within hours, also as ads in search results.":
    "N'utilisez que le lien du site du projet lui-même. Des copies apparaissent en quelques heures, aussi comme publicités dans les résultats de recherche.",
  "Read what your wallet asks before you confirm. To collect, you never have to allow anyone to take your coins.":
    "Lisez ce que demande votre portefeuille avant de confirmer. Pour les récupérer, vous n'avez jamais à autoriser quelqu'un à prendre vos cryptos.",
  "Afterwards, look at which apps can still move your coins.":
    "Ensuite, regardez quelles applications peuvent encore déplacer vos cryptos.",
  "A Ledger": "Un Ledger",
  "On your computer or phone, open Ledger Wallet, go to My Ledger and install the app “Recovery Check” on the device.":
    "Sur votre ordinateur ou téléphone, ouvrez Ledger Wallet, allez dans My Ledger et installez l'application « Recovery Check » sur l'appareil.",
  "Open that app on the device itself, and enter your words there with its own buttons or screen.":
    "Ouvrez cette application sur l'appareil lui-même, et entrez-y vos mots avec ses propres boutons ou son écran.",
  "It should say that the phrase is correct. Then you can remove the app again.":
    "Elle doit dire que la phrase est correcte. Vous pouvez ensuite supprimer l'application.",
  "A Trezor": "Un Trezor",
  "Open Trezor Suite, go to the settings of your device, and choose “Check backup”.":
    "Ouvrez Trezor Suite, allez dans les réglages de votre appareil et choisissez « Check backup ».",
  "Follow what the device shows. On newer ones you enter the words on the device itself. The Model One asks for them on the computer in a mixed-up order, so use only the real Trezor Suite.":
    "Suivez ce que montre l'appareil. Sur les plus récents, vous entrez les mots sur l'appareil lui-même. Le Model One les demande sur l'ordinateur dans le désordre, alors n'utilisez que le vrai Trezor Suite.",
  "The device tells you whether they match. Nothing on it is changed.":
    "L'appareil vous dit s'ils correspondent. Rien n'y est modifié.",
  "A BitBox": "Une BitBox",
  "With a memory card: put it into the BitBox, open the BitBoxApp, go to Manage device and Manage backups, and choose “Check backup”.":
    "Avec une carte mémoire : insérez-la dans la BitBox, ouvrez la BitBoxApp, allez dans Manage device puis Manage backups, et choisissez « Check backup ».",
  "With words on paper: choose “Show recovery words” there, and compare every word on the device with your paper. Do it alone, away from cameras.":
    "Avec des mots sur papier : choisissez-y « Show recovery words », et comparez chaque mot de l'appareil avec votre papier. Faites-le seul, loin des caméras.",
  "An app on my phone or computer, such as MetaMask or Phantom":
    "Une application sur mon téléphone ou ordinateur, comme MetaMask ou Phantom",
  "Best is to test it while there is little in the wallet. Write down the first and last six characters of your address.":
    "Le mieux est de tester tant qu'il y a peu dans le portefeuille. Notez les six premiers et les six derniers caractères de votre adresse.",
  "Take a second phone or computer of your own that you trust. Install the same app from the link on the maker's website.":
    "Prenez un second téléphone ou ordinateur à vous, en qui vous avez confiance. Installez la même application par le lien du site de son éditeur.",
  "Choose there to use an existing wallet, and type the words from your paper, not from the first device.":
    "Choisissez-y d'utiliser un portefeuille existant, et tapez les mots de votre papier, pas ceux du premier appareil.",
  "If the same address shows up, your backup works. Then remove the wallet from the second device again.":
    "Si la même adresse apparaît, votre sauvegarde fonctionne. Supprimez ensuite le portefeuille du second appareil.",
  "Without a second device, compare the paper with the words the app shows in its settings, letter by letter. Don't remove the wallet to try it out.":
    "Sans second appareil, comparez le papier avec les mots que l'application affiche dans ses réglages, lettre par lettre. Ne supprimez pas le portefeuille pour essayer.",
  "Cards or an app without words, such as Tangem or Zengo":
    "Des cartes ou une application sans mots, comme Tangem ou Zengo",
  "With cards: hold each of them to your phone, one after the other. Every one should open the same wallet.":
    "Avec des cartes : approchez chacune de votre téléphone, l'une après l'autre. Toutes doivent ouvrir le même portefeuille.",
  "Keep them in different places, so that a fire or a thief can't take all of them.":
    "Gardez-les à des endroits différents, pour qu'un incendie ou un voleur ne les emporte pas toutes.",
  "With an app: look in its settings whether each part of the backup is set up, and whether you still get into the email it uses.":
    "Avec une application : regardez dans ses réglages si chaque partie de la sauvegarde est en place, et si vous accédez encore à l'e-mail qu'elle utilise.",
  "I have my coins at an exchange": "J'ai mes cryptos sur une plateforme",
  "There are no words for that. What you need is your password and the second step of the login.":
    "Il n'y a pas de mots pour cela. Il vous faut votre mot de passe et la deuxième étape de la connexion.",
  "Look for the backup codes for the second step in the security settings, and keep them on paper. Without them, a lost phone can lock you out for weeks.":
    "Cherchez les codes de secours de la deuxième étape dans les réglages de sécurité, et gardez-les sur papier. Sans eux, un téléphone perdu peut vous bloquer pendant des semaines.",
  "Make sure that you still get into the email address the account belongs to.":
    "Assurez-vous d'accéder encore à l'adresse e-mail à laquelle le compte est lié.",
  "Never type the words into a website, a form or a chat. There is no website that can check them for you.":
    "Ne tapez jamais les mots sur un site, dans un formulaire ou un chat. Aucun site ne peut les vérifier pour vous.",
  "No photo, no scan, no printer and no cloud. Only paper or metal.":
    "Pas de photo, pas de scan, pas d'imprimante et pas de cloud. Seulement du papier ou du métal.",
  "If one word is missing or can't be read, make a new wallet while the old one still works, and send everything there.":
    "S'il manque un mot ou s'il est illisible, créez un nouveau portefeuille tant que l'ancien fonctionne encore, et envoyez-y tout.",
  "Keep a second copy in another place, and test again once a year, or after moving house.":
    "Gardez une seconde copie ailleurs, et refaites le test une fois par an, ou après un déménagement.",
  "With an extra password on top of the words, write that down as well, but keep it somewhere else. Without it, the words open another, empty wallet.":
    "Si vous avez un mot de passe en plus des mots, notez-le aussi, mais gardez-le ailleurs. Sans lui, les mots ouvrent un autre portefeuille, vide.",
  "Fine when": "C'est bon si",
  "Say no when": "Dites non si",
  "Read what a message means before you confirm it":
    "Lisez ce que veut dire un message avant de le confirmer",
  "What does it say?": "Que dit-il ?",
  "If you aren't sure, say no. Nothing is lost by it, and you can always do it again later. A website that hurries you is a reason to leave.":
    "En cas de doute, dites non. Vous n'y perdez rien, et vous pourrez toujours le refaire plus tard. Un site qui vous presse est une raison de partir.",
  "What does this wallet message mean?": "Que veut dire ce message du portefeuille ?",
  "Connect, Sign, Approve or Permit: pick what your crypto wallet shows, and read what it means, when to say yes and when to say no.":
    "Connecter, Signer, Approuver ou Permit : choisissez ce que montre votre portefeuille crypto, et lisez ce que cela veut dire, quand dire oui et quand dire non.",
  "Gifts, prizes and coins that show up on their own":
    "Cadeaux, prix et cryptos qui apparaissent toutes seules",
  "How did it come to you?": "Comment est-elle arrivée jusqu'à vous ?",
  "Three things are never part of a real gift: sending coins first, typing in your recovery phrase, and having to hurry.":
    "Trois choses ne font jamais partie d'un vrai cadeau : envoyer d'abord des cryptos, taper votre phrase de récupération et devoir vous dépêcher.",
  "Are these free crypto coins real?": "Ces cryptos gratuites sont-elles vraies ?",
  "Coins that showed up in your wallet, a website to claim some, or a prize: see whether it can be real, and what to do.":
    "Des cryptos apparues dans votre portefeuille, un site pour en récupérer ou un prix : voyez si cela peut être vrai, et que faire.",
  "Yes, easily": "Oui, facilement",
  "So much of it is traded that nobody would notice.":
    "Il s'en échange tellement que personne ne le remarquerait.",
  "Yes, but better in a few parts": "Oui, mais plutôt en plusieurs fois",
  "All at once, you would likely get a little less than the price shown.":
    "D'un seul coup, vous obtiendriez sans doute un peu moins que le prix affiché.",
  "Only slowly": "Seulement petit à petit",
  "All at once, you would push the price down, and get clearly less than it says.":
    "D'un seul coup, vous feriez baisser le prix, et obtiendriez nettement moins que ce qu'il dit.",
  Hardly: "Difficilement",
  "There may not be enough buyers. What your coins are worth on paper isn't what you would get.":
    "Il n'y a peut-être pas assez d'acheteurs. Ce que vos cryptos valent sur le papier n'est pas ce que vous obtiendriez.",
  "Nobody knows": "Personne ne le sait",
  "The price of this coin or how much of it is traded isn't known, which is a warning sign by itself.":
    "On ne connaît pas le prix de cette crypto ou combien il s'en échange, ce qui est déjà un signe d'alerte.",
  "Yours are worth": "Les vôtres valent",
  "Traded in a day": "Échangé en un jour",
  "Yours are that much of it": "Les vôtres en sont cette part",
  "To sell without being noticed": "Pour vendre sans être remarqué",
  "More than 10 years": "Plus de 10 ans",
  "Small coins can be hard to sell, whatever the price says":
    "Les petites cryptos peuvent être difficiles à vendre, quoi que dise le prix",
  "Your question": "Votre question",
  "How many you have": "Combien vous en avez",
  "Enter how many you have, and the answer appears here.":
    "Entrez combien vous en avez, et la réponse apparaît ici.",
  "This is a rule of thumb: selling up to 1% of what is traded in a day usually doesn't move the price.":
    "C'est une règle approximative : vendre jusqu'à 1% de ce qui s'échange en un jour ne fait en général pas bouger le prix.",
  "Some exchanges report more trading than there is, so for small coins it can be harder than it looks.":
    "Certaines plateformes déclarent plus d'échanges qu'il n'y en a, donc pour les petites cryptos cela peut être plus difficile qu'il n'y paraît.",
  "It counts all exchanges together. On yours alone there may be far fewer buyers, so try a small part first.":
    "Cela compte toutes les plateformes ensemble. Sur la vôtre seule, il peut y avoir bien moins d'acheteurs, alors essayez d'abord avec une petite partie.",
  "On bad days, everyone wants to sell at once, and buyers disappear just when you need them.":
    "Les mauvais jours, tout le monde veut vendre en même temps, et les acheteurs disparaissent juste quand vous en avez besoin.",
  "Could I sell all of my coins?": "Pourrais-je vendre toutes mes cryptos ?",
  "Compare how much you have of a coin with how much of it is traded in a day. Small coins can be hard to sell without the price falling.":
    "Comparez ce que vous avez d'une crypto avec ce qui s'en échange en un jour. Les petites cryptos peuvent être difficiles à vendre sans que le prix baisse.",
  "It looks alive": "Elle semble vivante",
  "People trade it, and there is little that speaks against it. That doesn't make it a good buy.":
    "Des gens l'échangent, et peu de choses parlent contre elle. Cela n'en fait pas un bon achat.",
  "There are warning signs": "Il y a des signes d'alerte",
  "One of them alone means little. Together, they are a reason to look closer before you buy more.":
    "Un seul ne veut pas dire grand-chose. Ensemble, ils sont une raison d'y regarder de plus près avant d'en acheter plus.",
  "Almost nobody trades it": "Presque personne ne l'échange",
  "It may have been given up. Even if it hasn't, it will be hard to find someone who buys yours.":
    "Elle a peut-être été abandonnée. Même si ce n'est pas le cas, il sera difficile de trouver quelqu'un qui achète les vôtres.",
  "Too little is known about it": "On en sait trop peu sur elle",
  "Nobody reports how much of it is traded, which is a warning sign by itself.":
    "Personne ne dit combien il s'en échange, ce qui est déjà un signe d'alerte.",
  "{0}% below its record": "{0}% sous son record",
  "The record was {0} on {1}. Many coins that fall by more than 90% never get back there.":
    "Le record était de {0} le {1}. Beaucoup de cryptos qui chutent de plus de 90% n'y reviennent jamais.",
  "{0} traded in a day": "{0} échangés en un jour",
  "There are buyers and sellers.": "Il y a des acheteurs et des vendeurs.",
  "That is very little for all exchanges in the world together.":
    "C'est très peu pour toutes les plateformes du monde réunies.",
  "All of them are worth {0}": "Toutes ensemble valent {0}",
  "With a coin this small, a few people can move the price as they like.":
    "Avec une crypto si petite, quelques personnes peuvent faire bouger le prix à leur guise.",
  "It has a website": "Elle a un site",
  "No website is known": "Aucun site n'est connu",
  "Look there for news from the last few months.": "Cherchez-y des nouvelles des derniers mois.",
  "Its code is public": "Son code est public",
  "No public code is known": "Aucun code public n'est connu",
  "There you can see when someone last worked on it.":
    "Vous pouvez y voir quand quelqu'un y a travaillé pour la dernière fois.",
  "So nobody outside can see whether anyone still works on it.":
    "Personne à l'extérieur ne peut donc voir si quelqu'un y travaille encore.",
  "Look for yourself": "Regardez vous-même",
  "Is there anything new from the last three months? If the last news is from years ago, the people behind it have most likely left.":
    "Y a-t-il du nouveau depuis trois mois ? Si la dernière nouvelle date d'il y a des années, ses créateurs sont très probablement partis.",
  "Signs that a coin was given up by its makers and buyers":
    "Les signes qu'une crypto a été abandonnée par ses créateurs et ses acheteurs",
  "Is this coin dead or alive?": "Cette crypto est-elle morte ou vivante ?",
  "See the signs that a crypto coin was given up: how much is traded, how far it fell from its record, and whether it still has a website and code.":
    "Voyez les signes qu'une crypto a été abandonnée : combien il s'en échange, sa chute depuis son record, et si elle a encore un site et du code.",
  "Test your recovery phrase before you need it":
    "Testez votre phrase de récupération avant d'en avoir besoin",
  "Never type your recovery phrase into a website, also not into this one. Folioheron never asks for it.":
    "Ne tapez jamais votre phrase de récupération sur un site, pas même sur celui-ci. Folioheron ne la demande jamais.",
  "Where are your coins?": "Où sont vos cryptos ?",
  "How to test it": "Comment la tester",
  "How {0} explains it": "Comment {0} l'explique",
  "How to test a crypto wallet backup": "Comment tester la sauvegarde d'un portefeuille crypto",
  "Find out whether your recovery phrase works before you need it, on a Ledger, Trezor, BitBox or a wallet app, without typing it into a website.":
    "Vérifiez que votre phrase de récupération fonctionne avant d'en avoir besoin, sur un Ledger, Trezor, BitBox ou une application, sans la taper sur un site.",
  "Move coins to another network": "Déplacer des cryptos vers un autre réseau",
  "The safe way for each case, and how long it takes.":
    "La façon sûre dans chaque cas, et le temps qu'il faut.",
  "My exchange is dropping my coin": "Ma plateforme retire ma crypto",
  "What to do, and how much time you have.": "Que faire, et combien de temps vous avez.",
  "Is this crypto ATM a good deal?": "Ce distributeur crypto est-il une bonne affaire ?",
  "See what the machine really keeps, before you put in any money.":
    "Voyez ce que la machine garde vraiment, avant d'y mettre de l'argent.",
  "Can I get my staked coins back?": "Puis-je récupérer mes cryptos en staking ?",
  "How long each coin stays locked, and what can go wrong.":
    "Combien de temps chaque crypto reste bloquée, et ce qui peut mal tourner.",
  "Do you still have the old {0}?": "Avez-vous encore l'ancien {0} ?",
  "How to swap it safely": "Comment l'échanger en sécurité",
  "I also have an account at an exchange": "J'ai aussi un compte sur une plateforme",
  "Then this is the easiest way. The exchange does the moving for you.":
    "Alors c'est la façon la plus simple. La plateforme fait le transfert pour vous.",
  "Look in the exchange's app whether it takes the coin on the network you have it on. If that network isn't on its list, stop here.":
    "Regardez dans l'application de la plateforme si elle accepte la crypto sur le réseau où vous l'avez. Si ce réseau n'est pas dans sa liste, arrêtez-vous là.",
  "Send a small part there first, and wait until it shows up.":
    "Envoyez-y d'abord une petite partie, et attendez qu'elle apparaisse.",
  "Then send the rest, and withdraw it on the network you want.":
    "Envoyez ensuite le reste, et retirez-le sur le réseau voulu.",
  "The exchange takes a fee for the withdrawal. It is shown before you confirm.":
    "La plateforme prend des frais pour le retrait. Ils sont affichés avant de confirmer.",
  "From Ethereum to a cheaper network, such as Base or Arbitrum":
    "D'Ethereum vers un réseau moins cher, comme Base ou Arbitrum",
  "Use the network's own bridge. That takes minutes, and costs only the network fee.":
    "Utilisez le pont du réseau lui-même. Cela prend quelques minutes, et ne coûte que les frais de réseau.",
  "Go to the bridge from the website of the network, and never from an ad or a message.":
    "Allez au pont depuis le site du réseau, et jamais depuis une publicité ou un message.",
  "Move a small part first. Your address stays the same there.":
    "Déplacez d'abord une petite partie. Votre adresse y reste la même.",
  "Take some ETH along, as you need it there to pay fees too.":
    "Prenez un peu d'ETH avec vous, car il en faut là-bas aussi pour payer les frais.",
  "Back to Ethereum": "Retour vers Ethereum",
  "The network's own bridge takes about a week, on purpose. It is slow, but safe.":
    "Le pont du réseau lui-même prend environ une semaine, exprès. C'est lent, mais sûr.",
  "Start it at the bridge, and write down when it will be ready.":
    "Commencez sur le pont, et notez quand ce sera prêt.",
  "Come back after the wait to collect the coins. They don't arrive by themselves, and don't get lost if you are late.":
    "Revenez après l'attente pour récupérer les cryptos. Elles n'arrivent pas toutes seules, et ne sont pas perdues si vous êtes en retard.",
  "Keep some ETH on Ethereum, as collecting costs a fee there.":
    "Gardez un peu d'ETH sur Ethereum, car les récupérer y coûte des frais.",
  "In a hurry? An exchange or a fast bridge takes minutes, for a small fee. With a fast bridge you trust another company.":
    "Vous êtes pressé ? Une plateforme ou un pont rapide prend quelques minutes, pour de petits frais. Avec un pont rapide, vous faites confiance à une autre entreprise.",
  "From one cheaper network to another": "D'un réseau moins cher à un autre",
  "There is no official way straight across. You need an exchange or a fast bridge.":
    "Il n'y a pas de chemin officiel direct. Il vous faut une plateforme ou un pont rapide.",
  "With an exchange, send the coins there on the one network, and withdraw them on the other.":
    "Avec une plateforme, envoyez-y les cryptos sur un réseau, et retirez-les sur l'autre.",
  "Many wallets have a fast bridge built in, often called Swap or Bridge. Compare what you put in with what you get out before you confirm.":
    "Beaucoup de portefeuilles ont un pont rapide intégré, souvent appelé Swap ou Bridge. Comparez ce que vous mettez avec ce que vous recevez avant de confirmer.",
  "Only use well-known ones. Bridges have lost billions to thieves, so never leave coins in one.":
    "N'utilisez que les plus connus. Des milliards ont été volés à des ponts, alors n'y laissez jamais de cryptos.",
  "Digital dollars, such as USDC": "Dollars numériques, comme l'USDC",
  "The same dollar can exist in several versions on one network. Only the real one is taken everywhere.":
    "Le même dollar peut exister en plusieurs versions sur un réseau. Seule la vraie est acceptée partout.",
  "Before you move them, look up which version you will get. One with an extra letter, such as USDC.e, was made by a bridge.":
    "Avant de les déplacer, regardez quelle version vous recevrez. Celle qui a une lettre de plus, comme USDC.e, a été créée par un pont.",
  "Exchanges often take only the real one. What you send them in another version can be stuck.":
    "Les plateformes n'acceptent souvent que la vraie. Ce que vous leur envoyez dans une autre version peut rester bloqué.",
  "The safest way is through an exchange, which gives you the real one.":
    "Le plus sûr est de passer par une plateforme, qui vous donne la vraie.",
  "To a network of another kind, such as Solana or Bitcoin":
    "Vers un réseau d'un autre type, comme Solana ou Bitcoin",
  "Take the way through an exchange. Your address there is a different one.":
    "Passez par une plateforme. Votre adresse y est différente.",
  "You need a wallet for the other network first. An Ethereum address doesn't work on Solana or Bitcoin.":
    "Il vous faut d'abord un portefeuille pour l'autre réseau. Une adresse Ethereum ne marche ni sur Solana ni sur Bitcoin.",
  "Sell the coin for the other one at the exchange, and withdraw that to your new address.":
    "Vendez la crypto contre l'autre sur la plateforme, et retirez celle-ci vers votre nouvelle adresse.",
  "Whoever offers you “wrapped” coins gives you a promise, and not the coin itself. It is worth as much as the company behind it.":
    "Qui vous propose des cryptos « wrapped » vous donne une promesse, et non la crypto elle-même. Elle vaut ce que vaut l'entreprise derrière.",
  "In many countries, changing one coin into another counts as a sale for your taxes.":
    "Dans beaucoup de pays, échanger une crypto contre une autre compte comme une vente pour vos impôts.",
  "You have time, but not forever": "Vous avez du temps, mais pas indéfiniment",
  "Do it this week": "Faites-le cette semaine",
  "Do it today": "Faites-le aujourd'hui",
  "It was announced, but I can still trade it": "C'est annoncé, mais je peux encore l'échanger",
  "Your coins are still yours. There are usually two dates: the last day to trade, and a later one to take them out.":
    "Vos cryptos sont toujours à vous. Il y a en général deux dates : le dernier jour pour échanger, et un autre plus tard pour les retirer.",
  "Find both dates in the exchange's own app or website, and write them down.":
    "Cherchez les deux dates dans l'application ou sur le site de la plateforme elle-même, et notez-les.",
  "Decide whether you want to keep the coin. The price often falls after such news, and may not come back.":
    "Décidez si vous voulez garder la crypto. Le prix baisse souvent après une telle nouvelle, et peut ne pas remonter.",
  "To sell, do it before the last day to trade. To keep it, move it to a wallet of your own or another exchange that has it.":
    "Pour vendre, faites-le avant le dernier jour d'échange. Pour la garder, déplacez-la vers un portefeuille à vous ou une autre plateforme qui la propose.",
  "Send a small part first, on a network that both sides take.":
    "Envoyez d'abord une petite partie, sur un réseau accepté des deux côtés.",
  "I can't trade it any more, but I can still take it out":
    "Je ne peux plus l'échanger, mais je peux encore la retirer",
  "Take it out before the second date. After that, it can get difficult or impossible.":
    "Retirez-la avant la seconde date. Après, cela peut devenir difficile ou impossible.",
  "Get a wallet that knows this coin and its network. Not every wallet does.":
    "Prenez un portefeuille qui connaît cette crypto et son réseau. Tous ne les connaissent pas.",
  "Look up which other exchange still trades it, if you want to sell.":
    "Cherchez quelle autre plateforme l'échange encore, si vous voulez vendre.",
  "Send a small part first, wait until it is there, and then send the rest.":
    "Envoyez d'abord une petite partie, attendez qu'elle arrive, puis envoyez le reste.",
  "Download your list of trades, as you need it for your taxes later.":
    "Téléchargez la liste de vos échanges, car il vous la faudra pour vos impôts.",
  "The last day has already passed": "Le dernier jour est déjà passé",
  "It isn't always too late. What happens now is in the rules of the exchange.":
    "Il n'est pas toujours trop tard. La suite est écrite dans les règles de la plateforme.",
  "Look in your account first. Some exchanges sell what is left, and put the money there.":
    "Regardez d'abord dans votre compte. Certaines plateformes vendent ce qui reste, et y mettent l'argent.",
  "Write to the support in the app. Some still send coins out by hand for a while, sometimes for a fee.":
    "Écrivez à l'assistance dans l'application. Certaines envoient encore des cryptos à la main pendant un temps, parfois contre des frais.",
  "Keep the announcement and their answers. If they don't answer, complain to the authority that oversees them.":
    "Gardez l'annonce et leurs réponses. Si elles ne répondent pas, plaignez-vous à l'autorité qui les surveille.",
  "Don't pay anyone who offers to get your coins back.":
    "Ne payez personne qui propose de récupérer vos cryptos.",
  "The whole exchange is closing or leaving my country":
    "Toute la plateforme ferme ou quitte mon pays",
  "Move everything out, and not only the coins they name first.":
    "Retirez tout, et pas seulement les cryptos qu'elle nomme en premier.",
  "Check that it is true, in the app and on their website. Scammers send such messages too.":
    "Vérifiez que c'est vrai, dans l'application et sur son site. Les escrocs envoient aussi de tels messages.",
  "Download all your trades and statements now. Once the account is closed, they may be gone.":
    "Téléchargez maintenant tous vos échanges et relevés. Une fois le compte fermé, ils peuvent avoir disparu.",
  "Take back what is staked or lent out first, as that can take weeks.":
    "Récupérez d'abord ce qui est en staking ou prêté, car cela peut prendre des semaines.",
  "Move the coins to your own wallet or another exchange, and the money to your bank.":
    "Déplacez les cryptos vers votre portefeuille ou une autre plateforme, et l'argent vers votre banque.",
  "Nobody can take anything out any more": "Plus personne ne peut rien retirer",
  "That is a bad sign. The exchange may be out of money, and you may have to ask a court for your share.":
    "C'est mauvais signe. La plateforme n'a peut-être plus d'argent, et vous devrez peut-être réclamer votre part devant un tribunal.",
  "Don't send any more money or coins there, whatever they promise.":
    "N'y envoyez plus d'argent ni de cryptos, quoi qu'on vous promette.",
  "Take pictures of what you have there, and download everything you can.":
    "Prenez des photos de ce que vous y avez, et téléchargez tout ce que vous pouvez.",
  "Look for the official news from the court or the authority in charge, and tell them what you are owed before the last day.":
    "Cherchez les nouvelles officielles du tribunal ou de l'autorité chargée du dossier, et dites-lui ce qu'on vous doit avant le dernier jour.",
  "Beware of messages about getting your money back sooner. After every such case, scammers write to everyone.":
    "Méfiez-vous des messages qui promettent de vous rendre votre argent plus tôt. Après chaque affaire de ce genre, des escrocs écrivent à tout le monde.",
  "An exchange never tells you to send your coins to a “safe” address it gives you. A message that does is from a scammer, also when it comes with the right name and logo.":
    "Une plateforme ne vous dit jamais d'envoyer vos cryptos à une adresse « sûre » qu'elle vous donne. Un tel message vient d'un escroc, même avec le bon nom et le bon logo.",
  "From a few days to several weeks": "De quelques jours à plusieurs semaines",
  "Everyone who wants out waits in one line. At the end of December 2026 it took about four weeks, and it was only a few days in some months before.":
    "Tous ceux qui veulent sortir attendent dans une même file. Fin décembre 2026, il fallait environ quatre semaines, et seulement quelques jours certains mois auparavant.",
  "One to three days": "D'un à trois jours",
  "It ends with the current round of the network. After that, you have to withdraw it in your wallet.":
    "Cela se termine avec le cycle en cours du réseau. Ensuite, vous devez faire le retrait dans votre portefeuille.",
  "No wait at all": "Aucune attente",
  "Your coins never leave your wallet, and you can send them at any time.":
    "Vos cryptos ne quittent jamais votre portefeuille, et vous pouvez les envoyer à tout moment.",
  "About two days": "Environ deux jours",
  "It was 28 days until July 2026, and many guides still say so. After the wait, you have to withdraw it in your wallet.":
    "C'était 28 jours jusqu'en juillet 2026, et beaucoup de guides le disent encore. Après l'attente, vous devez faire le retrait dans votre portefeuille.",
  "21 days": "21 jours",
  "You earn nothing during that time, and can't sell either.":
    "Vous ne gagnez rien pendant ce temps, et ne pouvez pas vendre non plus.",
  "Until the day you chose": "Jusqu'au jour que vous avez choisi",
  "You pick the end when you start, between two weeks and a year. There is no way out before.":
    "Vous choisissez la fin au départ, entre deux semaines et un an. Il est impossible de sortir avant.",
  "After the wait, you have to collect it yourself.":
    "Après l'attente, vous devez le récupérer vous-même.",
  "14 days": "14 jours",
  "After the wait, you have to withdraw it in your wallet.":
    "Après l'attente, vous devez faire le retrait dans votre portefeuille.",
  "Two to three days": "Deux à trois jours",
  "About a day": "Environ un jour",
  "It ends with the current round of the network, which takes about a day.":
    "Cela se termine avec le cycle en cours du réseau, qui dure environ un jour.",
  "While you wait, the price can fall, and you can't sell. Only stake what you won't need during that time.":
    "Pendant que vous attendez, le prix peut baisser, et vous ne pouvez pas vendre. Ne mettez en staking que ce dont vous n'aurez pas besoin pendant ce temps.",
  "At an exchange, its own rules count. Some let you out at once, and others make you wait as long as the network does.":
    "Sur une plateforme, ce sont ses propres règles qui comptent. Certaines vous laissent sortir tout de suite, d'autres vous font attendre aussi longtemps que le réseau.",
  "Coins such as stETH stand for staked ones, and you can sell them right away. In a panic, you may get a little less than they are worth.":
    "Des cryptos comme stETH représentent celles en staking, et vous pouvez les vendre tout de suite. En cas de panique, vous en obtiendrez peut-être un peu moins que leur valeur.",
  "Is a website asking for a fee or a tax before it gives your staked coins back? Then it is a scam, and they are most likely gone.":
    "Un site vous demande des frais ou une taxe avant de rendre vos cryptos en staking ? Alors c'est une arnaque, et elles sont très probablement perdues.",
  "The safe way for each case, and how long it takes":
    "La façon sûre dans chaque cas, et le temps qu'il faut",
  "What do you want to do?": "Que voulez-vous faire ?",
  "Never just send coins to an exchange on a network it doesn't take. They can be lost for good.":
    "N'envoyez jamais de cryptos à une plateforme sur un réseau qu'elle n'accepte pas. Elles peuvent être perdues pour toujours.",
  "Back to Ethereum with the official bridge": "Retour vers Ethereum avec le pont officiel",
  "How to move crypto to another network": "Comment déplacer des cryptos vers un autre réseau",
  "From Ethereum to Base, Arbitrum or Solana and back: the safe way for each case, how long it takes, and the traps to avoid.":
    "D'Ethereum vers Base, Arbitrum ou Solana et retour : la façon sûre dans chaque cas, le temps qu'il faut et les pièges à éviter.",
  "What to do, and how much time you have": "Que faire, et combien de temps vous avez",
  "How far is it?": "Où en est-on ?",
  "My exchange is delisting my coin": "Ma plateforme va retirer ma crypto",
  "What to do when an exchange drops your coin, closes or stops withdrawals: the steps for each case, and how much time you have.":
    "Que faire quand une plateforme retire votre crypto, ferme ou bloque les retraits : les étapes pour chaque cas, et le temps que vous avez.",
  "That is a fair price, about as at an exchange.":
    "C'est un prix correct, à peu près comme sur une plateforme.",
  "That is a lot. At an exchange you usually pay much less.":
    "C'est beaucoup. Sur une plateforme, vous payez en général bien moins.",
  "That is very expensive. The price has to rise by even more than that before you are even.":
    "C'est très cher. Le prix doit monter encore plus que cela pour que vous ne perdiez rien.",
  "You would get more than you pay. Look at the numbers again, as no machine does that.":
    "Vous recevriez plus que vous ne payez. Vérifiez les chiffres, car aucune machine ne fait cela.",
  "You pay": "Vous payez",
  "The machine keeps": "La machine garde",
  "That can't be right": "Ce n'est pas possible",
  "The machine keeps {0}%": "La machine garde {0}%",
  "See what the machine really keeps, before you put in any money":
    "Voyez ce que la machine garde vraiment, avant d'y mettre de l'argent",
  "Did someone on the phone or in a message send you to this machine? Stop, and hang up. No authority, bank or company takes payments through a crypto ATM.":
    "Quelqu'un au téléphone ou dans un message vous envoie à cette machine ? Arrêtez, et raccrochez. Aucune autorité, banque ou entreprise ne se fait payer par un distributeur crypto.",
  "What you pay, in {0}": "Ce que vous payez, en {0}",
  "How many coins you get": "Combien de cryptos vous recevez",
  "The machine shows how many coins you get before you pay. Enter both numbers, and the answer appears here.":
    "La machine montre combien de cryptos vous recevez avant de payer. Entrez les deux nombres, et la réponse apparaît ici.",
  "According to the US Treasury, these machines take 7% to 20%. Part of it is often hidden in a worse price, and not called a fee.":
    "Selon le Trésor américain, ces machines prennent de 7% à 20%. Une partie est souvent cachée dans un prix moins bon, et n'est pas appelée frais.",
  "Only send to a wallet of your own, and scan the code from your own phone. A code someone sent you leads to their wallet.":
    "N'envoyez que vers un portefeuille à vous, et scannez le code de votre propre téléphone. Un code qu'on vous a envoyé mène au portefeuille de cette personne.",
  "What you put in can't be called back. If it was a scam, call the company named on the machine and the police right away, and keep the receipt.":
    "Ce que vous y mettez ne peut pas être repris. Si c'était une arnaque, appelez tout de suite l'entreprise indiquée sur la machine et la police, et gardez le reçu.",
  "The warning of the US Treasury": "L'avertissement du Trésor américain",
  "What does a Bitcoin ATM really cost?": "Que coûte vraiment un distributeur de Bitcoin ?",
  "Type in what you pay and how many coins you get, and see how much the machine keeps. With the signs of the most common ATM scam.":
    "Entrez ce que vous payez et combien de cryptos vous recevez, et voyez ce que la machine garde. Avec les signes de l'arnaque la plus courante.",
  "How long each coin stays locked, and what can go wrong":
    "Combien de temps chaque crypto reste bloquée, et ce qui peut mal tourner",
  "Which coin is staked?": "Quelle crypto est en staking ?",
  "How long does unstaking take?": "Combien de temps pour sortir du staking ?",
  "How long you wait to get staked coins back: Ethereum, Solana, Cardano, Polkadot, Cosmos, Avalanche, BNB and more, and what can go wrong.":
    "Combien vous attendez pour récupérer des cryptos en staking : Ethereum, Solana, Cardano, Polkadot, Cosmos, Avalanche, BNB et d'autres, et ce qui peut mal tourner.",
  "My phone or wallet was lost or stolen": "Mon téléphone ou portefeuille est perdu ou volé",
  "What to do in the first hour, in the right order.":
    "Que faire dans la première heure, dans le bon ordre.",
  "My payment is stuck": "Mon paiement est bloqué",
  "Why it hasn't arrived, and how to speed it up or cancel it.":
    "Pourquoi il n'est pas arrivé, et comment l'accélérer ou l'annuler.",
  "I inherited crypto": "J'ai hérité de cryptos",
  "How to find it, move it safely, and what to ask a tax adviser.":
    "Comment les trouver, les déplacer en sécurité, et que demander à un conseiller fiscal.",
  "Is this interest rate too good to be true?":
    "Ce taux d'intérêt est-il trop beau pour être vrai ?",
  "What it comes to in a year, and how similar offers ended.":
    "Ce que cela donne en un an, et comment des offres semblables ont fini.",
  "Send money abroad": "Envoyer de l'argent à l'étranger",
  "What arrives by crypto, and by a regular money transfer.":
    "Ce qui arrive en crypto, et par un transfert d'argent classique.",
  "My phone, with the app of an exchange on it":
    "Mon téléphone, avec l'application d'une plateforme",
  "Your coins are at the exchange, not on the phone":
    "Vos cryptos sont sur la plateforme, pas dans le téléphone",
  "Whoever has the phone could still open the app, so lock the account first.":
    "La personne qui a le téléphone pourrait encore ouvrir l'application : bloquez donc d'abord le compte.",
  "Lock the phone from another device: Find My for an iPhone, Find Hub for an Android phone.":
    "Verrouillez le téléphone depuis un autre appareil : Localiser pour un iPhone, Find Hub pour un téléphone Android.",
  "Sign in to the exchange on another device and sign out everywhere, or ask its support to lock the account.":
    "Connectez-vous à la plateforme depuis un autre appareil et déconnectez-vous partout, ou demandez à l'assistance de bloquer le compte.",
  "Ask your phone company to block the SIM card, so that nobody receives your codes.":
    "Demandez à votre opérateur de bloquer la carte SIM, afin que personne ne reçoive vos codes.",
  "Change the password of your email, and then of the exchange. Set up two-step login on the new phone.":
    "Changez le mot de passe de votre messagerie, puis celui de la plateforme. Activez la connexion en deux étapes sur le nouveau téléphone.",
  "My phone, with a wallet app on it, and I have the recovery phrase":
    "Mon téléphone, avec une application de portefeuille, et j'ai la phrase de récupération",
  "You can get everything back": "Vous pouvez tout récupérer",
  "The coins aren't on the phone. Your phrase opens the wallet on any device, so be faster than whoever has the phone.":
    "Les cryptos ne sont pas dans le téléphone. Votre phrase ouvre le portefeuille sur n'importe quel appareil : soyez donc plus rapide que la personne qui a le téléphone.",
  "Install the same wallet app on another phone, from the official app store, and open the wallet with your phrase.":
    "Installez la même application de portefeuille sur un autre téléphone, depuis la boutique officielle, et ouvrez le portefeuille avec votre phrase.",
  "Make a second wallet with a new phrase, write that down on paper, and send everything there. The most valuable coins go first.":
    "Créez un second portefeuille avec une nouvelle phrase, notez-la sur papier et envoyez-y tout. Les cryptos qui valent le plus passent en premier.",
  "Don't use the old wallet any more, even if the phone turns up.":
    "N'utilisez plus l'ancien portefeuille, même si le téléphone réapparaît.",
  "My phone, with a wallet app on it, but I have no recovery phrase":
    "Mon téléphone, avec une application de portefeuille, mais je n'ai pas la phrase de récupération",
  "The phone may be your only key": "Le téléphone est peut-être votre seule clé",
  "Nobody can reset a wallet, not even its makers. But there may be another copy.":
    "Personne ne peut réinitialiser un portefeuille, pas même ses créateurs. Mais il existe peut-être une autre copie.",
  "Lock the phone, but don't erase it. If it turns up, the coins can still be saved.":
    "Verrouillez le téléphone, mais ne l'effacez pas. S'il réapparaît, les cryptos peuvent encore être sauvées.",
  "Look on your other devices. The same wallet may be open in a browser, on a tablet or on an old phone.":
    "Regardez sur vos autres appareils. Le même portefeuille est peut-être ouvert dans un navigateur, sur une tablette ou un ancien téléphone.",
  "Some wallets keep a copy in iCloud or Google Drive, or open with your email. Read that on the website of the wallet itself.":
    "Certains portefeuilles gardent une copie dans iCloud ou Google Drive, ou s'ouvrent avec votre e-mail. Lisez cela sur le site du portefeuille lui-même.",
  "Is it open somewhere? Then write down the phrase, make a new wallet, and move everything today.":
    "Est-il ouvert quelque part ? Alors notez la phrase, créez un nouveau portefeuille et déplacez tout aujourd'hui.",
  "Don't pay anyone who says they can get in. Those are scammers.":
    "Ne payez personne qui prétend pouvoir l'ouvrir. Ce sont des escrocs.",
  "My hardware wallet, such as a Ledger or Trezor":
    "Mon portefeuille matériel, comme un Ledger ou un Trezor",
  "Your coins are safe for now": "Vos cryptos sont en sécurité pour l'instant",
  "The device is locked with a PIN. You need your recovery phrase, and a new device.":
    "L'appareil est verrouillé par un code PIN. Il vous faut votre phrase de récupération et un nouvel appareil.",
  "Check that you still have the recovery phrase, and that nobody else could have seen it.":
    "Vérifiez que vous avez encore la phrase de récupération et que personne d'autre n'a pu la voir.",
  "Buy a new device from the maker itself, and never a used one. Open the old wallet on it with your phrase.":
    "Achetez un nouvel appareil au fabricant lui-même, jamais d'occasion. Ouvrez-y l'ancien portefeuille avec votre phrase.",
  "Was the PIN easy to guess, or written down near the device? Then move everything to a wallet with a new phrase right away.":
    "Le code PIN était-il facile à deviner, ou noté près de l'appareil ? Alors déplacez tout de suite l'ensemble vers un portefeuille avec une nouvelle phrase.",
  "Never type the phrase into a phone, a computer or a website. Only the device itself asks for it.":
    "Ne tapez jamais la phrase dans un téléphone, un ordinateur ou un site web. Seul l'appareil lui-même la demande.",
  "The paper with my recovery phrase, but I still have the wallet":
    "Le papier avec ma phrase de récupération, mais j'ai encore le portefeuille",
  "Move your coins today": "Déplacez vos cryptos aujourd'hui",
  "Whoever finds that paper can take everything, without your phone, your PIN or your password.":
    "Toute personne qui trouve ce papier peut tout prendre, sans votre téléphone, votre code PIN ni votre mot de passe.",
  "Make a new wallet with a new phrase, and write it down on paper.":
    "Créez un nouveau portefeuille avec une nouvelle phrase, et notez-la sur papier.",
  "Send a small part there first, and then everything else.":
    "Envoyez-y d'abord une petite partie, puis tout le reste.",
  "Take back coins that are staked or lent out as well, and send them on as soon as they are free.":
    "Reprenez aussi les cryptos en staking ou prêtées, et envoyez-les dès qu'elles sont libres.",
  "Don't use the old wallet any more. A new password or PIN doesn't change its phrase.":
    "N'utilisez plus l'ancien portefeuille. Un nouveau mot de passe ou code PIN ne change pas sa phrase.",
  "My phone suddenly has no signal, or my number stopped working":
    "Mon téléphone n'a soudain plus de réseau, ou mon numéro ne marche plus",
  "Someone may have taken over your number": "Quelqu'un a peut-être pris votre numéro",
  "Scammers ask phone companies to move a number to their own SIM card. Then they receive your codes.":
    "Des escrocs demandent aux opérateurs de transférer un numéro sur leur propre carte SIM. Ils reçoivent alors vos codes.",
  "Call your phone company from another phone now. Ask whether your number was moved, and have it put back.":
    "Appelez tout de suite votre opérateur depuis un autre téléphone. Demandez si votre numéro a été transféré, et faites-le rétablir.",
  "Change the password of your email over Wi-Fi, and sign out everywhere.":
    "Changez le mot de passe de votre messagerie en Wi-Fi, et déconnectez-vous partout.",
  "Ask your exchange and your bank to lock your accounts.":
    "Demandez à votre plateforme et à votre banque de bloquer vos comptes.",
  "Later, use an app for your codes instead of text messages, and ask the phone company for a lock on your number.":
    "Plus tard, utilisez une application pour vos codes plutôt que des SMS, et demandez à l'opérateur un verrou sur votre numéro.",
  "Right after a loss, scammers offer help in messages and search results. Nobody who really helps you needs your recovery phrase.":
    "Juste après une perte, des escrocs proposent leur aide par message et dans les moteurs de recherche. Aucune aide sérieuse n'a besoin de votre phrase de récupération.",
  "I sent bitcoin from my own wallet, and it is still waiting":
    "J'ai envoyé du bitcoin depuis mon propre portefeuille, et il attend toujours",
  "Nothing is lost": "Rien n'est perdu",
  "The fee was too low for how busy the network is. The payment waits until it is its turn, or comes back to you.":
    "Les frais étaient trop bas pour un réseau aussi chargé. Le paiement attend son tour, ou vous revient.",
  "Wait for a quiet moment first. At night and in the weekend, cheap payments often go through.":
    "Attendez d'abord un moment calme. La nuit et le week-end, les paiements bon marché passent souvent.",
  "In a hurry? Look for “Speed up”, “Bump fee” or “Increase fee” next to the payment in your wallet. You pay more for the same payment, and it doesn't go out twice.":
    "C'est urgent ? Cherchez « Accélérer », « Speed up », « Bump fee » ou « Augmenter les frais » à côté du paiement dans votre portefeuille. Vous payez plus pour le même paiement, et il ne part pas deux fois.",
  "To stop it, look for “Cancel” in the same place. That costs a fee too, and only works while it waits.":
    "Pour l'arrêter, cherchez « Annuler » au même endroit. Cela coûte aussi des frais, et ne marche que tant qu'il attend.",
  "Is there no such button? A payment that nobody takes is usually forgotten after about two weeks, and the coins are free again.":
    "Pas de bouton de ce genre ? Un paiement que personne ne prend est en général oublié après deux semaines environ, et les cryptos sont de nouveau libres.",
  "I sent on Ethereum, Base or a similar network, and it is still waiting":
    "J'ai envoyé sur Ethereum, Base ou un réseau semblable, et cela attend toujours",
  "Payments from one wallet go out one after the other. A single cheap one holds up all that come after it.":
    "Les paiements d'un portefeuille partent l'un après l'autre. Un seul paiement bon marché retient tous les suivants.",
  "Close the wallet and open it again. Sometimes it is only the wallet that is behind.":
    "Fermez le portefeuille et rouvrez-le. Parfois, c'est seulement lui qui est en retard.",
  "Start with the oldest payment that waits, and choose “Speed up” to pay a higher fee for it.":
    "Commencez par le plus ancien paiement en attente, et choisissez « Accélérer » pour payer des frais plus élevés.",
  "To stop it, choose “Cancel” instead. That costs a fee too, and only works while it waits.":
    "Pour l'arrêter, choisissez plutôt « Annuler ». Cela coûte aussi des frais, et ne marche que tant qu'il attend.",
  "Don't send it again. The new one ends up behind the old one, and then both may go out.":
    "Ne l'envoyez pas une seconde fois. Le nouveau se range derrière l'ancien, et les deux risquent alors de partir.",
  "I sent it from an exchange, which says it is being processed":
    "Je l'ai envoyé depuis une plateforme, qui dit que c'est en cours de traitement",
  "It hasn't left the exchange yet": "Il n'a pas encore quitté la plateforme",
  "Only the exchange can do something. It often checks large amounts, new addresses and new accounts by hand.":
    "Seule la plateforme peut agir. Elle vérifie souvent à la main les gros montants, les nouvelles adresses et les nouveaux comptes.",
  "Look in your email and in the app. The exchange may be waiting for you to confirm something.":
    "Regardez dans vos e-mails et dans l'application. La plateforme attend peut-être que vous confirmiez quelque chose.",
  "Look at the status page of the exchange. It may have paused that coin or network for a while.":
    "Consultez la page d'état de la plateforme. Elle a peut-être suspendu cette crypto ou ce réseau pour un moment.",
  "Is there a link to the transaction? Then it has left, and you can look it up here.":
    "Y a-t-il un lien vers la transaction ? Alors elle est partie, et vous pouvez la rechercher ici.",
  "Still nothing after a day? Write to the support in the app, and never to a number from a search result.":
    "Toujours rien après un jour ? Écrivez à l'assistance dans l'application, et jamais à un numéro trouvé dans un moteur de recherche.",
  "It went through, but my exchange doesn't show it":
    "C'est passé, mais ma plateforme ne l'affiche pas",
  "The exchange waits, or it was the wrong network":
    "La plateforme attend, ou c'était le mauvais réseau",
  "Exchanges wait until a payment has been confirmed a number of times. For some networks that takes an hour.":
    "Les plateformes attendent qu'un paiement ait été confirmé plusieurs fois. Sur certains réseaux, cela prend une heure.",
  "Look the transaction up, and compare the address with the one your exchange gave you.":
    "Recherchez la transaction, et comparez l'adresse avec celle que votre plateforme vous a donnée.",
  "Check that the exchange takes this coin on this network, and that the amount isn't below its minimum.":
    "Vérifiez que la plateforme accepte cette crypto sur ce réseau, et que le montant n'est pas inférieur à son minimum.",
  "Did the address come with a memo or tag that you left out? Tell the support, as it can usually still find the coins.":
    "L'adresse était-elle accompagnée d'un mémo ou d'un tag que vous avez oublié ? Dites-le à l'assistance, qui peut en général encore retrouver les cryptos.",
  "Send the support the link to the transaction. It is the proof that you paid.":
    "Envoyez à l'assistance le lien vers la transaction. C'est la preuve que vous avez payé.",
  "Someone says they paid me, but nothing arrived":
    "Quelqu'un dit m'avoir payé, mais rien n'est arrivé",
  "Ask for the link to the transaction": "Demandez le lien vers la transaction",
  "Every payment can be looked up by anyone. A picture of a payment proves nothing.":
    "Tout le monde peut rechercher n'importe quel paiement. L'image d'un paiement ne prouve rien.",
  "Look it up here. It shows whether it exists, how far it is, and which address it goes to.":
    "Recherchez-la ici. Vous verrez si elle existe, où elle en est et vers quelle adresse elle va.",
  "Compare that address with yours, and check that your wallet shows that coin and network.":
    "Comparez cette adresse avec la vôtre, et vérifiez que votre portefeuille affiche cette crypto et ce réseau.",
  "Hand nothing over before it is confirmed. Until then, the sender can still take it back.":
    "Ne remettez rien avant la confirmation. Jusque-là, la personne qui paie peut encore revenir en arrière.",
  "Does someone ask you for a fee before it can arrive? That is a scam. Receiving never costs anything.":
    "Quelqu'un vous demande des frais pour qu'il puisse arriver ? C'est une arnaque. Recevoir ne coûte jamais rien.",
  "My wallet says that it failed": "Mon portefeuille dit que cela a échoué",
  "Your coins never left": "Vos cryptos ne sont jamais parties",
  "The payment was turned down as a whole. On some networks, such as Ethereum, the fee is still gone.":
    "Le paiement a été refusé en entier. Sur certains réseaux, comme Ethereum, les frais sont perdus malgré tout.",
  "Look the transaction up, to be sure that it failed.":
    "Recherchez la transaction, pour être sûr qu'elle a échoué.",
  "Check that you have enough of the network's own coin for the fee, such as ETH or SOL.":
    "Vérifiez que vous avez assez de la crypto propre au réseau pour les frais, comme ETH ou SOL.",
  "Was it a swap? The price may have moved too much. Try again with a smaller amount.":
    "Était-ce un échange ? Le prix a peut-être trop bougé. Réessayez avec un montant plus petit.",
  "Then simply send it again.": "Ensuite, renvoyez-le tout simplement.",
  "Websites and people who offer to free a payment for money, or ask for your recovery phrase, are scams.":
    "Les sites et les personnes qui proposent de débloquer un paiement contre de l'argent, ou demandent votre phrase de récupération, sont des arnaques.",
  "I don't know whether there is any": "Je ne sais pas s'il y en a",
  "Look for traces first": "Cherchez d'abord des traces",
  "Crypto leaves traces on paper, in the mail and at the bank. Take your time.":
    "Les cryptos laissent des traces dans les papiers, le courrier et à la banque. Prenez votre temps.",
  "Look through papers and safes for a list of 12, 20 or 24 English words. Don't throw away any note with such words.":
    "Cherchez dans les papiers et les coffres une liste de 12, 20 ou 24 mots anglais. Ne jetez aucune note avec de tels mots.",
  "Look for small devices that resemble a USB stick, with names such as Ledger or Trezor.":
    "Cherchez de petits appareils qui ressemblent à une clé USB, avec des noms comme Ledger ou Trezor.",
  "Look at bank statements for payments to an exchange, such as Coinbase, Kraken or Binance.":
    "Cherchez dans les relevés bancaires des paiements à une plateforme, comme Coinbase, Kraken ou Binance.",
  "Look at old tax returns and emails, if you are allowed to open them.":
    "Regardez les anciennes déclarations d'impôts et les e-mails, si vous avez le droit de les ouvrir.",
  "Keep the phones and computers, and don't erase or sell any of them yet.":
    "Gardez les téléphones et les ordinateurs, et n'en effacez ni n'en vendez aucun pour l'instant.",
  "It is at an exchange": "C'est sur une plateforme",
  "The exchange can hand it over": "La plateforme peut vous les remettre",
  "Most have a special form for this. It takes weeks, but the coins don't disappear.":
    "La plupart ont un formulaire spécial pour cela. Cela prend des semaines, mais les cryptos ne disparaissent pas.",
  "Tell the exchange about the death, through the form on its own website. It then locks the account.":
    "Signalez le décès à la plateforme, avec le formulaire de son propre site. Elle bloque alors le compte.",
  "Have the death certificate ready, the paper that says you may act for the estate, and your own ID.":
    "Préparez l'acte de décès, le document qui vous autorise à agir pour la succession et votre propre pièce d'identité.",
  "Don't sign in with their password. In many countries that isn't allowed, and it can delay everything.":
    "Ne vous connectez pas avec son mot de passe. Dans beaucoup de pays, c'est interdit, et cela peut tout retarder.",
  "Usually you need an account of your own there to receive the coins.":
    "En général, il vous faut un compte à vous sur cette plateforme pour recevoir les cryptos.",
  "I found a list of 12, 20 or 24 words": "J'ai trouvé une liste de 12, 20 ou 24 mots",
  "Those words are the money": "Ces mots sont l'argent",
  "Whoever reads them can take everything. Treat the paper like cash.":
    "Toute personne qui les lit peut tout prendre. Traitez ce papier comme de l'argent liquide.",
  "Show it to nobody, take no picture of it, and type it into no website.":
    "Ne la montrez à personne, ne la prenez pas en photo et ne la tapez sur aucun site.",
  "Find out which wallet it was for. The papers or apps around it usually tell.":
    "Trouvez à quel portefeuille elle correspond. Les papiers ou les applications autour l'indiquent en général.",
  "Settle first who the heirs are, and look at it together or with a notary or lawyer.":
    "Établissez d'abord qui sont les héritiers, et regardez-la ensemble ou avec un notaire ou un avocat.",
  "Then open it with the wallet it belongs to, or on a new hardware wallet, and move everything to a wallet with a new phrase.":
    "Ouvrez-la ensuite avec le portefeuille auquel elle appartient, ou sur un portefeuille matériel neuf, et déplacez tout vers un portefeuille avec une nouvelle phrase.",
  "I found a hardware wallet, but don't know the PIN":
    "J'ai trouvé un portefeuille matériel, mais je ne connais pas le code PIN",
  "Don't guess the PIN": "N'essayez pas de deviner le code PIN",
  "The device erases itself after some wrong tries. A Ledger does so after three. The coins aren't gone then, but you need the words.":
    "L'appareil s'efface après quelques essais ratés. Un Ledger le fait après trois. Les cryptos ne sont pas perdues pour autant, mais il vous faut les mots.",
  "Look for the list of 12, 20 or 24 words. With it, you don't need this device or its PIN.":
    "Cherchez la liste de 12, 20 ou 24 mots. Avec elle, vous n'avez besoin ni de cet appareil ni de son code PIN.",
  "Look for the PIN among the other notes. Try it only if you are fairly sure.":
    "Cherchez le code PIN parmi les autres notes. Ne l'essayez que si vous en êtes presque sûr.",
  "Keep the device, even if it seems useless now.":
    "Gardez l'appareil, même s'il semble inutile pour l'instant.",
  "Without the words and the PIN, nobody can get in. That includes the maker, and anyone who asks for money to try.":
    "Sans les mots ni le code PIN, personne ne peut l'ouvrir. Cela vaut pour le fabricant, et pour quiconque demande de l'argent pour essayer.",
  "There is a wallet on their phone or computer":
    "Il y a un portefeuille sur son téléphone ou son ordinateur",
  "Keep it charged, and change nothing": "Gardez-le chargé, et ne changez rien",
  "The wallet on it may be the only key. An update or a reset could erase it.":
    "Le portefeuille qu'il contient est peut-être la seule clé. Une mise à jour ou une réinitialisation pourrait l'effacer.",
  "Don't erase it, don't sign out, and don't cancel the phone number or email yet. Codes may still be sent there.":
    "Ne l'effacez pas, ne vous déconnectez pas, et ne résiliez pas encore le numéro de téléphone ni l'e-mail. Des codes peuvent encore y être envoyés.",
  "If you can open it and are allowed to, look in the wallet's settings for the recovery phrase, and write it down on paper.":
    "Si vous pouvez l'ouvrir et en avez le droit, cherchez la phrase de récupération dans les réglages du portefeuille, et notez-la sur papier.",
  "Can't you unlock it? Apple and Google have their own process for families. Neither gives you the code of the phone.":
    "Vous ne pouvez pas le déverrouiller ? Apple et Google ont leur propre procédure pour les familles. Aucun des deux ne vous donne le code du téléphone.",
  "Move the coins only once it is clear who the heirs are.":
    "Ne déplacez les cryptos qu'une fois les héritiers connus.",
  "Write down each coin, how many there were, and the price on the day of death. In the US, that price usually counts as what you paid.":
    "Notez chaque crypto, la quantité et le prix au jour du décès. Aux États-Unis, ce prix compte en général comme votre prix d'achat.",
  "In other countries, what the person who died once paid can count instead. Ask before you sell anything.":
    "Dans d'autres pays, c'est parfois ce que la personne décédée avait payé qui compte. Demandez avant de vendre quoi que ce soit.",
  "Ask whether there is inheritance tax, who pays it, and before which day. It is due in money, and the price of the coins can fall before then.":
    "Demandez s'il y a des droits de succession, qui les paie et avant quelle date. Ils se paient en argent, et le prix des cryptos peut baisser d'ici là.",
  "Keep every paper of the exchange, and the link to each transaction with which you moved coins.":
    "Gardez tous les papiers de la plateforme, et le lien vers chaque transaction avec laquelle vous avez déplacé des cryptos.",
  "Scammers read death notices. Be careful with anyone who writes to you about coins you didn't know of, or asks for a fee to release them.":
    "Les escrocs lisent les avis de décès. Méfiez-vous de quiconque vous écrit au sujet de cryptos que vous ne connaissiez pas, ou demande des frais pour les débloquer.",
  "A day": "Par jour",
  "A week": "Par semaine",
  "A month": "Par mois",
  "A year": "Par an",
  "Lending to the US government for three months": "Prêter à l'État américain pendant trois mois",
  "Lending out digital dollars at a large service":
    "Prêter des dollars numériques sur un grand service",
  "Staking ether": "Staking d'ether",
  "Up to 40% a month. It closed in 2018, and US authorities say it took about $2 billion.":
    "Jusqu'à 40% par mois. L'offre a fermé en 2018 et, selon les autorités américaines, elle a pris environ $2 milliards.",
  "Anchor (Terra)": "Anchor (Terra)",
  "Almost 20% a year on a digital dollar. In May 2022, that dollar became nearly worthless within days.":
    "Près de 20% par an sur un dollar numérique. En mai 2022, ce dollar a perdu presque toute sa valeur en quelques jours.",
  "Up to 18% a year. In June 2022, nobody could take anything out any more, and it went bankrupt.":
    "Jusqu'à 18% par an. En juin 2022, plus personne n'a pu rien retirer, et la société a fait faillite.",
  "Lost or stolen phone with crypto on it: what now?":
    "Téléphone avec des cryptos perdu ou volé : que faire ?",
  "What to do in the first hour when a phone, a hardware wallet or a recovery phrase with crypto is lost or stolen, in the right order.":
    "Que faire dans la première heure quand un téléphone, un portefeuille matériel ou une phrase de récupération avec des cryptos est perdu ou volé, dans le bon ordre.",
  "What to do in the first hour, in the right order":
    "Que faire dans la première heure, dans le bon ordre",
  "What is gone?": "Qu'est-ce qui a disparu ?",
  "Crypto payment stuck or pending: what now?":
    "Paiement en crypto bloqué ou en attente : que faire ?",
  "Why a Bitcoin or Ethereum payment hasn't arrived, how to speed it up or cancel it, and what to do when it is at an exchange.":
    "Pourquoi un paiement Bitcoin ou Ethereum n'est pas arrivé, comment l'accélérer ou l'annuler, et que faire quand il est sur une plateforme.",
  "Why it hasn't arrived, and how to speed it up or cancel it":
    "Pourquoi il n'est pas arrivé, et comment l'accélérer ou l'annuler",
  "What do you see?": "Que voyez-vous ?",
  "I inherited crypto: what now?": "J'ai hérité de cryptos : que faire ?",
  "How to find crypto someone left behind, get it from an exchange or a wallet, move it safely, and what to ask a tax adviser.":
    "Comment trouver les cryptos laissées par quelqu'un, les récupérer sur une plateforme ou dans un portefeuille, les déplacer en sécurité, et que demander à un conseiller fiscal.",
  "How to find it, move it safely, and what to ask a tax adviser":
    "Comment les trouver, les déplacer en sécurité, et que demander à un conseiller fiscal",
  "What do you know so far?": "Que savez-vous pour l'instant ?",
  "For the tax adviser": "Pour le conseiller fiscal",
  "What the US tax office says about inherited things":
    "Ce que dit le fisc américain sur les biens hérités",
  "Is this crypto interest rate too good to be true?":
    "Ce taux d'intérêt en crypto est-il trop beau pour être vrai ?",
  "Type in what someone promises, a day, a week or a month, and see what it comes to in a year, what is usual, and how similar offers ended.":
    "Saisissez ce que quelqu'un promet par jour, par semaine ou par mois, et voyez ce que cela donne en un an, ce qui est habituel et comment des offres semblables ont fini.",
  "The rate itself is nothing unusual. Still look at who pays it, and whether you can take your money out any time.":
    "Le taux lui-même n'a rien d'inhabituel. Regardez quand même qui le paie, et si vous pouvez retirer votre argent à tout moment.",
  "That is well above what is usual. It pays for a risk, and you should be able to say which. If they can't tell you, leave it.":
    "C'est bien au-dessus de l'habituel. Cela paie un risque, et vous devriez pouvoir dire lequel. Si on ne peut pas vous l'expliquer, laissez tomber.",
  "Nobody can pay that for long. Offers like this mostly pay old customers with the money of new ones, until it stops.":
    "Personne ne peut payer cela longtemps. Ces offres paient le plus souvent les anciens clients avec l'argent des nouveaux, jusqu'à ce que tout s'arrête.",
  "More than a million percent a year": "Plus d'un million de pour cent par an",
  "{0}% a year": "{0}% par an",
  "They promise to turn {0} into {1} in a year.":
    "On vous promet de transformer {0} en {1} en un an.",
  "What it comes to in a year, and how similar offers ended":
    "Ce que cela donne en un an, et comment des offres semblables ont fini",
  "What they promise, in percent": "Ce qu'on vous promet, en pour cent",
  "How often do they pay that?": "À quelle fréquence est-ce payé ?",
  "Type in the promise, such as 1% a day, and the answer appears here.":
    "Saisissez la promesse, par exemple 1% par jour, et la réponse s'affiche ici.",
  "What is usual, a year": "Ce qui est habituel, par an",
  "About {0}%": "Environ {0}%",
  "In countries where prices rise fast, rates in their own money are higher.":
    "Dans les pays où les prix montent vite, les taux dans la monnaie locale sont plus élevés.",
  "How such offers ended": "Comment de telles offres ont fini",
  "What the authorities say about {0}": "Ce que disent les autorités sur {0}",
  "“Guaranteed”, “no risk” and “only today” are the words of a scam, at any rate.":
    "« Garanti », « sans risque » et « aujourd'hui seulement » sont des mots d'arnaque, quel que soit le taux.",
  "That you were paid at first proves nothing. Scammers let people take out a little, so that they put in more.":
    "Avoir été payé au début ne prouve rien. Les escrocs laissent retirer un peu, pour que les gens versent davantage.",
  "Money at a crypto service isn't protected the way money at a bank is.":
    "L'argent placé sur un service de crypto n'est pas protégé comme l'argent à la banque.",
  "The warning of the US authorities": "L'avertissement des autorités américaines",
  "Send money abroad: crypto or a regular transfer?":
    "Envoyer de l'argent à l'étranger : crypto ou transfert classique ?",
  "Compare what arrives with a regular money transfer and with crypto, at the real exchange rate, with the costs that usually stay hidden.":
    "Comparez ce qui arrive par un transfert classique et en crypto, au taux de change réel, avec les coûts qui restent souvent cachés.",
  "{0} more arrives by crypto": "{0} de plus arrivent en crypto",
  "Only if your family can turn coins into money at the cost you entered.":
    "Seulement si votre famille peut changer les cryptos en argent au coût que vous avez saisi.",
  "{0} more arrives by the regular transfer": "{0} de plus arrivent par le transfert classique",
  "It is also easier for both of you, and can be put right if something goes wrong.":
    "C'est aussi plus simple pour vous deux, et cela peut se corriger en cas de problème.",
  "About the same arrives": "Il arrive à peu près la même somme",
  "Then the regular transfer is the better choice. It is easier, and can be put right if something goes wrong.":
    "Le transfert classique est alors le meilleur choix. Il est plus simple, et peut se corriger en cas de problème.",
  "More would arrive than the money is worth. Look at the amounts and the currency again.":
    "Il arriverait plus que ce que vaut l'argent. Vérifiez les montants et la monnaie.",
  "Regular transfer": "Transfert classique",
  "{0}% is lost on the way": "{0}% se perdent en route",
  "You didn't enter what arrives, so this uses the average cost worldwide, {0}%.":
    "Vous n'avez pas saisi ce qui arrive : le coût moyen mondial, {0}%, est donc utilisé.",
  "What arrives by crypto, and by a regular money transfer":
    "Ce qui arrive en crypto, et par un transfert d'argent classique",
  "Their currency": "Leur monnaie",
  "What arrives by a regular service, in {0} (if you know)":
    "Ce qui arrive par un service classique, en {0} (si vous le savez)",
  "What buying the coins costs you, in %": "Ce que vous coûte l'achat des cryptos, en %",
  "What turning them into money costs there, in %":
    "Ce que coûte sur place leur échange en argent, en %",
  "There is no exchange rate for this currency just now.":
    "Il n'y a pas de taux de change pour cette monnaie en ce moment.",
  "Enter the numbers, and the answer appears here.":
    "Saisissez les chiffres, et la réponse s'affiche ici.",
  "Look at what arrives, and not at the fee. Many services call themselves free, and hide their cost in a worse exchange rate.":
    "Regardez ce qui arrive, et non les frais. Beaucoup de services se disent gratuits et cachent leur coût dans un taux de change moins bon.",
  "The 1% for buying and for selling are only examples. Ask at both exchanges, as a card or cash often costs far more.":
    "Le 1% à l'achat et à la vente n'est qu'un exemple. Demandez aux deux plateformes, car par carte ou en liquide, c'est souvent bien plus cher.",
  "Digital dollars such as USDC keep their value on the way. Sending them costs cents on cheap networks, which isn't counted here.":
    "Les dollars numériques comme l'USDC gardent leur valeur en route. Les envoyer coûte quelques centimes sur les réseaux bon marché, ce qui n'est pas compté ici.",
  "First check that it is allowed there and that your family has a safe way to sell. Try it with a small amount.":
    "Vérifiez d'abord que c'est autorisé là-bas et que votre famille a un moyen sûr de vendre. Essayez avec un petit montant.",
  "Only send to people you know. Someone you met online who needs money by crypto is a scammer.":
    "N'envoyez qu'à des personnes que vous connaissez. Une personne rencontrée en ligne qui a besoin d'argent en crypto est un escroc.",
  "What the World Bank says it costs, country by country":
    "Ce que cela coûte selon la Banque mondiale, pays par pays",
  Crypto: "Crypto",
  "Someone I met online wants me to invest":
    "Une personne rencontrée en ligne veut que j'investisse",
  "How this scam usually goes, and what to do at each step.":
    "Comment cette arnaque se déroule en général, et que faire à chaque étape.",
  "My exchange locked my account": "Ma plateforme a bloqué mon compte",
  "Why it happens, what to send, and where to complain.":
    "Pourquoi cela arrive, quoi envoyer et où se plaindre.",
  "I'm moving to another country": "Je déménage dans un autre pays",
  "What to sort out for your coins, accounts and taxes before you go.":
    "Que régler pour vos cryptos, vos comptes et vos impôts avant de partir.",
  "Give crypto to charity": "Donner des cryptos à une association",
  "Coins or money, how to check the charity, and which papers you need.":
    "Cryptos ou argent, comment vérifier l'association et quels papiers il vous faut.",
  "Is a crypto card worth it?": "Une carte crypto vaut-elle le coup ?",
  "What it brings or costs in a year, next to your normal card.":
    "Ce qu'elle rapporte ou coûte en un an, à côté de votre carte habituelle.",
  "We only write to each other, and money hasn't come up":
    "Nous ne faisons que nous écrire, et il n'a pas été question d'argent",
  "It can be real, so take your time": "C'est peut-être sincère, alors prenez votre temps",
  "Scammers often write kindly for weeks before they say a word about money.":
    "Les escrocs écrivent souvent gentiment pendant des semaines avant de dire un mot sur l'argent.",
  "Look up their pictures with an image search. Stolen ones often show up under other names.":
    "Cherchez ses photos avec une recherche d'images. Les photos volées apparaissent souvent sous d'autres noms.",
  "Ask for a video call or a meeting. Again and again there is a reason why it can't be? That is a bad sign.":
    "Demandez un appel vidéo ou une rencontre. Il y a chaque fois une raison pour que ce soit impossible ? C'est mauvais signe.",
  "Tell a friend or someone in your family about them. Others see things that you don't.":
    "Parlez-en à un ami ou à quelqu'un de votre famille. Les autres voient des choses que vous ne voyez pas.",
  "Stop as soon as they mention investing, crypto or a loan.":
    "Arrêtez dès qu'il est question d'investir, de crypto ou d'un prêt.",
  "They told me how they make money with crypto, or offer to show me":
    "On m'a raconté comment gagner de l'argent avec les cryptos, ou proposé de me montrer",
  "This is how the scam begins": "C'est ainsi que l'arnaque commence",
  "Someone you never met in person has no reason to make you rich. This is the most costly kind of crypto scam there is.":
    "Une personne que vous n'avez jamais vue en vrai n'a aucune raison de vous rendre riche. C'est l'arnaque crypto qui coûte le plus cher.",
  "Don't open their link, and don't install their app. The website looks real, but it belongs to them.":
    "N'ouvrez pas son lien et n'installez pas son application. Le site semble vrai, mais il lui appartient.",
  "Don't buy a small amount to try it out either. That small win is part of the plan.":
    "N'achetez pas non plus un petit montant pour essayer. Ce petit gain fait partie du plan.",
  "Don't explain yourself. Block them, and tell the app or website where you met.":
    "Ne vous justifiez pas. Bloquez cette personne, et prévenez l'application ou le site de rencontre.",
  "I put money in, and I can see my profit grow":
    "J'ai versé de l'argent, et je vois mon gain augmenter",
  "That profit is only a number on their website": "Ce gain n'est qu'un chiffre sur leur site",
  "The money went to them the moment you sent it. That you could take a little out at first proves nothing.":
    "L'argent est allé aux escrocs dès que vous l'avez envoyé. Avoir pu en retirer un peu au début ne prouve rien.",
  "Don't put in any more, whatever happens to the number.":
    "N'ajoutez plus rien, quoi que fasse le chiffre.",
  "Don't tell them that you know. Save the messages, addresses and links to the transactions first, and then block them.":
    "Ne dites pas que vous avez compris. Gardez d'abord les messages, les adresses et les liens vers les transactions, puis bloquez.",
  "Tell your bank and the exchange you paid from today. What hasn't gone through yet can sometimes be stopped.":
    "Prévenez aujourd'hui votre banque et la plateforme d'où vous avez payé. Ce qui n'est pas encore passé peut parfois être arrêté.",
  "Report it to the police. In the US, that is the FBI at ic3.gov.":
    "Signalez-le à la police. Aux États-Unis, c'est le FBI sur ic3.gov.",
  "I want my money out, but have to pay a tax or a fee first":
    "Je veux récupérer mon argent, mais je dois d'abord payer une taxe ou des frais",
  "Don't pay it, as nothing will come out": "Ne payez pas, car rien ne sortira",
  "After this payment there is always another one. A real exchange takes its fee from what you have there.":
    "Après ce paiement, il y en a toujours un autre. Une vraie plateforme prend ses frais sur ce que vous y avez.",
  "Stop paying today, even if they threaten that you lose everything.":
    "Arrêtez de payer dès aujourd'hui, même si on vous menace de tout perdre.",
  "Save the messages, addresses and links to the transactions, and then block them.":
    "Gardez les messages, les adresses et les liens vers les transactions, puis bloquez.",
  "Tell your bank and your exchange, and report it to the police.":
    "Prévenez votre banque et votre plateforme, et signalez-le à la police.",
  "Expect a second scam. People who offer to get your money back, for a fee, often work with the first ones.":
    "Attendez-vous à une deuxième arnaque. Les gens qui proposent de récupérer votre argent contre paiement travaillent souvent avec les premiers.",
  "They threaten me, or want to show my pictures to others":
    "On me menace, ou on veut montrer mes photos à d'autres",
  "Don't pay, and don't stay alone with it": "Ne payez pas, et ne restez pas seul face à cela",
  "Whoever pays is asked for more. The police know this, and you did nothing wrong.":
    "On réclame davantage à ceux qui paient. La police connaît cela, et vous n'avez rien fait de mal.",
  "Save what they wrote, and then stop answering.":
    "Gardez ce qu'on vous a écrit, puis ne répondez plus.",
  "Report them to the app or website, and ask it to take the pictures down.":
    "Signalez-le à l'application ou au site, et demandez le retrait des photos.",
  "Go to the police. They see this every day.": "Allez à la police. Elle voit cela tous les jours.",
  "Talk to someone you trust today. If it gets too much, call a crisis line in your country.":
    "Parlez-en aujourd'hui à une personne de confiance. Si c'est trop dur, appelez une ligne d'écoute de votre pays.",
  "It is happening to someone close to me": "Cela arrive à l'un de mes proches",
  "Be on their side": "Soyez de son côté",
  "They trust that person, and may be ashamed. Whoever is told that they are stupid stops talking.":
    "Votre proche fait confiance à cette personne, et a peut-être honte. Quand on se fait traiter d'idiot, on ne dit plus rien.",
  "Ask questions instead of proving it. Have you met? Could you take all of the money out today?":
    "Posez des questions plutôt que de prouver. Vous êtes-vous rencontrés ? Pourrais-tu retirer tout l'argent aujourd'hui ?",
  "Look at this page together, or at a report about someone it happened to.":
    "Regardez ensemble cette page, ou un reportage sur quelqu'un à qui c'est arrivé.",
  "Suggest a test: taking out the whole amount. The excuse that follows often says it all.":
    "Proposez un test : retirer toute la somme. L'excuse qui suit en dit souvent long.",
  "Is money going out right now? Call their bank with them. It can often hold a payment back.":
    "De l'argent part en ce moment ? Appelez sa banque ensemble. Elle peut souvent retenir un paiement.",
  "A message that seems meant for someone else, or a match on a dating app.":
    "Un message qui semble destiné à quelqu'un d'autre, ou une rencontre sur une application.",
  "Many kind messages, soon on WhatsApp or Telegram, but never a real meeting.":
    "Beaucoup de messages gentils, vite sur WhatsApp ou Telegram, mais jamais de vraie rencontre.",
  "They mention, almost by chance, how much they earn with crypto.":
    "On vous dit, presque par hasard, combien les cryptos rapportent.",
  "They help you with a first small amount, and let you take the profit out.":
    "On vous aide pour un premier petit montant, et on vous laisse retirer le gain.",
  "You put in much more. When you want it back, there is a tax, a fee or a problem.":
    "Vous versez bien plus. Quand vous voulez le récupérer, il y a une taxe, des frais ou un problème.",
  "In 2025, people reported $7.2 billion lost to crypto investment scams to the FBI. Many of them began with a friendly message. It happens to clever people, too.":
    "En 2025, $7.2 milliards perdus dans des arnaques à l'investissement crypto ont été signalés au FBI. Beaucoup ont commencé par un message amical. Cela arrive aussi à des gens intelligents.",
  "It asks me for documents or answers": "Elle me demande des documents ou des réponses",
  "The usual reason, and it can be solved": "La raison la plus courante, et cela se règle",
  "Exchanges must know who their customers are and where larger amounts come from. The law asks for it.":
    "Les plateformes doivent savoir qui sont leurs clients et d'où viennent les gros montants. La loi l'exige.",
  "Open the app or type the address yourself, and answer there. Never go through a link in an email, as it may be fake.":
    "Ouvrez l'application ou tapez vous-même l'adresse, et répondez là. Ne passez jamais par un lien reçu par e-mail, il peut être faux.",
  "Send a clear picture of a valid ID, with all four corners. The name and address must match your account.":
    "Envoyez une image nette d'une pièce d'identité valide, avec les quatre coins. Le nom et l'adresse doivent correspondre à votre compte.",
  "Do they ask where the money comes from? A bank statement, a payslip or the receipt of a sale is usually enough.":
    "On vous demande d'où vient l'argent ? Un relevé bancaire, une fiche de paie ou le reçu d'une vente suffit en général.",
  "Answer truthfully, and write down the day and the number of your case.":
    "Répondez honnêtement, et notez le jour et le numéro de votre dossier.",
  "I can't sign in any more": "Je ne peux plus me connecter",
  "It may be protecting you": "C'est peut-être pour vous protéger",
  "A new phone, a new password or a login from another place often locks an account for a while.":
    "Un nouveau téléphone, un nouveau mot de passe ou une connexion depuis un autre lieu bloque souvent un compte pour un moment.",
  "Did you do that yourself? If not, change the password of your email first, as someone else may be in it.":
    "Est-ce bien vous ? Sinon, changez d'abord le mot de passe de votre messagerie, car quelqu'un d'autre y a peut-être accès.",
  "Use “Forgot password” or “Unlock account” on the exchange's own website, and follow each step.":
    "Utilisez « Mot de passe oublié » ou « Débloquer le compte » sur le site même de la plateforme, et suivez chaque étape.",
  "Then wait as long as it says. A second try often starts the wait again.":
    "Attendez ensuite le temps indiqué. Un second essai relance souvent l'attente.",
  "Never look for a support number with a search engine. Those are often scammers.":
    "Ne cherchez jamais un numéro d'assistance dans un moteur de recherche. Ce sont souvent des escrocs.",
  "I can sign in, but can't send or take anything out":
    "Je peux me connecter, mais rien envoyer ni retirer",
  "Something is being checked": "Quelque chose est en cours de vérification",
  "After a new password, a new device or a fresh payment from your bank, many exchanges hold money for some days.":
    "Après un nouveau mot de passe, un nouvel appareil ou un virement récent de votre banque, beaucoup de plateformes retiennent l'argent quelques jours.",
  "Look for a message in the app that says why, and until when.":
    "Cherchez dans l'application un message qui dit pourquoi, et jusqu'à quand.",
  "Did the money just come from your bank? Until it has really arrived, it often can't go out again.":
    "L'argent vient d'arriver de votre banque ? Tant qu'il n'est pas vraiment arrivé, il ne peut souvent pas repartir.",
  "Try whether you can still sell and send the money to your own bank account. Some exchanges allow that.":
    "Essayez de vendre et d'envoyer l'argent sur votre propre compte bancaire. Certaines plateformes le permettent.",
  "Did a payment come in from an address you don't know well? Say what it was for, and send the link to it.":
    "Un paiement est arrivé d'une adresse que vous connaissez mal ? Dites à quoi il correspond, et envoyez son lien.",
  "I sent everything, but nothing happens": "J'ai tout envoyé, mais rien ne se passe",
  "Now make it a formal complaint": "Faites-en maintenant une réclamation officielle",
  "A complaint goes to other people than a question to the support, and they usually have to answer in time.":
    "Une réclamation est lue par d'autres personnes qu'une question à l'assistance, et elles doivent en général répondre dans un délai.",
  "Take pictures of your balance, your last payments and every message, with the date.":
    "Faites des captures de votre solde, de vos derniers paiements et de chaque message, avec la date.",
  "Look for “Complaints” on the exchange's website or in its terms, and write there. Put the word complaint in the first line.":
    "Cherchez « Réclamations » sur le site de la plateforme ou dans ses conditions, et écrivez là. Mettez le mot réclamation dans la première ligne.",
  "Ask three things: what is the reason, what do you still need from me, and by when will it be solved?":
    "Demandez trois choses : quelle est la raison, que vous faut-il encore de ma part, et quand sera-ce réglé ?",
  "No good answer? Then go to the authority. You find it below.":
    "Pas de bonne réponse ? Adressez-vous alors à l'autorité. Vous la trouvez plus bas.",
  "It is closing my account for good": "Elle ferme mon compte pour de bon",
  "It may do so, but the money is still yours": "Elle en a le droit, mais l'argent reste à vous",
  "Exchanges can end a contract and often don't say why. What you own there has to come back to you, unless a court or the law holds it.":
    "Les plateformes peuvent mettre fin à un contrat, souvent sans dire pourquoi. Ce que vous y avez doit vous revenir, sauf si un tribunal ou la loi le retient.",
  "Take everything out before the last day it names. After that, it gets much slower.":
    "Retirez tout avant le dernier jour indiqué. Après, c'est beaucoup plus lent.",
  "Send a small amount to your new address first, and then the rest.":
    "Envoyez d'abord un petit montant à votre nouvelle adresse, puis le reste.",
  "Download all your purchases and sales now. You need them for your taxes, and can't get them later.":
    "Téléchargez maintenant tous vos achats et ventes. Il vous les faut pour vos impôts, et vous ne pourrez plus les obtenir ensuite.",
  "Can't you take it out? Then write a formal complaint, and go to the authority after that.":
    "Impossible de le retirer ? Faites alors une réclamation officielle, puis adressez-vous à l'autorité.",
  "I have to pay something to unlock it": "Je dois payer quelque chose pour le débloquer",
  "That is a scam": "C'est une arnaque",
  "No real exchange wants a payment, a tax or a deposit to unlock an account. The exchange itself may be fake.":
    "Aucune vraie plateforme n'exige un paiement, une taxe ou un dépôt pour débloquer un compte. La plateforme elle-même est peut-être fausse.",
  "Don't pay, and don't send your recovery phrase or a code.":
    "Ne payez pas, et n'envoyez ni votre phrase de récupération ni un code.",
  "Did the message come by email, text or phone? Then open the real app yourself. Your account may be fine.":
    "Le message est venu par e-mail, SMS ou téléphone ? Ouvrez alors vous-même la vraie application. Votre compte va peut-être bien.",
  "Did someone you met online show you this exchange? Then your money is most likely gone, and more would be too.":
    "C'est une personne rencontrée en ligne qui vous a montré cette plateforme ? Alors votre argent est très probablement perdu, et vous en perdriez davantage.",
  "Save everything, and report it.": "Gardez tout, et signalez-le.",
  "The consumer office CFPB sends your complaint to the company. Most answer within 15 days. The office in your state that oversees banks can help as well.":
    "Le bureau des consommateurs CFPB transmet votre réclamation à l'entreprise. La plupart répondent sous 15 jours. Le bureau de votre État qui surveille les banques peut aussi aider.",
  "Complain to the CFPB": "Se plaindre auprès du CFPB",
  "European Union": "Union européenne",
  "Complaining to a crypto company is free, and it should decide within two months. After that, you can go to the authority of the country it is licensed in.":
    "Se plaindre auprès d'une société crypto est gratuit, et elle doit en principe décider sous deux mois. Ensuite, vous pouvez saisir l'autorité du pays où elle a son agrément.",
  "The EU's rules for complaints": "Les règles de l'UE sur les réclamations",
  Elsewhere: "Ailleurs",
  "Look in the terms of the exchange for the authority that oversees it. The one in your country that oversees banks can tell you who is responsible.":
    "Cherchez dans les conditions de la plateforme quelle autorité la surveille. Celle qui surveille les banques dans votre pays peut vous dire qui est compétent.",
  "The United States": "Les États-Unis",
  "The US still taxes you, wherever you live":
    "Les États-Unis vous imposent toujours, où que vous viviez",
  "Citizens and people with a green card pay US tax on their gains all over the world, even after they moved.":
    "Les citoyens et les titulaires d'une carte verte paient l'impôt américain sur leurs gains dans le monde entier, même après leur départ.",
  "Keep filing a US tax return each year, and report your sales in it.":
    "Continuez à remplir chaque année une déclaration américaine, et indiquez-y vos ventes.",
  "Ask how tax you pay in the new country counts in the US, so that you don't pay twice.":
    "Demandez comment l'impôt payé dans le nouveau pays compte aux États-Unis, pour ne pas payer deux fois.",
  "Do you want to give up your passport or green card? Get advice first. It can count as if you had sold everything.":
    "Vous voulez renoncer à votre passeport ou carte verte ? Faites-vous conseiller avant. Cela peut compter comme si vous aviez tout vendu.",
  "An exchange in your new country may count as a foreign account that you have to report.":
    "Une plateforme de votre nouveau pays peut compter comme un compte étranger à déclarer.",
  "Leaving counts as if you had sold": "Partir compte comme si vous aviez vendu",
  "Canada treats your coins as sold at their price on the day you leave, even if you keep them. A gain is taxed.":
    "Le Canada considère vos cryptos comme vendues au prix du jour de votre départ, même si vous les gardez. Le gain est imposé.",
  "Write down what each coin was worth on the day you left, and what you paid for it.":
    "Notez ce que valait chaque crypto le jour de votre départ, et ce que vous l'aviez payée.",
  "Work out the tax before you go, as you need money for it, and not coins.":
    "Calculez l'impôt avant de partir, car il vous faut de l'argent pour le payer, pas des cryptos.",
  "You can ask to pay later, when you really sell. That has to be done by April 30 of the next year.":
    "Vous pouvez demander à payer plus tard, quand vous vendrez vraiment. Il faut le faire au plus tard le 30 avril de l'année suivante.",
  "Did you own more than $25,000 in Canadian dollars in all? Then you also have to hand in a list of it.":
    "Vous possédiez en tout plus de $25,000 en dollars canadiens ? Vous devez alors aussi en remettre une liste.",
  "Leaving counts as if you had sold, unless you choose otherwise":
    "Partir compte comme si vous aviez vendu, sauf si vous choisissez autrement",
  "Australia works out your gain at the price of the day on which you stop living there for tax. You can also choose to leave that out.":
    "L'Australie calcule votre gain au prix du jour où vous cessez d'y vivre pour l'impôt. Vous pouvez aussi choisir de ne pas le compter.",
  "Write down what each coin was worth on that day, and what you paid for it.":
    "Notez ce que valait chaque crypto ce jour-là, et ce que vous l'aviez payée.",
  "If you leave the gain out, Australia taxes the whole gain when you sell later, also what came after you left.":
    "Si vous ne comptez pas le gain, l'Australie imposera tout le gain à la vente, y compris celui d'après votre départ.",
  "Compare both with a tax adviser before you hand in your tax return for that year.":
    "Comparez les deux avec un conseiller fiscal avant de remettre votre déclaration de cette année-là.",
  "Being away for a while isn't the same as leaving. Find out first whether you still count as living there.":
    "S'absenter un temps n'est pas partir. Vérifiez d'abord si vous comptez encore comme résident.",
  "It depends on how long you had the coins":
    "Cela dépend de la durée pendant laquelle vous avez eu les cryptos",
  "Leaving counts as a sale at the price of that day. Coins you had for 365 days or more are left out.":
    "Partir compte comme une vente au prix de ce jour. Les cryptos détenues 365 jours ou plus ne comptent pas.",
  "Find out for each purchase on which day it was. That decides everything here.":
    "Retrouvez le jour de chaque achat. Ici, c'est ce qui décide de tout.",
  "If some coins are almost a year old, a later moving day can save tax.":
    "Si certaines cryptos ont presque un an, déménager un peu plus tard peut réduire l'impôt.",
  "Keep the proof of those days, as you may be asked for it years later.":
    "Gardez les preuves de ces dates, car on peut vous les demander des années plus tard.",
  "Autoridade Tributária": "Autoridade Tributária",
  "The United Kingdom": "Le Royaume-Uni",
  "Leaving isn't taxed, but coming back soon can be":
    "Partir n'est pas imposé, mais revenir vite peut l'être",
  "Did you live there for at least 4 of the last 7 tax years, and do you come back within 5 years? Then gains from in between can be taxed.":
    "Y avez-vous vécu au moins 4 des 7 dernières années fiscales, et revenez-vous dans les 5 ans ? Les gains faits entre-temps peuvent alors être imposés.",
  "Find out from which day you no longer count as living there for tax. It isn't always the day you fly.":
    "Vérifiez à partir de quel jour vous ne comptez plus comme résident fiscal. Ce n'est pas toujours le jour du vol.",
  "Do you want to sell while you are away? Think first about whether you may come back.":
    "Vous voulez vendre pendant votre absence ? Demandez-vous d'abord si vous pourriez revenir.",
  "Tell the tax office that you leave, and keep the proof of your moving day.":
    "Prévenez le fisc de votre départ, et gardez la preuve du jour de votre déménagement.",
  "Ask one question before you go": "Posez une question avant de partir",
  "Is there a tax on leaving, and does it count for coins? Germany, France and Spain, for example, have one for shares in companies, but not for coins you hold yourself.":
    "Y a-t-il un impôt au départ, et concerne-t-il les cryptos ? L'Allemagne, la France et l'Espagne, par exemple, en ont un sur les parts de sociétés, mais pas sur les cryptos que vous détenez vous-même.",
  "Ask a tax adviser or the tax office, and get the answer in writing. Such rules change often.":
    "Demandez à un conseiller fiscal ou au fisc, et obtenez une réponse écrite. Ces règles changent souvent.",
  "Ask the same in the new country: does it count from the price you once paid, or from the day you arrive?":
    "Posez la même question dans le nouveau pays : compte-t-on à partir du prix payé, ou du jour de votre arrivée ?",
  "Is the tax lower where you live now? Then it can be better to sell before you move, and the other way around.":
    "L'impôt est-il plus bas là où vous vivez ? Il peut alors valoir mieux vendre avant de partir, et inversement.",
  "Find out from which day you count as living in the new country. That day decides who may tax you.":
    "Vérifiez à partir de quel jour vous comptez comme résident du nouveau pays. Ce jour décide de qui peut vous imposer.",
  "Download all purchases and sales from every exchange. After you close an account, you often can't.":
    "Téléchargez tous les achats et ventes de chaque plateforme. Une fois le compte fermé, c'est souvent impossible.",
  "Ask each exchange whether it works in the new country. Some close your account, or stop offering some coins.":
    "Demandez à chaque plateforme si elle fonctionne dans le nouveau pays. Certaines ferment votre compte, ou cessent de proposer certaines cryptos.",
  "Take open orders back and empty the cash in your account before you change your country. Some exchanges want that.":
    "Annulez les ordres ouverts et videz l'argent de votre compte avant de changer de pays. Certaines plateformes l'exigent.",
  "Tell the exchange your new address once you live there. Pretending to be in the old country can get your account locked.":
    "Donnez votre nouvelle adresse à la plateforme dès que vous y vivez. Faire semblant d'être encore dans l'ancien pays peut faire bloquer votre compte.",
  "Keep your old phone number until every account has the new one. Otherwise the codes go to a number you no longer have.":
    "Gardez votre ancien numéro de téléphone jusqu'à ce que tous vos comptes aient le nouveau. Sinon, les codes iront à un numéro que vous n'avez plus.",
  "Coins in a wallet of your own move with you. Take your recovery phrase in your hand luggage, and don't send it by mail or email.":
    "Les cryptos de votre propre portefeuille déménagent avec vous. Prenez votre phrase de récupération en bagage à main, et ne l'envoyez ni par courrier ni par e-mail.",
  "Write down the price of each coin on the day you leave and on the day you arrive.":
    "Notez le prix de chaque crypto le jour de votre départ et le jour de votre arrivée.",
  "More than a year": "Plus d'un an",
  "A year or less": "Un an ou moins",
  "Type the address of the charity yourself. Scammers copy whole websites and change only the address for the coins.":
    "Tapez vous-même l'adresse de l'association. Les escrocs copient des sites entiers et ne changent que l'adresse pour les cryptos.",
  "Look it up in the list of your country's tax office. In the US, only a gift to one on that list counts for your taxes.":
    "Cherchez-la dans la liste du fisc de votre pays. Aux États-Unis, seul un don à une association de cette liste compte pour vos impôts.",
  "Did someone ask you by phone, message or in a video of a famous person? Hang up, and go to the charity's own website.":
    "On vous l'a demandé par téléphone, par message ou dans une vidéo d'une célébrité ? Raccrochez, et allez sur le site de l'association elle-même.",
  "Ask which coins it takes, and on which network. What goes to the wrong network is often lost.":
    "Demandez quelles cryptos elle accepte, et sur quel réseau. Ce qui part sur le mauvais réseau est souvent perdu.",
  "Send a small amount first. Nobody can undo a gift in crypto.":
    "Envoyez d'abord un petit montant. Personne ne peut annuler un don en crypto.",
  "Ask for a receipt with the day, the coin and the number of coins.":
    "Demandez un reçu avec le jour, la crypto et la quantité.",
  "For $250 or more, you need that receipt in writing before you file your taxes.":
    "À partir de $250, il vous faut ce reçu par écrit avant de déclarer vos impôts.",
  "Above $500, a form called 8283 goes with your tax return.":
    "Au-dessus de $500, un formulaire nommé 8283 accompagne votre déclaration.",
  "Above $5,000, you need an appraisal by an expert, even though everyone can look up the price.":
    "Au-dessus de $5,000, il vous faut l'évaluation d'un expert, même si tout le monde peut consulter le prix.",
  "Without listing your deductions one by one, only gifts of money count since 2026, up to $1,000, or $2,000 for a couple. Coins don't.":
    "Si vous ne détaillez pas vos déductions une par une, seuls les dons en argent comptent depuis 2026, jusqu'à $1,000, ou $2,000 pour un couple. Pas les cryptos.",
  "Money or digital dollars, such as USDC": "De l'argent ou des dollars numériques, comme l'USDC",
  "Coins that go up and down, such as Bitcoin":
    "Des cryptos qui montent et baissent, comme Bitcoin",
  "Someone I met online wants me to invest in crypto":
    "Une personne rencontrée en ligne veut que j'investisse dans la crypto",
  "Is someone from a dating app or a chat telling you about crypto? See how this scam usually goes, and what to do at each step.":
    "Quelqu'un d'une application de rencontre ou d'un chat vous parle de crypto ? Voyez comment cette arnaque se déroule en général, et que faire à chaque étape.",
  "How this scam usually goes, and what to do at each step":
    "Comment cette arnaque se déroule en général, et que faire à chaque étape",
  "How far has it gone?": "Où en êtes-vous ?",
  "How it usually goes": "Comment cela se passe en général",
  "Crypto exchange locked my account: what now?":
    "Une plateforme crypto a bloqué mon compte : que faire ?",
  "Why an exchange locks or limits an account, what to send, how long to wait, and where to complain when it doesn't answer.":
    "Pourquoi une plateforme bloque ou limite un compte, quoi envoyer, combien de temps attendre et où se plaindre quand elle ne répond pas.",
  "Why it happens, what to send, and where to complain":
    "Pourquoi cela arrive, quoi envoyer et où se plaindre",
  "What does the exchange say?": "Que dit la plateforme ?",
  "If it doesn't answer": "Si elle ne répond pas",
  "Moving to another country with crypto": "Déménager dans un autre pays avec des cryptos",
  "What to sort out before you move: which countries tax your coins when you leave, what happens to your exchange accounts, and what to write down.":
    "Que régler avant de déménager : quels pays imposent vos cryptos au départ, ce que deviennent vos comptes sur les plateformes et que noter.",
  "What to sort out for your coins, accounts and taxes before you go":
    "Que régler pour vos cryptos, vos comptes et vos impôts avant de partir",
  "Which country are you leaving?": "Quel pays quittez-vous ?",
  "This is no tax advice. With larger amounts, ask an adviser who knows both countries.":
    "Ceci n'est pas un conseil fiscal. Pour de gros montants, consultez un conseiller qui connaît les deux pays.",
  "Before you go, wherever you live": "Avant de partir, où que vous viviez",
  "Give crypto to charity: coins or money?":
    "Donner des cryptos à une association : cryptos ou argent ?",
  "See whether giving the coins themselves leaves more for the charity than selling them first, how to check a charity, and which papers you need.":
    "Voyez si donner les cryptos elles-mêmes laisse plus à l'association que de les vendre d'abord, comment vérifier une association et quels papiers il vous faut.",
  "Give the coins themselves": "Donnez les cryptos elles-mêmes",
  "If you sold them first, {0} would go to tax. The charity pays no tax when it sells them, and you can usually deduct their full value.":
    "Si vous les vendiez d'abord, {0} partiraient en impôt. L'association ne paie pas d'impôt en les vendant, et vous pouvez en général déduire leur valeur entière.",
  "Wait until you had them for more than a year, if you can":
    "Si possible, attendez de les avoir depuis plus d'un an",
  "Until then, you can only deduct what you once paid for the coins, and not what they are worth now.":
    "D'ici là, vous ne pouvez déduire que ce que vous avez payé les cryptos, et non ce qu'elles valent maintenant.",
  "Sell first, and give the money": "Vendez d'abord, et donnez l'argent",
  "These coins are worth less than you paid. If you sell them yourself, you can use the loss for your taxes. If you give them away, it is gone.":
    "Ces cryptos valent moins que ce que vous les avez payées. Si vous les vendez vous-même, vous pouvez utiliser la perte pour vos impôts. Si vous les donnez, elle est perdue.",
  "It makes no difference for your taxes": "Cela ne change rien pour vos impôts",
  "Without tax on a sale, do what is easier for you and the charity.":
    "Sans impôt sur une vente, faites au plus simple pour vous et pour l'association.",
  "The charity gets, if you give the coins": "L'association reçoit, si vous donnez les cryptos",
  "If you sell, pay the tax and give the rest": "Si vous vendez, payez l'impôt et donnez le reste",
  "These are the rules in the US. In other countries, giving coins away can count as a sale. Ask before you send.":
    "Ce sont les règles des États-Unis. Dans d'autres pays, donner des cryptos peut compter comme une vente. Demandez avant d'envoyer.",
  "Coins or money, how to check the charity, and which papers you need":
    "Cryptos ou argent, comment vérifier l'association et quels papiers il vous faut",
  "What the coins are worth now, in {0}": "Ce que valent les cryptos maintenant, en {0}",
  "What you paid for them, in {0}": "Ce que vous les avez payées, en {0}",
  "Your tax on profits, in %": "Votre impôt sur les gains, en %",
  "How long have you had them?": "Depuis combien de temps les avez-vous ?",
  "Is it a real charity?": "Est-ce une vraie association ?",
  "The US list of charities": "La liste américaine des associations",
  "Papers for your taxes in the US": "Les papiers pour vos impôts aux États-Unis",
  "What the US tax office says about giving coins":
    "Ce que dit le fisc américain sur le don de cryptos",
  "What paying with a crypto card really brings or costs in a year, with its fees and taxes, compared with your normal card.":
    "Ce que payer avec une carte crypto rapporte ou coûte vraiment en un an, avec ses frais et impôts, comparé à votre carte habituelle.",
  "The crypto card brings you {0} more a year": "La carte crypto vous rapporte {0} de plus par an",
  "Only as long as it keeps paying that much back. Many cards lowered it after a while.":
    "Seulement tant qu'elle reverse autant. Beaucoup de cartes ont baissé ce taux avec le temps.",
  "Your normal card is better by {0} a year": "Votre carte habituelle est meilleure de {0} par an",
  "With the numbers you entered, the crypto card isn't worth it.":
    "Avec les chiffres saisis, la carte crypto n'en vaut pas la peine.",
  "It makes no real difference": "Il n'y a pas de vraie différence",
  "Then your normal card is easier, as there is less to keep track of.":
    "Votre carte habituelle est alors plus simple, car il y a moins à suivre.",
  "Crypto card": "Carte crypto",
  "Your normal card": "Votre carte habituelle",
  "is what it costs you in a year": "c'est ce qu'elle vous coûte en un an",
  "is what you get in a year": "c'est ce que vous recevez en un an",
  "This includes {0} of tax on the profit of the coins you spend.":
    "Cela comprend {0} d'impôt sur le gain des cryptos que vous dépensez.",
  "What it brings or costs in a year, next to your normal card":
    "Ce qu'elle rapporte ou coûte en un an, à côté de votre carte habituelle",
  "What you spend in a month, in {0}": "Ce que vous dépensez par mois, en {0}",
  "What the crypto card costs in a month, in {0}": "Ce que coûte la carte crypto par mois, en {0}",
  "What it pays back, in %": "Ce qu'elle reverse, en %",
  "What your normal card pays back, in %": "Ce que reverse votre carte habituelle, en %",
  "What would you pay with?": "Avec quoi paieriez-vous ?",
  "About your coins": "À propos de vos cryptos",
  "What is lost when the card sells coins, in %":
    "Ce qui se perd quand la carte vend des cryptos, en %",
  "How far your coins are up since you bought them, in %":
    "De combien vos cryptos ont monté depuis l'achat, en %",
  "“No fees” is rarely the whole story. Many cards sell your coins below the market price, and don't say by how much.":
    "« Sans frais » est rarement toute l'histoire. Beaucoup de cartes vendent vos cryptos sous le prix du marché, sans dire de combien.",
  "In the US and many other countries, each payment with coins is a sale. Every coffee then belongs in your tax return.":
    "Aux États-Unis et dans beaucoup d'autres pays, chaque paiement en crypto est une vente. Chaque café a alors sa place dans votre déclaration d'impôts.",
  "Look for what else it costs: loading the card, paying abroad, cash from a machine, and months in which you don't use it.":
    "Regardez ce qui coûte encore : charger la carte, payer à l'étranger, retirer du liquide et les mois où vous ne l'utilisez pas.",
  "Is the reward paid in the card's own coin? Then it is worth only what that coin is worth when you sell it.":
    "La récompense est-elle versée dans la crypto de la carte ? Elle ne vaut alors que ce que vaut cette crypto quand vous la vendez.",
  "Do you have to lock coins away for a higher reward? If their price falls, that can cost far more than the card ever brings.":
    "Devez-vous bloquer des cryptos pour une récompense plus élevée ? Si leur prix chute, cela peut coûter bien plus que ce que la carte rapportera jamais.",
  "What is on such a card is usually not protected like money at a bank. Keep only what you will soon spend there.":
    "Ce qui se trouve sur une telle carte n'est en général pas protégé comme l'argent à la banque. N'y gardez que ce que vous dépenserez bientôt.",
  "Crypto in a divorce": "Les cryptos dans un divorce",
  "How coins are found, valued and split, and what to write down.":
    "Comment les cryptos sont trouvées, évaluées et partagées, et que noter.",
  "I get paid in crypto for my work": "Je suis payé en crypto pour mon travail",
  "What to put on an invoice, and how much to keep for taxes.":
    "Que mettre sur une facture, et combien garder pour les impôts.",
  "Crypto in a retirement account": "Des cryptos dans un compte de retraite",
  "Coins of your own, a fund or an account with real coins, after fees and taxes.":
    "Vos propres cryptos, un fonds ou un compte avec de vraies cryptos, après frais et impôts.",
  "Is my crypto insured?": "Mes cryptos sont-elles assurées ?",
  "What is and isn't covered, wherever your crypto is.":
    "Ce qui est couvert ou non, où que soient vos cryptos.",
  "Secure my accounts": "Protéger mes comptes",
  "Email, phone number, passwords and exchange, in the right order.":
    "E-mail, numéro de téléphone, mots de passe et plateforme, dans le bon ordre.",
  "We are only starting": "Nous ne faisons que commencer",
  "Write everything down before anything moves": "Notez tout avant que quoi que ce soit ne bouge",
  "Coins usually count like any other property. Which ones are shared depends on where you live and on when they were bought.":
    "Les cryptos comptent en général comme tout autre bien. Lesquelles sont communes dépend de l'endroit où vous vivez et de leur date d'achat.",
  "Make a list of all coins on one day: which ones, how many, where they are, and what they are worth.":
    "Faites la liste de toutes les cryptos un même jour : lesquelles, combien, où elles sont et ce qu'elles valent.",
  "Download all purchases and sales from every exchange, for all the years you were together.":
    "Téléchargez tous les achats et ventes de chaque plateforme, pour toutes vos années ensemble.",
  "Don't sell, move or hide anything without your lawyer. Many courts forbid it, and everyone can see it later.":
    "Ne vendez, ne déplacez et ne cachez rien sans votre avocat. Beaucoup de tribunaux l'interdisent, et tout le monde peut le voir ensuite.",
  "Do you share a wallet, or does the other person know the recovery phrase? Agree in writing who may touch it.":
    "Partagez-vous un portefeuille, ou l'autre connaît-il la phrase de récupération ? Convenez par écrit de qui peut y toucher.",
  "I think the other person has coins they don't mention":
    "Je crois que l'autre a des cryptos dont il ne parle pas",
  "Coins leave traces": "Les cryptos laissent des traces",
  "Almost everyone buys them with money from a bank. From there, an expert can often follow them from one wallet to the next.":
    "Presque tout le monde les achète avec de l'argent venu d'une banque. De là, un expert peut souvent les suivre d'un portefeuille à l'autre.",
  "Look for payments to exchanges in your shared bank and card statements.":
    "Cherchez des paiements à des plateformes sur vos relevés communs de banque et de carte.",
  "Look at your shared tax returns. In the US, the first page asks about digital assets.":
    "Regardez vos déclarations d'impôts communes. Aux États-Unis, la première page demande si l'on a des actifs numériques.",
  "Tell your lawyer. A court can order the other person and the exchange to show the accounts.":
    "Dites-le à votre avocat. Un tribunal peut ordonner à l'autre et à la plateforme de montrer les comptes.",
  "Don't open their phone, email or wallet in secret. That can be a crime, and can hurt your case.":
    "N'ouvrez pas en secret son téléphone, sa messagerie ou son portefeuille. Cela peut être un délit et nuire à votre dossier.",
  "We are deciding who gets what": "Nous décidons qui reçoit quoi",
  "The same worth isn't always the same share": "La même valeur n'est pas toujours la même part",
  "Two people can each get $10,000 in coins. If one half was bought for $9,000 and the other for $1,000, the second one brings a much larger tax bill.":
    "Deux personnes peuvent recevoir chacune $10,000 en cryptos. Si une moitié a été achetée $9,000 et l'autre $1,000, la seconde entraîne un impôt bien plus élevé.",
  "Ask for each part what was once paid for it, and compare what is left after tax.":
    "Demandez ce qui a été payé pour chaque part, et comparez ce qui reste après impôt.",
  "Agree on the day and the source of the price, because prices move a lot before a divorce is over.":
    "Convenez du jour et de la source du prix, car les prix bougent beaucoup avant la fin d'un divorce.",
  "Splitting each coin in the same way is often the fairest. Then nobody carries more risk than the other.":
    "Partager chaque crypto de la même façon est souvent le plus juste. Personne ne porte alors plus de risque que l'autre.",
  "Put coins that are staked, lent out or locked on the list as well, with the day they come free.":
    "Mettez aussi sur la liste les cryptos en staking, prêtées ou bloquées, avec le jour où elles se libèrent.",
  "I am getting coins from the other person": "Je reçois des cryptos de l'autre",
  "In the US, you also take over the old purchase price":
    "Aux États-Unis, vous reprenez aussi l'ancien prix d'achat",
  "Getting the coins usually isn't taxed there. But when you sell, you pay tax on the whole gain since the other person bought them.":
    "Recevoir les cryptos n'y est en général pas imposé. Mais à la vente, vous payez l'impôt sur tout le gain depuis l'achat par l'autre.",
  "Ask for the day and the price of each purchase. In the US, the other person has to give you those records.":
    "Demandez le jour et le prix de chaque achat. Aux États-Unis, l'autre doit vous donner ces informations.",
  "Make a wallet or an account of your own first. Never take over a wallet whose recovery phrase someone else knows.":
    "Créez d'abord un portefeuille ou un compte à vous. Ne reprenez jamais un portefeuille dont quelqu'un d'autre connaît la phrase de récupération.",
  "Ask for a small amount first, and then the rest.":
    "Demandez d'abord un petit montant, puis le reste.",
  "Keep the agreement and the links to the payments with your tax papers.":
    "Gardez l'accord et les liens vers les paiements avec vos papiers d'impôts.",
  "I am giving coins to the other person": "Je donne des cryptos à l'autre",
  "Send the coins, and think twice before you sell them":
    "Envoyez les cryptos, et réfléchissez bien avant de les vendre",
  "In the US, handing coins over because of the divorce usually isn't taxed. If you sell them first and share the money, it is.":
    "Aux États-Unis, remettre des cryptos en raison du divorce n'est en général pas imposé. Si vous les vendez d'abord pour partager l'argent, si.",
  "Do it within the time in your agreement. In the US, the first year after the divorce is the simplest.":
    "Faites-le dans le délai de votre accord. Aux États-Unis, la première année après le divorce est la plus simple.",
  "Does the other person live outside the US? Ask a tax adviser first, as this rule may not count then.":
    "L'autre vit hors des États-Unis ? Consultez d'abord un conseiller fiscal, car cette règle peut alors ne pas s'appliquer.",
  "Have the address confirmed by phone, and send a small amount first. Nobody can undo a payment in crypto.":
    "Faites confirmer l'adresse par téléphone, et envoyez d'abord un petit montant. Personne ne peut annuler un paiement en crypto.",
  "Hand over the records of what you paid, and keep a copy.":
    "Remettez les preuves de ce que vous avez payé, et gardez une copie.",
  "We are already divorced": "Nous sommes déjà divorcés",
  "Close the doors that are still open": "Fermez les portes encore ouvertes",
  "Someone who once knew your phrase or your passwords may still know them.":
    "Une personne qui a connu votre phrase ou vos mots de passe les connaît peut-être encore.",
  "Did the other person ever see your recovery phrase? Make a new wallet, and send your coins there.":
    "L'autre a-t-il déjà vu votre phrase de récupération ? Créez un nouveau portefeuille et envoyez-y vos cryptos.",
  "Change the passwords of your email and your exchanges, and sign out all other devices.":
    "Changez les mots de passe de votre messagerie et de vos plateformes, et déconnectez tous les autres appareils.",
  "Remove their phone number and email from your accounts.":
    "Retirez son numéro de téléphone et son e-mail de vos comptes.",
  "Change who gets your coins if you die, in your will and with your exchange.":
    "Changez qui reçoit vos cryptos à votre mort, dans votre testament et auprès de votre plateforme.",
  "Every exchange account, with the name on it":
    "Chaque compte sur une plateforme, avec le nom du titulaire",
  "Every wallet: apps, hardware wallets, and old ones too":
    "Chaque portefeuille : applications, portefeuilles matériels, et les anciens aussi",
  "How many of each coin on the agreed day, and its price":
    "Combien il y a de chaque crypto le jour convenu, et son prix",
  "When each was bought, for how much, and with whose money":
    "Quand chacune a été achetée, à quel prix et avec l'argent de qui",
  "Coins that are staked, lent out or locked, and loans against them":
    "Les cryptos en staking, prêtées ou bloquées, et les prêts garantis par elles",
  "NFTs, and shares in crypto funds": "Les NFT, et les parts de fonds crypto",
  "The price in your own currency, such as $500. The number of coins comes second.":
    "Le prix dans votre propre monnaie, par exemple $500. Le nombre de cryptos vient ensuite.",
  "Where the exchange rate comes from, and at what time it counts":
    "D'où vient le taux de change, et à quelle heure il compte",
  "The coin and the network, such as USDC on Base":
    "La crypto et le réseau, par exemple USDC sur Base",
  "Your address for the payment. Confirm it by phone, as scammers change addresses in emails.":
    "Votre adresse pour le paiement. Confirmez-la par téléphone, car les escrocs changent des adresses dans les e-mails.",
  "Until when they have to pay, and who pays the network fee":
    "Jusqu'à quand il faut payer, et qui paie les frais de réseau",
  "What a normal invoice needs: your name, theirs, the date, a number, and tax where it applies":
    "Ce qu'il faut sur une facture normale : votre nom, le leur, la date, un numéro et la taxe s'il y en a une",
  "Write down what the coins were worth in your currency on the day you got them. You pay tax on that, like on any other pay.":
    "Notez ce que valaient les cryptos dans votre monnaie le jour où vous les avez reçues. Vous payez l'impôt là-dessus, comme sur tout autre revenu.",
  "That worth is also your purchase price. If you sell later for more, you pay tax on the rest as well.":
    "Cette valeur est aussi votre prix d'achat. Si vous vendez plus tard plus cher, vous payez aussi l'impôt sur le reste.",
  "Digital dollars such as USDC hardly move. That saves you from most of the trouble on this page.":
    "Les dollars numériques comme l'USDC ne bougent presque pas. Cela vous évite la plupart des soucis de cette page.",
  "In the US, people who work for themselves pay a further tax on top, and usually pay four times a year.":
    "Aux États-Unis, les indépendants paient un impôt de plus, et en général quatre fois par an.",
  "Are you employed? Then your employer normally takes the tax off, as with pay in money.":
    "Vous êtes salarié ? Votre employeur retient alors normalement l'impôt, comme sur un salaire en argent.",
  "Use an address only for work. Everyone you send an invoice to can see what else is on it.":
    "Utilisez une adresse réservée au travail. Tous ceux à qui vous envoyez une facture peuvent voir ce qu'elle contient d'autre.",
  "You can put in up to $7,500 a year in 2027, or $8,600 from the year you turn 50. That is for all your IRAs together.":
    "En 2027, vous pouvez verser jusqu'à $7,500 par an, ou $8,600 dès l'année de vos 50 ans. Cela vaut pour tous vos comptes IRA réunis.",
  "Only money can go in. Coins you already have must be sold first, and that sale is taxed.":
    "Seul de l'argent peut y entrer. Les cryptos que vous avez déjà doivent d'abord être vendues, et cette vente est imposée.",
  "If you take money out before you are 59½, you often pay 10% on top of the normal tax.":
    "Si vous retirez de l'argent avant 59 ans et demi, vous payez souvent 10% en plus de l'impôt normal.",
  "This comparison counts a Roth account: you put in money that was taxed, and take it out without tax. With a traditional one, what you take out is taxed like pay.":
    "Cette comparaison compte un compte Roth : vous versez de l'argent déjà imposé, et le retirez sans impôt. Avec un compte traditionnel, ce que vous retirez est imposé comme un salaire.",
  "In such an account, you can't use a loss for your taxes.":
    "Dans un tel compte, vous ne pouvez pas utiliser une perte pour vos impôts.",
  "A company holds the coins for you. If you keep the keys at home, the tax office may treat it as if you had taken everything out.":
    "Une société garde les cryptos pour vous. Si vous gardez les clés chez vous, le fisc peut considérer que vous avez tout retiré.",
  "Ask for all the fees in writing. Some accounts also charge $250 a year or more, or fees to open and close them.":
    "Demandez tous les frais par écrit. Certains comptes prennent aussi $250 par an ou plus, ou des frais d'ouverture et de fermeture.",
  "Ask whether you can ever get the coins themselves, or only money.":
    "Demandez si vous pourrez un jour recevoir les cryptos elles-mêmes, ou seulement de l'argent.",
  "Did someone call you, or promise a fixed gain? Then stay away. Retirement money is what scammers want most.":
    "On vous a appelé, ou on promet un gain fixe ? Alors passez votre chemin. L'argent de la retraite est ce que les escrocs cherchent le plus.",
  "Crypto can lose more than half within a year. The closer you are to retirement, the less of it should be in there.":
    "Les cryptos peuvent perdre plus de la moitié en un an. Plus la retraite approche, moins il devrait y en avoir.",
  "Coins at an exchange": "Des cryptos sur une plateforme",
  "Not like money at a bank": "Pas comme de l'argent à la banque",
  "No state insurance pays if the exchange fails. Some exchanges have a policy of their own against break-ins, but only for a part of all coins.":
    "Aucune assurance publique ne paie si la plateforme fait faillite. Certaines ont leur propre contrat contre le vol, mais seulement pour une partie des cryptos.",
  "That policy is for a theft from the exchange. If someone gets in with your password, it normally pays nothing.":
    "Ce contrat vise un vol chez la plateforme. Si quelqu'un entre avec votre mot de passe, il ne paie normalement rien.",
  "Look for the word insurance on the website of your exchange, and read what isn't covered.":
    "Cherchez le mot assurance sur le site de votre plateforme, et lisez ce qui n'est pas couvert.",
  "Only keep there what you want to trade soon.":
    "N'y gardez que ce que vous voulez bientôt échanger.",
  "Turn on two-step login with an app or a passkey, as this is the part you can do yourself.":
    "Activez la connexion en deux étapes avec une application ou une clé d'accès, car c'est la part que vous pouvez faire vous-même.",
  "Dollars at an exchange": "Des dollars sur une plateforme",
  "Perhaps, but not against everything": "Peut-être, mais pas contre tout",
  "In the US, dollars that the exchange keeps at an insured bank can be covered up to $250,000. That only pays if the bank fails, and not if the exchange does.":
    "Aux États-Unis, les dollars que la plateforme garde dans une banque assurée peuvent être couverts jusqu'à $250,000. Cela ne paie que si la banque fait faillite, et non la plateforme.",
  "Look up on the website of your exchange where it keeps dollars, and whether it says so clearly.":
    "Cherchez sur le site de votre plateforme où elle garde les dollars, et si elle le dit clairement.",
  "Part of it may be in funds instead of a bank. That part isn't covered.":
    "Une partie peut se trouver dans des fonds plutôt qu'à la banque. Cette partie n'est pas couverte.",
  "Do you have other money at the same bank? It counts towards the same limit.":
    "Avez-vous d'autre argent dans la même banque ? Il compte dans la même limite.",
  "Send dollars you don't need soon back to your own bank.":
    "Renvoyez à votre propre banque les dollars dont vous n'avez pas besoin bientôt.",
  "Coins in a wallet of my own": "Des cryptos dans mon propre portefeuille",
  "Nobody pays if they are stolen or lost": "Personne ne paie si elles sont volées ou perdues",
  "There is no company behind it that could pay. Your protection is your recovery phrase, and that nobody else sees it.":
    "Aucune société derrière ne pourrait payer. Votre protection, c'est votre phrase de récupération, et que personne d'autre ne la voie.",
  "Write the phrase on paper or metal, and keep it in two safe places.":
    "Écrivez la phrase sur papier ou métal, et gardez-la en deux lieux sûrs.",
  "Never type it into a website, and never send it to anyone.":
    "Ne la tapez jamais sur un site, et ne l'envoyez jamais à personne.",
  "With larger amounts, use a hardware wallet.":
    "Pour de gros montants, utilisez un portefeuille matériel.",
  "Special insurers cover large amounts for a yearly price. Mistakes of your own are usually left out.":
    "Des assureurs spécialisés couvrent de gros montants pour un prix annuel. Vos propres erreurs sont en général exclues.",
  "I have home insurance": "J'ai une assurance habitation",
  "It almost never pays for coins": "Elle ne paie presque jamais pour des cryptos",
  "Most policies only cover things you can touch. In 2024, a US court decided that stolen coins aren't such a thing. Of about $170,000, the insurer paid $500.":
    "La plupart des contrats ne couvrent que ce que l'on peut toucher. En 2024, un tribunal américain a jugé que des cryptos volées n'en font pas partie. Sur environ $170,000, l'assureur a payé $500.",
  "Search your policy for the words cryptocurrency, digital and money.":
    "Cherchez dans votre contrat les mots cryptomonnaie, numérique et argent.",
  "Ask your insurer in writing whether stolen coins are covered, and up to how much.":
    "Demandez par écrit à votre assureur si les cryptos volées sont couvertes, et jusqu'à combien.",
  "A stolen hardware wallet may be covered as a device, but not the coins behind it.":
    "Un portefeuille matériel volé peut être couvert comme appareil, mais pas les cryptos derrière.",
  "Were you robbed? Report it to the police and your insurer anyway, as other things may be covered.":
    "Vous avez été volé ? Prévenez tout de même la police et votre assureur, car d'autres choses peuvent être couvertes.",
  "Not insured, even though it says dollar": "Pas assurés, même s'ils s'appellent dollar",
  "A company promises to give you a dollar for each one. If it can't, no state insurance steps in.":
    "Une société promet de vous donner un dollar pour chacun. Si elle ne peut pas, aucune assurance publique n'intervient.",
  "Only use large ones whose reserves are checked and published.":
    "N'utilisez que les grands, dont les réserves sont vérifiées et publiées.",
  "Don't keep all your savings in one of them.": "Ne gardez pas toutes vos économies dans un seul.",
  "Does someone offer insured digital dollars? Look up the bank behind them yourself.":
    "On vous propose des dollars numériques assurés ? Vérifiez vous-même la banque qui est derrière.",
  "Money you can't do without belongs in an insured bank account.":
    "L'argent dont vous ne pouvez pas vous passer a sa place sur un compte bancaire assuré.",
  "A Bitcoin or Ether fund at my broker": "Un fonds Bitcoin ou Ether chez mon courtier",
  "The shares are protected, but not their price": "Les parts sont protégées, mais pas leur prix",
  "In the US, SIPC steps in if a broker fails and your shares are missing, up to $500,000. If the price of Bitcoin falls, or the fund loses coins, it pays nothing.":
    "Aux États-Unis, la SIPC intervient si un courtier fait faillite et que vos parts manquent, jusqu'à $500,000. Si le prix du Bitcoin baisse, ou si le fonds perd des cryptos, elle ne paie rien.",
  "Look on your broker's website for the words Member SIPC.":
    "Cherchez sur le site de votre courtier les mots Member SIPC.",
  "Coins you buy directly at a broker usually aren't covered, even in the same app.":
    "Les cryptos achetées directement chez un courtier ne sont en général pas couvertes, même dans la même application.",
  "Look up who keeps the coins for the fund. It says so in its papers.":
    "Cherchez qui garde les cryptos du fonds. C'est écrit dans ses documents.",
  "“Insured” without a name means nothing. Ask who pays, for what, and up to how much.":
    "« Assuré » sans un nom ne veut rien dire. Demandez qui paie, pour quoi, et jusqu'à combien.",
  "In the UK and the EU, the schemes that protect savings don't cover coins either.":
    "Au Royaume-Uni et dans l'UE, les systèmes qui protègent l'épargne ne couvrent pas non plus les cryptos.",
  "Did someone call or write to offer you insurance for your wallet? That is a scam if they ask for your recovery phrase or want you to move your coins.":
    "On vous a appelé ou écrit pour vous proposer d'assurer votre portefeuille ? C'est une arnaque si on demande votre phrase de récupération ou veut que vous déplaciez vos cryptos.",
  "Insurance never pays because a price fell.":
    "Une assurance ne paie jamais parce qu'un prix a baissé.",
  "How do you sign in to your email?": "Comment vous connectez-vous à votre messagerie ?",
  "With a passkey, a security key or an app that shows codes":
    "Avec une clé d'accès, une clé de sécurité ou une application qui affiche des codes",
  "With a password and a code by text message": "Avec un mot de passe et un code par SMS",
  "Only with a password": "Seulement avec un mot de passe",
  "Start with your email": "Commencez par votre messagerie",
  "Whoever is in your email can ask for a new password almost everywhere else. That is why thieves try it first.":
    "Quiconque entre dans votre messagerie peut demander un nouveau mot de passe presque partout ailleurs. C'est pourquoi les voleurs essaient là d'abord.",
  "Open the security settings of your email. With Gmail, Outlook and iCloud, they are in your account.":
    "Ouvrez les réglages de sécurité de votre messagerie. Avec Gmail, Outlook et iCloud, ils sont dans votre compte.",
  "Add a passkey, or an app that shows codes, such as Google Authenticator.":
    "Ajoutez une clé d'accès, ou une application qui affiche des codes, comme Google Authenticator.",
  "Then take out codes by text message, and your phone number as a way to get back in, if you can.":
    "Retirez ensuite les codes par SMS, et votre numéro de téléphone comme moyen de récupérer l'accès, si possible.",
  "Write down the backup codes on paper, and keep them where you keep important papers.":
    "Notez les codes de secours sur papier, et gardez-les avec vos papiers importants.",
  "Look at the list of devices, and sign out those you don't know.":
    "Regardez la liste des appareils, et déconnectez ceux que vous ne connaissez pas.",
  "Can someone move your phone number to another phone?":
    "Quelqu'un peut-il transférer votre numéro sur un autre téléphone ?",
  "No, I locked it with my phone company": "Non, je l'ai verrouillé auprès de mon opérateur",
  "I don't know, or I haven't locked it": "Je ne sais pas, ou je ne l'ai pas verrouillé",
  "Now lock your phone number": "Verrouillez maintenant votre numéro de téléphone",
  "Thieves talk phone companies into moving a number to their own phone. Then your codes arrive there.":
    "Les voleurs persuadent les opérateurs de transférer un numéro sur leur propre téléphone. Vos codes arrivent alors là.",
  "Open the app of your phone company, or call it, and ask for a lock against moving your number. In the US, it has to offer one for free.":
    "Ouvrez l'application de votre opérateur, ou appelez-le, et demandez un verrou contre le transfert de votre numéro. Aux États-Unis, il doit le proposer gratuitement.",
  "Set a PIN for your account there that you use nowhere else.":
    "Choisissez-y pour votre compte un code PIN que vous n'utilisez nulle part ailleurs.",
  "Does your phone suddenly have no signal? Call the company from another phone right away.":
    "Votre téléphone n'a soudain plus de réseau ? Appelez tout de suite l'opérateur depuis un autre téléphone.",
  "Never read a code to someone who calls you, even if they say they are from the company.":
    "Ne lisez jamais un code à quelqu'un qui vous appelle, même s'il dit venir de l'opérateur.",
  "Do you use the same password twice?": "Utilisez-vous deux fois le même mot de passe ?",
  "No, each account has its own": "Non, chaque compte a le sien",
  "Yes, or almost the same": "Oui, ou presque le même",
  "Now give each account its own password":
    "Donnez maintenant à chaque compte son propre mot de passe",
  "When one website is broken into, thieves try the same password everywhere else within hours.":
    "Quand un site est piraté, les voleurs essaient le même mot de passe partout ailleurs en quelques heures.",
  "Use a password manager, such as the one in your phone, Bitwarden or KeePassXC. It makes long passwords and remembers them.":
    "Utilisez un gestionnaire de mots de passe, comme celui de votre téléphone, Bitwarden ou KeePassXC. Il crée de longs mots de passe et les retient.",
  "Begin with your email, your bank and your exchanges. The rest can wait.":
    "Commencez par votre messagerie, votre banque et vos plateformes. Le reste peut attendre.",
  "Protect the manager itself with a long sentence that only you know.":
    "Protégez le gestionnaire lui-même avec une longue phrase que vous seul connaissez.",
  "Don't keep your recovery phrase in it. That belongs on paper.":
    "N'y gardez pas votre phrase de récupération. Sa place est sur papier.",
  "How do you sign in to your exchange?": "Comment vous connectez-vous à votre plateforme ?",
  "With a code by text message or email, or only a password":
    "Avec un code par SMS ou e-mail, ou seulement un mot de passe",
  "I have no account at an exchange": "Je n'ai pas de compte sur une plateforme",
  "Now your exchange": "Maintenant, votre plateforme",
  "This is where the money is. A code by text message can be caught on the way.":
    "C'est là que se trouve l'argent. Un code par SMS peut être intercepté en route.",
  "Turn on a passkey or an app that shows codes in the security settings, and take out text messages.":
    "Activez dans les réglages de sécurité une clé d'accès ou une application qui affiche des codes, et retirez les SMS.",
  "Turn on the list of allowed addresses. Then coins can only go to addresses you added earlier.":
    "Activez la liste des adresses autorisées. Les cryptos ne peuvent alors aller qu'aux adresses ajoutées auparavant.",
  "Set the word that has to be in every real email from the exchange, if it offers that.":
    "Choisissez le mot qui doit figurer dans chaque vrai e-mail de la plateforme, si elle le propose.",
  "Delete old keys for other programs, often called API keys, and sign out old devices.":
    "Supprimez les anciennes clés pour d'autres programmes, souvent appelées clés API, et déconnectez les anciens appareils.",
  "Turn on a message for each sign-in and each payment.":
    "Activez une notification pour chaque connexion et chaque paiement.",
  "How coins are found, valued and split in a divorce, what is taxed, and what each of you should write down.":
    "Comment les cryptos sont trouvées, évaluées et partagées lors d'un divorce, ce qui est imposé et ce que chacun doit noter.",
  "How coins are found, valued and split, and what to write down":
    "Comment les cryptos sont trouvées, évaluées et partagées, et que noter",
  "Where are you now?": "Où en êtes-vous ?",
  "This is no legal advice. The rules differ from place to place, so ask a lawyer.":
    "Ceci n'est pas un conseil juridique. Les règles varient d'un lieu à l'autre, alors consultez un avocat.",
  "What belongs on the list": "Ce qui doit figurer sur la liste",
  "Getting paid in crypto for work": "Être payé en crypto pour son travail",
  "What to put on an invoice, how much to keep for taxes, and when to change it into money.":
    "Que mettre sur une facture, combien garder pour les impôts et quand changer en argent.",
  "Change {0} into money right away, for taxes":
    "Changez {0} en argent tout de suite, pour les impôts",
  "The tax goes by the price on the day you were paid, even if the coins fall later.":
    "L'impôt suit le prix du jour où vous avez été payé, même si les cryptos baissent ensuite.",
  "Otherwise your coins may not even pay the tax":
    "Sinon, vos cryptos ne suffiront peut-être même pas à payer l'impôt",
  "With this fall, {0} would be missing.": "Avec cette baisse, il manquerait {0}.",
  "What you have left after tax, if the price falls that far":
    "Ce qui vous reste après impôt, si le prix baisse autant",
  "Tax changed into money at once": "Avec l'impôt changé tout de suite en argent",
  "Everything kept in coins": "Avec tout gardé en crypto",
  "Without the tax on a later sale, which depends on when you sell.":
    "Sans l'impôt sur une vente ultérieure, qui dépend du moment où vous vendez.",
  "What to put on an invoice, and how much to keep for taxes":
    "Que mettre sur une facture, et combien garder pour les impôts",
  "What the coins were worth when you got them, in {0}":
    "Ce que valaient les cryptos quand vous les avez reçues, en {0}",
  "Your tax on pay, in %": "Votre impôt sur les revenus, en %",
  "How far the price falls before the tax is due, in %":
    "De combien le prix baisse avant l'échéance de l'impôt, en %",
  "What to put on your invoice": "Que mettre sur votre facture",
  "What the US tax office says about digital assets":
    "Ce que dit le fisc américain sur les actifs numériques",
  "Crypto in a retirement account: is it worth it?":
    "Des cryptos dans un compte de retraite : est-ce intéressant ?",
  "Compare coins of your own, a Bitcoin fund and real coins in a US retirement account, with their fees, taxes and rules.":
    "Comparez vos propres cryptos, un fonds Bitcoin et de vraies cryptos dans un compte de retraite américain, avec leurs frais, impôts et règles.",
  "The account leaves you {0} more": "Le compte vous laisse {0} de plus",
  "With these numbers, the fund is the cheapest way.":
    "Avec ces chiffres, le fonds est la solution la moins chère.",
  "With these numbers, real coins in the account are the cheapest way.":
    "Avec ces chiffres, de vraies cryptos dans le compte sont la solution la moins chère.",
  "The account doesn't pay off with these numbers":
    "Avec ces chiffres, le compte n'est pas intéressant",
  "Its fees cost more than the tax it saves you.":
    "Ses frais coûtent plus que l'impôt qu'il vous épargne.",
  "What you can take out in the end": "Ce que vous pouvez retirer à la fin",
  "Coins of your own, after tax": "Vos propres cryptos, après impôt",
  "A Bitcoin fund in a retirement account": "Un fonds Bitcoin dans un compte de retraite",
  "Real coins in a retirement account": "De vraies cryptos dans un compte de retraite",
  "Nobody knows how the price will move. For coins of your own, exchange fees aren't in it.":
    "Personne ne sait comment le prix évoluera. Pour vos propres cryptos, les frais de plateforme ne sont pas comptés.",
  "What you put in once, in {0}": "Ce que vous versez en une fois, en {0}",
  "For how many years": "Pendant combien d'années",
  "How far the price goes up a year, in %": "De combien le prix monte par an, en %",
  "What the fund costs a year, in %": "Ce que coûte le fonds par an, en %",
  "What the account with real coins takes per purchase and sale, in %":
    "Ce que prend le compte avec de vraies cryptos par achat et vente, en %",
  "Coins of your own, a fund or an account with real coins, after fees and taxes":
    "Vos propres cryptos, un fonds ou un compte avec de vraies cryptos, après frais et impôts",
  "The rules in the US": "Les règles aux États-Unis",
  "The limits for 2027 from the US tax office": "Les limites pour 2027 du fisc américain",
  "Before you open one": "Avant d'en ouvrir un",
  "What is and isn't covered at an exchange, in your own wallet, by home insurance and at a broker.":
    "Ce qui est couvert ou non sur une plateforme, dans votre propre portefeuille, par l'assurance habitation et chez un courtier.",
  "What is and isn't covered, wherever your crypto is":
    "Ce qui est couvert ou non, où que soient vos cryptos",
  "What do you want to know about?": "Que voulez-vous savoir ?",
  "When someone says insured": "Quand quelqu'un dit « assuré »",
  "Secure my accounts, step by step": "Protéger mes comptes, étape par étape",
  "Four questions about your email, phone number, passwords and exchange, and what to do first. Your answers stay with you.":
    "Quatre questions sur votre messagerie, votre numéro, vos mots de passe et votre plateforme, et que faire d'abord. Vos réponses restent chez vous.",
  "Email, phone number, passwords and exchange, in the right order":
    "E-mail, numéro de téléphone, mots de passe et plateforme, dans le bon ordre",
  "Done? Change your answer, and the next step appears.":
    "C'est fait ? Changez votre réponse, et l'étape suivante apparaît.",
  "All four are well locked": "Les quatre sont bien protégés",
  "Look at them again in a year, or when you get a new phone.":
    "Vérifiez-les à nouveau dans un an, ou quand vous changez de téléphone.",
  "Answer the questions, and what to do first appears here.":
    "Répondez aux questions, et ce qu'il faut faire d'abord apparaît ici.",
  "Your answers stay on this page. Nobody else sees them.":
    "Vos réponses restent sur cette page. Personne d'autre ne les voit.",
  "An email with a link or a button": "Un e-mail avec un lien ou un bouton",
  "Don't click, and look in the app instead": "Ne cliquez pas, regardez plutôt dans l'application",
  "The name and even the address of the sender can be faked. If something is really wrong with your account, the app says so too.":
    "Le nom et même l'adresse de l'expéditeur peuvent être falsifiés. S'il y a vraiment un problème avec votre compte, l'application le dit aussi.",
  "Close the email. Open the app, or type the address of your exchange yourself.":
    "Fermez l'e-mail. Ouvrez l'application, ou tapez vous-même l'adresse de votre plateforme.",
  "Is there no message about it? Then the email was most likely fake.":
    "Aucun message à ce sujet ? Alors l'e-mail était très probablement faux.",
  "Look at the address behind the sender's name. One wrong letter is enough to know that it's fake. A right one proves nothing.":
    "Regardez l'adresse derrière le nom de l'expéditeur. Une seule lettre fausse suffit pour savoir que c'est un faux. Une adresse juste ne prouve rien.",
  "Forward it to your exchange, whose website says where to, and then delete it.":
    "Transférez-le à votre plateforme, dont le site dit à quelle adresse, puis supprimez-le.",
  "A text message on my phone": "Un SMS sur mon téléphone",
  "Treat it as fake": "Considérez-le comme faux",
  "A fake text can appear right below the real ones from your exchange, as phones sort them by the sender's name.":
    "Un faux SMS peut apparaître juste sous les vrais de votre plateforme, car les téléphones les classent par nom d'expéditeur.",
  "Don't tap the link, and don't call the number in it.":
    "Ne touchez pas le lien et n'appelez pas le numéro indiqué.",
  "Did you get a code you didn't ask for? Someone may know your password. Open the app and change it.":
    "Avez-vous reçu un code que vous n'avez pas demandé ? Quelqu'un connaît peut-être votre mot de passe. Ouvrez l'application et changez-le.",
  "Never pass on a code, not even to someone who says they need it to stop a theft.":
    "Ne donnez jamais un code, même à quelqu'un qui dit en avoir besoin pour empêcher un vol.",
  "Delete the text, and report it as junk.": "Supprimez le SMS et signalez-le comme indésirable.",
  "Someone is calling me": "Quelqu'un m'appelle",
  "Hang up now": "Raccrochez maintenant",
  "The number on your screen can be faked. That they know your name, your address or your balance proves nothing, as such data has been stolen from exchanges before.":
    "Le numéro affiché peut être falsifié. Qu'ils connaissent votre nom, votre adresse ou votre solde ne prouve rien, car de telles données ont déjà été volées à des plateformes.",
  "Hang up, even if they say that your money is being stolen right now. Rushing you is part of the trick.":
    "Raccrochez, même s'ils disent qu'on vole votre argent en ce moment. Vous presser fait partie du piège.",
  "Open the app yourself, and look whether anything has happened.":
    "Ouvrez vous-même l'application et regardez s'il s'est passé quelque chose.",
  "If you want to talk to someone, start the call or chat from inside the app.":
    "Si vous voulez parler à quelqu'un, lancez l'appel ou le chat depuis l'application.",
  "Never install a program for them, and never share your screen.":
    "N'installez jamais un programme à leur demande, et ne partagez jamais votre écran.",
  "I should move my coins to a safe wallet":
    "On me demande de déplacer mes cryptos vers un portefeuille sûr",
  "That is always a scam": "C'est toujours une arnaque",
  "No exchange asks you to bring your coins to safety. The new wallet belongs to the scammer, even if you made it yourself with a recovery phrase they gave you.":
    "Aucune plateforme ne vous demande de mettre vos cryptos à l'abri. Le nouveau portefeuille appartient à l'escroc, même si vous l'avez créé vous-même avec une phrase de récupération qu'il vous a donnée.",
  "Don't send anything, and stop answering.": "N'envoyez rien et cessez de répondre.",
  "Never use a recovery phrase that someone else gave you.":
    "N'utilisez jamais une phrase de récupération donnée par quelqu'un d'autre.",
  "Did you already send coins? Go on with the page below right away.":
    "Avez-vous déjà envoyé des cryptos ? Passez tout de suite à la page ci-dessous.",
  "Someone from support wrote to me in a chat or on social media":
    "Quelqu'un du support m'a écrit dans un chat ou sur les réseaux sociaux",
  "Real support doesn't write to you first": "Le vrai support ne vous écrit pas en premier",
  "Scammers watch for people who ask a question in public, and then answer as if they were the support.":
    "Les escrocs guettent ceux qui posent une question en public, puis répondent comme s'ils étaient le support.",
  "Block the account, even if it has the right name and picture.":
    "Bloquez le compte, même s'il a le bon nom et la bonne image.",
  "Ask for help only inside the app or on the exchange's own website.":
    "Demandez de l'aide uniquement dans l'application ou sur le site de la plateforme.",
  "Don't look for a support number with a search engine. Fake ones pay to be on top.":
    "Ne cherchez pas un numéro de support avec un moteur de recherche. Les faux paient pour être en tête.",
  "I already clicked, but didn't type anything": "J'ai déjà cliqué, mais je n'ai rien tapé",
  "Probably nothing happened yet": "Il ne s'est sans doute encore rien passé",
  "Opening a page is rarely enough to steal something. What you do next matters.":
    "Ouvrir une page suffit rarement pour voler quelque chose. C'est la suite qui compte.",
  "Close the page. Did it download something? Delete that without opening it.":
    "Fermez la page. A-t-elle téléchargé quelque chose ? Supprimez-le sans l'ouvrir.",
  "Update your phone or computer and its browser.":
    "Mettez à jour votre téléphone ou votre ordinateur et son navigateur.",
  "Look in your exchange's app for sign-ins and devices you don't know.":
    "Cherchez dans l'application de votre plateforme des connexions et des appareils inconnus.",
  "Did you connect a wallet or approve something there? Go on with the page below.":
    "Y avez-vous connecté un portefeuille ou approuvé quelque chose ? Passez à la page ci-dessous.",
  "I already typed my password, a code or my recovery phrase":
    "J'ai déjà tapé mon mot de passe, un code ou ma phrase de récupération",
  "Act now, minutes count": "Agissez maintenant, chaque minute compte",
  "Whoever has them can get in at once. You may still be faster.":
    "Celui qui les a peut entrer aussitôt. Vous pouvez encore être plus rapide.",
  "Was it a recovery phrase? Make a new wallet and send everything there, the most valuable coins first.":
    "Était-ce une phrase de récupération ? Créez un nouveau portefeuille et envoyez-y tout, les cryptos de plus grande valeur d'abord.",
  "Was it a password? Change it in the exchange's own app, and then the one of your email.":
    "Était-ce un mot de passe ? Changez-le dans l'application de la plateforme, puis celui de votre messagerie.",
  "Sign out all other devices, and lock the account if the app offers it.":
    "Déconnectez tous les autres appareils, et bloquez le compte si l'application le permet.",
  "Tell the exchange from inside the app. Ask it to stop all withdrawals.":
    "Prévenez la plateforme depuis l'application. Demandez-lui de bloquer tous les retraits.",
  "Your password, or a code from a text or an app":
    "Votre mot de passe, ou un code reçu par SMS ou affiché par une application",
  "Your recovery phrase, not even a part of it": "Votre phrase de récupération, même en partie",
  "To send coins somewhere, to test or to protect them":
    "D'envoyer des cryptos quelque part, pour tester ou pour les protéger",
  "To install a program so that they can see or control your device":
    "D'installer un programme pour qu'ils puissent voir ou contrôler votre appareil",
  "To keep the call secret from your family or your bank":
    "De cacher l'appel à votre famille ou à votre banque",
  "Save your exchange's address as a bookmark, and only ever go there that way.":
    "Enregistrez l'adresse de votre plateforme dans vos favoris, et passez toujours par là.",
  "Sign in with a passkey where you can. It doesn't work on a fake website, even if you are fooled.":
    "Connectez-vous avec une clé d'accès quand c'est possible. Elle ne marche pas sur un faux site, même si l'on vous trompe.",
  "Some exchanges let you choose a word that stands in each of their real emails. Turn that on.":
    "Certaines plateformes vous laissent choisir un mot qui figure dans chacun de leurs vrais e-mails. Activez cette option.",
  "Use an email address for your exchange that nobody else knows.":
    "Utilisez pour votre plateforme une adresse e-mail que personne d'autre ne connaît.",
  "It has a QR code, or came by email, text or phone":
    "Elle a un QR code, ou est arrivée par e-mail, SMS ou téléphone",
  "It is most likely fake": "Elle est très probablement fausse",
  "In July 2026, the US tax office warned of fake paper letters that tell people to sign up for a “Digital Asset Compliance Portal”. There is no such thing.":
    "En juillet 2026, le fisc américain a mis en garde contre de fausses lettres papier qui demandent de s'inscrire sur un « Digital Asset Compliance Portal ». Cela n'existe pas.",
  "Don't scan the code, don't open the link, and don't call the number in it.":
    "Ne scannez pas le code, n'ouvrez pas le lien et n'appelez pas le numéro indiqué.",
  "Type the address of your tax office yourself, and ask there whether the letter is real.":
    "Tapez vous-même l'adresse de votre administration fiscale, et demandez-lui si la lettre est vraie.",
  "No tax office ever needs your recovery phrase or the password of your exchange, or wants to be paid in crypto.":
    "Aucune administration fiscale n'a besoin de votre phrase de récupération ou du mot de passe de votre plateforme, ni ne veut être payée en crypto.",
  "Did you already type something there? Go on with the page below.":
    "Y avez-vous déjà tapé quelque chose ? Passez à la page ci-dessous.",
  "US: Letter 6174 or 6174-A": "États-Unis : lettre 6174 ou 6174-A",
  "You don't have to answer, but do check": "Vous n'avez pas à répondre, mais vérifiez",
  "The tax office knows that you had crypto, and reminds you of the rules. It isn't an audit. The number of the letter is in its bottom corner.":
    "Le fisc sait que vous avez eu des cryptos, et vous rappelle les règles. Ce n'est pas un contrôle. Le numéro de la lettre est dans le coin en bas.",
  "Compare your tax returns of the past years with your sales, swaps and rewards.":
    "Comparez vos déclarations des dernières années avec vos ventes, vos échanges et vos récompenses.",
  "Was everything in them? Keep the letter with your records, and you are done.":
    "Tout y était ? Gardez la lettre avec vos documents, et c'est réglé.",
  "Is something missing? Correct those returns now. That usually costs less than waiting until they find it.":
    "Il manque quelque chose ? Corrigez ces déclarations maintenant. Cela coûte en général moins cher que d'attendre qu'on le trouve.",
  "Write the number of the letter at the top of the first page of each corrected return.":
    "Écrivez le numéro de la lettre en haut de la première page de chaque déclaration corrigée.",
  "US: Letter 6173": "États-Unis : lettre 6173",
  "You have to answer by the date in it": "Vous devez répondre avant la date indiquée",
  "The tax office thinks that something is missing. If you don't answer, it may audit you, even if you did everything right.":
    "Le fisc pense qu'il manque quelque chose. Si vous ne répondez pas, il peut vous contrôler, même si tout était juste.",
  "Find the date after “respond by”, and write it in your calendar.":
    "Trouvez la date après « respond by », et notez-la dans votre agenda.",
  "Is something missing in your returns? Send corrected ones, with “Letter 6173” at the top.":
    "Il manque quelque chose dans vos déclarations ? Envoyez-les corrigées, avec « Letter 6173 » en haut.",
  "Was everything right? Then send a signed statement that explains it. You sign that it's true, so don't write it from memory.":
    "Tout était juste ? Envoyez alors une déclaration signée qui l'explique. Vous signez que c'est vrai, donc ne l'écrivez pas de mémoire.",
  "Do you need more time? Ask for 30 more days in writing, before the date is over.":
    "Il vous faut plus de temps ? Demandez 30 jours de plus par écrit, avant la date limite.",
  "Get help from a tax advisor before you sign, above all if something was missing.":
    "Faites-vous aider par un conseiller fiscal avant de signer, surtout s'il manquait quelque chose.",
  "US: Notice CP2000": "États-Unis : avis CP2000",
  "It is a proposal, not a bill": "C'est une proposition, pas une facture",
  "What your exchange reported doesn't match your tax return. Often the exchange didn't say what you paid, and then the whole sale looks like a gain.":
    "Ce que votre plateforme a déclaré ne correspond pas à votre déclaration. Souvent, elle n'a pas dit ce que vous aviez payé, et toute la vente ressemble alors à un gain.",
  "Look for the date by which you have to answer. It is usually 30 days away.":
    "Cherchez la date limite pour répondre. C'est en général sous 30 jours.",
  "Look up what you paid for each coin on the list, and when.":
    "Retrouvez ce que vous avez payé pour chaque crypto de la liste, et quand.",
  "Is their amount too high? Say that you disagree, and send a list of your purchases and sales along.":
    "Leur montant est trop élevé ? Dites que vous n'êtes pas d'accord, et joignez une liste de vos achats et ventes.",
  "Is it right? Sign and send it back. You can pay in parts if you ask for it.":
    "Il est juste ? Signez et renvoyez-le. Vous pouvez payer en plusieurs fois si vous le demandez.",
  "Don't let the date pass. After it, the proposal becomes a real bill.":
    "Ne laissez pas passer la date. Ensuite, la proposition devient une vraie facture.",
  "A bill, a last warning or an audit": "Une facture, un dernier avertissement ou un contrôle",
  "Get help this week": "Faites-vous aider cette semaine",
  "Now there are dates that can't be moved, and rights you lose once they are over. This isn't the time to do it alone.":
    "Il y a maintenant des dates fixes, et des droits que vous perdez ensuite. Ce n'est pas le moment d'agir sans aide.",
  "Look for the date, and for what you can still do until then.":
    "Cherchez la date, et ce que vous pouvez encore faire d'ici là.",
  "Call a tax advisor or tax lawyer who knows crypto, and send them the letter at once.":
    "Appelez un conseiller fiscal ou un avocat fiscaliste qui connaît les cryptos, et envoyez-lui la lettre aussitôt.",
  "Can't you afford one? In the US, Low Income Taxpayer Clinics help for little or nothing.":
    "Vous ne pouvez pas le payer ? Aux États-Unis, les Low Income Taxpayer Clinics aident pour peu ou rien.",
  "Don't ignore it. Interest grows, and later they can take money from your account.":
    "Ne l'ignorez pas. Les intérêts augmentent, et on peut ensuite prendre de l'argent sur votre compte.",
  "Say nothing that isn't true, and don't delete any records.":
    "Ne dites rien qui ne soit vrai, et ne supprimez aucun document.",
  "UK: a letter from HMRC about crypto": "Royaume-Uni : une lettre du HMRC sur les cryptos",
  "It asks you to check, and doesn't mean that you owe something":
    "Elle vous demande de vérifier, et ne signifie pas que vous devez quelque chose",
  "HMRC sends such letters to people who may have left something out. From 2027, it also gets data directly from exchanges.":
    "Le HMRC envoie ces lettres à ceux qui ont peut-être oublié quelque chose. À partir de 2027, il reçoit aussi les données directement des plateformes.",
  "Look at your sales, swaps, payments and gifts of the years in the letter.":
    "Regardez vos ventes, échanges, paiements et cadeaux des années citées dans la lettre.",
  "Were your gains below the limit, and nothing is missing? Keep the letter and your numbers.":
    "Vos gains étaient sous la limite et il ne manque rien ? Gardez la lettre et vos chiffres.",
  "Is something missing? Report it yourself through the disclosure service for crypto. Penalties are usually lower if you come first.":
    "Il manque quelque chose ? Déclarez-le vous-même par le service du HMRC pour les cryptos. Les pénalités sont en général plus faibles si vous venez en premier.",
  "Is there a date in the letter? Then answer before it, even if you owe nothing.":
    "Y a-t-il une date dans la lettre ? Répondez avant, même si vous ne devez rien.",
  "A letter in another country": "Une lettre dans un autre pays",
  "Three things count everywhere": "Trois choses comptent partout",
  "Is it real, does it want an answer, and until when? More and more countries get the data of exchanges, so such letters are normal by now.":
    "Est-elle vraie, demande-t-elle une réponse, et pour quand ? De plus en plus de pays reçoivent les données des plateformes, ces lettres sont donc devenues courantes.",
  "Look up the number of your tax office yourself, and ask whether the letter is real.":
    "Cherchez vous-même le numéro de votre administration fiscale, et demandez si la lettre est vraie.",
  "Write down the date by which you have to answer, and which years it's about.":
    "Notez la date limite pour répondre, et les années concernées.",
  "Check those years. If something is missing, ask a tax advisor how to correct it yourself before they do.":
    "Vérifiez ces années. S'il manque quelque chose, demandez à un conseiller fiscal comment le corriger avant eux.",
  "Answer in writing, and keep a copy and the proof that you sent it.":
    "Répondez par écrit, et gardez une copie et la preuve de l'envoi.",
  "The whole letter, with its envelope": "La lettre entière, avec son enveloppe",
  "Your tax returns of the years it's about": "Vos déclarations des années concernées",
  "The full history from every exchange you used, also from those you left long ago":
    "L'historique complet de chaque plateforme utilisée, même de celles quittées il y a longtemps",
  "The addresses of your own wallets, so that moving coins between them doesn't look like a sale":
    "Les adresses de vos propres portefeuilles, pour qu'un transfert entre eux ne ressemble pas à une vente",
  "What you paid for each coin, and when": "Ce que vous avez payé pour chaque crypto, et quand",
  "Forms your exchange sent you, such as the 1099-DA in the US":
    "Les formulaires envoyés par votre plateforme, comme le 1099-DA aux États-Unis",
  "You didn't report crypto for several years, or left it out on purpose. Talk to a tax lawyer first, and not to the tax office.":
    "Vous n'avez pas déclaré de cryptos pendant plusieurs années, ou les avez omises exprès. Parlez d'abord à un avocat fiscaliste, et non au fisc.",
  "The amount is more than you could pay.": "Le montant dépasse ce que vous pourriez payer.",
  "The letter speaks of an audit, a court or a penalty.":
    "La lettre parle d'un contrôle, d'un tribunal ou d'une pénalité.",
  "You can't find out any more what you paid for your coins.":
    "Vous ne pouvez plus retrouver ce que vous avez payé pour vos cryptos.",
  "It just stopped paying out": "Elle vient d'arrêter les retraits",
  "Save your proof today": "Sauvegardez vos preuves aujourd'hui",
  "The website may be gone tomorrow. What you can show later decides how easily you get your share.":
    "Le site peut disparaître demain. Ce que vous pourrez montrer plus tard décidera si vous obtenez facilement votre part.",
  "Take pictures of your balance for each coin, with the date, and download your full history.":
    "Faites des captures de votre solde pour chaque crypto, avec la date, et téléchargez tout votre historique.",
  "Save emails about your account, and the bank statements of what you paid in.":
    "Gardez les e-mails sur votre compte, et les relevés bancaires de ce que vous avez versé.",
  "Try to take your coins out once, but don't pay anyone for it.":
    "Essayez une fois de retirer vos cryptos, mais ne payez personne pour cela.",
  "Don't send new money there, even if they promise to open again.":
    "N'y envoyez plus d'argent, même s'ils promettent de rouvrir.",
  "Look up who is in charge now: a court, or someone it named. Only what they write counts.":
    "Cherchez qui est responsable maintenant : un tribunal, ou quelqu'un qu'il a nommé. Seul ce qu'ils écrivent compte.",
  "I have to claim my money": "Je dois réclamer mon argent",
  "Do it before the last day": "Faites-le avant la date limite",
  "Whoever claims too late often gets nothing. Claiming itself costs nothing, and you don't need a lawyer for a normal account.":
    "Qui réclame trop tard n'obtient souvent rien. La demande est gratuite, et il ne faut pas d'avocat pour un compte normal.",
  "Find the official page through the website of the court, or through the company's own address that you typed yourself.":
    "Trouvez la page officielle par le site du tribunal, ou par l'adresse de l'entreprise tapée par vous-même.",
  "Look whether your claim is already listed, and whether the amount is right.":
    "Regardez si votre créance figure déjà dans la liste, et si le montant est juste.",
  "If it's missing or wrong, send the form called proof of claim, with your pictures and your history.":
    "Si elle manque ou est fausse, envoyez le formulaire appelé « proof of claim », avec vos captures et votre historique.",
  "Keep the confirmation with its number.": "Gardez la confirmation avec son numéro.",
  "Tell them if your email or address changes. Many people miss their payment because of that.":
    "Prévenez-les si votre e-mail ou votre adresse change. Beaucoup de gens manquent leur paiement à cause de cela.",
  "I claimed, and now I'm waiting": "J'ai fait ma demande, et maintenant j'attends",
  "Patience, but don't miss a step": "De la patience, mais ne manquez aucune étape",
  "It usually takes years, and the money comes in several parts. Before the first one, you have to show who you are.":
    "Cela prend en général des années, et l'argent arrive en plusieurs fois. Avant la première, vous devez prouver votre identité.",
  "Sign in to the official page every few months, and look for open tasks.":
    "Connectez-vous à la page officielle tous les quelques mois, et cherchez les étapes à faire.",
  "Most ask for your ID, a tax form and an account where the money should go.":
    "La plupart demandent une pièce d'identité, un formulaire fiscal et un compte pour recevoir l'argent.",
  "Each of these has a last day. Write it in your calendar.":
    "Chacune a une date limite. Notez-la dans votre agenda.",
  "Keep a list of every payment you get, as you need it for your taxes.":
    "Tenez une liste de chaque paiement reçu, car il vous la faut pour vos impôts.",
  "I missed the last day": "J'ai manqué la date limite",
  "Ask anyway, and do it now": "Demandez quand même, et tout de suite",
  "It's hard, but courts sometimes accept a late claim if there is a good reason.":
    "C'est difficile, mais les tribunaux acceptent parfois une demande tardive pour une bonne raison.",
  "Write to the official address the same day, and say why you are late.":
    "Écrivez à l'adresse officielle le jour même, et dites la raison du retard.",
  "Look whether your claim was listed without you. Then you may not have needed to do anything.":
    "Regardez si votre créance a été inscrite sans vous. Vous n'aviez alors peut-être rien à faire.",
  "With a larger amount, ask a lawyer for bankruptcies what it would cost to try.":
    "Pour un montant plus élevé, demandez à un avocat spécialisé en faillites ce que coûterait un essai.",
  "Ask a tax advisor whether you can count the loss in your tax return.":
    "Demandez à un conseiller fiscal si vous pouvez compter la perte dans votre déclaration.",
  "Someone wants to buy my claim": "Quelqu'un veut acheter ma créance",
  "That can be real, but is often too cheap":
    "C'est peut-être sérieux, mais souvent trop peu cher payé",
  "Some companies pay at once, and get your share later. People who sold their FTX claims early got a small part of what was paid out in the end.":
    "Certaines sociétés paient tout de suite, et reçoivent votre part plus tard. Ceux qui ont vendu tôt leurs créances FTX ont touché une petite partie de ce qui a été versé à la fin.",
  "Look up first how much is expected to come back. It's in the papers of the court.":
    "Regardez d'abord combien devrait revenir. C'est dans les documents du tribunal.",
  "Get offers from several buyers, and never pay one of them anything.":
    "Demandez des offres à plusieurs acheteurs, et n'en payez jamais aucun.",
  "Read what happens if your claim is cut later. Some contracts make you pay the money back.":
    "Lisez ce qui se passe si votre créance est réduite plus tard. Certains contrats vous obligent à rembourser.",
  "Ask a lawyer to read the contract if it's a larger amount.":
    "Si le montant est élevé, faites lire le contrat par un avocat.",
  "Someone says they can get my money back faster":
    "Quelqu'un dit pouvoir récupérer mon argent plus vite",
  "Lists of customers were stolen after several bankruptcies. Scammers know your name, and how much you lost.":
    "Des listes de clients ont été volées après plusieurs faillites. Les escrocs connaissent votre nom et le montant perdu.",
  "Never pay a fee or a tax in advance to get your money.":
    "Ne payez jamais de frais ou d'impôt à l'avance pour toucher votre argent.",
  "Never connect a wallet to get a payment. FTX, for one, says that it will never ask for that.":
    "Ne connectez jamais un portefeuille pour recevoir un paiement. FTX, par exemple, dit ne jamais le demander.",
  "Never type your recovery phrase anywhere.":
    "Ne tapez jamais votre phrase de récupération nulle part.",
  "Don't use the link in the message. Go to the official page the way you always do.":
    "N'utilisez pas le lien du message. Allez sur la page officielle comme d'habitude.",
  "105% for most customers, by July 2026":
    "105% pour la plupart des clients, jusqu'en juillet 2026",
  "About 72% for most customers, by early 2026":
    "Environ 72% pour la plupart des clients, jusqu'au début de 2026",
  "A part of the coins themselves, over ten years later. Some people are still waiting.":
    "Une partie des cryptos elles-mêmes, plus de dix ans après. Certains attendent encore.",
  "Your claim is usually in money, by the price on the day it failed. If the coins go up later, you get nothing of that.":
    "Votre créance est en général en argent, au prix du jour de la faillite. Si les cryptos montent ensuite, vous n'en touchez rien.",
  "So 105% can still be less than the coins would be worth today.":
    "Ainsi, 105% peut rester inférieur à ce que les cryptos vaudraient aujourd'hui.",
  "It matters where your coins were. Those in an account that paid interest usually belonged to the company.":
    "L'endroit où étaient vos cryptos compte. Celles d'un compte qui versait des intérêts appartenaient en général à l'entreprise.",
  "Coins in a wallet of your own aren't part of it at all.":
    "Les cryptos de votre propre portefeuille ne sont pas concernées.",
  "They already have a wallet or an account at an exchange":
    "La personne a déjà un portefeuille ou un compte sur une plateforme",
  "Send the coins there": "Envoyez-y les cryptos",
  "This is the easiest way, and it only costs the network fee.":
    "C'est le plus simple, et cela ne coûte que les frais de réseau.",
  "Let them send you their address, and ask which coin and which network it is for.":
    "Demandez-lui son adresse, et pour quelle crypto et quel réseau elle est.",
  "Confirm the first and last characters by phone.":
    "Confirmez par téléphone les premiers et les derniers caractères.",
  "Send a small amount first. Send the rest once they can see it.":
    "Envoyez d'abord un petit montant. Envoyez le reste une fois qu'il est visible de son côté.",
  "They are new to crypto": "La personne découvre les cryptos",
  "Set it up together, and let them keep the keys":
    "Préparez tout ensemble, et laissez-lui les clés",
  "A gift they can't open later is lost. Take half an hour for it.":
    "Un cadeau qu'on ne peut plus ouvrir est perdu. Prenez une demi-heure.",
  "Install a well-known wallet on their phone together, from the official app store.":
    "Installez ensemble un portefeuille connu sur son téléphone, depuis la boutique officielle.",
  "Let them write down the recovery phrase themselves, on paper. You shouldn't see it or keep it.":
    "Laissez-lui noter la phrase de récupération sur papier. Vous ne devriez ni la voir ni la garder.",
  "Send a small amount, and let them send a bit of it back to you as practice.":
    "Envoyez un petit montant, et demandez-lui d'en renvoyer un peu pour s'exercer.",
  "Show them the two rules: never tell anyone the phrase, and never hurry.":
    "Montrez-lui les deux règles : ne jamais dire la phrase à personne, et ne jamais se presser.",
  "They don't want to deal with wallets": "La personne ne veut pas s'occuper de portefeuilles",
  "Give money, or help them buy a fund": "Donnez de l'argent, ou aidez à acheter un fonds",
  "With money, they can buy coins at their own exchange or shares of a Bitcoin fund at their bank or broker.":
    "Avec de l'argent, elle peut acheter des cryptos sur sa propre plateforme, ou des parts d'un fonds Bitcoin auprès de sa banque ou de son courtier.",
  "Giving money causes no tax on a gain, unless you have to sell coins for it.":
    "Donner de l'argent n'entraîne pas d'impôt sur un gain, sauf si vous devez vendre des cryptos pour cela.",
  "They then have a purchase price of their own, which makes their taxes easy.":
    "Elle a alors son propre prix d'achat, ce qui simplifie ses impôts.",
  "Don't give them the login to your own account. Many exchanges lock it for that.":
    "Ne donnez pas l'accès à votre propre compte. Beaucoup de plateformes le bloquent pour cela.",
  "I want something to hand over": "Je veux quelque chose à offrir en main propre",
  "A hardware wallet is fine, a paper with a key isn't":
    "Un portefeuille matériel convient, un papier avec une clé non",
  "Whoever has seen a key can take the coins at any time, also years later.":
    "Qui a vu une clé peut prendre les cryptos à tout moment, même des années plus tard.",
  "Buy the device new from its maker, and leave it closed. They should set it up themselves.":
    "Achetez l'appareil neuf chez son fabricant, et laissez-le fermé. C'est à la personne qui le reçoit de le configurer.",
  "Send the coins afterwards, once they have an address.":
    "Envoyez les cryptos ensuite, quand elle a une adresse.",
  "Don't buy coins with a key already inside from a stranger.":
    "N'achetez pas à un inconnu des pièces qui contiennent déjà une clé.",
  "Gift cards of an exchange are fine, but look at the fee and the last day first.":
    "Les cartes cadeaux d'une plateforme conviennent, mais regardez d'abord les frais et la date limite.",
  "Usually no tax for either of you": "En général, pas d'impôt pour aucun des deux",
  "Giving isn't selling. You only have to report it above $20,000 per person in 2027, and $19,000 in 2026. Even then, you almost never pay.":
    "Donner n'est pas vendre. Vous ne devez le déclarer qu'au-delà de $20,000 par personne en 2027, et de $19,000 en 2026. Même alors, vous ne payez presque jamais.",
  "Tell them what you paid and when, as they take over both. They pay tax on the whole gain when they sell.":
    "Dites-lui ce que vous avez payé et quand, car elle reprend les deux. Elle paiera l'impôt sur tout le gain en vendant.",
  "Write down what the coins were worth on the day you gave them.":
    "Notez ce que valaient les cryptos le jour où vous les avez données.",
  "Above the limit, send Form 709 with your tax return.":
    "Au-delà de la limite, envoyez le formulaire 709 avec votre déclaration.",
  "Are the coins worth less than you paid? Sell them yourself and give the money, or your loss is gone for taxes.":
    "Les cryptos valent moins que ce que vous avez payé ? Vendez-les vous-même et donnez l'argent, sinon votre perte ne compte plus pour l'impôt.",
  "It counts as if you had sold": "Cela compte comme si vous aviez vendu",
  "You may have to pay tax on your gain, although you got nothing for it. A gift to your husband, wife or civil partner is free of it.":
    "Vous devrez peut-être payer l'impôt sur votre gain, sans avoir rien reçu. Un cadeau à votre conjoint ou partenaire enregistré en est exempté.",
  "Your gain is what the coins are worth that day, less what you paid.":
    "Votre gain est la valeur des cryptos ce jour-là, moins ce que vous avez payé.",
  "Together with your other gains, up to £3,000 a year is free.":
    "Avec vos autres gains, jusqu'à £3,000 par an sont exonérés.",
  "Write down the worth in pounds on that day. It's also their purchase price.":
    "Notez la valeur en livres ce jour-là. C'est aussi le prix d'achat de la personne qui reçoit.",
  "With large gifts, inheritance tax can come in if you die within seven years.":
    "Pour de gros cadeaux, des droits de succession peuvent s'appliquer si vous décédez dans les sept ans.",
  "Canada or Australia": "Canada ou Australie",
  "You pay tax on your gain up to that day, although you got nothing for it. They pay nothing when they get the coins.":
    "Vous payez l'impôt sur votre gain jusqu'à ce jour, sans avoir rien reçu. La personne qui reçoit les cryptos ne paie rien à ce moment-là.",
  "Write down what the coins are worth on that day. It's also their purchase price.":
    "Notez ce que valent les cryptos ce jour-là. C'est aussi le prix d'achat de la personne qui reçoit.",
  "In Canada, a gift to your husband, wife or partner usually isn't taxed right away.":
    "Au Canada, un cadeau à votre conjoint ou partenaire n'est en général pas imposé tout de suite.",
  "In Australia, that only holds after a separation.":
    "En Australie, cela ne vaut qu'après une séparation.",
  "Giving money instead avoids this, unless you have to sell coins for it.":
    "Donner de l'argent l'évite, sauf si vous devez vendre des cryptos pour cela.",
  "Free up to a limit that depends on who it is": "Exonéré jusqu'à une limite qui dépend du lien",
  "Within ten years, €500,000 are free for your husband or wife, €400,000 for a child, and €20,000 for a friend.":
    "Sur dix ans, €500,000 sont exonérés pour votre conjoint, €400,000 pour un enfant et €20,000 pour un ami.",
  "Giving isn't selling, so you don't pay income tax on your gain.":
    "Donner n'est pas vendre, vous ne payez donc pas d'impôt sur le revenu sur votre gain.",
  "They take over your purchase day and price. For coins you had for more than a year, they can usually sell without tax.":
    "La personne reprend votre date et votre prix d'achat. Les cryptos que vous aviez depuis plus d'un an peuvent en général être vendues sans impôt.",
  "Gifts have to be reported to the tax office within three months, also below the limit.":
    "Les cadeaux doivent être déclarés au fisc sous trois mois, même sous la limite.",
  "Write down in two sentences who gave what to whom, and when.":
    "Écrivez en deux phrases qui a donné quoi à qui, et quand.",
  "Ask two questions before you give": "Posez deux questions avant de donner",
  "The rules differ a lot, and in some countries both of you can owe something.":
    "Les règles varient beaucoup, et dans certains pays, les deux peuvent devoir quelque chose.",
  "Does a gift count as a sale for you? In Spain, for example, you pay tax on your gain.":
    "Un cadeau compte-t-il comme une vente pour vous ? En Espagne, par exemple, vous payez l'impôt sur votre gain.",
  "Do they have to pay tax on gifts? That often depends on how close you are. Friends usually pay the most.":
    "La personne qui reçoit doit-elle payer un impôt sur les dons ? Cela dépend souvent du lien. Les amis paient en général le plus.",
  "Is there a limit below which nobody has to do anything?":
    "Y a-t-il une limite sous laquelle personne n'a rien à faire ?",
  "With small gifts it's rarely a problem. With larger ones, ask a tax advisor first.":
    "Les petits cadeaux posent rarement problème. Pour les plus gros, demandez d'abord à un conseiller fiscal.",
  "Nobody can undo it. Only give what you won't need again.":
    "Personne ne peut l'annuler. Ne donnez que ce dont vous n'aurez plus besoin.",
  "Write down the day, the coin, the number of coins, their worth, what you paid and when. Give them a copy.":
    "Notez le jour, la crypto, la quantité, sa valeur, ce que vous avez payé et quand. Donnez-en une copie.",
  "Record it here as given away, and not as sold. Then your tax report is right.":
    "Enregistrez-le ici comme donné, et non comme vendu. Votre rapport fiscal sera alors juste.",
  "Moving coins to a wallet that stays yours isn't a gift, also if someone else may look at it.":
    "Déplacer des cryptos vers un portefeuille qui reste le vôtre n'est pas un cadeau, même si quelqu'un d'autre peut le voir.",
  "Did you meet them online, and they ask for coins? Then it isn't a gift but most likely a scam.":
    "Vous l'avez rencontrée en ligne, et elle demande des cryptos ? Ce n'est alors pas un cadeau, mais très probablement une arnaque.",
  "1.5% for digital dollars. You get normal money. In the US, but not in New York.":
    "1.5% pour les dollars numériques. Vous recevez de l'argent normal. Aux États-Unis, mais pas à New York.",
  "1% for Bitcoin since January 1, 2027. You get dollars or Bitcoin. In the US, but not in New York.":
    "1% pour le Bitcoin depuis le 1er janvier 2027. Vous recevez des dollars ou du Bitcoin. Aux États-Unis, mais pas à New York.",
  "1% to 2% and 25 cents, depending on how much you sell. Takes many coins, and pays out normal money.":
    "De 1% à 2% et 25 cents, selon vos ventes. Accepte beaucoup de cryptos, et verse de l'argent normal.",
  "Write your prices in your own currency. The number of coins is worked out when someone pays.":
    "Affichez vos prix dans votre monnaie. La quantité de crypto est calculée au moment du paiement.",
  "Let the service change everything into money at once. Then you never own a coin that can fall.":
    "Laissez le service tout changer en argent aussitôt. Vous n'avez alors jamais de crypto qui puisse baisser.",
  "Or take digital dollars only, such as USDC. They hardly move.":
    "Ou n'acceptez que des dollars numériques, comme l'USDC. Ils ne bougent presque pas.",
  "Do you want to keep some coins? Decide on a fixed part, such as 10%, and change the rest.":
    "Vous voulez garder quelques cryptos ? Fixez une part, par exemple 10%, et changez le reste.",
  "A payment in crypto can't be called back. That protects you from fraud, but refunds are up to you.":
    "Un paiement en crypto ne peut pas être annulé. Cela vous protège de la fraude, mais les remboursements dépendent de vous.",
  "Give refunds in the worth of that day in your currency, and say so in your terms.":
    "Remboursez la valeur du jour du paiement dans votre monnaie, et dites-le dans vos conditions.",
  "For taxes, it is a normal sale by its worth that day. Sales tax or VAT applies as well.":
    "Pour les impôts, c'est une vente normale à sa valeur du jour. La TVA ou la taxe de vente s'applique aussi.",
  "If you keep coins and their price changes, that is a gain or loss of its own.":
    "Si vous gardez des cryptos et que leur prix change, c'est un gain ou une perte à part.",
  "Never hand over goods because of a picture of a payment. Look in your own app.":
    "Ne remettez jamais de marchandise sur la foi d'une capture de paiement. Regardez dans votre propre application.",
  "Did someone pay too much and wants the rest back? That is a known scam.":
    "Quelqu'un a payé trop et veut récupérer la différence ? C'est une arnaque connue.",
  "Without a service, you only pay network fees. But you do the prices, the records and the refunds yourself.":
    "Sans service, vous ne payez que les frais de réseau. Mais vous gérez vous-même les prix, les registres et les remboursements.",
  "Ask your customers first. If hardly anyone wants to pay that way, it isn't worth the work.":
    "Demandez d'abord à vos clients. Si presque personne ne veut payer ainsi, cela n'en vaut pas la peine.",
  "Is this message really from my exchange?": "Ce message vient-il vraiment de ma plateforme ?",
  "How to tell a real email, text or call from a fake one, and what to do if you already clicked.":
    "Comment distinguer un vrai e-mail, SMS ou appel d'un faux, et que faire si vous avez déjà cliqué.",
  "Real or fake, and what to do if you already clicked":
    "Vrai ou faux, et que faire si vous avez déjà cliqué",
  "What did you get?": "Qu'avez-vous reçu ?",
  "What a real exchange never asks for": "Ce qu'une vraie plateforme ne demande jamais",
  "So that fake messages can't hurt you": "Pour que les faux messages ne puissent pas vous nuire",
  "I got a letter from the tax office about crypto":
    "J'ai reçu une lettre du fisc au sujet des cryptos",
  "What the common letters mean, what to gather, and when to get help.":
    "Ce que signifient les lettres courantes, quoi rassembler, et quand se faire aider.",
  "What it means, what to gather, and when to get help":
    "Ce qu'elle signifie, quoi rassembler, et quand se faire aider",
  "Which letter is it?": "De quelle lettre s'agit-il ?",
  "What to gather": "Quoi rassembler",
  "When to get help": "Quand se faire aider",
  "My exchange went bankrupt": "Ma plateforme a fait faillite",
  "How to claim your money, what came back in other cases, and which scams follow.":
    "Comment réclamer votre argent, ce qui est revenu dans d'autres cas, et quelles arnaques suivent.",
  "How to claim your money, and what usually comes back":
    "Comment réclamer votre argent, et ce qui revient en général",
  "Where do you stand?": "Où en êtes-vous ?",
  "What came back in other cases": "Ce qui est revenu dans d'autres cas",
  "Measured by what the coins were worth on the day it failed":
    "Mesuré par rapport à la valeur des cryptos le jour de la faillite",
  "Why a high percentage can still be little": "Pourquoi un pourcentage élevé peut rester peu",
  "Give crypto to a friend or family member": "Donner des cryptos à un ami ou à un proche",
  "The easiest way to do it, and when it matters for taxes.":
    "La façon la plus simple de le faire, et quand cela compte pour les impôts.",
  "The easiest way, and when it matters for taxes":
    "La façon la plus simple, et quand cela compte pour les impôts",
  "Who is it for?": "Pour qui est-ce ?",
  "What it means for taxes": "Ce que cela signifie pour les impôts",
  "Take crypto payments in my shop": "Accepter des paiements en crypto dans ma boutique",
  "What it costs compared with cards, and how to avoid price swings.":
    "Ce que cela coûte par rapport aux cartes, et comment éviter les variations de prix.",
  "Crypto saves you {0} a month": "Les cryptos vous font économiser {0} par mois",
  "That is what you pay less in fees for the same sales.":
    "C'est ce que vous payez en moins de frais pour les mêmes ventes.",
  "Crypto doesn't save you anything": "Les cryptos ne vous font rien économiser",
  "With these numbers, cards cost the same or less.":
    "Avec ces chiffres, les cartes coûtent autant ou moins.",
  "Change the coins into money right away": "Changez les cryptos en argent tout de suite",
  "If their price falls by only {0} before you do, what you saved is gone.":
    "Si leur prix baisse de seulement {0} avant, l'économie est perdue.",
  "Fees in a month": "Frais en un mois",
  "Paid by card": "Payé par carte",
  "Paid in crypto": "Payé en crypto",
  "What customers would pay in crypto in a month, in {0}":
    "Ce que les clients paieraient en crypto en un mois, en {0}",
  "What one customer usually pays, in {0}": "Ce que paie en général un client, en {0}",
  "Your card fee, in %": "Vos frais de carte, en %",
  "Fixed part of each card payment, in {0}": "Part fixe de chaque paiement par carte, en {0}",
  "Fee for a payment in crypto, in %": "Frais d'un paiement en crypto, en %",
  "What it costs next to cards, and how to avoid price swings":
    "Ce que cela coûte par rapport aux cartes, et comment éviter les variations de prix",
  "How to avoid price swings": "Comment éviter les variations de prix",
  "Services that do it for you": "Des services qui le font pour vous",
  "We earn nothing from these links.": "Ces liens ne nous rapportent rien.",
  "Real or fake emails, texts and calls, and what to do if you already clicked.":
    "Vrais ou faux e-mails, SMS et appels, et que faire si vous avez déjà cliqué.",
  "What the letter means, what to gather, and when to get help.":
    "Ce que signifie la lettre, quoi rassembler, et quand se faire aider.",
  "How to claim your money, and what came back in other cases.":
    "Comment réclamer votre argent, et ce qui est revenu dans d'autres cas.",
  "What it costs next to cards, and how to avoid price swings.":
    "Ce que cela coûte par rapport aux cartes, et comment éviter les variations de prix.",
  "Someone I only know online told me about it":
    "Quelqu'un que je ne connais qu'en ligne m'en a parlé",
  "That is how most fake exchanges find their victims. They look real, and even show you a profit.":
    "C'est ainsi que la plupart des fausses plateformes trouvent leurs victimes. Elles ont l'air vraies et vous montrent même un gain.",
  "I have to pay a fee or a tax before I can take money out":
    "Je dois payer des frais ou un impôt avant de pouvoir retirer de l'argent",
  "A real exchange takes its fee from what you have there. This is always a scam.":
    "Une vraie plateforme prend ses frais sur ce que vous y avez. C'est toujours une arnaque.",
  "It promises a fixed profit, or that I can't lose":
    "Elle promet un gain fixe, ou que je ne peux pas perdre",
  "Nobody can promise that with crypto.": "Personne ne peut promettre cela avec les cryptos.",
  "I have to install its app from a link, and not from the official app store":
    "Je dois installer son application depuis un lien, et non depuis la boutique officielle",
  "Such an app can show you any number it likes, and it can spy on your phone.":
    "Une telle application peut afficher n'importe quel chiffre, et espionner votre téléphone.",
  "An authority has warned about it": "Une autorité a publié une mise en garde à son sujet",
  "Authorities only publish a warning once they have good reasons.":
    "Les autorités ne publient une mise en garde que si elles ont de bonnes raisons.",
  "I found it in my country's official register":
    "Je l'ai trouvée dans le registre officiel de mon pays",
  "Look up the company behind it in the register itself. What its own website says about a license proves nothing.":
    "Cherchez dans le registre lui-même la société qui est derrière. Ce que son propre site dit d'une licence ne prouve rien.",
  "I know which company runs it, and in which country":
    "Je sais quelle société la gère, et dans quel pays",
  "It has to be in its terms, with an address. If you can't find it, nobody is there to complain to.":
    "Cela doit figurer dans ses conditions, avec une adresse. Si vous ne la trouvez pas, il n'y a personne à qui se plaindre.",
  "It has been around for several years": "Elle existe depuis plusieurs années",
  "Look for news about it from more than three years ago. Most fake exchanges only last some months.":
    "Cherchez des articles à son sujet datant de plus de trois ans. La plupart des fausses plateformes ne durent que quelques mois.",
  "I know what buying, selling and taking money out costs":
    "Je sais ce que coûtent l'achat, la vente et le retrait d'argent",
  "Look for the list of fees before you sign up. A missing one is a bad sign.":
    "Cherchez la liste des frais avant de vous inscrire. Si elle manque, c'est mauvais signe.",
  "It lets me sign in with an app or a passkey":
    "Elle me permet de me connecter avec une application ou une clé d'accès",
  "Codes by text message alone aren't enough to protect money.":
    "Les codes par SMS ne suffisent pas à eux seuls pour protéger de l'argent.",
  "I sent a small amount there and got it back":
    "J'y ai envoyé un petit montant et je l'ai récupéré",
  "Try it with a little money first, all the way back to your bank. It's no proof, as scammers pay out small amounts too.":
    "Essayez d'abord avec peu d'argent, jusqu'au retour sur votre compte bancaire. Ce n'est pas une preuve, car les escrocs versent aussi de petits montants.",
  "For the EU. Since July 2026, an exchange needs a license to serve people there.":
    "Pour l'UE. Depuis juillet 2026, une plateforme a besoin d'un agrément pour y servir des clients.",
  "For the UK. It also shows firms that used to be on the list, so look at the status.":
    "Pour le Royaume-Uni. Il montre aussi des sociétés qui n'y sont plus inscrites, alors regardez le statut.",
  "For the US. Being on it only means that the company signed up, not that someone checked it.":
    "Pour les États-Unis. Y figurer signifie seulement que la société s'est inscrite, pas que quelqu'un l'a contrôlée.",
  "Even a good exchange can fail or be robbed. Only keep there what you want to trade soon.":
    "Même une bonne plateforme peut faire faillite ou être volée. N'y laissez que ce que vous voulez échanger bientôt.",
  "“Proof of reserves” shows which coins it had on one day. It doesn't show what it owes.":
    "La « preuve de réserves » montre quelles cryptos elle avait un jour donné. Elle ne montre pas ce qu'elle doit.",
  "Stars in an app store and nice comments can be bought. Look for what people write about taking money out.":
    "Les étoiles dans une boutique d'applications et les avis élogieux s'achètent. Cherchez ce que les gens écrivent sur les retraits d'argent.",
  "Type the address yourself. Ads above the search results sometimes lead to copies.":
    "Tapez l'adresse vous-même. Les annonces au-dessus des résultats de recherche mènent parfois à des copies.",
  "They are about to pay, or are on the phone with them":
    "La personne est sur le point de payer, ou au téléphone avec eux",
  "Win time, even one hour": "Gagnez du temps, même une heure",
  "Scammers live from hurry. Almost everyone sees more clearly after a break.":
    "Les escrocs vivent de la précipitation. Presque tout le monde y voit plus clair après une pause.",
  "Ask them to hang up and wait until you are there. Say that a real offer is still there tomorrow.":
    "Demandez-lui de raccrocher et d'attendre votre arrivée. Dites qu'une vraie offre sera encore là demain.",
  "Call their bank or exchange with them, at the number on the card or in the app.":
    "Appelez ensemble sa banque ou sa plateforme, au numéro indiqué sur la carte ou dans l'application.",
  "Did they let someone see their screen? Turn off the internet on that device.":
    "A-t-elle laissé quelqu'un voir son écran ? Coupez Internet sur cet appareil.",
  "Stay with them, in person or on the phone. The scammer will call again.":
    "Restez avec elle, sur place ou au téléphone. L'escroc rappellera.",
  "They don't believe me": "La personne ne me croit pas",
  "Ask questions instead of arguing": "Posez des questions au lieu de vous disputer",
  "Scammers warn them that the family won't understand. If you argue, you prove the scammer right.":
    "Les escrocs la préviennent que la famille ne comprendra pas. Si vous vous disputez, vous donnez raison à l'escroc.",
  "Ask calmly: how did you meet them? Have you ever met in person? Why does it have to be crypto?":
    "Demandez calmement : comment les as-tu connus ? Les as-tu déjà vus en personne ? Pourquoi faut-il que ce soit en crypto ?",
  "Suggest a test: let them take out a large part of the money. An excuse or a fee for it says everything.":
    "Proposez un test : retirer une grande partie de l'argent. Une excuse ou des frais pour cela en disent long.",
  "Show them a report about the same trick, and let them compare it themselves.":
    "Montrez-lui un article sur la même ruse, et laissez-la comparer elle-même.",
  "Let someone else say it too, such as their bank, a friend or the police.":
    "Faites-le dire aussi par quelqu'un d'autre, comme sa banque, un ami ou la police.",
  "Don't call them stupid, and don't threaten. They should be able to come to you later.":
    "Pas d'insultes ni de menaces. La personne doit pouvoir revenir vers vous plus tard.",
  "It is about love, or a friend from the internet":
    "Il s'agit d'amour, ou d'un ami rencontré sur Internet",
  "For them, it isn't about money": "Pour elle, il ne s'agit pas d'argent",
  "They would lose someone they love. That hurts, also when the person never existed.":
    "Elle perdrait quelqu'un qu'elle aime. Cela fait mal, même si cet être n'a jamais existé.",
  "Take the feelings seriously. Don't laugh about them.":
    "Prenez ses sentiments au sérieux. Ne vous en moquez pas.",
  "Look up the pictures together with an image search.":
    "Cherchez ensemble les photos avec une recherche par image.",
  "Ask them to suggest a video call or a meeting, and to watch what happens.":
    "Demandez-lui de proposer un appel vidéo ou une rencontre, et d'observer ce qui se passe.",
  "Agree on one thing: no more money until the two have met in person.":
    "Mettez-vous d'accord sur une chose : plus d'argent tant que les deux ne se sont pas vus en personne.",
  "Spend more time together. Many scammers fill a gap.":
    "Passez plus de temps ensemble. Beaucoup d'escrocs comblent un vide.",
  "They already paid, and now they know it": "La personne a déjà payé, et maintenant elle le sait",
  "First help, then ask": "Aidez d'abord, posez les questions ensuite",
  "Most feel ashamed and would rather hide it. The first hours matter.":
    "La plupart ont honte et préféreraient le cacher. Les premières heures comptent.",
  "Say that it isn't their fault. These are professionals who do this all day.":
    "Dites-lui que ce n'est pas sa faute. Ce sont des professionnels qui font cela toute la journée.",
  "Call the bank and the exchange together. Some payments can still be stopped.":
    "Appelez ensemble la banque et la plateforme. Certains paiements peuvent encore être arrêtés.",
  "Save all messages, addresses and receipts before anyone deletes them.":
    "Gardez tous les messages, adresses et reçus avant que quelqu'un ne les efface.",
  "Report it to the police together.": "Portez plainte ensemble à la police.",
  "Warn them: soon someone will offer to get the money back for a fee. That is the next scam.":
    "Prévenez-la : bientôt, quelqu'un proposera de récupérer l'argent contre des frais. C'est l'arnaque suivante.",
  "They keep paying, and I can't stop it":
    "La personne continue de payer, et je n'arrive pas à l'arrêter",
  "Bring in others": "Faites intervenir d'autres personnes",
  "You can't simply lock an adult's account. But banks, the police and doctors can do things that you can't.":
    "Vous ne pouvez pas simplement bloquer le compte d'un adulte. Mais les banques, la police et les médecins peuvent faire des choses que vous ne pouvez pas.",
  "Tell their bank what you see. It may not tell you anything, but it can look closer and hold a payment.":
    "Dites à sa banque ce que vous voyez. Elle ne pourra peut-être rien vous dire, mais elle peut surveiller de plus près et retenir un paiement.",
  "Report the scam to the police yourself. You don't have to be the victim for that.":
    "Signalez vous-même l'arnaque à la police. Il n'est pas nécessaire d'en être la victime.",
  "In the US, Adult Protective Services help if an older person is being taken advantage of.":
    "Aux États-Unis, les Adult Protective Services aident quand on profite d'une personne âgée.",
  "Do they forget a lot lately? Talk to their doctor, and ask a lawyer about power of attorney.":
    "Oublie-t-elle beaucoup de choses ces derniers temps ? Parlez à son médecin, et renseignez-vous auprès d'un avocat sur une procuration.",
  "Don't lend them money for it, not even for a “last payment”.":
    "Ne lui prêtez pas d'argent pour cela, pas même pour un « dernier paiement ».",
  "Nothing has happened, and I want it to stay that way":
    "Il ne s'est rien passé, et je veux que cela reste ainsi",
  "Half an hour now saves a lot": "Une demi-heure maintenant évite bien des soucis",
  "Talk about it as equals. Ask what strange messages they got, and tell them about yours.":
    "Parlez-en d'égal à égal. Demandez-lui quels messages étranges elle a reçus, et racontez les vôtres.",
  "Agree on a family word. Whoever calls in an emergency has to know it, as voices can be faked.":
    "Convenez d'un mot de famille. Quiconque appelle en urgence doit le connaître, car les voix peuvent être imitées.",
  "Agree on a rule: above a certain amount, they call you first, and you call them.":
    "Convenez d'une règle : au-delà d'un certain montant, elle vous appelle d'abord, et vous faites de même.",
  "Name a trusted contact at the bank or broker. It may call that person if something looks wrong.":
    "Désignez une personne de confiance auprès de la banque ou du courtier. Ils peuvent l'appeler si quelque chose semble anormal.",
  "Set up alerts for payments, and a daily limit for transfers.":
    "Activez des alertes pour les paiements, et un plafond quotidien pour les virements.",
  "“That sounds interesting. Can you show me?”": "« Ça a l'air intéressant. Tu me montres ? »",
  "“I'd like to understand it. What happens if you take the money out?”":
    "« J'aimerais comprendre. Que se passe-t-il si tu retires l'argent ? »",
  "“I got such a message too. What would you have done?”":
    "« J'ai aussi reçu un message comme ça. Qu'aurais-tu fait ? »",
  "“Whatever happened, we'll solve it together.”":
    "« Quoi qu'il se soit passé, on va régler ça ensemble. »",
  "“How could you fall for that?”": "« Comment as-tu pu tomber dans le panneau ? »",
  "“Give me your phone.”": "« Donne-moi ton téléphone. »",
  "“I told you so.”": "« Je te l'avais bien dit. »",
  "“You are never doing anything with money again.”": "« Tu ne t'occuperas plus jamais d'argent. »",
  "I think the price goes up": "Je pense que le prix va monter",
  "I think the price goes down": "Je pense que le prix va baisser",
  "You can be right in the end and still lose everything, if the price goes the wrong way for a minute first.":
    "Vous pouvez avoir raison à la fin et tout perdre quand même, si le prix va d'abord dans le mauvais sens pendant une minute.",
  "It costs a fee every few hours for as long as you hold it. Over weeks, that can eat up your money without any move.":
    "Cela coûte des frais toutes les quelques heures, tant que vous gardez la position. En quelques semaines, ils peuvent dévorer votre argent sans que le prix bouge.",
  "The fee for buying and selling counts for the whole trade, and not only for your own money.":
    "Les frais d'achat et de vente portent sur toute l'opération, et pas seulement sur votre propre argent.",
  "With “cross margin”, the exchange takes the rest of your account too. With “isolated margin”, you only lose what you put into this trade.":
    "Avec la « marge croisée », la plateforme prend aussi le reste de votre compte. Avec la « marge isolée », vous ne perdez que ce que vous avez mis dans cette opération.",
  "The exchange usually sells by itself, and doesn't call you first.":
    "La plateforme vend en général d'elle-même, sans vous appeler avant.",
  "In some countries, such as the UK, this isn't allowed for private customers.":
    "Dans certains pays, comme le Royaume-Uni, c'est interdit aux particuliers.",
  "Use your own money only. Then a fall hurts, but nobody closes your trade.":
    "N'utilisez que votre propre argent. Une baisse fait alors mal, mais personne ne ferme votre position.",
  "Try it with pretend money first, for at least a month.":
    "Essayez d'abord avec de l'argent fictif, pendant au moins un mois.",
  "If you do it anyway, stay at 2 times or less, and only use money you can lose completely.":
    "Si vous le faites quand même, restez à 2 fois ou moins, et n'utilisez que de l'argent que vous pouvez perdre entièrement.",
  "Never put in more to save a trade that is going wrong.":
    "N'ajoutez jamais d'argent pour sauver une opération qui tourne mal.",
  "Does it feel like gambling, or do you hide it from others? Then stop, and talk to someone about it.":
    "Cela ressemble à un jeu d'argent, ou vous le cachez aux autres ? Alors arrêtez, et parlez-en à quelqu'un.",
  "Buy or sell right away": "Acheter ou vendre tout de suite",
  "Use a market order": "Utilisez un ordre au marché",
  "You take the best price there is at this moment. It's certain that it happens, but not at which price.":
    "Vous prenez le meilleur prix du moment. Il est certain que l'opération se fait, mais pas à quel prix.",
  "This is fine for large coins such as Bitcoin, and for normal amounts.":
    "C'est très bien pour les grandes cryptos comme Bitcoin, et pour des montants normaux.",
  "With a small coin or a large amount, the price can move against you while you buy.":
    "Avec une petite crypto ou un gros montant, le prix peut bouger contre vous pendant l'achat.",
  "Look at the price and the fee on the last screen before you confirm.":
    "Regardez le prix et les frais sur le dernier écran avant de confirmer.",
  "Buy cheaper or sell higher than today": "Acheter moins cher ou vendre plus cher qu'aujourd'hui",
  "Use a limit order": "Utilisez un ordre à cours limité",
  "You name your price. It's certain that you don't get a worse one, but not that it ever happens.":
    "Vous fixez votre prix. Il est certain que vous n'en aurez pas de pire, mais pas que l'opération se fasse un jour.",
  "Example: Bitcoin is at $50,000, and you want to buy at $45,000. The order waits until someone sells to you at that price.":
    "Exemple : Bitcoin est à $50,000, et vous voulez acheter à $45,000. L'ordre attend que quelqu'un vous vende à ce prix.",
  "If the price never gets there, nothing happens, and you pay nothing.":
    "Si le prix n'y arrive jamais, il ne se passe rien et vous ne payez rien.",
  "It can also happen in parts, if only a few coins are for sale at your price.":
    "Cela peut aussi se faire par morceaux, si peu de cryptos sont en vente à votre prix.",
  "Many exchanges take a lower fee for it.":
    "Beaucoup de plateformes prennent des frais plus bas pour cela.",
  "Look at your open orders from time to time. Forgotten ones still count months later.":
    "Regardez vos ordres ouverts de temps en temps. Ceux qu'on oublie restent valables des mois plus tard.",
  "Sell by itself if the price falls too far": "Vendre automatiquement si le prix baisse trop",
  "Use a stop order, and know its limits": "Utilisez un ordre stop, et connaissez ses limites",
  "It sells as soon as the price falls to the one you set. In a fast fall, you may get much less than that.":
    "Il vend dès que le prix baisse jusqu'au seuil fixé. Lors d'une chute rapide, vous pouvez recevoir bien moins.",
  "Example: Bitcoin is at $50,000, and your stop is at $42,000. Once it gets there, your coins are sold at the next price.":
    "Exemple : Bitcoin est à $50,000, et votre stop à $42,000. Une fois ce seuil atteint, vos cryptos sont vendues au prix suivant.",
  "Don't set it too close. Crypto often falls by 10% and comes back, and then you have sold for nothing.":
    "Ne le mettez pas trop près. Les cryptos baissent souvent de 10% puis remontent, et vous aurez vendu pour rien.",
  "It's a real sale, so it also counts for your taxes.":
    "C'est une vraie vente, elle compte donc aussi pour vos impôts.",
  "It only works for coins at the exchange, and not for those in your own wallet.":
    "Cela ne marche que pour les cryptos sur la plateforme, et pas pour celles de votre propre portefeuille.",
  "The same, but not below a certain price": "La même chose, mais pas en dessous d'un certain prix",
  "Use a stop-limit order, but it may not sell at all":
    "Utilisez un ordre stop-limite, mais il peut ne rien vendre du tout",
  "It has two prices: one that starts the sale, and one you want at least. If the price falls past both, you keep the coins.":
    "Il a deux prix : l'un déclenche la vente, l'autre est votre minimum. Si le prix tombe sous les deux, vous gardez les cryptos.",
  "Example: start at $42,000, and sell for at least $41,000. If the price jumps to $39,000, nothing is sold.":
    "Exemple : départ à $42,000, et vente à $41,000 au moins. Si le prix saute à $39,000, rien n'est vendu.",
  "Leave enough room between the two.": "Laissez assez d'écart entre les deux.",
  "Is it more important to get out than to get a good price? Then use a normal stop order.":
    "Est-il plus important de sortir que d'avoir un bon prix ? Alors utilisez un ordre stop normal.",
  "Take my profit, or limit my loss, whichever comes first":
    "Prendre mon gain ou limiter ma perte, selon ce qui arrive en premier",
  "Use a bracket order, if your exchange has it":
    "Utilisez un ordre bracket, si votre plateforme le propose",
  "It sets a higher and a lower price at once. When one of them happens, the other is taken away.":
    "Il fixe à la fois un prix plus haut et un prix plus bas. Quand l'un est atteint, l'autre est annulé.",
  "Other names for it are OCO, or take profit and stop loss.":
    "On l'appelle aussi OCO, ou take profit et stop loss.",
  "Without it, don't place two single orders for the same coins. Most exchanges don't allow it.":
    "Sinon, ne placez pas deux ordres séparés pour les mêmes cryptos. La plupart des plateformes ne le permettent pas.",
  "Decide on both prices before you buy, while you are calm.":
    "Décidez des deux prix avant d'acheter, pendant que vous êtes au calme.",
  "Buy a bit every week or month": "Acheter un peu chaque semaine ou chaque mois",
  "Use a recurring order": "Utilisez un ordre récurrent",
  "The exchange buys for the same amount each time. You don't have to guess the right day.":
    "La plateforme achète chaque fois pour le même montant. Vous n'avez pas à deviner le bon jour.",
  "Look at the fee first. For small amounts, it's often much higher than for a limit order.":
    "Regardez d'abord les frais. Pour de petits montants, ils sont souvent bien plus élevés que pour un ordre à cours limité.",
  "Make sure that there is enough money in the account.":
    "Assurez-vous qu'il y a assez d'argent sur le compte.",
  "Write down when you want to look at it again, so that it doesn't run on forever.":
    "Notez quand vous voulez la revoir, pour qu'elle ne continue pas indéfiniment.",
  "A zero too many. Read the amount and the price aloud before you confirm.":
    "Un zéro de trop. Lisez à voix haute le montant et le prix avant de confirmer.",
  "Buy and sell mixed up. The button usually has another color, but not everywhere.":
    "Confondre acheter et vendre. Le bouton a en général une autre couleur, mais pas partout.",
  "The amount in the wrong unit, such as 100 coins instead of 100 dollars.":
    "Le montant dans la mauvaise unité, comme 100 jetons au lieu de 100 dollars.",
  "A limit order to buy above today's price. It happens right away.":
    "Un ordre d'achat à cours limité au-dessus du prix du jour. Il s'exécute tout de suite.",
  "An order for more than you have, because you switched on borrowed money by mistake.":
    "Un ordre pour plus que ce que vous avez, parce que vous avez activé l'argent emprunté par erreur.",
  "A house, with a loan from the bank": "Une maison, avec un prêt de la banque",
  "Sell early, and keep every paper": "Vendez tôt, et gardez chaque papier",
  "In the US, most loans accept money from crypto for the down payment, but only once it's in dollars and you can show that the coins were yours.":
    "Aux États-Unis, la plupart des prêts acceptent de l'argent issu de cryptos pour l'apport, mais seulement une fois en dollars et si vous pouvez prouver que les cryptos étaient à vous.",
  "Ask the lender first what it wants to see, before you sell anything.":
    "Avant de vendre quoi que ce soit, demandez au prêteur ce qu'il veut voir.",
  "Move the dollars to your bank account well before the closing. A large sum that just came in raises questions.":
    "Virez les dollars sur votre compte bancaire bien avant la signature. Une grosse somme qui vient d'arriver soulève des questions.",
  "Keep the records from the purchase of the coins up to the money in your bank account.":
    "Gardez les justificatifs, de l'achat des cryptos jusqu'à l'argent sur votre compte bancaire.",
  "The first deposit with the offer, called earnest money, has to come from normal money.":
    "Le premier dépôt joint à l'offre, appelé « earnest money », doit venir d'argent ordinaire.",
  "Pay in crypto for your work? Most lenders don't count that as income.":
    "Vous êtes payé en crypto pour votre travail ? La plupart des prêteurs ne le comptent pas comme un revenu.",
  "A house, without a loan": "Une maison, sans prêt",
  "The seller almost always wants normal money":
    "Le vendeur veut presque toujours de l'argent ordinaire",
  "Usually you sell the coins first. Some payment services do both in one step, but for taxes it's the same.":
    "En général, vous vendez d'abord les cryptos. Certains services de paiement font les deux en une étape, mais pour les impôts, c'est pareil.",
  "Ask the title company, notary or lawyer early whether the money may come from crypto, and what they need.":
    "Demandez tôt à la société de titres, au notaire ou à l'avocat si l'argent peut venir de cryptos, et ce qu'il leur faut.",
  "Have proof ready of where the coins came from. They have to ask because of money laundering.":
    "Préparez la preuve de l'origine des cryptos. Ils doivent la demander à cause du blanchiment d'argent.",
  "Sell enough at once, or the price may fall between the contract and the payment.":
    "Vendez assez en une fois, sinon le prix peut baisser entre le contrat et le paiement.",
  "Call the office at a number you know before you send money. Scammers send fake bank details by email.":
    "Appelez le bureau à un numéro que vous connaissez avant d'envoyer de l'argent. Des escrocs envoient de fausses coordonnées bancaires par e-mail.",
  "Never send coins to the seller directly without a neutral party in between.":
    "N'envoyez jamais de cryptos directement au vendeur sans un tiers neutre entre vous.",
  "A car from a dealer": "Une voiture chez un concessionnaire",
  "Possible at some dealers, and easy with dollars everywhere":
    "Possible chez certains concessionnaires, et facile en dollars partout",
  "Dealers who take crypto nearly always use a payment service, which changes it into money at once.":
    "Les concessionnaires qui acceptent les cryptos passent presque toujours par un service de paiement, qui les change aussitôt en argent.",
  "Ask for the price in normal money, and how many coins that is, with all fees.":
    "Demandez le prix en argent ordinaire, et combien de cryptos cela fait, tous frais compris.",
  "Compare it with selling the coins yourself and paying by bank transfer.":
    "Comparez avec la vente de vos cryptos par vous-même et un paiement par virement.",
  "Bring your ID. They may ask where the coins come from.":
    "Apportez une pièce d'identité. On peut vous demander d'où viennent les cryptos.",
  "Get a receipt that says the day, the coin, the number and the worth in money.":
    "Demandez un reçu avec le jour, la crypto, la quantité et la valeur en argent.",
  "Ask what you get back if you return the car: coins or money.":
    "Demandez ce qu'on vous rend si vous rapportez la voiture : des cryptos ou de l'argent.",
  "A car or something else from a private person": "Une voiture ou autre chose chez un particulier",
  "Be very careful with coins here": "Soyez très prudent avec les cryptos ici",
  "A payment in crypto can't be undone, so scammers love to ask for it.":
    "Un paiement en crypto ne peut pas être annulé, c'est pourquoi les escrocs adorent le demander.",
  "Never pay before you have seen the car and its papers, not even a small part.":
    "Ne payez jamais avant d'avoir vu la voiture et ses papiers, pas même une petite partie.",
  "Does the seller only want crypto, and can't show you the car? That is a scam.":
    "Le vendeur ne veut que des cryptos et ne peut pas vous montrer la voiture ? C'est une arnaque.",
  "An escrow service that the seller picks is often fake. Pick one yourself.":
    "Un service de séquestre choisi par le vendeur est souvent faux. Choisissez-en un vous-même.",
  "It's safer to sell the coins and pay at the bank, with both of you there.":
    "Il est plus sûr de vendre les cryptos et de payer à la banque, tous les deux sur place.",
  "I want to keep my coins and borrow against them":
    "Je veux garder mes cryptos et emprunter en les mettant en garantie",
  "No sale and no tax, but a real danger": "Pas de vente ni d'impôt, mais un vrai danger",
  "If the price falls too far, the lender sells your coins. Then you have the tax after all, and the loan for the rest.":
    "Si le prix baisse trop, le prêteur vend vos cryptos. Vous avez alors l'impôt quand même, et le reste du prêt à rembourser.",
  "Work out how far the price can fall until that happens.":
    "Calculez de combien le prix peut baisser avant que cela n'arrive.",
  "Only borrow as much as would survive a fall by half.":
    "N'empruntez que ce qui résisterait à une baisse de moitié.",
  "Ask where your coins are kept, and whether the lender may lend them on.":
    "Demandez où vos cryptos sont gardées, et si le prêteur peut les prêter à d'autres.",
  "Compare the interest with a normal loan.":
    "Comparez les intérêts avec ceux d'un prêt ordinaire.",
  "Paying with coins counts as selling them in most countries, also if you never see any money.":
    "Dans la plupart des pays, payer en cryptos revient à les vendre, même si vous ne voyez jamais d'argent.",
  "Put the tax into a separate account right away. It's often due months later.":
    "Mettez l'impôt tout de suite sur un compte à part. Il est souvent dû des mois plus tard.",
  "In the US, coins you had for more than a year are taxed less. Waiting a few weeks can save a lot.":
    "Aux États-Unis, les cryptos détenues depuis plus d'un an sont moins taxées. Attendre quelques semaines peut faire économiser beaucoup.",
  "Sell those coins first that went up the least, if your country lets you choose.":
    "Vendez d'abord les cryptos qui ont le moins monté, si votre pays vous laisse choisir.",
  "For a large amount, one hour with a tax advisor costs less than a mistake.":
    "Pour un gros montant, une heure avec un conseiller fiscal coûte moins cher qu'une erreur.",
  "Can I trust this exchange?": "Puis-je faire confiance à cette plateforme ?",
  "What to check before you open an account or send money.":
    "Ce qu'il faut vérifier avant d'ouvrir un compte ou d'envoyer de l'argent.",
  "Don't send any money there": "N'y envoyez pas d'argent",
  "One of these is enough. Real exchanges don't work like this.":
    "Un seul de ces signes suffit. Les vraies plateformes ne fonctionnent pas ainsi.",
  "That looks good": "Cela semble bon",
  "You checked what can be checked. Still, only keep there what you want to trade soon.":
    "Vous avez vérifié ce qui peut l'être. N'y laissez quand même que ce que vous voulez échanger bientôt.",
  "Not yet": "Pas encore",
  "Check what is missing below before you send more than a small amount.":
    "Vérifiez ce qui manque ci-dessous avant d'envoyer plus qu'un petit montant.",
  "Tick what you know for sure": "Cochez ce dont vous êtes sûr",
  "What is left shows you what to check.": "Ce qui reste vous montre quoi vérifier.",
  "What to check before you open an account or send money":
    "Ce qu'il faut vérifier avant d'ouvrir un compte ou d'envoyer de l'argent",
  "Is one of these true?": "L'une de ces choses est-elle vraie ?",
  "What did you already check?": "Qu'avez-vous déjà vérifié ?",
  "Official registers": "Registres officiels",
  "Someone in my family is being scammed": "Quelqu'un de ma famille se fait arnaquer",
  "How to talk to them, and how to stop the next payment.":
    "Comment lui parler, et comment empêcher le prochain paiement.",
  "How to talk to them, and how to stop the next payment":
    "Comment lui parler, et comment empêcher le prochain paiement",
  "What is going on?": "Que se passe-t-il ?",
  "What helps": "Ce qui aide",
  "What makes them shut down": "Ce qui la braque",
  "Trading with borrowed money": "Trader avec de l'argent emprunté",
  "How small a move of the price takes everything you put in.":
    "À quel point un petit mouvement du prix emporte tout ce que vous avez mis.",
  "The exchange would close this trade at once":
    "La plateforme fermerait cette position tout de suite",
  "If the price falls by {0}, your {1} are gone": "Si le prix baisse de {0}, vos {1} sont perdus",
  "If the price rises by {0}, your {1} are gone": "Si le prix monte de {0}, vos {1} sont perdus",
  "The exchange then closes the trade, even if the price comes back a minute later.":
    "La plateforme ferme alors la position, même si le prix revient une minute plus tard.",
  "What you really trade with": "Ce avec quoi vous tradez vraiment",
  "Won or lost with each 1% the price moves": "Gagné ou perdu à chaque mouvement de 1% du prix",
  "How far the price may move against you": "De combien le prix peut bouger contre vous",
  "{0} times your money": "{0} fois votre argent",
  "An estimate without fees. Your exchange shows the exact price before you confirm.":
    "Une estimation sans les frais. Votre plateforme affiche le prix exact avant que vous ne confirmiez.",
  "Also called leverage, margin or perpetual futures":
    "Aussi appelé effet de levier, marge ou contrats perpétuels",
  "Which kind of order should I use?": "Quel type d'ordre utiliser ?",
  "Your own money in the trade, in {0}": "Votre propre argent dans l'opération, en {0}",
  "How many times your money you trade with, such as 10 for 10x":
    "Combien de fois votre argent vous tradez, comme 10 pour 10x",
  "What the exchange wants left, in % (maintenance margin)":
    "Ce que la plateforme veut qu'il reste, en % (marge de maintien)",
  "Which way do you bet?": "Dans quel sens pariez-vous ?",
  "What most people find out too late": "Ce que la plupart découvrent trop tard",
  "Safer ways": "Des façons plus sûres",
  "Buying right away, at a set price, or selling by itself if the price falls.":
    "Acheter tout de suite, à un prix fixé, ou vendre automatiquement si le prix baisse.",
  "Right away, at a price you set, or by itself if the price falls":
    "Tout de suite, au prix que vous fixez, ou automatiquement si le prix baisse",
  "Mistakes that cost the most": "Les erreurs qui coûtent le plus",
  "You place orders at your exchange. Folioheron never buys or sells anything for you.":
    "Vous passez vos ordres sur votre plateforme. Folioheron n'achète et ne vend jamais rien pour vous.",
  "Buy a house or car with crypto": "Acheter une maison ou une voiture en crypto",
  "What the bank or seller wants to see, and what it means for taxes.":
    "Ce que la banque ou le vendeur veut voir, et ce que cela implique pour les impôts.",
  "What the bank or seller wants to see, and what it means for taxes":
    "Ce que la banque ou le vendeur veut voir, et ce que cela implique pour les impôts",
  "What do you want to buy, and how?": "Que voulez-vous acheter, et comment ?",
  "How much do I have to sell?": "Combien dois-je vendre ?",
  "What you have to pay, in {0}": "Ce que vous devez payer, en {0}",
  "Your tax on the gain, in %": "Votre impôt sur le gain, en %",
  "What you have to sell": "Ce que vous devez vendre",
  "Sell coins for {0}": "Vendez pour {0} de cryptos",
  "No tax is due with these numbers.": "Avec ces chiffres, aucun impôt n'est dû.",
  "Keep {0} of it for taxes, and pay with the rest.":
    "Gardez-en {0} pour les impôts, et payez avec le reste.",
  "An estimate without the fees of your exchange. Are your coins down? Enter 0.":
    "Une estimation sans les frais de votre plateforme. Vos cryptos ont baissé ? Entrez 0.",
  "Gone at once": "Perdu tout de suite",
  Tools: "Outils",
  "How am I doing?": "Où en suis-je ?",
  "A checkup, your gains, and how you compare": "Un bilan, vos gains et des comparaisons",
  "Plan ahead": "Prévoir la suite",
  "What to buy, when to sell, and what a crash would do":
    "Quoi acheter, quand vendre, et l'effet d'un krach",
  "Taxes and records": "Impôts et justificatifs",
  "Purchases, sales, fees and your tax report": "Achats, ventes, frais et votre rapport fiscal",
  "Keep it in order": "Garder de l'ordre",
  "Missing records, where coins are kept, notes and family":
    "Données manquantes, lieux de garde, notes et famille",
  "Do more with your portfolio": "Aller plus loin avec votre portfolio",
  "Portfolio: everything you have": "Portfolio : tout ce que vous avez",
  "The big number is what all your coins are worth together. Below it is each coin with its price and its value.":
    "Le grand chiffre est la valeur de toutes vos cryptos réunies. En dessous, chaque crypto avec son prix et sa valeur.",
  "Tools: for when you need them": "Outils : pour quand vous en avez besoin",
  "Calculators, checks and help, sorted by what they are for. You don't need them every day.":
    "Calculatrices, vérifications et aide, classées par usage. Vous n'en avez pas besoin tous les jours.",
  "Every coin and wallet in one place, what you made or lost, and alerts that matter. Folioheron keeps watch and never touches your coins.":
    "Toutes vos cryptos et vos portefeuilles au même endroit, vos gains et vos pertes, et des alertes utiles. Folioheron veille et ne touche jamais à vos cryptos.",
  "Start my portfolio": "Créer mon portfolio",
  "Free. With your email address or your wallet.":
    "Gratuit. Avec votre adresse e-mail ou votre portefeuille.",
  "Check before you send or sign": "Vérifiez avant d'envoyer ou de signer",
  "Something went wrong?": "Un problème ?",
  "We help you see your crypto clearly, so you can decide with confidence.":
    "Nous vous aidons à voir clair dans vos cryptos, pour décider en toute confiance.",
  Clear: "Clair",
  Honest: "Honnête",
  Safe: "Sûr",
  "Plain words and simple pages that anyone can understand.":
    "Des mots simples et des pages claires, que tout le monde peut comprendre.",
  "We show losses as plainly as gains, and never tell you what to buy.":
    "Nous montrons les pertes aussi clairement que les gains, et nous ne vous disons jamais quoi acheter.",
  "We can look, but never move your coins. We don't ask for your name or phone number.":
    "Nous pouvons regarder vos cryptos, mais jamais les déplacer. Nous ne demandons ni votre nom ni votre numéro de téléphone.",
  About: "À propos",
  "About Folioheron": "À propos de Folioheron",
  "Why Folioheron exists": "Pourquoi Folioheron existe",
  "Crypto ends up in many places: a wallet here, an exchange there. That makes it hard to see what you have, what it cost and how it's doing. Folioheron puts it all on one page and explains it in plain words.":
    "Les cryptos finissent à plusieurs endroits : un portefeuille ici, une plateforme là. Il devient difficile de voir ce que vous avez, ce que cela a coûté et comment cela évolue. Folioheron réunit tout sur une seule page et l'explique avec des mots simples.",
  "Where the name comes from": "D'où vient le nom",
  "Folio is short for portfolio. A heron is a bird that stands still and watches before it moves. That's the idea: take a calm look first, then decide.":
    "Folio vient de « portfolio ». « Heron », c'est le héron, un oiseau qui reste immobile et observe avant de bouger. C'est toute l'idée : regarder calmement d'abord, décider ensuite.",
  "What Folioheron doesn't do": "Ce que Folioheron ne fait pas",
  "It doesn't sell coins or keep them for you.":
    "Il ne vend pas de cryptos et ne les garde pas pour vous.",
  "It can't send, swap or spend anything in your wallet.":
    "Il ne peut rien envoyer, échanger ni dépenser dans votre portefeuille.",
  "It doesn't give financial advice. What to buy or sell is up to you.":
    "Il ne donne pas de conseils financiers. C'est à vous de décider quoi acheter ou vendre.",
  "The mix you want, your selling plan, and what a crash would do":
    "La répartition que vous voulez, votre plan de vente et l'effet d'un krach",
  "Chainlink fell 3.1% in a day": "Chainlink a baissé de 3.1 % en un jour",
  "Ethereum arrived in your wallet": "De l'Ethereum est arrivé dans votre portefeuille",
  "This demo is yours for {0} more days. Add your email address to keep what you made.":
    "Cette démonstration est à vous pendant encore {0} jours. Ajoutez votre adresse e-mail pour garder ce que vous avez fait.",
  "This demo ends within a day. Add your email address now to keep what you made.":
    "Cette démonstration se termine dans moins d'un jour. Ajoutez votre adresse e-mail maintenant pour garder ce que vous avez fait.",
  "Keep my portfolio": "Garder mon portfolio",
  "Keep your portfolio": "Gardez votre portfolio",
  "Add your email address and this demo becomes your own account, free. What you added stays. The pretend coins go, so you see only what is yours.":
    "Ajoutez votre adresse e-mail et cette démonstration devient votre propre compte, gratuitement. Ce que vous avez ajouté reste. Les cryptos fictives disparaissent, pour ne voir que ce qui est à vous.",
  "Done. This is your own account now, with everything you added. The pretend coins are gone.":
    "C'est fait. C'est maintenant votre propre compte, avec tout ce que vous avez ajouté. Les cryptos fictives ont disparu.",
  "From then on, you sign in with your email address. No password to remember.":
    "Ensuite, vous vous connectez avec votre adresse e-mail. Aucun mot de passe à retenir.",
  "Leave the demo?": "Quitter la démonstration ?",
  "If you leave now, you can't come back to this demo, and what you added in it is lost.":
    "Si vous partez maintenant, vous ne pourrez pas revenir à cette démonstration et ce que vous y avez ajouté sera perdu.",
  "Add your email address to keep it. That's free.":
    "Ajoutez votre adresse e-mail pour le garder. C'est gratuit.",
  "Leave anyway": "Quitter quand même",
  "Everything is open for a week. To keep what you made, add your email address before then.":
    "Tout est ouvert pendant une semaine. Pour garder ce que vous aurez fait, ajoutez votre adresse e-mail avant la fin.",
  "Free. Look around for a week without signing up, or start with your email address or wallet.":
    "Gratuit. Essayez pendant une semaine sans vous inscrire, ou commencez avec votre adresse e-mail ou votre portefeuille.",
  "The demo uses a pretend wallet, and everything in it is deleted after a week. If you add your email address before then, it becomes your own account and the pretend coins go. Feedback you send is kept without your name.":
    "La démonstration utilise un portefeuille fictif, et tout ce qu'elle contient est supprimé au bout d'une semaine. Si vous ajoutez votre adresse e-mail avant, elle devient votre propre compte et les cryptos fictives disparaissent. Les commentaires que vous envoyez sont gardés sans votre nom.",
  "Add your email address to keep this demo first.":
    "Ajoutez d'abord votre adresse e-mail pour garder cette démonstration.",
  "This demo can't be kept. Open a new one first.":
    "Cette démonstration ne peut pas être gardée. Ouvrez-en d'abord une nouvelle.",
  "Show my portfolio": "Voir mon portfolio",
};
