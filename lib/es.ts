import type { Words } from "@/lib/language";

/**
 * Folioheron in Spanish, by the English text it stands for. {0} is filled in, and <0> is around a link.
 * The tests say which texts are missing here.
 */
export const es: Words = {
  Alerts: "Alertas",
  Watching: "Vigilando",
  "· Now at {0}": "· Ahora a {0}",
  "· Last fired {0}": "· Último aviso {0}",
  "Watch: {0}": "Vigilar: {0}",
  "Delete: {0}": "Eliminar: {0}",
  Delete: "Eliminar",
  Notifications: "Notificaciones",
  "{0} new": "Nuevas: {0}",
  "Mark all read": "Marcar todo como leído",
  "When an alert fires, it shows up here.": "Cuando salte una alerta, aparecerá aquí.",
  "Delete notification: {0}": "Eliminar notificación: {0}",
  "There are no price alerts to check.": "No hay alertas de precio que revisar.",
  "Checked {0}. Nothing new fired.": "Revisadas: {0}. Ninguna novedad.",
  "Checked {0}. {1} fired.": "Revisadas: {0}. Avisos: {1}.",
  "{0} had no price to go by.": "Sin precio para comparar: {0}.",
  "Hear about it when something moves": "Entérate cuando algo se mueva",
  "Checking...": "Revisando...",
  "Check now": "Revisar ahora",
  "New alert": "Nueva alerta",
  "No alerts yet": "Todavía no hay alertas",
  "Pick a token and a price, and Folioheron keeps watch for you.":
    "Elige una moneda y un precio, y Folioheron la vigila por ti.",
  "Confirm that everything should be deleted": "Confirma que se debe eliminar todo",
  "Prices couldn't be read just now. Try again in a minute.":
    "No se pudieron leer los precios. Inténtalo de nuevo en un minuto.",
  "Alert not found": "No se encontró la alerta",
  "Pick a token": "Elige una moneda",
  "You can have up to {0} alerts": "Puedes tener hasta {0} alertas",
  "Wallet not found": "No se encontró la billetera",
  "That took too long to read every wallet. Sync again for the rest.":
    "Leer todas las billeteras tardó demasiado. Sincroniza de nuevo para el resto.",
  "Too many tries. Wait a minute.": "Demasiados intentos. Espera un minuto.",
  "Sign-in isn't available right now": "Ahora mismo no se puede iniciar sesión",
  "That's a lot of downloads. Wait a minute.": "Son muchas descargas. Espera un minuto.",
  "That's a lot of backups. Wait ten minutes.":
    "Son muchas copias de seguridad. Espera diez minutos.",
  "Only a demo wallet can do this": "Solo una billetera de demostración puede hacer esto",
  "That's a lot of coins. Wait a minute.": "Son muchas monedas. Espera un minuto.",
  "That's a lot of connections. Wait a minute.": "Son muchas conexiones. Espera un minuto.",
  "The price history can't be read just now. Try again in a minute.":
    "No se puede leer el historial de precios ahora mismo. Inténtalo de nuevo en un minuto.",
  "Pick a coin": "Elige una moneda",
  "Nothing to mark as read": "No hay nada que marcar como leído",
  "Token not found": "No se encontró la moneda",
  "Say what went wrong": "Cuenta qué falló",
  "That's a lot of tries. Wait a minute.": "Son muchos intentos. Espera un minuto.",
  "That's a lot of summaries. Wait a minute.": "Son muchos resúmenes. Espera un minuto.",
  "Last week's prices can't be read just now. Try again in a minute.":
    "No se pueden leer los precios de la semana pasada. Inténtalo de nuevo en un minuto.",
  "Add some coins first, so there is something to tell":
    "Primero agrega algunas monedas, para que haya algo que contar",
  "Say whether it should be on": "Indica si debe estar activado",
  "That's a lot of searching. Wait a minute.": "Son muchas búsquedas. Espera un minuto.",
  "Ethereum couldn't be reached to look that address up. Try again.":
    "No se pudo contactar con Ethereum para buscar esa dirección. Inténtalo de nuevo.",
  "Folioheron can't read past transactions here yet":
    "Folioheron todavía no puede leer aquí transacciones pasadas",
  "That's a lot of reading. Wait a minute.": "Son muchas lecturas. Espera un minuto.",
  "The wallet's past can't be read just now. Try again in a minute.":
    "No se puede leer el pasado de la billetera ahora mismo. Inténtalo de nuevo en un minuto.",
  "That's a lot of wallets. Wait a minute.": "Son muchas billeteras. Espera un minuto.",
  "That name couldn't be looked up. Try the 0x address.":
    "No se pudo buscar ese nombre. Prueba con la dirección 0x.",
  "Enter an Ethereum address (0x...) or an ENS name":
    "Escribe una dirección de Ethereum (0x...) o un nombre ENS",
  Dashboard: "Panel",
  Arrived: "Llegó",
  "Balance changed": "Cambió el saldo",
  "No longer held": "Ya no la tienes",
  "Added by hand": "Agregada a mano",
  "Amount changed": "Cantidad cambiada",
  "Taken out": "Retirada",
  "Changes to your balances will show up here.": "Los cambios en tus saldos aparecerán aquí.",
  Holdings: "Tus monedas",
  "All {0}": "Las {0}",
  Open: "Abrir",
  "By token": "Por moneda",
  "By wallet": "Por billetera",
  "Where it is": "Dónde está",
  "Recent activity": "Actividad reciente",
  Feedback: "Opiniones",
  Help: "Ayuda",
  "Coin or token": "Moneda o token",
  "Digital money, such as Bitcoin or Ethereum. Its price changes all day, like the price of a stock.":
    "Dinero digital, como Bitcoin o Ethereum. Su precio cambia todo el día, como el de una acción.",
  Wallet: "Billetera",
  "An app that keeps your coins, a bit like a bank account. Only you hold the key to it. MetaMask is a well-known one.":
    "Una aplicación que guarda tus monedas, un poco como una cuenta bancaria. Solo tú tienes la llave. MetaMask es una de las más conocidas.",
  "Wallet address": "Dirección de la billetera",
  "The long code that starts with 0x. It's like an account number: others can use it to send you coins or see what you have, but not to take anything.":
    "El código largo que empieza con 0x. Es como un número de cuenta: otros pueden usarlo para enviarte monedas o ver lo que tienes, pero no para quitarte nada.",
  Connect: "Conectar",
  "Letting Folioheron know which wallet is yours, so it can show what's in it.":
    "Decirle a Folioheron cuál es tu billetera, para que pueda mostrar lo que contiene.",
  Sign: "Firmar",
  "Pressing a button in your wallet to prove it's yours. Folioheron uses this in place of a password. It's free and moves no money.":
    "Pulsar un botón en tu billetera para demostrar que es tuya. Folioheron lo usa en lugar de una contraseña. Es gratis y no mueve dinero.",
  Portfolio: "Portafolio",
  "Your list of coins, with what they're worth together.":
    "Tu lista de monedas, con lo que valen en total.",
  Sync: "Sincronizar",
  "Folioheron looks in your wallet again and updates your list.":
    "Folioheron vuelve a mirar en tu billetera y actualiza tu lista.",
  Alert: "Alerta",
  "A message from Folioheron when a coin reaches a price you chose.":
    "Un mensaje de Folioheron cuando una moneda llega al precio que elegiste.",
  "Get a wallet, if you don't have one": "Consigue una billetera, si no tienes una",
  "MetaMask is free. Get it from <0>metamask.io</0>, and follow the steps it shows you.":
    "MetaMask es gratis. Descárgala de <0>metamask.io</0> y sigue los pasos que te muestra.",
  "Write down your recovery phrase": "Anota tu frase de recuperación",
  "MetaMask gives you a list of secret words. Write them on paper and keep them somewhere safe. Anyone who has them can take your coins.":
    "MetaMask te da una lista de palabras secretas. Escríbelas en papel y guárdalas en un lugar seguro. Quien las tenga puede llevarse tus monedas.",
  "Your wallet opens and asks you to sign in. The message says “Sign in to Folioheron. This is free and moves no funds.”":
    "Se abre tu billetera y te pide que inicies sesión. El mensaje, en inglés, dice “Sign in to Folioheron. This is free and moves no funds.” (Inicia sesión en Folioheron. Es gratis y no mueve fondos.)",
  "See your coins": "Mira tus monedas",
  "Folioheron reads what's in your wallet and shows what it's worth. Coins you keep somewhere else, such as Coinbase, can be typed in by hand.":
    "Folioheron lee lo que hay en tu billetera y muestra cuánto vale. Las monedas que guardas en otro lugar, como Coinbase, se pueden escribir a mano.",
  "Never tell anyone your recovery phrase, and never type it into a website. Folioheron will never ask for it.":
    "Nunca le digas a nadie tu frase de recuperación, y nunca la escribas en un sitio web. Folioheron nunca te la pedirá.",
  "Folioheron only looks. It can't move, spend or sell your coins.":
    "Folioheron solo mira. No puede mover, gastar ni vender tus monedas.",
  "If your wallet ever asks you to send coins or approve spending when you only wanted to sign in, say no.":
    "Si tu billetera te pide enviar monedas o aprobar un gasto cuando solo querías iniciar sesión, di que no.",
  "Be careful with coins you didn't expect. Strangers send them to lure people to fake websites.":
    "Ten cuidado con las monedas que no esperabas. Hay desconocidos que las envían para atraer a la gente a sitios web falsos.",
  "Folioheron in plain words, for your first time":
    "Folioheron en palabras sencillas, para tu primera vez",
  "What Folioheron does": "Qué hace Folioheron",
  "Folioheron shows what your digital coins are worth, all in one place. It can also tell you when a price goes up or down. You don't buy or sell anything here.":
    "Folioheron muestra cuánto valen tus monedas digitales, todo en un solo lugar. También puede avisarte cuando un precio sube o baja. Aquí no compras ni vendes nada.",
  "Show me around": "Enséñame",
  "The easiest way to start. The coins are pretend, and there's nothing to install.":
    "La forma más fácil de empezar. Las monedas son de mentira y no hay que instalar nada.",
  "Words you'll see": "Palabras que verás",
  "Use Folioheron with your own coins": "Usa Folioheron con tus propias monedas",
  "Stay safe": "Cuídate",
  "%s | Folioheron": "%s | Folioheron",
  "in a day": "en un día",
  "in a week": "en una semana",
  "in a month": "en un mes",
  "in a year": "en un año",
  Price: "Precio",
  "No price": "Sin precio",
  "Nobody recorded prices for this coin in that time.":
    "Nadie registró precios de esta moneda en ese periodo.",
  "Show when you bought or sold": "Mostrar cuándo compraste o vendiste",
  "No limit": "Sin límite",
  "Key numbers": "Datos clave",
  "Copy the address on {0}": "Copiar la dirección en {0}",
  Copied: "Copiado",
  Copy: "Copiar",
  "About {0}": "Sobre {0}",
  "Nobody has described this coin yet.": "Nadie ha descrito esta moneda todavía.",
  "Show less": "Mostrar menos",
  "Read more": "Leer más",
  Categories: "Categorías",
  Links: "Enlaces",
  "Contract addresses": "Direcciones de contrato",
  "Market Watch": "Mercado",
  "· Number {0} by market cap": "· Número {0} por capitalización",
  Watch: "Vigilar",
  "Alerts: {0}": "Alertas: {0}",
  "Set an alert": "Crear una alerta",
  "Add to portfolio": "Agregar al portafolio",
  "More about this coin can't be read just now. It will appear here once it can.":
    "No se puede leer más sobre esta moneda ahora mismo. Aparecerá aquí en cuanto se pueda.",
  "CoinGecko doesn't list this token, so there is nothing more to say about it. Its contract address is {0}.":
    "CoinGecko no tiene esta moneda en su lista, así que no hay más que decir sobre ella. Su dirección de contrato es {0}.",
  "Numbers and descriptions by <0>CoinGecko</0>, and the price history by DefiLlama.":
    "Cifras y descripciones de <0>CoinGecko</0>, e historial de precios de DefiLlama.",
  "Alert for {0}": "Alerta para {0}",
  "All coins": "Todas las monedas",
  "Watch list": "Tu lista",
  "Added by you": "Agregadas por ti",
  "Add a coin": "Agregar una moneda",
  "Paste its contract address, from Ethereum, Solana, Base, BNB Chain or another network. Take it from the project's own site, because anyone can copy a name.":
    "Pega su dirección de contrato, de Ethereum, Solana, Base, BNB Chain u otra red. Tómala del sitio oficial del proyecto, porque cualquiera puede copiar un nombre.",
  "Contract address": "Dirección de contrato",
  "Looking...": "Buscando...",
  "Add coin": "Agregar moneda",
  Cancel: "Cancelar",
  "Watch {0}": "Vigilar {0}",
  "Take off your watch list": "Quitar de tu lista",
  "Put on your watch list": "Poner en tu lista",
  "Add {0} to a portfolio": "Agregar {0} a un portafolio",
  "Add to a portfolio": "Agregar a un portafolio",
  "Set an alert for {0}{1}": "Crear una alerta para {0}{1}",
  ", {0} set": ", {0} activas",
  "Set another alert. You have {0}.": "Crear otra alerta. Tienes {0}.",
  "Remove {0}": "Quitar {0}",
  "Remove from your list": "Quitar de tu lista",
  "No {0} here": "No hay {0} aquí",
  "The 1,000 largest coins, and any you add": "Las 1,000 monedas más grandes, y las que agregues",
  "{0} was already on the list.": "{0} ya estaba en la lista.",
  "Added {0}, read from Ethereum. {1}": "Se agregó {0}, leída de Ethereum. {1}",
  "It is not {0}, though it uses the same name or symbol.":
    "No es {0}, aunque usa el mismo nombre o símbolo.",
  "CoinGecko doesn't list it, so make sure the address is the one you mean.":
    "CoinGecko no la tiene en su lista, así que comprueba que la dirección sea la que quieres.",
  "Added {0}.": "Se agregó {0}.",
  "Choose what to list": "Elige qué mostrar",
  "Search coins": "Buscar monedas",
  "Name, symbol or contract": "Nombre, símbolo o contrato",
  Category: "Categoría",
  "All categories": "Todas las categorías",
  "Sort by": "Ordenar por",
  "Z to A": "De la Z a la A",
  "A to Z": "De la A a la Z",
  "High to low": "De mayor a menor",
  "Low to high": "De menor a mayor",
  "Getting this category. The first time can take up to a minute.":
    "Cargando esta categoría. La primera vez puede tardar hasta un minuto.",
  Coins: "Monedas",
  Remove: "Quitar",
  "Real market data by <0>CoinGecko</0>, from {1}{2}.":
    "Datos reales del mercado de <0>CoinGecko</0>, de {1}{2}.",
  ". Only your demo wallets are made up": ". Solo tus billeteras de demostración son inventadas",
  Previous: "Anterior",
  "Page {0} of {1}": "Página {0} de {1}",
  Next: "Siguiente",
  "Alert set: {0}.": "Alerta creada: {0}.",
  "Added {0} to {1}.": "Se agregó {0} a {1}.",
  "This page doesn't exist": "Esta página no existe",
  "The address may be mistyped, or the page has moved.":
    "Puede que la dirección esté mal escrita o que la página se haya movido.",
  "Go to Folioheron": "Ir a Folioheron",
  "{0} is empty": "{0} está vacío",
  "How do you want to fill it? You can change later.":
    "¿Cómo quieres llenarlo? Puedes cambiarlo después.",
  "Sync with your wallet": "Sincronizar con tu billetera",
  "Shows the real tokens and amounts in {0}. Nothing to sign.":
    "Muestra las monedas y cantidades reales de {0}. No hay que firmar nada.",
  "Reading your wallet...": "Leyendo tu billetera...",
  "Sync my wallet": "Sincronizar mi billetera",
  "Add tokens by hand": "Agregar monedas a mano",
  "Search for a token and type in an amount. Your wallet won't change it.":
    "Busca una moneda y escribe una cantidad. Tu billetera no la cambiará.",
  "Add tokens": "Agregar monedas",
  Home: "Inicio",
  "How you compare": "Cómo te comparas",
  "{0} became {1}{2}": "{0} se convirtieron en {1}{2}",
  "You did just as well as {0}": "Te fue igual de bien que con {0}",
  "You did {0} than {1}": "Te fue {0} que con {1}",
  better: "mejor",
  worse: "peor",
  "since {0}": "desde {0}",
  "Your coins": "Tus monedas",
  "The same dollars in {0}": "Los mismos dólares en {0}",
  "Coin by coin": "Moneda por moneda",
  "How far each coin is ahead of {0}, or behind.":
    "Cuánto va cada moneda por delante de {0}, o por detrás.",
  Even: "Iguales",
  "Left out, as a price or the purchase is missing: {0}.":
    "No se cuentan, porque falta un precio o la compra: {0}.",
  "How this works": "Cómo funciona",
  "Each time you bought a coin, Folioheron buys {0} for the same dollars at that day's price. When you sold, it sells that part on the same day.":
    "Cada vez que compraste una moneda, Folioheron compra {0} por los mismos dólares al precio de ese día. Cuando vendiste, vende esa parte el mismo día.",
  "Coins without a purchase written down don't count on either side.":
    "Las monedas sin una compra anotada no cuentan en ningún lado.",
  "Rewards and staking cost you nothing, so all they are worth counts as a gain here. That makes your gain higher than on the portfolio page, where they count at what they were worth when they came in.":
    "Las recompensas y el staking no te costaron nada, así que aquí todo lo que valen cuenta como ganancia. Por eso tu ganancia es mayor que en la página del portafolio, donde cuentan por lo que valían al llegar.",
  "The S&P 500 follows 500 large American companies. The numbers are from the end of each trading day, from S&P Dow Jones Indices through the Federal Reserve Bank of St. Louis, and leave out dividends. They go back ten years. Folioheron uses the FRED® API but is not endorsed or certified by that bank.":
    "El S&P 500 sigue a 500 grandes empresas estadounidenses. Las cifras son del cierre de cada día de bolsa, de S&P Dow Jones Indices a través del Banco de la Reserva Federal de St. Louis, y no incluyen dividendos. Llegan hasta diez años atrás. Folioheron usa la API FRED®, pero ese banco no lo respalda ni lo certifica.",
  "Taxes and what buying {0} would have cost in fees are left out.":
    "No se cuentan los impuestos ni lo que habría costado en comisiones comprar {0}.",
  "What if you had bought {0} each time instead?": "¿Y si cada vez hubieras comprado {0}?",
  "Compare with": "Comparar con",
  "Folioheron needs to know when you bought your coins and for how much. Open a coin in your portfolio to add that, or <0>import it from a file</0>.":
    "Folioheron necesita saber cuándo compraste tus monedas y por cuánto. Abre una moneda en tu portafolio para anotarlo, o <0>impórtalo de un archivo</0>.",
  "Purchases and sales": "Compras y ventas",
  "{0} {1} {2} on {3}": "{0} {1} {2} el {3}",
  Sold: "Vendiste",
  Received: "Recibiste",
  Bought: "Compraste",
  "in {0}": "en {0}",
  reward: "recompensa",
  "cost unknown": "costo desconocido",
  "Everything you wrote down or imported. Open a coin to change one.":
    "Todo lo que anotaste o importaste. Abre una moneda para cambiar algo.",
  "Download <0>everything for Excel</0> with your holdings and what your sales made each year, or <1>only this list as CSV</1>. For taxes in the United States, see the <2>tax report</2>.":
    "Descarga <0>todo para Excel</0>, con tus monedas y lo que ganaste con tus ventas cada año, o <1>solo esta lista en CSV</1>. Para los impuestos en Estados Unidos, mira el <2>informe fiscal</2>.",
  "Nothing here yet. Import a file from an exchange such as Coinbase or Kraken, or open a coin in your portfolio to add when you bought it.":
    "Todavía no hay nada aquí. Importa un archivo de una plataforma como Coinbase o Kraken, o abre una moneda en tu portafolio para anotar cuándo la compraste.",
  "All purchases and sales": "Todas las compras y ventas",
  "Search by coin": "Buscar por moneda",
  "No coin matches that.": "Ninguna moneda coincide.",
  "Show more": "Mostrar más",
  "Target mix": "Reparto deseado",
  "{0} now, {1}": "{0} ahora, {1}",
  "Right on target": "Justo en tu objetivo",
  "{0} {1} to get there": "{0} {1} para llegar",
  Buy: "Compra",
  Sell: "Vende",
  "Wanted share of {0} in percent": "Parte deseada de {0} en porcentaje",
  "{0} {1} {2} points or more away from what you want.":
    "{0} {1} a {2} puntos o más de lo que quieres.",
  is: "está",
  are: "están",
  "Start from what I have now": "Empezar con lo que tengo ahora",
  "Enter percentages from 0 to 100.": "Escribe porcentajes de 0 a 100.",
  "Together {0}. Take off {1}.": "En total {0}. Quita {1}.",
  "Type the share you want each coin to have.":
    "Escribe la parte que quieres que tenga cada moneda.",
  "Together 100%.": "En total 100%.",
  "Together {0}. The other {1} is free.": "En total {0}. Queda libre el {1}.",
  "Saving...": "Guardando...",
  "Save target mix": "Guardar reparto",
  "Undo changes": "Deshacer cambios",
  Saved: "Guardado",
  "The share you want each coin to have, and what it takes to get there.":
    "La parte que quieres que tenga cada moneda, y lo que falta para llegar.",
  "There are no coins with a price in your portfolio yet. Add some first.":
    "Todavía no hay monedas con precio en tu portafolio. Agrega algunas primero.",
  "Good to know": "Bueno saberlo",
  "This looks at all your portfolios together. Coins without a price are left out.":
    "Esto mira todos tus portafolios juntos. Las monedas sin precio no se cuentan.",
  "Folioheron only works it out. It never buys or sells anything.":
    "Folioheron solo hace las cuentas. Nunca compra ni vende nada.",
  "Selling can cost fees and taxes, so small differences are often best left alone.":
    "Vender puede costar comisiones e impuestos, así que muchas veces es mejor dejar las diferencias pequeñas como están.",
  "US tax report": "Informe fiscal de EE. UU.",
  "Bought {0},": "Compradas el {0},",
  sold: "vendidas",
  "Bought in {0} and moved{1}": "Compradas en {0} y movidas{1}",
  ", as far as Folioheron can tell": ", hasta donde Folioheron sabe",
  "Short-term": "Corto plazo",
  "Kept for a year or less": "Las tuviste un año o menos",
  "Long-term": "Largo plazo",
  "Kept for more than a year": "Las tuviste más de un año",
  Together: "En total",
  "All sales in {0} with a known cost": "Todas las ventas de {0} con costo conocido",
  "{0} about coins that were sold somewhere else than they were bought, without a note of the move. Write the move down under <1>Purchases and sales</1> to be sure the right purchase is used.":
    "{0} sobre monedas que se vendieron en un lugar distinto de donde se compraron, sin una nota del movimiento. Anota el movimiento en <1>Compras y ventas</1> para asegurarte de que se use la compra correcta.",
  "One line is": "Una línea es",
  "{0} lines are": "{0} líneas son",
  None: "Ninguna",
  "Sold for {0}, cost {1}": "Vendidas por {0}, costaron {1}",
  "Cost unknown": "Costo desconocido",
  "No purchase before these sales is written down, so they aren't in the totals. Open the coin and add when you bought it.":
    "No hay ninguna compra anotada antes de estas ventas, así que no están en los totales. Abre la moneda y anota cuándo la compraste.",
  "Coins you kept for a year or less. What you sold them for, less what they cost.":
    "Monedas que tuviste un año o menos. Lo que recibiste al venderlas, menos lo que costaron.",
  "Coins you kept for more than a year. The US usually taxes these less.":
    "Monedas que tuviste más de un año. En EE. UU. suelen pagar menos impuestos.",
  "Rewards and staking": "Recompensas y staking",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. The US usually taxes that as income.":
    "{0} llegaron como recompensas en {1}, contadas por lo que valían ese día. En EE. UU. suelen pagar impuestos como ingresos.",
  Once: "Una vez",
  "{0} times": "{0} veces",
  "What you made by selling, where the coins you bought first are sold first, and what came in as rewards.":
    "Lo que ganaste al vender, donde las monedas que compraste primero se venden primero, y lo que llegó como recompensas.",
  "Download {0} for Excel": "Descargar {0} para Excel",
  Year: "Año",
  "You haven't written down any sales or rewards, so there is nothing to report. Buying coins and keeping them isn't taxed.":
    "No has anotado ventas ni recompensas, así que no hay nada que declarar. Comprar monedas y guardarlas no paga impuestos.",
  "Before you use this": "Antes de usarlo",
  "Highest value": "Mayor valor",
  "Lowest value": "Menor valor",
  "Biggest gain (24h)": "Mayor subida (24 h)",
  "Biggest drop (24h)": "Mayor caída (24 h)",
  "Name A to Z": "Nombre de la A a la Z",
  "Recently changed": "Cambios recientes",
  "{0} is staked": "{0} están en staking",
  "{0} is lent out": "{0} están prestados",
  "Of what you have, {0}.": "De lo que tienes, {0}.",
  "The {0} you borrowed is already taken off.":
    "Los {0} que pediste prestados ya están descontados.",
  "New portfolio": "Nuevo portafolio",
  "in 24 hours": "en 24 horas",
  "since you bought{0}": "desde que compraste{0}",
  ", for {0} of {1} coins": ", para {0} de {1} monedas",
  "from coins you sold": "de monedas que vendiste",
  "Compare with Bitcoin": "Comparar con Bitcoin",
  "Search tokens": "Buscar monedas",
  "Filter this list by name, symbol or contract":
    "Filtra esta lista por nombre, símbolo o contrato",
  "All sources": "Todos los lugares",
  "All wallets": "Todas las billeteras",
  Privacy: "Privacidad",
  "What Folioheron knows about you, in plain words":
    "Lo que Folioheron sabe de ti, en palabras sencillas",
  "What Folioheron never asks for": "Lo que Folioheron nunca pide",
  "What it keeps, so that it can work": "Lo que guarda para poder funcionar",
  "A wallet address isn't a name, but anyone can look up what is in it. Someone who knows that an address is yours can do that without Folioheron too.":
    "Una dirección de billetera no es un nombre, pero cualquiera puede ver lo que contiene. Quien sepa que una dirección es tuya puede hacerlo también sin Folioheron.",
  "In the demo": "En la demostración",
  "Who else is involved": "Quién más participa",
  "Delete everything": "Eliminar todo",
  "Sign in, open <0>Settings</0> and press “Delete my account and all data”. It happens right away and can't be undone. A safety copy of the database can still hold it for a short time after that. Your wallet and your coins aren't touched.":
    "Inicia sesión, abre <0>Ajustes</0> y pulsa “Eliminar mi cuenta y todos los datos”. Ocurre de inmediato y no se puede deshacer. Una copia de seguridad de la base de datos puede conservarlos un tiempo corto después de eso. Tu billetera y tus monedas no se tocan.",
  Problems: "Problemas",
  Settings: "Ajustes",
  "When coins arrive": "Cuando llegan monedas",
  "Folioheron usually notices within a minute while it's open. In the background it can take longer.":
    "Folioheron suele notarlo en menos de un minuto mientras está abierto. En segundo plano puede tardar más.",
  "Coin sound": "Sonido de monedas",
  "A handful of coins, or a longer shower when ${0} or more arrives at once.":
    "Un puñado de monedas, o una lluvia más larga cuando llegan ${0} o más de una vez.",
  Volume: "Volumen",
  Vibration: "Vibración",
  "A short one, together with the sound.": "Una corta, junto con el sonido.",
  "Not possible in this browser. It works on Android phones, in Chrome and Samsung Internet.":
    "No es posible en este navegador. Funciona en teléfonos Android, en Chrome y Samsung Internet.",
  "Try a few coins": "Probar con unas pocas monedas",
  "Try a lot": "Probar con muchas",
  "These choices are for this device only.": "Estas opciones son solo para este dispositivo.",
  "Feedback from the demo": "Opiniones de la demostración",
  "Nothing new.": "Nada nuevo.",
  "{0} new.": "{0} nuevas.",
  Read: "Leer",
  "Problems in Folioheron": "Problemas en Folioheron",
  "None lately.": "Ninguno últimamente.",
  "{0} to look at.": "{0} por revisar.",
  Look: "Ver",
  "{0} Only you can see this.": "{0} Solo tú puedes ver esto.",
  "How Folioheron looks, gets your attention, and what it keeps":
    "Cómo se ve Folioheron, cómo te avisa y qué guarda",
  Wallets: "Billeteras",
  "Add a wallet": "Agregar una billetera",
  "Signs in": "Inicia sesión",
  "In {0} · {1}": "En {0} · {1}",
  "Not read while sync is off": "No se lee mientras la sincronización está desactivada",
  "Synced {0}": "Sincronizada {0}",
  "Not synced yet": "Sin sincronizar todavía",
  token: "moneda",
  tokens: "monedas",
  "Syncing...": "Sincronizando...",
  "Stop following this wallet? It leaves every portfolio. Your alerts stay.{0}":
    "¿Dejar de seguir esta billetera? Sale de todos los portafolios. Tus alertas se quedan.{0}",
  "You can still sign in with it.": "Puedes seguir iniciando sesión con ella.",
  "Removing...": "Quitando...",
  "Remove wallet": "Quitar billetera",
  "Keep it": "Conservarla",
  "The real wallets your portfolios can sync with":
    "Las billeteras reales con las que pueden sincronizarse tus portafolios",
  "No wallets yet. Your portfolios work without one, with amounts you type in.":
    "Todavía no hay billeteras. Tus portafolios funcionan sin ellas, con las cantidades que escribas.",
  "Add {0}": "Agregar {0}",
  Close: "Cerrar",
  "How much {0} do you have?": "¿Cuánto {0} tienes?",
  "Amount, like 1.5": "Cantidad, como 1.5",
  "Worth {0} now": "Vale {0} ahora",
  "A new portfolio": "Un portafolio nuevo",
  "Name of the new portfolio": "Nombre del portafolio nuevo",
  "Name, like Long term": "Nombre, como Largo plazo",
  "Your synced portfolios only show what is in your wallets, so this goes in one you keep by hand.":
    "Tus portafolios sincronizados solo muestran lo que hay en tus billeteras, así que esta va en uno que llevas a mano.",
  "Adding...": "Agregando...",
  "The token you typed in is kept, and comes back when you turn sync off.":
    "La moneda que escribiste se conserva y vuelve cuando desactives la sincronización.",
  "The {0} tokens you typed in are kept, and come back when you turn sync off.":
    "Las {0} monedas que escribiste se conservan y vuelven cuando desactives la sincronización.",
  "Balances are public, so there is nothing to sign and nothing can be moved.":
    "Los saldos son públicos, así que no hay que firmar nada y no se puede mover nada.",
  "{0} will show what the wallet really holds.{1} There is nothing to sign, and nothing can be moved.":
    "{0} mostrará lo que la billetera tiene de verdad.{1} No hay que firmar nada, y no se puede mover nada.",
  "My wallet, {0}": "Mi billetera, {0}",
  "Address or ENS name": "Dirección o nombre ENS",
  "0x... or name.eth": "0x... o nombre.eth",
  "Name (optional)": "Nombre (opcional)",
  "Add wallet": "Agregar billetera",
  "Tell me when": "Avísame cuando",
  Token: "Moneda",
  Change: "Cambiar",
  "Folioheron has no price for this token now. The alert can only fire once there is one.":
    "Folioheron no tiene precio para esta moneda ahora. La alerta solo puede saltar cuando lo haya.",
  "Find a token to watch": "Busca una moneda para vigilar",
  "Drop in percent": "Caída en porcentaje",
  "Price in dollars": "Precio en dólares",
  "Now at {0}": "Ahora a {0}",
  "Creating...": "Creando...",
  "Create alert": "Crear alerta",
  "Skip to content": "Ir al contenido",
  "My wallet": "Mi billetera",
  "Coins arrived": "Llegaron monedas",
  "{0} tokens arrived": "Llegaron {0} monedas distintas",
  Sample: "Ejemplo",
  "{0}Worth {1}": "{0}Valen {1}",
  "And {0} more.": "Y {0} más.",
  "Close this message": "Cerrar este mensaje",
  "Coins that arrived": "Monedas que llegaron",
  "You bought": "Compraste",
  "You sold": "Vendiste",
  "Price from {0} on {1} to {2} now. Lowest {3}, highest {4}.":
    "Precio de {0} el {1} a {2} ahora. Mínimo {3}, máximo {4}.",
  "Value from {0} on {1} to {2} now. Lowest {3}, highest {4}.":
    "Valor de {0} el {1} a {2} ahora. Mínimo {3}, máximo {4}.",
  "Bought on {0}.": "Compra el {0}.",
  "Sold on {0}.": "Venta el {0}.",
  "Nothing with a price yet.": "Todavía no hay nada con precio.",
  "Tell me when a coin drifts": "Avísame cuando una moneda se desvíe",
  "One notification when a coin gets {0} points or more away from what you want. It comes in <1>Alerts</1>, and to devices with alerts on.":
    "Una notificación cuando una moneda se aleja {0} puntos o más de lo que quieres. Llega a <1>Alertas</1>, y a los dispositivos con alertas activadas.",
  "Something went wrong": "Algo salió mal",
  "This page ran into a problem. Your portfolios are safe, so try it again.":
    "Esta página tuvo un problema. Tus portafolios están a salvo, así que inténtalo de nuevo.",
  "Try again": "Intentar de nuevo",
  "Reload the page": "Recargar la página",
  Good: "Bien",
  Okay: "Regular",
  "Not good": "Mal",
  "Thank you. It goes straight to the person who makes Folioheron.":
    "Gracias. Le llega directamente a quien hace Folioheron.",
  "Back to the demo": "Volver a la demostración",
  "How is Folioheron so far?": "¿Qué te parece Folioheron hasta ahora?",
  "What should be better, or stay?": "¿Qué debería mejorar, o quedarse igual?",
  Website: "Sitio web",
  "Send feedback": "Enviar opinión",
  "Sent without your name. We also note the page you're on, and whether you're on a phone. Please leave out anything private.":
    "Se envía sin tu nombre. También anotamos en qué página estás y si usas un teléfono. No incluyas nada privado, por favor.",
  "Give feedback": "Dar tu opinión",
  "Your feedback": "Tu opinión",
  "{0}, by hand": "{0}, a mano",
  "Borrowed on Aave": "Pedida prestada en Aave",
  "Staked with {0}": "En staking con {0}",
  "Lent out on {0}": "Prestada en {0}",
  "Partly lent out on {0}": "Prestada en parte en {0}",
  "Amount of {0}": "Cantidad de {0}",
  Save: "Guardar",
  "on {0}": "en {0}",
  "7 days": "7 días",
  "24 hours": "24 horas",
  Value: "Valor",
  "Since bought": "Desde la compra",
  Share: "Parte",
  "{0} is in {1} places": "{0} está en {1} lugares",
  "In {0} places": "En {0} lugares",
  "Edit {0}": "Editar {0}",
  Edit: "Editar",
  "Where your {0} is": "Dónde está tu {0}",
  "No tokens match": "Ninguna moneda coincide",
  "No tokens found yet": "Todavía no se encontraron monedas",
  "Nothing in here yet": "Todavía no hay nada aquí",
  "Try another name or wallet.": "Prueba con otro nombre o billetera.",
  "Press Sync now to read what your wallets hold.":
    "Pulsa Sincronizar ahora para leer lo que hay en tus billeteras.",
  "Search for a token and say how much of it you have.": "Busca una moneda y di cuánto tienes.",
  "About the same as 7 days ago": "Casi igual que hace 7 días",
  "{0} {1}% in 7 days": "{0} {1}% en 7 días",
  Up: "Sube",
  Down: "Baja",
  "{0} coins went between your own wallets. That isn't selling, but the tax report is more exact when it knows.":
    "{0} pasaron monedas entre tus propias billeteras. Eso no es vender, pero el informe fiscal es más exacto cuando lo sabe.",
  "Write down {0}": "Anotar {0}",
  "These were already written down.": "Estos ya estaban anotados.",
  "Done. {0} now under Purchases and sales.": "Listo. {0} ahora en Compras y ventas.",
  "That file is too large": "Ese archivo es demasiado grande",
  "There are no purchases, sales or rewards of coins in that file":
    "No hay compras, ventas ni recompensas de monedas en ese archivo",
  "{0} × lines with a day or an amount that can't be right":
    "{0} × líneas con un día o una cantidad que no puede ser correcta",
  "Coins Folioheron doesn't know: {0}": "Monedas que Folioheron no conoce: {0}",
  "Trades without a known price that day: {0}": "Operaciones sin precio conocido ese día: {0}",
  "Folioheron looks for coins this wallet swapped for others or for dollar coins like USDC. The price is what they cost that day, unless dollars were part of it.":
    "Folioheron busca monedas que esta billetera cambió por otras o por monedas de dólar como USDC. El precio es lo que costaban ese día, a menos que hubiera dólares de por medio.",
  "Reading...": "Leyendo...",
  "Read its history": "Leer su historial",
  "Also count coins that were sent here as bought that day ({0})":
    "Contar también como compradas ese día las monedas que se enviaron aquí ({0})",
  "Leave this off for coins you bought on an exchange and import from there, or they count twice.":
    "Déjalo sin marcar para las monedas que compraste en una plataforma e importas de allí, o contarán dos veces.",
  "{0} couldn't be read just now, so what happened there isn't in this list. Try again later.":
    "No se pudo leer {0} ahora mismo, así que lo que pasó allí no está en esta lista. Inténtalo más tarde.",
  "This wallet has done a lot, so Folioheron only looked back to {0}.":
    "Esta billetera tiene mucha actividad, así que Folioheron solo miró hasta el {0}.",
  "your transaction history, under Statements or Documents.":
    "tu historial de transacciones, en Statements o Documents.",
  "Trade History, under Spot Order. Convert history works too. For rewards, also choose the Transaction History.":
    "Trade History, en Spot Order. El historial de Convert también sirve. Para las recompensas, elige además Transaction History.",
  "an export of your Ledgers, under Documents. It has everything in it, so you don't need the Trades as well.":
    "una exportación de tus Ledgers, en Documents. Lo contiene todo, así que no necesitas también los Trades.",
  "Crypto.com app:": "Aplicación de Crypto.com:",
  "the transactions of your crypto wallet, with the export button in your transaction history.":
    "las transacciones de tu billetera de criptomonedas, con el botón de exportar en tu historial de transacciones.",
  "Anywhere else:": "Cualquier otro lugar:",
  "a table with the columns Date (like 2026-03-14), Type (Buy, Sell or Reward), Coin (like BTC), Amount and Total in dollars.":
    "una tabla con las columnas Date (como 2026-03-14), Type (Buy, Sell o Reward), Coin (como BTC), Amount y Total en dólares.",
  "The file stays on your device. Only the purchases, sales, rewards, deposits and withdrawals of coins in it are sent to Folioheron, without names or addresses.":
    "El archivo se queda en tu dispositivo. A Folioheron solo se envían las compras, ventas, recompensas, depósitos y retiros de monedas que contiene, sin nombres ni direcciones.",
  "Choose another file": "Elegir otro archivo",
  "Choose a file": "Elegir un archivo",
  "Found in {0}. Check that these are the right coins:":
    "Encontrado en {0}. Comprueba que sean las monedas correctas:",
  "Everything found is already here.": "Todo lo encontrado ya está aquí.",
  "No swaps found.": "No se encontraron intercambios.",
  "Nothing in this file can be added.": "No se puede agregar nada de este archivo.",
  "{0} already here and left out.": "{0} aquí y no se cuentan otra vez.",
  "There are no dollar amounts for {0}. Folioheron uses what the coin cost that day, so check those if you need them to the cent.":
    "No hay importes en dólares para {0}. Folioheron usa lo que costaba la moneda ese día, así que revísalas si las necesitas al centavo.",
  "What is left out": "Lo que no se incluye",
  "Does Folioheron already count these coins in what you have?":
    "¿Folioheron ya cuenta estas monedas en lo que tienes?",
  "Yes, or they are in my wallets. Only add the history.":
    "Sí, o están en mis billeteras. Agregar solo el historial.",
  "No, add them to {0}": "No, agrégalas a {0}",
  "To have them counted, make a portfolio that isn't synced first.":
    "Para que cuenten, crea antes un portafolio que no esté sincronizado.",
  "Which wallet or exchange is the file from?": "¿De qué billetera o plataforma es el archivo?",
  "Coins that went in or out": "Monedas que entraron o salieron",
  "Coins also went in or out of {0} {1}. That isn't buying or selling, but the tax report is more exact when it knows where they went. Leave empty what you don't know, or what you gave to someone else.":
    "También entraron o salieron monedas de {0} {1}. Eso no es comprar ni vender, pero el informe fiscal es más exacto cuando sabe adónde fueron. Deja vacío lo que no sepas o lo que le diste a otra persona.",
  "Where did you send them? ({0})": "¿Adónde las enviaste? ({0})",
  "Your own wallet or exchange. It counts for all of them, so leave it empty if there were several.":
    "Tu propia billetera o plataforma. Vale para todas, así que déjalo vacío si fueron varias.",
  "Where did they come from? ({0})": "¿De dónde vinieron? ({0})",
  nothing: "nada",
  "Find purchases": "Buscar compras",
  "Import from a file": "Importar de un archivo",
  "Undo adding {0}": "Deshacer {0} agregadas",
  "The file sells more {0} than it buys, so you have none of {1} left there.":
    "El archivo vende más {0} de lo que compra, así que ahí no te queda nada.",
  it: "eso",
  them: "esas",
  "Purchases in {0}": "Compras en {0}",
  "Import purchases and sales": "Importar compras y ventas",
  "Total value": "Valor total",
  "What moved it today": "Qué lo movió hoy",
  "A sample portfolio, with made-up amounts and prices":
    "Un portafolio de ejemplo, con cantidades y precios inventados",
  "Balances of the wallets you name": "Los saldos de las billeteras que indiques",
  "Prices, looked up without your address": "Los precios, consultados sin tu dirección",
  "Moves or approves funds": "Mover o aprobar fondos",
  "Asks for a recovery phrase": "Pedir una frase de recuperación",
  "See your whole portfolio from above.": "Mira todo tu portafolio desde arriba.",
  "Every coin in one place, alerts that matter, and clear answers in plain words. Folioheron keeps watch and never touches your coins.":
    "Todas tus monedas en un solo lugar, alertas que importan y respuestas claras en palabras sencillas. Folioheron vigila y nunca toca tus monedas.",
  "New to this?": "¿Es nuevo para ti?",
  "Start here, in plain words": "Empieza aquí, en palabras sencillas",
  "Every token, one total": "Todas las monedas, un solo total",
  "Keep several portfolios. Sync one with your wallets, or type in what you like.":
    "Lleva varios portafolios. Sincroniza uno con tus billeteras, o escribe lo que quieras.",
  "All portfolios": "Todos los portafolios",
  "Alerts that reach you": "Alertas que te llegan",
  "Set a price, or a rise or drop in a day. Hear about it in the app, or on your phone while Folioheron is closed.":
    "Fija un precio, o una subida o caída en un día. Entérate en la aplicación, o en tu teléfono aunque Folioheron esté cerrado.",
  "Enjin Coin is above $0.015": "Enjin Coin está por encima de $0.015",
  "Read-only by design": "Diseñado solo para leer",
  Language: "Idioma",
  "For all of Folioheron, on this device.": "Para todo Folioheron, en este dispositivo.",
  "None right now.": "Ninguna por ahora.",
  "The market today": "El mercado hoy",
  "Whole market": "Mercado entero",
  "Market cap": "Capitalización",
  "24h volume": "Volumen 24 h",
  "Bitcoin's share": "Parte de Bitcoin",
  "Ethereum's share": "Parte de Ethereum",
  "Fear and greed": "Miedo y codicia",
  "{0} of 100, {1}": "{0} de 100, {1}",
  "Top gainers": "Las que más suben",
  "Top losers": "Las que más bajan",
  "Gainers and losers are among the 1,000 largest coins, with at least {0} traded in a day.":
    "Son de las 1,000 monedas más grandes, con al menos {0} negociados en un día.",
  "This is only a note for the tax report. It doesn't change how much you have.":
    "Esto es solo una nota para el informe fiscal. No cambia cuánto tienes.",
  "Like Coinbase": "Como Coinbase",
  "Like Ledger": "Como Ledger",
  "Use the same names as with your purchases and sales, so that Folioheron can match them.":
    "Usa los mismos nombres que en tus compras y ventas, para que Folioheron pueda relacionarlos.",
  "Save move": "Guardar movimiento",
  "Moved between wallets and exchanges": "Movido entre billeteras y plataformas",
  "Moving coins isn't selling them. Write a move down and the tax report knows when those coins were bought and what they cost, also after they went to another place.":
    "Mover monedas no es venderlas. Anota un movimiento y el informe fiscal sabrá cuándo se compraron esas monedas y cuánto costaron, también después de pasar a otro lugar.",
  "From {0} to {1} on {2}": "De {0} a {1} el {2}",
  "Remove the move of {0} {1}": "Quitar el movimiento de {0} {1}",
  "Write down a move": "Anotar un movimiento",
  Market: "Mercado",
  Pages: "Páginas",
  "Portfolio value": "Valor del portafolio",
  "{0} in 24 hours": "{0} en 24 horas",
  "No history yet. Folioheron records your value about once an hour while you use it, and the chart starts with the second point.":
    "Todavía no hay historial. Folioheron registra tu valor más o menos una vez por hora mientras lo usas, y el gráfico empieza con el segundo punto.",
  "Recorded since {0}. Longer views appear as the history grows.":
    "Registrado desde el {0}. Los periodos más largos aparecen a medida que crece el historial.",
  "Nothing moved in the last 24 hours, or there are no prices yet.":
    "Nada se movió en las últimas 24 horas, o todavía no hay precios.",
  "24-hour price changes, for the amounts you have now.":
    "Cambios de precio en 24 horas, para las cantidades que tienes ahora.",
  "See all": "Ver todo",
  "All {0} portfolios": "Los {0} portafolios",
  "Your alert": "Tu alerta",
  "New from your alerts": "Nuevo de tus alertas",
  "1 alert is on": "Hay 1 alerta activa",
  "{0} alerts are on": "Hay {0} alertas activas",
  "See alerts": "Ver alertas",
  "Set one": "Crear una",
  "In which wallet or exchange?": "¿En qué billetera o plataforma?",
  "(optional)": "(opcional)",
  "Like Coinbase or Ledger": "Como Coinbase o Ledger",
  "Without one it counts as {0}.": "Si no pones ninguna, cuenta como {0}.",
  "US taxes are worked out for each one on its own.":
    "Los impuestos de EE. UU. se calculan para cada una por separado.",
  "Portfolio name": "Nombre del portafolio",
  "Then fill it by hand, or sync it with one or more wallets.":
    "Después llénalo a mano, o sincronízalo con una o más billeteras.",
  Create: "Crear",
  "The token you typed in will be gone.": "La moneda que escribiste desaparecerá.",
  "The {0} tokens you typed in will be gone.": "Las {0} monedas que escribiste desaparecerán.",
  "Folioheron stops following {0}, which no other portfolio has.":
    "Folioheron deja de seguir {0}, que no está en ningún otro portafolio.",
  "Your alerts stay.": "Tus alertas se quedan.",
  "This portfolio shows the real tokens and amounts in its wallets.":
    "Este portafolio muestra las monedas y cantidades reales de sus billeteras.",
  "You set the tokens and amounts here. What your wallets hold never changes them.":
    "Aquí tú pones las monedas y cantidades. Lo que hay en tus billeteras nunca las cambia.",
  "Turn sync off": "Desactivar sincronización",
  "Sync with a wallet": "Sincronizar con una billetera",
  "Take {0} out of {1}": "Sacar {0} de {1}",
  "Take out": "Sacar",
  "{0} will show what {1} really {2}, instead of the amounts you typed in.{3}":
    "{0} mostrará lo que {1} {2} de verdad, en lugar de las cantidades que escribiste.{3}",
  holds: "tiene",
  hold: "tienen",
  "Turn sync on": "Activar sincronización",
  "Use another wallet too": "Usar también otra billetera",
  "Not now": "Ahora no",
  "{0} It remembers its wallets, so you can turn sync back on.":
    "{0} Recuerda sus billeteras, así que puedes volver a activar la sincronización.",
  "{0} will show the {1} you typed in again.": "{0} mostrará de nuevo lo que escribiste ({1}).",
  "{0} tokens": "{0} monedas",
  "{0} will start empty, and you add the tokens and amounts yourself.":
    "{0} empezará vacío, y tú agregas las monedas y cantidades.",
  "Keep it by hand": "Llevarlo a mano",
  "Stay synced": "Seguir sincronizado",
  Rename: "Cambiar nombre",
  "Delete portfolio": "Eliminar portafolio",
  "Delete {0}? {1}": "¿Eliminar {0}? {1}",
  "Deleting...": "Eliminando...",
  "Delete {0}": "Eliminar {0}",
  "1 token": "1 moneda",
  "A wallet in more than one portfolio counts once in the total.":
    "Una billetera que está en más de un portafolio cuenta una sola vez en el total.",
  Synced: "Sincronizado",
  "By hand": "A mano",
  "Choose a portfolio": "Elige un portafolio",
  "Are they still in the {0} you have?": "¿Siguen contando en los {0} que tienes?",
  "Are these part of the {0} you have, or new?": "¿Son parte de los {0} que tienes, o nuevas?",
  "Where do you keep them?": "¿Dónde las guardas?",
  "No, they are out already": "No, ya están descontadas",
  "Part of what I have": "Parte de lo que tengo",
  "Part of what I have ({0})": "Parte de lo que tengo ({0})",
  "only {0} {1} of it has no purchase yet": "solo {0} {1} no tienen compra todavía",
  "all of it has a purchase already": "todo tiene ya una compra",
  "Nowhere, only write it down": "En ninguna parte, solo anotarlo",
  "Yes, take them out of {0}": "Sí, sácalas de {0}",
  "New, add them to {0}": "Nuevas, agrégalas a {0}",
  "({0} {1} there)": "({0} {1} allí)",
  "How much {0} did you {1}?": "¿Cuánto {0} {1}?",
  sell: "vendiste",
  get: "recibiste",
  buy: "compraste",
  "These were a reward, for example from staking": "Fueron una recompensa, por ejemplo de staking",
  "Folioheron reads what is in your wallets, so this doesn't change how much you have.":
    "Folioheron lee lo que hay en tus billeteras, así que esto no cambia cuánto tienes.",
  "This counts in {0}. Changing or deleting it changes how much you have there.":
    "Esto cuenta en {0}. Si lo cambias o lo eliminas, cambia cuánto tienes allí.",
  "Save sale": "Guardar venta",
  "Save purchase": "Guardar compra",
  "Your purchases and sales leave {0} {1}, but you have {2}. What about the other {3}?":
    "Según tus compras y ventas quedan {0} {1}, pero tienes {2}. ¿Qué pasa con los otros {3}?",
  none: "cero",
  "I have them: add to {0}": "Las tengo: agregarlas a {0}",
  "I sold them": "Las vendí",
  "If you keep them somewhere else, make a portfolio for that first, and don't sync it.":
    "Si las guardas en otro lugar, crea antes un portafolio para eso y no lo sincronices.",
  "You have": "Tienes",
  "In {0}": "En {0}",
  "Worth now": "Valor ahora",
  "Lent out": "Prestadas",
  "On {0}, where interest is added to it": "En {0}, donde se le suman intereses",
  Staked: "En staking",
  "With {0}": "Con {0}",
  "This coin stands for coins that are staked and earn rewards":
    "Esta moneda representa monedas que están en staking y ganan recompensas",
  "What they cost": "Lo que costaron",
  "You paid": "Pagaste",
  "{0} each on average, with rewards for what they were worth":
    "{0} cada una de media, con las recompensas por lo que valían",
  "{0} each on average": "{0} cada una de media",
  "Gain or loss": "Ganancia o pérdida",
  "From sales": "De ventas",
  "Above or below what those coins cost": "Por encima o por debajo de lo que costaron esas monedas",
  "Your {0}": "Tu {0}",
  "You haven't said what {0} {1} of these cost, so the gain or loss leaves them out.":
    "No has dicho cuánto costaron {0} {1} de estas, así que la ganancia o pérdida no las cuenta.",
  "You sold {0} {1} more than the purchases before it add up to. What those made can't be known until you add when you bought them.":
    "Vendiste {0} {1} más de lo que suman las compras anteriores. Lo que ganaste con ellas no se puede saber hasta que anotes cuándo las compraste.",
  "Folioheron can see how much you have, but not when you bought it or what you paid. Add that to see how it did since.":
    "Folioheron puede ver cuánto tienes, pero no cuándo lo compraste ni cuánto pagaste. Anótalo para ver cómo te ha ido desde entonces.",
  Purchases: "Compras",
  "{0} {1} {2} for {3}": "{0} {1} {2} por {3}",
  ", {0} each": ", {0} cada una",
  "from this sale": "de esta venta",
  "Edit the {0} of {1}": "Editar la {0} del {1}",
  "1 reward": "1 recompensa",
  "{0} rewards": "{0} recompensas",
  "worth {0} when {1} came in": "valían {0} al llegar",
  they: "ellas",
  "Edit the reward of {0}": "Editar la recompensa del {0}",
  "Add a purchase": "Agregar una compra",
  "Add a sale": "Agregar una venta",
  "When you bought {0}": "Cuándo compraste {0}",
  "When you sold {0}": "Cuándo vendiste {0}",
  "Change this {0}": "Cambiar esta {0}",
  "When did you {0} it?{1}": "¿Cuándo {0}?{1}",
  "What was it worth that day, in dollars?": "¿Cuánto valía ese día, en dólares?",
  "What did you {0} in total, in dollars?": "¿Cuánto {0} en total, en dólares?",
  "get for it": "recibiste",
  pay: "pagaste",
  "Like 250": "Como 250",
  "Like 250, or 0 if it was free": "Como 250, o 0 si fue gratis",
  "{0} was about {1} that day.": "{0} estaba a unos {1} ese día.",
  "Use {0}": "Usar {0}",
  "Nobody recorded its price that day.": "Nadie registró su precio ese día.",
  "Alerts show up on this device, also while Folioheron is closed.":
    "Las alertas aparecen en este dispositivo, también con Folioheron cerrado.",
  "Get a notification when an alert fires, also while Folioheron is closed.":
    "Recibe una notificación cuando salte una alerta, también con Folioheron cerrado.",
  "Notifications from Folioheron are blocked in this browser. Allow them in its settings for this site, then open this page again.":
    "Las notificaciones de Folioheron están bloqueadas en este navegador. Permítelas en sus ajustes para este sitio y vuelve a abrir esta página.",
  "On an iPhone or iPad, first put Folioheron on your home screen: press Share, then Add to Home Screen. Then open Folioheron from there and come back to this switch.":
    "En un iPhone o iPad, primero pon Folioheron en tu pantalla de inicio: pulsa Compartir y luego Agregar a inicio. Después abre Folioheron desde allí y vuelve a este interruptor.",
  "This browser can't show them. It works in Chrome, Edge, Firefox and Safari, outside private windows.":
    "Este navegador no puede mostrarlas. Funciona en Chrome, Edge, Firefox y Safari, fuera de las ventanas privadas.",
  "Alerts on this device": "Alertas en este dispositivo",
  "Your browser may ask whether Folioheron can send notifications.":
    "Tu navegador puede preguntar si Folioheron puede enviar notificaciones.",
  "One day": "Un día",
  "One week": "Una semana",
  "One month": "Un mes",
  "One year": "Un año",
  "Time shown": "Periodo mostrado",
  "Or any wallet in this browser": "O cualquier billetera en este navegador",
  "Scan a code with a wallet on your phone": "Escanea un código con una billetera en tu teléfono",
  "WalletConnect code": "Código de WalletConnect",
  "Scan this with the wallet app on your phone.":
    "Escanéalo con la aplicación de billetera de tu teléfono.",
  "Open a wallet app": "Abrir una aplicación de billetera",
  "Copy link": "Copiar enlace",
  "Get the free MetaMask app, then open Folioheron inside it.":
    "Descarga gratis la aplicación MetaMask y abre Folioheron dentro de ella.",
  "MetaMask is free. Once it's installed and set up, reload this page and connect again.":
    "MetaMask es gratis. Cuando esté instalada y lista, recarga esta página y conecta de nuevo.",
  "Get MetaMask": "Descargar MetaMask",
  "Install MetaMask": "Instalar MetaMask",
  "Open in MetaMask": "Abrir en MetaMask",
  "Reload page": "Recargar página",
  "The coins are pretend, so you can't lose or spend any money.":
    "Las monedas son de mentira, así que no puedes perder ni gastar dinero.",
  "Nothing to install. No name, email or password needed.":
    "No hay que instalar nada. No hace falta nombre, correo ni contraseña.",
  "What happens when I open it?": "¿Qué pasa cuando la abro?",
  "With your own wallet, you'd be asked to approve the message below to sign in. The practice wallet does that for you.":
    "Con tu propia billetera, tendrías que aprobar el mensaje de abajo para entrar. La billetera de práctica lo hace por ti.",
  "Demo wallet": "Billetera de demostración",
  "The demo wallet couldn't be made. Reload the page and try again.":
    "No se pudo crear la billetera de demostración. Recarga la página e inténtalo de nuevo.",
  "Open the demo": "Abrir la demostración",
  "Try the demo": "Probar la demostración",
  "Continue in your wallet...": "Continúa en tu billetera...",
  "Pretend coins. You don't need a wallet": "Monedas de mentira. No necesitas una billetera",
  "You'll sign a message to prove the wallet is yours. It's free and moves no funds.":
    "Firmarás un mensaje para demostrar que la billetera es tuya. Es gratis y no mueve fondos.",
  "What is a wallet?": "¿Qué es una billetera?",
  "Leave demo": "Salir",
  "Sign out": "Cerrar sesión",
  "Or try everything first with a demo wallet.":
    "O prueba todo primero con una billetera de demostración.",
  "Folioheron reads your balances. It can never move your funds.":
    "Folioheron lee tus saldos. Nunca puede mover tus fondos.",
  "Weekly summary": "Resumen semanal",
  "Every Monday from 9 in the morning: how your coins did, and which moved most. It comes here, and wherever you get your alerts.":
    "Todos los lunes desde las 9 de la mañana: cómo les fue a tus monedas y cuáles se movieron más. Llega aquí, y a donde recibas tus alertas.",
  "Sending...": "Enviando...",
  "Send me one now": "Enviarme uno ahora",
  "Sync failed": "Falló la sincronización",
  "Already up to date. You can sync every 30 seconds.":
    "Ya está al día. Puedes sincronizar cada 30 segundos.",
  "Balances and prices are up to date.": "Los saldos y precios están al día.",
  "Sync now": "Sincronizar ahora",
  Normal: "Normal",
  Large: "Grande",
  Largest: "Muy grande",
  "Text size": "Tamaño del texto",
  "Ethereum's own coin": "La moneda propia de Ethereum",
  "Its own network": "Su propia red",
  "Not {0}. This is a different token that uses the same name or symbol.":
    "No es {0}. Es otra moneda que usa el mismo nombre o símbolo.",
  "Not on the list of checked tokens. Make sure the address is the one you mean.":
    "No está en la lista de monedas comprobadas. Asegúrate de que la dirección sea la que quieres.",
  "Unnamed token": "Moneda sin nombre",
  "Name, symbol or contract address": "Nombre, símbolo o dirección de contrato",
  "Paste the whole address, all 42 characters.": "Pega la dirección entera, los 42 caracteres.",
  "Searching...": "Buscando...",
  "There's no token at that address on Ethereum.":
    "No hay ninguna moneda en esa dirección de Ethereum.",
  "Nothing by that name. Paste a contract address to find any token on Ethereum.":
    "No hay nada con ese nombre. Pega una dirección de contrato para encontrar cualquier moneda de Ethereum.",
  "Add a token": "Agregar una moneda",
  "this token": "esta moneda",
  "Add token": "Agregar moneda",
  "Pick another": "Elegir otra",
  "Find a token to add": "Busca una moneda para agregar",
  "Home: what it's all worth": "Inicio: cuánto vale todo",
  "The big number is the value of all your coins together, in dollars. It goes up and down as prices change.":
    "El número grande es el valor de todas tus monedas juntas, en dólares. Sube y baja cuando cambian los precios.",
  "Green means up. Red means down.": "Verde significa que sube. Rojo, que baja.",
  "Portfolio: the coins you have": "Portafolio: las monedas que tienes",
  "This is the full list of your coins, and what each one is worth now.":
    "Esta es la lista completa de tus monedas y lo que vale cada una ahora.",
  "Press a coin's name to see when it was bought, what it cost, and whether it made or lost money.":
    "Pulsa el nombre de una moneda para ver cuándo se compró, cuánto costó y si ganó o perdió dinero.",
  "Market: look up any coin": "Mercado: busca cualquier moneda",
  "Here are the 1,000 largest coins in the world and their prices, whether you own them or not.":
    "Aquí están las 1,000 monedas más grandes del mundo y sus precios, las tengas o no.",
  "Press the star next to a coin to keep an eye on it.":
    "Pulsa la estrella junto a una moneda para seguirla de cerca.",
  "Alerts: let Folioheron watch for you": "Alertas: deja que Folioheron vigile por ti",
  "Choose a coin and a price. Folioheron tells you when the coin gets there, so you don't have to keep checking.":
    "Elige una moneda y un precio. Folioheron te avisa cuando la moneda llega ahí, para que no tengas que estar mirando.",
  "You get one message when the price passes your number, not a stream of them.":
    "Recibes un solo mensaje cuando el precio pasa tu número, no un montón.",
  "Wallets: where your coins are kept": "Billeteras: donde se guardan tus monedas",
  "A wallet is a bit like a bank account for coins. Folioheron reads what is in it, and nothing more.":
    "Una billetera es un poco como una cuenta bancaria para monedas. Folioheron lee lo que contiene, y nada más.",
  "Folioheron can look, but it can never move or spend your coins.":
    "Folioheron puede mirar, pero nunca puede mover ni gastar tus monedas.",
  "Dashboard: the details": "Panel: los detalles",
  "The same coins with more charts: how the value changed over time, and which coins make up most of it.":
    "Las mismas monedas con más gráficos: cómo cambió el valor con el tiempo y qué monedas forman la mayor parte.",
  "That's everything. These coins are pretend, so press whatever you like.":
    "Eso es todo. Estas monedas son de mentira, así que pulsa lo que quieras.",
  "That's everything. You can take this tour again from the Help page.":
    "Eso es todo. Puedes repetir este recorrido desde la página de Ayuda.",
  "Welcome to the demo": "Te damos la bienvenida a la demostración",
  "Welcome to Folioheron": "Te damos la bienvenida a Folioheron",
  "Close the tour": "Cerrar el recorrido",
  Finish: "Terminar",
  Back: "Atrás",
  "Step {0} of {1}": "Paso {0} de {1}",
  "Folioheron shows what your coins are worth, all in one place.{0}":
    "Folioheron muestra cuánto valen tus monedas, todo en un solo lugar.{0}",
  "The coins here are pretend, so nothing you press can cost you money.":
    "Las monedas de aquí son de mentira, así que nada de lo que pulses puede costarte dinero.",
  "Would you like a short tour? It takes about a minute.":
    "¿Quieres un recorrido corto? Dura más o menos un minuto.",
  "No, thanks": "No, gracias",
  Loading: "Cargando",
  "This deletes your portfolios, purchases, wallets you follow, alerts and history from Folioheron. You can't undo it, unless you downloaded a backup.":
    "Esto elimina de Folioheron tus portafolios, compras, billeteras que sigues, alertas e historial. No se puede deshacer, a menos que hayas descargado una copia de seguridad.",
  "You can start a new demo whenever you like.":
    "Puedes empezar una demostración nueva cuando quieras.",
  "Your wallet and your coins aren't touched. If you sign in again, you start with an empty Folioheron.":
    "Tu billetera y tus monedas no se tocan. Si vuelves a iniciar sesión, empiezas con un Folioheron vacío.",
  "Keep my account": "Conservar mi cuenta",
  "That file is too large to be a Folioheron backup":
    "Ese archivo es demasiado grande para ser una copia de seguridad de Folioheron",
  "This isn't a backup from Folioheron": "Esto no es una copia de seguridad de Folioheron",
  "Your backup is back in Folioheron.": "Tu copia de seguridad está de vuelta en Folioheron.",
  Done: "Listo",
  "This backup is from {0}. It has {1} ({2}), {3}, {4} and {5}.":
    "Esta copia de seguridad es del {0}. Contiene {1} ({2}), {3}, {4} y {5}.",
  "It takes the place of everything you have in Folioheron now. If you may want that back, download a backup of it first.":
    "Reemplaza todo lo que tienes ahora en Folioheron. Si quizás quieras recuperarlo, descarga antes una copia de seguridad.",
  "Choose the file you downloaded earlier. Its name starts with “folioheron-backup”. Nothing changes until you confirm it.":
    "Elige el archivo que descargaste antes. Su nombre empieza con “folioheron-backup”. Nada cambia hasta que lo confirmes.",
  "Replace what I have now": "Reemplazar lo que tengo ahora",
  "Choose the file": "Elegir el archivo",
  "Your data": "Tus datos",
  Backup: "Copia de seguridad",
  "A file with your portfolios, purchases, wallets to follow and alerts. Folioheron keeps no copy of it, so put it somewhere safe.":
    "Un archivo con tus portafolios, compras, billeteras que sigues y alertas. Folioheron no guarda ninguna copia, así que ponlo en un lugar seguro.",
  "Download a backup": "Descargar una copia",
  "Restore a backup": "Restaurar una copia",
  "Delete my account and all data": "Eliminar mi cuenta y todos los datos",
  "Delete everything?": "¿Eliminar todo?",
  "{0} dropped {1}%": "{0} cayó {1}%",
  "{0} fell {1}% in 24 hours and is now at {2}.": "{0} bajó {1}% en 24 horas y ahora está a {2}.",
  "New token in your wallet": "Moneda nueva en tu billetera",
  "New tokens in your wallet": "Monedas nuevas en tu billetera",
  "{0}{1} arrived.": "Llegó: {0}{1}.",
  "and {0} more": "y {0} más",
  "Pick an alert type": "Elige un tipo de alerta",
  "Enter a price": "Escribe un precio",
  "Enter a number above zero": "Escribe un número mayor que cero",
  "A drop can't be more than 100%": "Una caída no puede ser de más del 100%",
  "Price goes above": "El precio sube por encima de",
  "Price goes below": "El precio baja por debajo de",
  "New token": "Moneda nueva",
  "This token": "Esta moneda",
  "{0} goes above {1}": "{0} sube por encima de {1}",
  "{0} goes below {1}": "{0} baja por debajo de {1}",
  "{0} drops {1}% in 24 hours": "{0} cae {1}% en 24 horas",
  "A new token arrives in a synced wallet": "Llega una moneda nueva a una billetera sincronizada",
  "Sign in first": "Primero inicia sesión",
  "Your session has ended. Sign in again.": "Tu sesión terminó. Inicia sesión de nuevo.",
  "That's a lot at once. Wait a minute.": "Es mucho de una vez. Espera un minuto.",
  "This backup file is damaged, so nothing was changed. Try another one.":
    "Este archivo de copia de seguridad está dañado, así que no se cambió nada. Prueba con otro.",
  "This backup was made by a newer Folioheron":
    "Esta copia de seguridad la hizo un Folioheron más nuevo",
  "This backup is from the demo, so its coins are pretend":
    "Esta copia de seguridad es de la demostración, así que sus monedas son de mentira",
  "There is no such category": "No existe esa categoría",
  "That category can't be read just now. Try again in a minute.":
    "No se puede leer esa categoría ahora mismo. Inténtalo de nuevo en un minuto.",
  "Folioheron can't be reached. Check your connection.":
    "No se puede contactar con Folioheron. Revisa tu conexión.",
  "What {0} did can't be read just now. Try again in a minute.":
    "No se puede leer lo que hizo {0} ahora mismo. Inténtalo de nuevo en un minuto.",
  "Sync a portfolio with your demo wallet first, so coins can arrive.":
    "Primero sincroniza un portafolio con tu billetera de demostración, para que puedan llegar monedas.",
  "Enjin Coin is above {0}": "Enjin Coin está por encima de {0}",
  "Enjin Coin is at {0}. Your alert was set for above {1}.":
    "Enjin Coin está a {0}. Tu alerta era para más de {1}.",
  "{0} drifted from your target": "{0} se desvió de tu objetivo",
  "{0} {1} instead of {2}": "{0} {1} en vez de {2}",
  "{0} coins drifted from your target mix": "{0} monedas se desviaron de tu reparto deseado",
  "Not found": "No se encontró",
  "Pick how it's going first": "Primero elige cómo te va",
  "Write a few words first": "Primero escribe unas palabras",
  "Keep it to {0} characters": "No pases de {0} caracteres",
  "That's a lot of feedback, thank you. Please try again later.":
    "Son muchas opiniones, gracias. Inténtalo de nuevo más tarde.",
  "Ethereum couldn't be reached to look that token up. Try again.":
    "No se pudo contactar con Ethereum para buscar esa moneda. Inténtalo de nuevo.",
  "Pick a token from the search": "Elige una moneda de la búsqueda",
  "{0}m ago": "hace {0} min",
  "{0}h ago": "hace {0} h",
  "{0}d ago": "hace {0} d",
  "Prices of those days can't be read just now. Try again in a minute.":
    "No se pueden leer los precios de esos días ahora mismo. Inténtalo de nuevo en un minuto.",
  "There are no purchases or sales in that file": "No hay compras ni ventas en ese archivo",
  "That file has more than {0} purchases and sales. Download a shorter period.":
    "Ese archivo tiene más de {0} compras y ventas. Descarga un periodo más corto.",
  "That's a lot of files. Wait a minute.": "Son muchos archivos. Espera un minuto.",
  "The list of coins can't be read just now": "No se puede leer la lista de monedas ahora mismo",
  "You can keep up to {0} purchases and sales": "Puedes guardar hasta {0} compras y ventas",
  "Your purchases just changed. Choose the file again.":
    "Tus compras acaban de cambiar. Elige el archivo de nuevo.",
  Stablecoins: "Monedas estables",
  "Layer 1 networks": "Redes de capa 1",
  "Layer 2 networks": "Redes de capa 2",
  "Meme coins": "Monedas meme",
  Gaming: "Videojuegos",
  "Real-world assets": "Activos del mundo real",
  "Exchange coins": "Monedas de plataformas",
  "Privacy coins": "Monedas de privacidad",
  "The market can't be read just now. Try again in a minute.":
    "No se puede leer el mercado ahora mismo. Inténtalo de nuevo en un minuto.",
  "Extreme fear": "Miedo extremo",
  Fear: "Miedo",
  Greed: "Codicia",
  "Extreme greed": "Codicia extrema",
  Name: "Nombre",
  "Circulating supply": "Monedas en circulación",
  "That coin isn't on the list. You can add it by its contract address.":
    "Esa moneda no está en la lista. Puedes agregarla con su dirección de contrato.",
  "That coin isn't on the list": "Esa moneda no está en la lista",
  "You can watch up to {0} coins": "Puedes vigilar hasta {0} monedas",
  "No coin found at that address. A token too new for CoinGecko has to be on Ethereum.":
    "No se encontró ninguna moneda en esa dirección. Si es demasiado nueva para CoinGecko, tiene que estar en Ethereum.",
  "Paste the coin's whole contract address": "Pega la dirección de contrato completa de la moneda",
  "You can add up to {0} coins{1}": "Puedes agregar hasta {0} monedas{1}",
  "in the demo": "en la demostración",
  "Say where the coins were and where they went": "Di dónde estaban las monedas y adónde fueron",
  "Those are the same place": "Esos son el mismo lugar",
  "There are no moves to write down": "No hay movimientos que anotar",
  "Choose a coin": "Elige una moneda",
  "You can keep up to {0} moves": "Puedes guardar hasta {0} movimientos",
  "Move not found": "No se encontró el movimiento",
  "Synced less than 30 seconds ago": "Sincronizada hace menos de 30 segundos",
  "Couldn't reach Ethereum. Your last balances are still shown.":
    "No se pudo contactar con Ethereum. Se siguen mostrando tus últimos saldos.",
  "{0} on {1}": "{0} en {1}",
  "Couldn't reach {0}. What you have there may be out of date.":
    "No se pudo contactar con {0}. Lo que tienes allí puede no estar al día.",
  and: "y",
  "Something in the background failed": "Algo falló en segundo plano",
  "Folioheron has a problem": "Folioheron tiene un problema",
  "Choose the day it was": "Elige qué día fue",
  "That day is still to come": "Ese día todavía no ha llegado",
  "There were no coins to buy that long ago": "Hace tanto tiempo no había monedas que comprar",
  "Use up to {0} characters for the wallet or exchange":
    "Usa hasta {0} caracteres para la billetera o plataforma",
  "Enter an amount, like 1.5": "Escribe una cantidad, como 1.5",
  "Enter what you got for it, like 250": "Escribe lo que recibiste, como 250",
  "Enter what you paid, like 250. Write 0 if it was free.":
    "Escribe lo que pagaste, como 250. Pon 0 si fue gratis.",
  "Purchase not found": "No se encontró la compra",
  "These already match": "Estos ya coinciden",
  "Your browser didn't allow notifications, so nothing was switched on.":
    "Tu navegador no permitió las notificaciones, así que no se activó nada.",
  "Your browser can't reach its notification service.":
    "Tu navegador no puede contactar con su servicio de notificaciones.",
  "Folioheron can't send notifications to this browser":
    "Folioheron no puede enviar notificaciones a este navegador",
  "This browser's keys are missing. Try again.":
    "Faltan las claves de este navegador. Inténtalo de nuevo.",
  "Alerts are on": "Las alertas están activadas",
  "This is how Folioheron tells you when an alert fires.":
    "Así te avisa Folioheron cuando salta una alerta.",
  "The notification service didn't take it. Try again in a minute.":
    "El servicio de notificaciones no lo aceptó. Inténtalo de nuevo en un minuto.",
  "Portfolio not found": "No se encontró el portafolio",
  "Say how much you want of each coin": "Di cuánto quieres de cada moneda",
  "One of the coins isn't there any more. Open the page again.":
    "Una de las monedas ya no está. Abre la página de nuevo.",
  "Enter a percentage from 0 to 100": "Escribe un porcentaje de 0 a 100",
  "Together that is {0}%. Keep it to 100%.": "En total es {0}%. No pases del 100%.",
  "Give the portfolio a name": "Ponle un nombre al portafolio",
  "Keep the name to 40 characters": "El nombre puede tener hasta 40 caracteres",
  "This token has up to {0} decimals": "Esta moneda tiene hasta {0} decimales",
  "Enter an amount above zero": "Escribe una cantidad mayor que cero",
  "You already have a portfolio called {0}": "Ya tienes un portafolio llamado {0}",
  "You can have up to {0} portfolios": "Puedes tener hasta {0} portafolios",
  "Add a wallet to sync with first": "Primero agrega una billetera con la que sincronizar",
  "You need at least one portfolio": "Necesitas al menos un portafolio",
  "That wallet is already in this portfolio": "Esa billetera ya está en este portafolio",
  "You can follow up to {0} wallets": "Puedes seguir hasta {0} billeteras",
  "This portfolio shows your wallets. Turn sync off to add tokens.":
    "Este portafolio muestra tus billeteras. Desactiva la sincronización para agregar monedas.",
  "You already have that here. Say when you bought these to add them, or change its amount.":
    "Ya tienes esa aquí. Di cuándo compraste estas para sumarlas, o cambia su cantidad.",
  "A portfolio holds up to {0} tokens added by hand":
    "En un portafolio caben hasta {0} monedas agregadas a mano",
  "money paid in or out, or coins moved within the exchange":
    "dinero que entró o salió, o monedas movidas dentro de la plataforma",
  "rewards in dollar coins like USDC, which can count as income too":
    "recompensas en monedas de dólar como USDC, que también pueden contar como ingresos",
  "trades, which are in Binance's Trade History instead":
    "operaciones, que están en el Trade History de Binance",
  "dollar coins like USDC, which count as dollars":
    "monedas de dólar como USDC, que cuentan como dólares",
  "trades that weren't completed": "operaciones que no se completaron",
  "trades with borrowed money, which Folioheron can't work out":
    "operaciones con dinero prestado, que Folioheron no puede calcular",
  "neither a purchase nor a sale": "ni compra ni venta",
  "lines that couldn't be read": "líneas que no se pudieron leer",
  "That's Binance's list of every movement. It has no rewards, deposits or withdrawals of coins in it, and doesn't say what trades cost. Under Orders, open Trade History and export that instead.":
    "Esa es la lista de todos los movimientos de Binance. No tiene recompensas, depósitos ni retiros de monedas, y no dice cuánto costaron las operaciones. En Orders, abre Trade History y exporta eso.",
  "{0} shows what your wallets hold. Choose a portfolio you keep by hand.":
    "{0} muestra lo que hay en tus billeteras. Elige un portafolio que lleves a mano.",
  "There is no {0} left in that portfolio to take out": "No queda {0} en ese portafolio que sacar",
  "There is only {0} {1} in that portfolio, so more than that can't go out":
    "Solo hay {0} {1} en ese portafolio, así que no puede salir más",
  "Everything in your {0} portfolios": "Todo lo que hay en tus {0} portafolios",
  "Your portfolio": "Tu portafolio",
  "{0}, with amounts you typed in": "{0}, con cantidades que escribiste",
  "{0}, synced with {1}": "{0}, sincronizado con {1}",
  "{0} wallets": "{0} billeteras",
  "Your wallet didn't share an Ethereum account.":
    "Tu billetera no compartió una cuenta de Ethereum.",
  "There's no wallet in this browser yet.": "Todavía no hay ninguna billetera en este navegador.",
  "Your wallet didn't share an account.": "Tu billetera no compartió ninguna cuenta.",
  "Sign-in isn't available right now. Try again soon.":
    "Ahora mismo no se puede iniciar sesión. Inténtalo de nuevo pronto.",
  "{0} Try again.": "{0} Inténtalo de nuevo.",
  "You declined the request in your wallet.": "Rechazaste la solicitud en tu billetera.",
  "Sign-in failed. Try again.": "No se pudo iniciar sesión. Inténtalo de nuevo.",
  "Your week: no change": "Tu semana: sin cambios",
  "Your coins are worth {0}, about the same as a week ago.":
    "Tus monedas valen {0}, más o menos lo mismo que hace una semana.",
  "Up most: {0}.": "Las que más subieron: {0}.",
  "Down most: {0}.": "Las que más bajaron: {0}.",
  "That time zone doesn't exist": "Esa zona horaria no existe",
  "{0} is above {1}": "{0} está por encima de {1}",
  "{0} is below {1}": "{0} está por debajo de {1}",
  "{0} is at {1}. Your alert was set for above {2}.":
    "{0} está a {1}. Tu alerta era para más de {2}.",
  "{0} is at {1}. Your alert was set for below {2}.":
    "{0} está a {1}. Tu alerta era para menos de {2}.",
  "{0} is {1} of your coins now, and you want {2}. Buy {3} to get there.":
    "{0} es ahora el {1} de tus monedas, y quieres {2}. Compra {3} para llegar.",
  "{0} is {1} of your coins now, and you want {2}. Sell {3} to get there.":
    "{0} es ahora el {1} de tus monedas, y quieres {2}. Vende {3} para llegar.",
  "Your week: up {0}%": "Tu semana: sube {0}%",
  "Your week: down {0}%": "Tu semana: baja {0}%",
  "Your coins are worth {0}, {1} more than a week ago.":
    "Tus monedas valen {0}, {1} más que hace una semana.",
  "Your coins are worth {0}, {1} less than a week ago.":
    "Tus monedas valen {0}, {1} menos que hace una semana.",
  "just now": "ahora mismo",
  "Watch only": "Solo seguimiento",
  "{0} purchase": "{0} compra",
  "{0} purchases": "{0} compras",
  "{0} sale": "{0} venta",
  "{0} sales": "{0} ventas",
  "{0} reward": "{0} recompensa",
  "{0} move": "{0} movimiento",
  "{0} moves": "{0} movimientos",
  "{0} time": "{0} vez",
  "{0} trade is": "{0} operación ya está",
  "{0} trades are": "{0} operaciones ya están",
  "{0} trade": "{0} operación",
  "{0} trades": "{0} operaciones",
  "{0} move is": "{0} movimiento está",
  "{0} moves are": "{0} movimientos están",
  "{0} portfolio": "{0} portafolio",
  "{0} portfolios": "{0} portafolios",
  "{0} wallet": "{0} billetera",
  "{0} alert": "{0} alerta",
  "{0} alerts": "{0} alertas",
  "1 wallet": "1 billetera",
  purchase: "compra",
  sale: "venta",
  "Folioheron doesn't speak that language": "Folioheron no habla ese idioma",
  "A password, or the secret recovery phrase of your wallet.":
    "Una contraseña, o la frase secreta de recuperación de tu billetera.",
  "Permission to move or spend your coins.": "Permiso para mover o gastar tus monedas.",
  "The address of the wallet you sign in with. It's how Folioheron knows you when you come back.":
    "La dirección de la billetera con la que inicias sesión. Así te reconoce Folioheron cuando vuelves.",
  "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins and the mix you want.":
    "Lo que tú pones: billeteras que sigues, portafolios, compras, ventas y movimientos, alertas, monedas con estrella y el reparto que quieres.",
  "What your coins were worth over time, for the charts, and the messages Folioheron sent you.":
    "Lo que valieron tus monedas con el tiempo, para los gráficos, y los mensajes que Folioheron te envió.",
  "If you switch on the weekly summary: your time zone, so that it comes in the morning.":
    "Si activas el resumen semanal: tu zona horaria, para que llegue por la mañana.",
  "There are no ads and no trackers. Folioheron doesn't sell or share what you keep in it. The cookies are only for signing in, and for the text size and language you chose.":
    "No hay anuncios ni rastreadores. Folioheron no vende ni comparte lo que guardas en él. Las cookies son solo para iniciar sesión, y para el tamaño del texto y el idioma que elegiste.",
  "Vercel runs the website, and Neon its database. Like any website host, Vercel sees the internet address of visitors and notes it in its logs for a short time. Folioheron itself only keeps a scrambled code of it for a few minutes, to stop abuse.":
    "Vercel aloja el sitio web, y Neon su base de datos. Como cualquier servicio de alojamiento, Vercel ve la dirección de internet de los visitantes y la anota en sus registros por poco tiempo. Folioheron solo guarda un código cifrado de ella durante unos minutos, para evitar abusos.",
  "Prices are looked up by coin, without your wallet or how much you have.":
    "Los precios se consultan por moneda, sin tu billetera ni cuánto tienes.",
  "When you're signed in with your own wallet, your browser may stay connected to Ably. It only says that something changed, not what.":
    "Cuando inicias sesión con tu propia billetera, tu navegador puede quedar conectado a Ably. Solo dice que algo cambió, no qué.",
  "Notifications on your device travel through the maker of your browser, such as Google or Apple, written so that only your browser can read them.":
    "Las notificaciones de tu dispositivo pasan por el fabricante de tu navegador, como Google o Apple, escritas de modo que solo tu navegador pueda leerlas.",
  "{0} and {1} more arrived.": "Llegó: {0} y {1} más.",
  "{0} arrived.": "Llegó: {0}.",
  "My wallets": "Mis billeteras",
  "Long term": "Largo plazo",
  "Folioheron reads": "Folioheron lee",
  "Folioheron never": "Folioheron nunca va a",
  "{0} (sync off)": "{0} (sincronización apagada)",
  Paused: "En pausa",
  "Fired, ready again once the price moves back":
    "Ya avisó; volverá a vigilar cuando el precio regrese",
  Coin: "Moneda",
  "Last hour": "Última hora",
  "Last 24 hours": "Últimas 24 horas",
  "Last 7 days": "Últimos 7 días",
  "Maximum supply": "Cantidad máxima",
  "Fully diluted value": "Valor con todas las monedas",
  "Highest ever": "Máximo histórico",
  "Lowest ever": "Mínimo histórico",
  "No coins match": "Ninguna moneda coincide",
  "Try another name, or look in all categories.":
    "Prueba con otro nombre, o busca en todas las categorías.",
  "Try another name, or add the coin by its contract address.":
    "Prueba con otro nombre, o agrega la moneda por la dirección de su contrato.",
  "Choose another category, or all of them.": "Elige otra categoría, o todas.",
  "Nothing on your watch list yet": "Tu lista de seguimiento aún está vacía",
  "You haven't added a coin yet": "Aún no has agregado ninguna moneda",
  "Press Add a coin and paste its contract address.":
    "Pulsa Agregar una moneda y pega la dirección de su contrato.",
  "Which coin?": "¿Qué moneda?",
  "How much?": "¿Cuánto?",
  "On which day?": "¿Qué día?",
  "Where was it?": "¿Dónde estaba?",
  "Where did it go?": "¿Adónde fue?",
  "When a token reaches a price": "Cuando una moneda llega a un precio",
  "When a token falls to a price": "Cuando una moneda baja a un precio",
  "When a token falls by a percentage": "Cuando una moneda baja un porcentaje",
  "When one arrives in a synced wallet": "Cuando llega una a una billetera sincronizada",
  "That's a lot of demos. Wait a minute and try again.":
    "Son muchas demostraciones. Espera un minuto e inténtalo de nuevo.",
  "White paper": "Documento técnico",
  Explorer: "Explorador",
  "Source code": "Código fuente",
  "Balances are up to date, but prices couldn't be refreshed.":
    "Los saldos están al día, pero no se pudieron actualizar los precios.",
  "Ethereum didn't answer, so your wallet couldn't be checked. Try again in a minute.":
    "Ethereum no respondió, así que no se pudo comprobar tu billetera. Inténtalo de nuevo en un minuto.",
  "That signature wasn't accepted.": "Esa firma no fue aceptada.",
  "The demo couldn't start.": "La demostración no pudo empezar.",
  "coins sent away, which can be a payment or a move":
    "monedas enviadas, que pueden ser un pago o un traslado",
  "transactions with a token Folioheron doesn't know":
    "transacciones con una moneda que Folioheron no conoce",
  "The coins you bought first count as sold first. Coins kept for more than a year are long-term.":
    "Las monedas que compraste primero cuentan como vendidas primero. Las que tuviste más de un año son de largo plazo.",
  "Since 2025 the IRS wants this worked out for each wallet or account on its own. Folioheron does that with the wallet or exchange written with each purchase and sale. Without one, and for sales before 2025, it takes all your coins of a kind together.":
    "Desde 2025, el IRS pide calcular esto por separado para cada billetera o cuenta. Folioheron lo hace con la billetera o casa de cambio anotada en cada compra y venta. Si no hay ninguna, y para las ventas anteriores a 2025, junta todas tus monedas del mismo tipo.",
  "When you sold more in a place than you bought there, Folioheron takes the rest from the coins you bought first elsewhere, as if you had moved them. The report says where it did. Write your moves down under Purchases and sales, and it uses those.":
    "Si vendiste en un lugar más de lo que compraste allí, Folioheron toma el resto de las monedas que compraste primero en otros lugares, como si las hubieras trasladado. El informe indica dónde lo hizo. Anota tus traslados en Compras y ventas, y usará esos.",
  "Swapping one coin for another, or paying with one, counts as a sale too. It is only here if you wrote it down or imported it as one.":
    "Cambiar una moneda por otra, o pagar con una, también cuenta como venta. Solo aparece aquí si la anotaste o la importaste como tal.",
  "Rewards and staking usually count as income in the year they came in, for what they were worth that day. That is also what they cost when you sell them.":
    "Las recompensas y el staking suelen contar como ingresos del año en que llegaron, por lo que valían ese día. Ese es también su costo cuando las vendes.",
  "Which box to tick on Form 8949 depends on whether you got a Form 1099-DA from your exchange. Compare the amounts with that form.":
    "La casilla que debes marcar en el Formulario 8949 depende de si tu casa de cambio te dio un Formulario 1099-DA. Compara las cantidades con ese formulario.",
  "This is a record to help you, not tax advice.":
    "Esto es un registro para ayudarte, no asesoría fiscal.",
  Other: "Otras",
  "{0} (by hand)": "{0} (a mano)",
  "What your coins are worth, and alerts when prices move.":
    "Cuánto valen tus monedas, y avisos cuando los precios se mueven.",
  "Press the Share button: a square with an arrow pointing up.":
    "Pulsa el botón Compartir: un cuadrado con una flecha hacia arriba.",
  "Scroll down and press “Add to Home Screen”.": "Baja y pulsa “Agregar a inicio”.",
  "Press “Add”. Folioheron is now between your other apps.":
    "Pulsa “Agregar”. Folioheron ya está entre tus otras aplicaciones.",
  "Open the browser's menu: the three dots in a corner.":
    "Abre el menú del navegador: los tres puntos en una esquina.",
  "Press “Add to Home screen” or “Install app”.":
    "Pulsa “Agregar a la pantalla principal” o “Instalar aplicación”.",
  "Press “Install” or “Add”. Folioheron is now between your other apps.":
    "Pulsa “Instalar” o “Agregar”. Folioheron ya está entre tus otras aplicaciones.",
  "You're inside a wallet's app, which can't do this.":
    "Estás dentro de la aplicación de una billetera, que no puede hacer esto.",
  "Open Folioheron in Safari or Chrome, and look for this again.":
    "Abre Folioheron en Safari o Chrome, y busca esto otra vez.",
  "Open the File menu at the top of the screen.": "Abre el menú Archivo, arriba en la pantalla.",
  "Choose “Add to Dock”.": "Elige “Agregar al Dock”.",
  "In Chrome or Edge, look at the right end of the address bar.":
    "En Chrome o Edge, mira el extremo derecho de la barra de direcciones.",
  "Press the small icon to install Folioheron. Other browsers may not have it.":
    "Pulsa el pequeño icono para instalar Folioheron. Otros navegadores pueden no tenerlo.",
  "Folioheron on your home screen": "Folioheron en tu pantalla de inicio",
  "Folioheron as an app": "Folioheron como aplicación",
  "It opens like any other app. It's free, and there's no app store involved.":
    "Se abre como cualquier otra aplicación. Es gratis, y sin pasar por una tienda de aplicaciones.",
  "Folioheron is installed. Look for its icon between your other apps.":
    "Folioheron está instalado. Busca su icono entre tus otras aplicaciones.",
  "Install Folioheron": "Instalar Folioheron",
  "For now, this opens the demo only. For your own coins, open Folioheron inside your wallet's app.":
    "Por ahora, esto solo abre la demostración. Para tus propias monedas, abre Folioheron dentro de la aplicación de tu billetera.",
  "Agree in your wallet's app, then come back here.":
    "Acepta en la aplicación de tu billetera y vuelve aquí.",
  "Open MetaMask": "Abrir MetaMask",
  "Another wallet app": "Otra billetera",
  "Use a wallet app on your phone": "Usa la billetera de tu teléfono",
  "Your account": "Tu cuenta",
  "About this demo": "Sobre esta demostración",
  "To read what is in a wallet, Folioheron asks services that read the Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche networks, such as Alchemy, about its address. They aren't told whose it is.":
    "Para leer lo que hay en una billetera, Folioheron consulta su dirección a servicios que leen las redes Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain y Avalanche, como Alchemy. No se les dice de quién es.",
  "Couldn't reach {0}. Your last balances are still shown.":
    "No se pudo conectar con {0}. Se siguen mostrando tus últimos saldos.",
  "That is the key to all your addresses. Enter one Bitcoin address.":
    "Esa es la clave de todas tus direcciones. Escribe una sola dirección de Bitcoin.",
  "Enter an Ethereum, Bitcoin or Solana address, or an ENS name":
    "Escribe una dirección de Ethereum, Bitcoin o Solana, o un nombre ENS",
  "Folioheron can only read past transactions on Ethereum and its networks":
    "Folioheron solo puede leer transacciones pasadas en Ethereum y sus redes",
  "0x..., name.eth or bc1...": "0x..., nombre.eth o bc1...",
  "Works with Ethereum, Bitcoin and Solana. Most Bitcoin wallets use a new address each time, so add every address that holds coins.":
    "Funciona con Ethereum, Bitcoin y Solana. La mayoría de las billeteras de Bitcoin usan una dirección nueva cada vez, así que agrega cada dirección que tenga monedas.",
  "For a Bitcoin address it asks mempool.space or Blockstream, and for a Solana address Alchemy or Solana's public service.":
    "Para una dirección de Bitcoin consulta a mempool.space o Blockstream, y para una de Solana, a Alchemy o al servicio público de Solana.",
  "Bitcoin only shows coins coming in and going out, not what was paid for them. Folioheron lists the times coins came in, and you can count those as bought that day.":
    "Bitcoin solo muestra las monedas que entran y salen, no lo que se pagó por ellas. Folioheron muestra cuándo entraron monedas, y puedes contarlas como compradas ese día.",
  "Tick the box above to count what came in.":
    "Marca la casilla de arriba para contar lo que entró.",
  "No coins came in from outside your wallets.": "No entraron monedas de fuera de tus billeteras.",
  "The whole wallet, with all its addresses": "La billetera completa, con todas sus direcciones",
  "Works with Ethereum, Bitcoin and Solana. Most Bitcoin wallets use a new address each time. To follow all of them at once, paste the wallet's public key, which starts with xpub, ypub or zpub.":
    "Funciona con Ethereum, Bitcoin y Solana. La mayoría de las billeteras de Bitcoin usan una dirección nueva cada vez. Para seguirlas todas a la vez, pega la clave pública de la billetera, que empieza por xpub, ypub o zpub.",
  "That looks like a secret that can spend your coins. Never paste it anywhere. Folioheron only needs a public address.":
    "Eso parece un secreto con el que se pueden gastar tus monedas. No lo pegues nunca en ningún sitio. Folioheron solo necesita una dirección pública.",
  "Add this whole Bitcoin wallet?": "¿Añadir esta billetera de Bitcoin completa?",
  "Folioheron will find all its addresses, also the ones it uses later.":
    "Folioheron encontrará todas sus direcciones, también las que use más adelante.",
  "This key can't move or spend your coins.": "Esta clave no puede mover ni gastar tus monedas.",
  "Whoever has it can see everything this wallet has, did and will do. Don't share it with people you don't trust.":
    "Quien la tenga puede ver todo lo que esta billetera tiene, ha hecho y hará. No la compartas con personas en las que no confíes.",
  "Folioheron keeps the key until you remove the wallet. The Bitcoin services it asks only get single addresses, never the key.":
    "Folioheron guarda la clave hasta que quites la billetera. Los servicios de Bitcoin que consulta solo reciben direcciones sueltas, nunca la clave.",
  "Finding its addresses...": "Buscando sus direcciones...",
  "Add the whole wallet": "Añadir la billetera completa",
  "Confirm that you want to add a whole Bitcoin wallet":
    "Confirma que quieres añadir una billetera de Bitcoin completa",
  "Couldn't reach Bitcoin. Try again in a minute.":
    "No se pudo conectar con Bitcoin. Inténtalo de nuevo en un minuto.",
  "Nothing was ever received in this wallet, so Folioheron can't tell which addresses it uses. Add it once something came in.":
    "Esta billetera nunca ha recibido nada, así que Folioheron no puede saber qué direcciones usa. Añádela cuando haya entrado algo.",
  "If you add a whole Bitcoin wallet, Folioheron keeps its public key until you remove it. That key can't spend anything, but it shows everything the wallet does. Those services are asked about its addresses one by one, and never get the key.":
    "Si añades una billetera de Bitcoin completa, Folioheron guarda su clave pública hasta que la quites. Esa clave no puede gastar nada, pero muestra todo lo que hace la billetera. A esos servicios se les pregunta por sus direcciones una a una, y nunca reciben la clave.",
  "Value over time": "Valor a lo largo del tiempo",
  Permissions: "Permisos",
  "Cancel it": "Cancelarlo",
  "Cancel {0} for {1}": "Cancelar {0} para {1}",
  "A personal address": "Una dirección personal",
  "An app Folioheron doesn't know": "Una aplicación que Folioheron no conoce",
  "May take everything you have of {0} on {1}": "Puede tomar todo lo que tengas de {0} en {1}",
  "May take all your {0} on {1}, without a limit": "Puede tomar todos tus {0} en {1}, sin límite",
  "May take up to {0} {1} on {2}": "Puede tomar hasta {0} {1} en {2}",
  "Folioheron doesn't know what a collection is worth.":
    "Folioheron no sabe cuánto vale una colección.",
  "That is {0} right now.": "Ahora mismo son {0}.",
  "There is nothing to take right now, but there is once you receive some.":
    "Ahora mismo no hay nada que tomar, pero lo habrá en cuanto recibas algo.",
  "Apps don't use personal addresses for this, but thieves do. Cancel it if you don't know who this is.":
    "Las aplicaciones no usan direcciones personales para esto, pero los ladrones sí. Cancélalo si no sabes de quién es.",
  "Looking through everything this wallet did. This can take half a minute.":
    "Revisando todo lo que hizo esta billetera. Puede tardar medio minuto.",
  "To swap or lend a coin, an app asks your wallet for permission to take it. That permission stays after you're done, so if the app is broken into, or was a trick, your coins can be taken later.":
    "Para cambiar o prestar una moneda, una aplicación le pide permiso a tu billetera para tomarla. Ese permiso sigue ahí cuando terminas, así que si alguien ataca la aplicación, o si era un engaño, pueden quitarte las monedas más tarde.",
  "These are examples, as this is a pretend wallet. The first one is what a trick looks like.":
    "Son ejemplos, porque esta billetera es ficticia. El primero muestra cómo se ve un engaño.",
  "Couldn't read {0} just now, so permissions there are missing.":
    "No se pudo leer {0} ahora mismo, así que faltan los permisos de ahí.",
  "Folioheron found nobody who may take coins out of this wallet.":
    "Folioheron no encontró a nadie que pueda sacar monedas de esta billetera.",
  "“Cancel it” opens Revoke.cash, a well-known site that isn't part of Folioheron. Connect this wallet there and press “Revoke”. The network asks a small fee. Folioheron can't do it for you, because it never moves or changes anything.":
    "“Cancelarlo” abre Revoke.cash, un sitio conocido que no es parte de Folioheron. Conecta allí esta billetera y pulsa “Revoke”. La red cobra una pequeña comisión. Folioheron no puede hacerlo por ti, porque nunca mueve ni cambia nada.",
  "This wallet did a lot, so Folioheron only looked back to {0}.":
    "Esta billetera tiene mucha actividad, así que Folioheron solo revisó hasta el {0}.",
  "Permissions that were given by only signing a message can be missing here. <0>Revoke.cash</0> looks for those too.":
    "Aquí pueden faltar permisos que se dieron con solo firmar un mensaje. <0>Revoke.cash</0> también busca esos.",
  "Only wallets on Ethereum and its networks have permissions":
    "Solo las billeteras de Ethereum y sus redes tienen permisos",
  "Folioheron can't read permissions here yet": "Folioheron todavía no puede leer permisos aquí",
  "The permissions can't be read just now. Try again in a minute.":
    "No se pueden leer los permisos ahora mismo. Inténtalo de nuevo en un minuto.",
  "Now and then, open Wallets and press “Permissions” to see which apps may take coins out of your wallet. Cancel the ones you don't use.":
    "De vez en cuando, abre Billeteras y pulsa “Permisos” para ver qué aplicaciones pueden sacar monedas de tu billetera. Cancela las que no uses.",
  "Light or dark": "Claro u oscuro",
  Light: "Claro",
  Dark: "Oscuro",
  "Same as my device": "Igual que mi dispositivo",
  "Light is often easier to read outdoors. For all of Folioheron, on this device.":
    "El claro suele leerse mejor al aire libre. Para todo Folioheron, en este dispositivo.",
  Currency: "Moneda para los importes",
  "There is no exchange rate just now, so amounts are in US dollars for the moment.":
    "Ahora mismo no hay tipo de cambio, así que por el momento los importes están en dólares estadounidenses.",
  "{0} more, with nothing to take right now": "{0} más, sin nada que tomar ahora mismo",
  "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins, your goal and the mix you want.":
    "Lo que tú pones: billeteras que sigues, portafolios, compras, ventas y movimientos, alertas, monedas con estrella, tu meta y el reparto que quieres.",
  "What should all your coins be worth, in US dollars?":
    "¿Cuánto deberían valer todas tus monedas, en dólares estadounidenses?",
  "By when?": "¿Para cuándo?",
  "Save goal": "Guardar meta",
  "Remove goal": "Quitar meta",
  "{0} of {1}": "{0} de {1}",
  "Your goal": "Tu meta",
  "Set a goal": "Poner una meta",
  "You made it.": "Lo lograste.",
  "{0} to go. If prices stayed as they are, that is {1} a month until {2}.":
    "Faltan {0}. Si los precios se quedaran como están, serían {1} al mes hasta el {2}.",
  "{0} to go. The day you picked was {1}.": "Faltan {0}. El día que elegiste era el {1}.",
  "{0} to go. Folioheron tells you when you get there.":
    "Faltan {0}. Folioheron te avisa cuando llegues.",
  "Pick an amount for all your coins together, and see how far along you are.":
    "Elige una cantidad para todas tus monedas juntas y mira cuánto llevas.",
  "Enter an amount of at least $1": "Escribe una cantidad de al menos $1",
  "Choose a day, or leave it empty": "Elige un día o déjalo vacío",
  "That day is too far away": "Ese día está demasiado lejos",
  "Choose a day that is still to come": "Elige un día que aún no haya llegado",
  "You reached your goal": "Alcanzaste tu meta",
  "Your coins are worth {0}, and your goal was {1}.": "Tus monedas valen {0} y tu meta era {1}.",
  "every week": "cada semana",
  "every two weeks": "cada dos semanas",
  "every month": "cada mes",
  "Choose how often": "Elige cada cuánto",
  "Choose how many years": "Elige cuántos años",
  "Past prices can't be read just now. Try again in a minute.":
    "Ahora mismo no se pueden leer los precios pasados. Inténtalo de nuevo en un minuto.",
  "Choose a day from tomorrow on, within a year":
    "Elige un día a partir de mañana, dentro de un año",
  "You can have up to {0} reminders": "Puedes tener hasta {0} recordatorios",
  "Your plan: buy {0} of {1}": "Tu plan: comprar {0} de {1}",
  "Buying regularly": "Comprar con regularidad",
  "What if you had bought a coin for the same amount, again and again?":
    "¿Y si hubieras comprado una moneda por la misma cantidad, una y otra vez?",
  "What if you had bought it regularly?": "¿Y si la hubieras comprado con regularidad?",
  "You would have paid": "Habrías pagado",
  "All at once on the first day": "Todo de una vez el primer día",
  "from buying {0} regularly since {1}": "por comprar {0} con regularidad desde el {1}",
  "This is what happened in the past, without fees and taxes. It says nothing about what comes next.":
    "Esto es lo que pasó antes, sin comisiones ni impuestos. No dice nada sobre lo que vendrá.",
  "Remind me": "Recuérdamelo",
  "Folioheron can remind you of the plan above, at 9 in the morning. It comes in <0>Alerts</0>, and to devices with alerts on. Folioheron never buys anything by itself.":
    "Folioheron puede recordarte el plan de arriba, a las 9 de la mañana. Llega a <0>Alertas</0> y a los dispositivos con alertas activadas. Folioheron nunca compra nada por su cuenta.",
  "First reminder": "Primer recordatorio",
  "{0} of {1}, {2}": "{0} de {1}, {2}",
  "Next on {0}": "El próximo, el {0}",
  "Stop the reminder for {0}": "Parar el recordatorio de {0}",
  Stop: "Parar",
  "The plan": "El plan",
  "Amount in US dollars": "Cantidad en dólares estadounidenses",
  "How often": "Cada cuánto",
  "For how long": "Durante cuánto tiempo",
  "The last year": "El último año",
  "The last {0} years": "Los últimos {0} años",
  "Find a coin": "Buscar una moneda",
  Paid: "Pagado",
  Worth: "Valor",
  "From {0} until now, {1} was paid, and it became worth {2}. The lowest it was worth is {3}, the highest {4}.":
    "Desde {0} hasta ahora se pagaron {1}, que llegaron a valer {2}. Lo mínimo que valió fue {3} y lo máximo {4}.",
  "What you put in yourself: wallets to follow, portfolios, purchases, sales and moves, alerts, starred coins, famous wallets you follow, notes about coins and when to remind you of them, reminders to buy, your selling plan, loans to watch, where your coins are kept, your goal and the mix you want.":
    "Lo que tú pones: billeteras que sigues, portafolios, compras, ventas y movimientos, alertas, monedas con estrella, billeteras famosas que sigues, notas sobre monedas y cuándo recordártelas, recordatorios de compra, tu plan de venta, préstamos que vigilar, dónde guardas tus monedas, tu meta y el reparto que quieres.",
  "You wanted to be reminded every week. Folioheron never buys anything by itself.":
    "Querías que te lo recordara cada semana. Folioheron nunca compra nada por su cuenta.",
  "You wanted to be reminded every two weeks. Folioheron never buys anything by itself.":
    "Querías que te lo recordara cada dos semanas. Folioheron nunca compra nada por su cuenta.",
  "You wanted to be reminded every month. Folioheron never buys anything by itself.":
    "Querías que te lo recordara cada mes. Folioheron nunca compra nada por su cuenta.",
  "Hide amounts": "Ocultar importes",
  "Show amounts": "Mostrar importes",
  "Prices, and signs that a coin could be a scam, are looked up by coin, without your wallet or how much you have. Exchange rates are looked up by currency, without the days you bought or sold on.":
    "Los precios, y las señales de que una moneda podría ser una estafa, se consultan por moneda, sin tu billetera ni cuánto tienes. Los tipos de cambio se buscan por moneda, sin los días en que compraste o vendiste.",
  "People who buy it may not be able to sell it again.":
    "Quienes la compran quizá no puedan volver a venderla.",
  "It is known for being sent to strangers to trick them.":
    "Se sabe que la envían a desconocidos para engañarlos.",
  "It pretends to be another, well-known coin.": "Se hace pasar por otra moneda conocida.",
  "Its makers can change how much of it you have, or take it away.":
    "Sus creadores pueden cambiar cuánto tienes de ella, o quitártela.",
  "It can't be sent on or sold.": "No se puede enviar ni vender.",
  "Selling it costs a fee of {0}%, on top of the usual ones.":
    "Venderla cuesta una comisión del {0}%, además de las habituales.",
  "Buying it costs a fee of {0}%, on top of the usual ones.":
    "Comprarla cuesta una comisión del {0}%, además de las habituales.",
  "You can't sell all of it at once.": "No puedes venderla toda de una vez.",
  "Its makers can stop everyone from sending or selling it.":
    "Sus creadores pueden impedir que todos la envíen o la vendan.",
  "Its makers can block single wallets from sending or selling it.":
    "Sus creadores pueden bloquear billeteras concretas para que no la envíen ni la vendan.",
  "Its makers can raise the fee for buying and selling.":
    "Sus creadores pueden subir la comisión por comprar y vender.",
  "Its makers can create more of it at any time, which can push the price down.":
    "Sus creadores pueden crear más en cualquier momento, lo que puede bajar el precio.",
  "Its makers don't show how it works, so nobody can check it.":
    "Sus creadores no muestran cómo funciona, así que nadie puede comprobarlo.",
  "It hides who controls it.": "Oculta quién la controla.",
  "This coin shows signs of a scam": "Esta moneda muestra señales de estafa",
  "Some things to know before you buy": "Algunas cosas que saber antes de comprar",
  "No warning signs found": "No se encontraron señales de alerta",
  "Safety check": "Control de seguridad",
  "Don't buy it. If it turned up in your wallet by itself, leave it alone and don't open any website it names.":
    "No la compres. Si apareció sola en tu billetera, no la toques y no abras ningún sitio web que mencione.",
  "Nobody has checked {0} yet. Be careful with coins that nobody knows.":
    "Nadie ha revisado {0} todavía. Ten cuidado con las monedas que nadie conoce.",
  "This can't be checked just now. It will appear here once it can.":
    "Esto no se puede comprobar ahora mismo. Aparecerá aquí en cuanto se pueda.",
  "Looked at on {0}.": "Revisada en {0}.",
  NFTs: "NFT",
  "No picture": "Sin imagen",
  "Looking for NFTs": "Buscando NFT",
  "No NFTs found in this wallet.": "No se encontraron NFT en esta billetera.",
  "{0} couldn't be read just now.": "Ahora mismo no se pudo leer {0}.",
  "This wallet has more than Folioheron reads. These are the newest.":
    "Esta billetera tiene más de lo que Folioheron lee. Estos son los más nuevos.",
  "Pictures, tickets and other single things in your Ethereum wallets":
    "Imágenes, entradas y otras cosas únicas en tus billeteras de Ethereum",
  "Nothing to show yet": "Nada que mostrar todavía",
  "Folioheron looks for NFTs in Ethereum wallets. Add one under <0>Wallets</0>.":
    "Folioheron busca NFT en billeteras de Ethereum. Agrega una en <0>Billeteras</0>.",
  "They aren't part of your total, because nobody can say what one is worth until it's sold. NFTs that look like junk or a trap are left out. If a stranger sends you one, don't open any website it names.":
    "No forman parte de tu total, porque nadie puede decir cuánto vale uno hasta que se vende. Los NFT que parecen basura o una trampa no se muestran. Si un desconocido te envía uno, no abras ningún sitio web que mencione.",
  "Folioheron only finds NFTs on Ethereum and its networks":
    "Folioheron solo encuentra NFT en Ethereum y sus redes",
  "Folioheron can't look for NFTs here yet": "Folioheron todavía no puede buscar NFT aquí",
  "The NFTs can't be read just now. Try again in a minute.":
    "Los NFT no se pueden leer ahora mismo. Inténtalo de nuevo en un minuto.",
  "Fees paid": "Comisiones pagadas",
  Transactions: "Transacciones",
  Fees: "Comisiones",
  "Under a cent": "Menos de un centavo",
  "No fees found": "No se encontraron comisiones",
  "These wallets haven't paid for a transaction yet.":
    "Estas billeteras todavía no han pagado ninguna transacción.",
  "Fees altogether": "Comisiones en total",
  "For one transaction, at what the coins were worth that day":
    "Por una transacción, según lo que valían las monedas ese día",
  "For {0} transactions, at what the coins were worth on the day":
    "Por {0} transacciones, según lo que valían las monedas cada día",
  "By network": "Por red",
  Network: "Red",
  "By month": "Por mes",
  Month: "Mes",
  "Looking through everything your wallets did. This can take up to a minute.":
    "Revisando todo lo que hicieron tus billeteras. Puede tardar hasta un minuto.",
  "{0} couldn't be read just now, so some fees are missing.":
    "Ahora mismo no se pudo leer {0}, así que faltan algunas comisiones.",
  "There is more than Folioheron can read at once. The numbers are only complete since {0}.":
    "Hay más de lo que Folioheron puede leer de una vez. Los números solo están completos desde el {0}.",
  "Folioheron can't look up fees here yet":
    "Folioheron todavía no puede consultar las comisiones aquí",
  "The fees can't be read just now. Try again in a minute.":
    "Las comisiones no se pueden leer ahora mismo. Inténtalo de nuevo en un minuto.",
  "My coins": "Mis monedas",
  "since I bought them": "desde que las compré",
  "in the last 24 hours": "en las últimas 24 horas",
  "Up the most": "Las que más subieron",
  "Example from the demo": "Ejemplo de la demostración",
  "A picture to share": "Una imagen para compartir",
  "Which gain to show": "Qué ganancia mostrar",
  "Since you bought": "Desde que compraste",
  "Name the coins that rose the most": "Nombrar las monedas que más subieron",
  "None of your coins rose in that time.": "Ninguna de tus monedas subió en ese tiempo.",
  "It only shows percentages, never amounts or your wallet. It is made on your device, and Folioheron doesn't keep it.":
    "Solo muestra porcentajes, nunca importes ni tu billetera. Se crea en tu dispositivo y Folioheron no la guarda.",
  "The picture couldn't be made in this browser.": "No se pudo crear la imagen en este navegador.",
  "Save the picture": "Guardar la imagen",
  "Make a picture to share": "Crear una imagen para compartir",
  "Share it": "Compartirla",
  "Covers what you have and what it's worth, for when someone can see your screen. Prices and percentages stay. Notifications have their own switch, under Alerts. The eye next to your total does the same.":
    "Tapa lo que tienes y lo que vale, para cuando alguien pueda ver tu pantalla. Los precios y los porcentajes se quedan. Las notificaciones tienen su propio interruptor, en Alertas. El ojo junto a tu total hace lo mismo.",
  "If you switch on notifications: the address your browser gives for them, the language to write them in, and whether they may show amounts.":
    "Si activas las notificaciones: la dirección que tu navegador da para ellas, el idioma en que se escriben y si pueden mostrar importes.",
  "Show amounts in notifications": "Mostrar importes en las notificaciones",
  "Anyone who sees your lock screen can read what you have.":
    "Quien vea tu pantalla de bloqueo puede leer lo que tienes.",
  "What you have is covered, so nobody can read it on your lock screen. Prices stay, and Folioheron itself shows everything.":
    "Lo que tienes va tapado, para que nadie lo lea en tu pantalla de bloqueo. Los precios se quedan, y Folioheron lo muestra todo.",
  "Choose whether amounts are shown": "Elige si se muestran los importes",
  "Signs of a scam": "Señales de estafa",
  "Don't buy it. If you already have it, you can still add it to keep track of it.":
    "No la compres. Si ya la tienes, puedes añadirla igual para seguirla.",
  "My total falls": "Mi total baja",
  "My total rises": "Mi total sube",
  "When all your coins together lose a percentage in a day":
    "Cuando todas tus monedas juntas pierden un porcentaje en un día",
  "When all your coins together gain a percentage in a day":
    "Cuando todas tus monedas juntas ganan un porcentaje en un día",
  "All your coins together fall {0}% in 24 hours":
    "Todas tus monedas juntas bajan {0}% en 24 horas",
  "All your coins together rise {0}% in 24 hours":
    "Todas tus monedas juntas suben {0}% en 24 horas",
  "Your coins fell {0}% in a day": "Tus monedas bajaron {0}% en un día",
  "Your coins rose {0}% in a day": "Tus monedas subieron {0}% en un día",
  "Together they are worth {0} now, {1} less than 24 hours ago.":
    "Juntas valen ahora {0}, {1} menos que hace 24 horas.",
  "Together they are worth {0} now, {1} more than 24 hours ago.":
    "Juntas valen ahora {0}, {1} más que hace 24 horas.",
  "Rise in percent": "Subida en porcentaje",
  "Enter a rise of up to 1000%": "Escribe una subida de hasta 1000%",
  "It goes by prices, so buying or selling doesn't set it off.":
    "Se guía por los precios, así que comprar o vender no la activa.",
  "Fired, ready again once your total moves back":
    "Activada, lista de nuevo cuando tu total vuelva atrás",
  "What your wallets paid the networks for their transactions":
    "Lo que tus billeteras pagaron a las redes por sus transacciones",
  "Folioheron looks up fees in what your wallets did. Add one under <0>Wallets</0>.":
    "Folioheron busca las comisiones en lo que hicieron tus billeteras. Agrega una en <0>Billeteras</0>.",
  "A transaction that failed costs a fee too, and those aren't counted here. Neither is what an exchange or app kept for itself.":
    "Una transacción fallida también cuesta una comisión, y esas no se cuentan aquí. Tampoco lo que se quedó una plataforma de intercambio o una app.",
  "What your staked SOL earned couldn't be read just now. Try again later.":
    "Ahora no se puede leer lo que ganó tu SOL en staking. Inténtalo más tarde.",
  "Rewards for staked SOL are added up about once a month, at that month's usual price. If you put SOL in or took it out in between, the amount is an estimate.":
    "Las recompensas del SOL en staking se suman más o menos una vez al mes, al precio habitual de ese mes. Si metiste o sacaste SOL entretanto, la cantidad es una estimación.",
  "They go back to {0}.": "Llegan hasta el {0}.",
  "Compare two coins": "Comparar dos monedas",
  "Compare with another coin": "Comparar con otra moneda",
  "How they moved from the same start, and how large they are":
    "Cómo se movieron desde el mismo punto de partida y qué tan grandes son",
  "No coin by that name. You can add it in Market Watch by its contract address.":
    "Ninguna moneda con ese nombre. Puedes agregarla en Mercado con su dirección de contrato.",
  "Place by market cap": "Puesto por capitalización",
  "Since its highest": "Desde su máximo",
  "How they moved": "Cómo se movieron",
  "They did just as well {0}": "Les fue igual de bien {0}",
  "{0} did better {1}": "A {0} le fue mejor {1}",
  "Nobody recorded prices for both coins in that time.":
    "Nadie registró precios de ambas monedas en ese tiempo.",
  "What a coin did in the past doesn't say what it will do next.":
    "Lo que una moneda hizo en el pasado no dice lo que hará después.",
  "{0} moved {1} and {2} moved {3} {4}.": "{0} se movió {1} y {2} se movió {3} {4}.",
  "An automatic check by <0>GoPlus</0>. When it says that a coin can't be sold, Honeypot.is tries that too. Both can miss things or be wrong, and they don't say whether the price will rise.":
    "Una revisión automática de <0>GoPlus</0>. Cuando dice que una moneda no se puede vender, Honeypot.is también lo prueba. Los dos pueden pasar cosas por alto o equivocarse, y no dicen si el precio va a subir.",
  "Coins leave": "Salen monedas",
  "When something is sent out of a synced wallet, so you notice if it wasn't you":
    "Cuando algo sale de una billetera sincronizada, para que notes si no fuiste tú",
  "Coins leave a synced wallet": "Salen monedas de una billetera sincronizada",
  "Less than $1 doesn't set it off, as that is mostly a network fee. Folioheron can only tell you. It can't stop or take back a transaction.":
    "Menos de $1 no la activa, porque casi siempre es una comisión de la red. Folioheron solo puede avisarte. No puede detener ni deshacer una transacción.",
  "Coins left {0}": "Salieron monedas de {0}",
  "Sent: {0}. If this wasn't you, open Help and read “If coins left without you”.":
    "Salió: {0}. Si no fuiste tú, abre Ayuda y lee “Si salieron monedas sin ti”.",
  "Sent: {0}. Received: {1}. If this wasn't you, open Help and read “If coins left without you”.":
    "Salió: {0}. Llegó: {1}. Si no fuiste tú, abre Ayuda y lee “Si salieron monedas sin ti”.",
  "{0} and {1} more": "{0} y {1} más",
  "If coins left without you": "Si salieron monedas sin ti",
  "Under <0>Alerts</0>, “Coins leave” tells you when it happens.":
    "En <0>Alertas</0>, “Salen monedas” te avisa cuando ocurre.",
  "Look in your wallet's own list of activity first. A trade, a fee or a payment you forgot looks the same to Folioheron.":
    "Mira primero la lista de actividad de tu billetera. Un cambio, una comisión o un pago que olvidaste se ven igual para Folioheron.",
  "If it wasn't you, someone may have your recovery phrase. Make a new wallet, with a new phrase, and send what is left there right away.":
    "Si no fuiste tú, puede que alguien tenga tu frase de recuperación. Crea una billetera nueva, con una frase nueva, y envía allí enseguida lo que queda.",
  "If only one kind of coin is gone, an app you once allowed may have taken it. Open Wallets, press “Permissions” and cancel the ones you don't trust.":
    "Si solo falta un tipo de moneda, puede que se la llevara una app a la que diste permiso. Abre Billeteras, pulsa “Permisos” y cancela los que no te den confianza.",
  "Coins that were sent can't be called back. Anyone who offers to get them back for a fee is a second thief.":
    "Las monedas enviadas no se pueden recuperar. Quien ofrezca devolvértelas a cambio de un pago es un segundo ladrón.",
  "You're using a demo wallet: the coins are pretend, the prices are real. See what happens when you receive <0>a few coins</0> or <1>a lot</1>, or when <2>some leave</2>.":
    "Estás usando una billetera de demostración: las monedas son de mentira, los precios son reales. Mira qué pasa cuando recibes <0>unas pocas monedas</0> o <1>muchas</1>, o cuando <2>salen algunas</2>.",
  "What if I sold today?": "¿Y si vendiera hoy?",
  "What you'd gain or lose, and how US taxes would count it. Nothing is sold.":
    "Lo que ganarías o perderías, y cómo lo contarían los impuestos de EE. UU. No se vende nada.",
  "You have no coins with a price yet, so there is nothing to work out.":
    "Todavía no tienes monedas con precio, así que no hay nada que calcular.",
  "All my coins": "Todas mis monedas",
  "How much to sell": "Cuánto vender",
  "You'd get about": "Recibirías más o menos",
  "At today's prices": "A los precios de hoy",
  "Kept for a year or less. Usually taxed like your salary.":
    "Guardadas un año o menos. Normalmente pagan impuestos como tu salario.",
  "Kept for more than a year. Usually taxed less.":
    "Guardadas más de un año. Normalmente pagan menos impuestos.",
  "Short-term {0}": "Corto plazo {0}",
  "Long-term {0}": "Largo plazo {0}",
  "Cost unknown for {0}": "Costo desconocido de {0}",
  "{0} {1} become long-term on {2}": "{0} {1} pasan a largo plazo el {2}",
  "By coin": "Por moneda",
  "{0} of this is for coins without a purchase written down, so nobody knows what you'd gain on them. Open the coin and add when you bought it.":
    "{0} de esto es de monedas sin una compra anotada, así que nadie sabe lo que ganarías con ellas. Abre la moneda y agrega cuándo la compraste.",
  "The coins you bought first count as sold first, wherever they are. Since 2025 the IRS looks at each wallet or account on its own, so selling in one place can come out differently. The tax report does that with sales you write down.":
    "Las monedas que compraste primero cuentan como vendidas primero, estén donde estén. Desde 2025 el IRS mira cada billetera o cuenta por separado, así que vender en un solo lugar puede dar otro resultado. El informe de impuestos lo hace así con las ventas que anotas.",
  "Losses count against gains. When you sell at a loss, it lowers what you owe on other sales.":
    "Las pérdidas se restan de las ganancias. Si vendes con pérdida, baja lo que debes por otras ventas.",
  "Prices move, and an exchange keeps a fee, so you'd get a little less than this.":
    "Los precios cambian y una plataforma de intercambio cobra una comisión, así que recibirías un poco menos.",
  "Folioheron doesn't work out the tax itself, as that depends on your income and your state. This is a record to help you, not tax advice.":
    "Folioheron no calcula el impuesto en sí, porque depende de tus ingresos y de tu estado. Esto es un registro para ayudarte, no asesoría fiscal.",
  "Only Solana wallets get rewards that Folioheron can read by itself":
    "Solo las billeteras de Solana reciben recompensas que Folioheron puede leer por su cuenta",
  "Staking rewards written down": "Recompensas de staking anotadas",
  "{0} SOL, worth {1} when they came in. They are under Purchases and sales.":
    "{0} SOL, que valían {1} al llegar. Están en Compras y ventas.",
  "Write down staking rewards every month": "Anotar las recompensas de staking cada mes",
  "For SOL you staked from this wallet, starting now. For earlier rewards, press “Find purchases” once.":
    "Para el SOL que tienes en staking desde esta billetera, a partir de ahora. Para las recompensas anteriores, pulsa “Buscar compras” una vez.",
  "If you switch on writing down staking rewards: what your staked SOL earned each month.":
    "Si activas anotar las recompensas de staking: lo que ganó tu SOL en staking cada mes.",
  "Write down swaps every day": "Anotar los intercambios cada día",
  "Coins you trade for others in this wallet, starting today. For earlier ones, press “Find purchases” once. Coins you send or receive aren't trades, so they are left out.":
    "Las monedas que cambias por otras en esta billetera, a partir de hoy. Para las anteriores, pulsa “Buscar compras” una vez. Las monedas que envías o recibes no son intercambios, así que no se incluyen.",
  "Folioheron can't read swaps in this wallet":
    "Folioheron no puede leer intercambios en esta billetera",
  "Swaps written down": "Intercambios anotados",
  "Traded in {0}: {1}. It's under Purchases and sales. Nobody knows what this cost that day, so write it down yourself: {2}.":
    "Intercambio en {0}: {1}. Está en Compras y ventas. Nadie sabe cuánto costaba esto ese día, así que anótalo tú: {2}.",
  "Traded in {0}: {1}. It's under Purchases and sales.":
    "Intercambio en {0}: {1}. Está en Compras y ventas.",
  "If you switch on writing down swaps: which coins you traded in that wallet, when, and what they were worth.":
    "Si activas la anotación de intercambios: qué monedas cambiaste en esa billetera, cuándo y cuánto valían.",
  "Say on or off": "Indica si se activa o no",
  "Almost long-term": "Casi a largo plazo",
  "Coins you bought are almost long-term": "Monedas que compraste están por pasar a largo plazo",
  "This goes by the purchases you wrote down, the ones you bought first counting as sold first. Less than $10 doesn't set it off. It's a record to help you, not tax advice.":
    "Se basa en las compras que anotaste, y las que compraste primero cuentan como vendidas primero. Menos de $10 no la activa. Es un registro para ayudarte, no asesoría fiscal.",
  "{0} will soon be long-term": "{0} pasará pronto a largo plazo",
  "{0} coins will soon be long-term": "{0} monedas pasarán pronto a largo plazo",
  "{0} will be long-term tomorrow.": "{0} pasará a largo plazo mañana.",
  "{0} will be long-term in {1} days.": "{0} pasará a largo plazo en {1} días.",
  "Long-term within {0} days: {1}.": "A largo plazo en {0} días o menos: {1}.",
  "If you sell before then, the US usually taxes a gain more.":
    "Si vendes antes, EE. UU. suele cobrar más impuestos por una ganancia.",
  "Your note": "Tu nota",
  "Your note about {0}": "Tu nota sobre {0}",
  "Write a note about {0}": "Escribir una nota sobre {0}",
  "Change note": "Cambiar nota",
  "Save note": "Guardar nota",
  "Delete note": "Eliminar nota",
  "It's saved in your Folioheron account. Leave out names, and never write down a password or recovery phrase.":
    "Se guarda en tu cuenta de Folioheron. No pongas nombres, y nunca escribas una contraseña ni una frase de recuperación.",
  "That looks like a private key or a recovery phrase, which can spend your coins. Never write it down here.":
    "Eso parece una clave privada o una frase de recuperación, con la que se pueden gastar tus monedas. Nunca la escribas aquí.",
  "A note can have up to 1000 characters": "Una nota puede tener hasta 1000 caracteres",
  "Write a note": "Escribe una nota",
  "You can have up to {0} notes": "Puedes tener hasta {0} notas",
  "Losses you could use": "Pérdidas que podrías aprovechar",
  "Selling a coin at a loss can lower your US taxes for the year. Here is what you could sell. Nothing is sold.":
    "Vender una moneda con pérdida puede bajar tus impuestos del año en EE. UU. Esto es lo que podrías vender. No se vende nada.",
  "A sale has to happen by December 31 to count for this year.":
    "Una venta tiene que hacerse a más tardar el 31 de diciembre para contar en este año.",
  "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss.":
    "Las monedas que compraste primero cuentan como vendidas primero. Por eso, para cada moneda se muestra cuánto venderías, empezando por las más antiguas, para tener la mayor pérdida.",
  "Think before you buy the same coin back. US law still let such a loss count in December 2026. A bill in Congress would stop that when you buy the coin within 30 days before or after the sale, and it would reach back to sales after September 14, 2026. Waiting 31 days avoids the question.":
    "Piénsalo antes de volver a comprar la misma moneda. En diciembre de 2026 la ley de EE. UU. todavía dejaba contar esa pérdida. Un proyecto de ley en el Congreso lo impediría si compras la moneda en los 30 días antes o después de la venta, y valdría también para ventas posteriores al 14 de septiembre de 2026. Si esperas 31 días, evitas la duda.",
  "Losses first count against gains of the same year, then against up to $3,000 of other income, or $1,500 if you're married and file separately. What is left counts in later years.":
    "Las pérdidas se restan primero de las ganancias del mismo año, y luego de hasta $3,000 de otros ingresos, o $1,500 si tienes cónyuge y declaran por separado. Lo que sobra cuenta en los años siguientes.",
  "Since 2025 the IRS looks at each wallet or account on its own, so selling in one place can come out differently.":
    "Desde 2025 el IRS mira cada billetera o cuenta por separado, así que vender en un solo lugar puede dar otro resultado.",
  "Only sales written down in Folioheron count here, not stocks or anything else you sold. This is a record to help you, not tax advice.":
    "Aquí solo cuentan las ventas anotadas en Folioheron, no las acciones ni otras cosas que vendiste. Esto es un registro para ayudarte, no asesoría fiscal.",
  "Count {0}": "Contar {0}",
  "Of the {0} {1} you have": "De los {0} {1} que tienes",
  "All you have": "Todo lo que tienes",
  "You'd get {0}": "Recibirías {0}",
  "Against this year's gains": "Contra las ganancias de este año",
  "Your sales in {0} made {1} so far": "Tus ventas de {0} ganaron {1} hasta ahora",
  "Your sales in {0} made no gain so far": "Tus ventas de {0} no han dejado ganancia hasta ahora",
  "Against other income": "Contra otros ingresos",
  "Such as your salary. Up to $3,000 a year, with losses you already took.":
    "Como tu salario. Hasta $3,000 al año, contando las pérdidas que ya tuviste.",
  "Left for later years": "Queda para otros años",
  "It counts the same way in the next years": "Cuenta igual en los próximos años",
  "Some of your coins or sales have no purchase written down. Nobody knows what those made or lost, so they aren't counted here.":
    "Algunas de tus monedas o ventas no tienen una compra anotada. Nadie sabe cuánto ganaron o perdieron, así que no se cuentan aquí.",
  "None of your coins would sell at a loss today, so there is nothing to use.":
    "Hoy ninguna de tus monedas se vendería con pérdida, así que no hay nada que aprovechar.",
  "Loss you could take today": "Pérdida que podrías tomar hoy",
  "What you'd sell": "Lo que venderías",
  "Untick a coin you'd rather keep.": "Desmarca una moneda que prefieras conservar.",
  "24-hour rise": "Subida en 24 horas",
  "When a token gains a percentage": "Cuando una moneda sube un porcentaje",
  "{0} rises {1}% in 24 hours": "{0} sube {1}% en 24 horas",
  "{0} rose {1}%": "{0} subió {1}%",
  "{0} rose {1}% in 24 hours and is now at {2}.": "{0} subió {1}% en 24 horas y ahora está a {2}.",
  "Remind me on": "Recuérdamelo el",
  "At 9 in the morning, under Alerts and on devices with alerts on. The reminder doesn't show what you wrote.":
    "A las 9 de la mañana, en Alertas y en los dispositivos con alertas activadas. El recordatorio no muestra lo que escribiste.",
  "Reminder on {0}": "Recordatorio el {0}",
  "Choose a day from tomorrow on, within five years":
    "Elige un día a partir de mañana, dentro de cinco años",
  "You wanted to be reminded of it today.": "Querías que te la recordara hoy.",
  "Open the coin to read what you wrote.": "Abre la moneda para leer lo que escribiste.",
  "First bought, first sold": "Primero comprada, primero vendida",
  "Average cost": "Costo promedio",
  "How the cost counts": "Cómo se cuenta el costo",
  "Tax report at average cost": "Informe fiscal con costo promedio",
  "What you made by selling, where each coin cost the average of all you had, and what came in as rewards.":
    "Lo que ganaste al vender, donde cada moneda costó el promedio de todas las que tenías, y lo que llegó como recompensas.",
  "Gain or loss in {0}": "Ganancia o pérdida en {0}",
  Sales: "Ventas",
  "What you sold each for, less the average of what all you had of it cost.":
    "Por cuánto vendiste cada una, menos el promedio de lo que costaron todas las que tenías.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Many countries tax that as income.":
    "{0} llegaron como recompensas en {1}, contadas por lo que valían ese día. En muchos países pagan impuestos como ingresos.",
  "Each coin you sell counts as costing the average of all you had of it that day, wherever it was. Buying more changes the average, and selling doesn't.":
    "Cada moneda que vendes cuenta con el costo promedio de todas las que tenías ese día, estuvieran donde estuvieran. Comprar más cambia el promedio, y vender no.",
  "Canada works this way. The United Kingdom has rules of its own, which you can choose above. Other countries differ, so check which method yours wants.":
    "Canadá funciona así. El Reino Unido tiene sus propias reglas, que puedes elegir arriba. Otros países son distintos, así que comprueba qué método quiere el tuyo.",
  "Canada also doesn't count a loss right away when you buy the same coin within 30 days before or after the sale. Folioheron lists such sales, but still counts the loss in full.":
    "Canadá tampoco cuenta enseguida una pérdida si compras la misma moneda en los 30 días antes o después de la venta. Folioheron muestra esas ventas, pero sigue contando la pérdida completa.",
  "All amounts are in US dollars. Your country probably wants them in its own money, at the rate of each day.":
    "Todos los importes están en dólares estadounidenses. Tu país seguramente los quiere en su propia moneda, al cambio de cada día.",
  "Years run from January to December. A few countries have a tax year of their own.":
    "Los años van de enero a diciembre. Unos pocos países tienen su propio año fiscal.",
  "This sale is at a loss, and you bought the same coin within 30 days of it: {0}.":
    "Esta venta es con pérdida, y compraste la misma moneda a menos de 31 días de ella: {0}.",
  "You sold this coin at a loss within 30 days of this purchase: {0}.":
    "Vendiste esta moneda con pérdida a menos de 31 días de esta compra: {0}.",
  "Canada doesn't count such a loss right away. The United States still did in December 2026, but a bill in Congress would change that for sales after September 14, 2026.":
    "Canadá no cuenta esa pérdida de inmediato. Estados Unidos todavía la contaba en diciembre de 2026, pero un proyecto de ley en el Congreso lo cambiaría para las ventas posteriores al 14 de septiembre de 2026.",
  "Sold at a loss and bought within 30 days": "Vendidas con pérdida y compradas a menos de 31 días",
  "Sold {0}, bought {1}": "Vendida el {0}, comprada el {1}",
  "Canada doesn't count these losses right away if you still had the coin 30 days after the sale. The totals above count them in full.":
    "Canadá no cuenta estas pérdidas de inmediato si todavía tenías la moneda 30 días después de la venta. Los totales de arriba las cuentan completas.",
  "The United States still counted such losses in December 2026, and so do the totals above. A bill in Congress would change that for sales after September 14, 2026, so check before you file.":
    "Estados Unidos todavía contaba estas pérdidas en diciembre de 2026, y los totales de arriba también. Un proyecto de ley en el Congreso lo cambiaría para las ventas posteriores al 14 de septiembre de 2026, así que compruébalo antes de declarar.",
  "Each amount is turned from US dollars into {0} at the rate of its own day, an average of what several central banks published. Some countries want the rate of their own tax office instead.":
    "Cada importe se convierte de dólares estadounidenses a {0} al cambio de su propio día, un promedio de lo que publicaron varios bancos centrales. Algunos países piden el cambio de su propia oficina de impuestos.",
  "Tax report": "Informe fiscal",
  "For a report in another currency, choose it in <0>Settings</0>.":
    "Para un informe en otra moneda, elígela en <0>Ajustes</0>.",
  "There is no exchange rate for one of the days you bought or sold":
    "No hay tipo de cambio para uno de los días en que compraste o vendiste",
  "There are no exchange rates just now. Try again in a minute, or look at it in US dollars.":
    "No hay tipos de cambio en este momento. Vuelve a intentarlo en un minuto o míralo en dólares estadounidenses.",
  "All your notes": "Todas tus notas",
  "Notes and reminders": "Notas y recordatorios",
  "Buy {0} of {1}, {2}": "Comprar {0} de {1}, {2}",
  "Coming up": "Próximamente",
  "Change the note about {0}": "Cambiar la nota sobre {0}",
  "Everything you wrote about your coins, and what Folioheron will remind you of.":
    "Todo lo que escribiste sobre tus monedas y lo que Folioheron te recordará.",
  "You have no notes yet. Open a coin and choose “Write a note”, for example about why you bought it.":
    "Todavía no tienes notas. Abre una moneda y elige «Escribir una nota», por ejemplo sobre por qué la compraste.",
  "Your notes": "Tus notas",
  "Search your notes": "Buscar en tus notas",
  "No note matches that.": "Ninguna nota coincide con eso.",
  "To be reminded to buy a coin again and again, go to <0>Buying regularly</0>.":
    "Para que te recordemos comprar una moneda una y otra vez, ve a <0>Comprar con regularidad</0>.",
  "One-year high": "Máximo de un año",
  "One-year low": "Mínimo de un año",
  "When a token costs more than on any day in a year":
    "Cuando una moneda cuesta más que cualquier día en un año",
  "When a token costs less than on any day in a year":
    "Cuando una moneda cuesta menos que cualquier día en un año",
  "{0} reaches its highest price in a year": "{0} llega a su precio más alto en un año",
  "{0} reaches its lowest price in a year": "{0} llega a su precio más bajo en un año",
  "{0} is at its highest price in a year": "{0} está en su precio más alto en un año",
  "{0} is at its lowest price in a year": "{0} está en su precio más bajo en un año",
  "{0} is at {1}. In the year before, its highest price was {2}.":
    "{0} está a {1}. En el año anterior, su precio más alto fue {2}.",
  "{0} is at {1}. In the year before, its lowest price was {2}.":
    "{0} está a {1}. En el año anterior, su precio más bajo fue {2}.",
  "It compares the price now with one price for each day of the year before. After it told you, it waits until the price has gone back by 5%.":
    "Compara el precio de ahora con un precio por cada día del año anterior. Después de avisarte, espera a que el precio haya retrocedido un 5%.",
  "What was it worth that day?": "¿Cuánto valía ese día?",
  "What did you {0} in total?": "¿Cuánto {0} en total?",
  "That was {0} at the rate of that day.": "Eran {0} al cambio de ese día.",
  "There is no exchange rate for that day. Enter it in US dollars.":
    "No hay tipo de cambio para ese día. Escríbelo en dólares estadounidenses.",
  "There are no exchange rates just now. Try again in a minute, or enter it in US dollars.":
    "No hay tipos de cambio en este momento. Vuelve a intentarlo en un minuto o escríbelo en dólares estadounidenses.",
  "Choose a currency from the list": "Elige una moneda de la lista",
  "That is too much. Check what you typed.": "Es demasiado. Revisa lo que escribiste.",
  "Dollar coin slips": "Moneda de dólar cae",
  "When a coin you have that should stay at $1, such as USDC, falls below it":
    "Cuando una moneda que tienes y que debería seguir a $1, como USDC, baja de ahí",
  "A dollar coin you have slips below $1": "Una moneda de dólar que tienes baja de $1",
  "It watches every coin you have that was at $1 on most days of the past year, so you don't have to pick one. You hear about it at $0.99, and again if it falls to $0.95.":
    "Vigila todas las monedas que tienes que estuvieron a $1 la mayoría de los días del último año, así que no tienes que elegir ninguna. Te avisa a $0.99, y otra vez si baja a $0.95.",
  "{0} slipped below $1": "{0} bajó de $1",
  "{0} is at {1}.": "{0} está a {1}.",
  "It is meant to stay at $1.": "Debería seguir a $1.",
  "This can pass by itself, but such a coin can also fall further.":
    "Puede pasar solo, pero una moneda así también puede seguir bajando.",
  "Year in review": "Resumen del año",
  "What you bought, sold, earned and paid in fees":
    "Lo que compraste, vendiste, ganaste y pagaste en comisiones",
  "Network fees": "Comisiones de red",
  "Folioheron goes through everything your wallets did for this, which can take a minute.":
    "Para esto, Folioheron revisa todo lo que hicieron tus billeteras, y puede tardar un minuto.",
  "Add up my fees": "Sumar mis comisiones",
  "For one transaction": "Por una transacción",
  "For {0} transactions": "Por {0} transacciones",
  "Some couldn't be read, so it was more than this.":
    "Algunas no se pudieron leer, así que fue más que esto.",
  "See all fees": "Ver todas las comisiones",
  Rewards: "Recompensas",
  "In one purchase": "En una compra",
  "In {0} purchases": "En {0} compras",
  "In one sale": "En una venta",
  "In {0} sales": "En {0} ventas",
  "Made by selling": "Ganado al vender",
  "Without one sale of unknown cost": "Sin una venta de coste desconocido",
  "Without {0} sales of unknown cost": "Sin {0} ventas de coste desconocido",
  "Came in once": "Llegaron una vez",
  "Came in {0} times": "Llegaron {0} veces",
  "What stood out": "Lo que destacó",
  "You spent the most on": "En lo que más gastaste",
  "Selling this made the most": "Vender esto te hizo ganar más",
  "Selling this lost the most": "Vender esto te hizo perder más",
  "New to you": "Nuevo para ti",
  "You first got {0} in {1}.": "Tuviste por primera vez {0} en {1}.",
  "You first got {0} and {1} more in {2}.": "Tuviste por primera vez {0} y {1} más en {2}.",
  "This page adds up what you wrote down. Import a file or add a purchase under <0>Purchases and sales</0>.":
    "Esta página suma lo que anotaste. Importa un archivo o añade una compra en <0>Compras y ventas</0>.",
  "It counts what you wrote down or imported. A swap is a sale and a purchase. What a sale made goes by the average cost of the coin, so the <0>tax report</0> can say something else.":
    "Cuenta lo que anotaste o importaste. Un intercambio es una venta y una compra. Lo que ganó una venta se calcula con el coste medio de la moneda, así que el <0>informe fiscal</0> puede decir otra cosa.",
  "Each coin you sell is matched with those you bought the same day, then with those you bought in the 30 days after, and then with all the others at their average cost. This is what HMRC asks for.":
    "Cada moneda que vendes se compara con las que compraste el mismo día, luego con las que compraste en los 30 días siguientes, y luego con todas las demás a su coste medio. Es lo que pide HMRC.",
  "So buying a coin again within 30 days of selling it changes what that sale made.":
    "Así que volver a comprar una moneda dentro de los 30 días de venderla cambia lo que ganaste con esa venta.",
  "The tax year runs from April 6 to April 5. 2025/26 is the one that began on April 6, 2025.":
    "El año fiscal va del 6 de abril al 5 de abril. 2025/26 es el que empezó el 6 de abril de 2025.",
  "For 2026/27 the first £3,000 of all your gains together is tax-free. You may have to report what you sold even when you owe nothing, so check gov.uk.":
    "Para 2026/27, las primeras £3,000 de todas tus ganancias juntas están libres de impuestos. Puede que tengas que declarar lo que vendiste aunque no debas nada, así que consulta gov.uk.",
  "A loss only counts once you report it to HMRC. You have up to four years after the end of the tax year for that.":
    "Una pérdida solo cuenta cuando la declaras a HMRC. Tienes hasta cuatro años después del final del año fiscal para hacerlo.",
  "UK rules": "Reglas del Reino Unido",
  "UK tax report": "Informe fiscal del Reino Unido",
  "What you made by selling, matched with your purchases the way HMRC wants it, and what came in as rewards.":
    "Lo que ganaste al vender, comparado con tus compras como pide HMRC, y lo que llegó como recompensa.",
  "Cost of those bought the same day": "Coste de las que compraste el mismo día",
  "Cost of those bought on {0}, within 30 days after":
    "Coste de las que compraste el {0}, dentro de los 30 días siguientes",
  "Average cost of the others": "Coste medio de las demás",
  "From one sale": "De una venta",
  "From {0} sales": "De {0} ventas",
  Gains: "Ganancias",
  Losses: "Pérdidas",
  "Of the sales that made something": "De las ventas que ganaron algo",
  "Of the sales that lost something": "De las ventas que perdieron algo",
  "Together these sold for {0}. All sales of a coin on one day count as one, which can take more than one line here.":
    "Juntas se vendieron por {0}. Todas las ventas de una moneda en un día cuentan como una, que aquí puede ocupar más de una línea.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. HMRC usually taxes that as income.":
    "Llegaron {0} en recompensas en {1}, contadas a lo que valían ese día. HMRC suele gravarlo como ingreso.",
  "Addresses, the names you give things, notes and messages are locked before they are stored, with a key that isn't in the database. Someone with a copy of the database alone can't read them. Which coins, how many and what you paid aren't locked, as Folioheron calculates with them.":
    "Las direcciones, los nombres que pones, las notas y los mensajes se cifran antes de guardarse, con una clave que no está en la base de datos. Quien solo tenga una copia de la base de datos no puede leerlos. Qué monedas tienes, cuántas y lo que pagaste no se cifra, porque Folioheron hace cálculos con ello.",
  "Look around freely. Sign in to star coins, set alerts and keep a portfolio.":
    "Mira todo lo que quieras. Inicia sesión para marcar monedas, crear alertas y llevar un portafolio.",
  "See the market": "Ver el mercado",
  "That coin isn't on the list. Sign in to add it by its address.":
    "Esa moneda no está en la lista. Inicia sesión para añadirla por su dirección.",
  "Your email address": "Tu correo electrónico",
  "Email me a code": "Envíame un código",
  "We sent a code to <0></0>. It can take a minute.":
    "Enviamos un código a <0></0>. Puede tardar un minuto.",
  "Can't find it? Look in your spam or junk folder, and mark it there as not spam. Then the next one arrives in your inbox.":
    "¿No lo encuentras? Mira en la carpeta de spam o correo no deseado y márcalo ahí como «No es spam». Así el próximo llegará a tu bandeja de entrada.",
  "The 6 digits": "Los 6 números",
  "Another address, or a new code": "Otro correo, o un código nuevo",
  "or with your wallet": "o con tu billetera",
  "That code isn't right.": "Ese código no es correcto.",
  "With a wallet, you sign a message to prove it's yours. It's free and moves no funds.":
    "Con una billetera, firmas un mensaje para demostrar que es tuya. Es gratis y no mueve fondos.",
  "Sign in to see this page": "Inicia sesión para ver esta página",
  "Paste a wallet's address to see the real tokens and amounts in it. Nothing to sign.":
    "Pega la dirección de una billetera para ver los tokens y cantidades reales que tiene. No hay nada que firmar.",
  "Press “Sign in” in Folioheron": "Pulsa “Iniciar sesión” en Folioheron",
  "Choose your wallet there. It opens and shows a message: “Sign in to Folioheron. This is free and moves no funds.”":
    "Elige ahí tu billetera. Se abre y muestra un mensaje: “Sign in to Folioheron. This is free and moves no funds.” Significa que iniciar sesión es gratis y no mueve fondos.",
  "Folioheron never asks for your name or phone number. Read <0>what it does keep</0>.":
    "Folioheron nunca te pide tu nombre ni tu teléfono. Lee <0>lo que sí guarda</0>.",
  "Leave out email addresses. A note is no place for who someone is.":
    "No pongas correos electrónicos. Una nota no es lugar para decir quién es alguien.",
  "Signing in is free and gives no access to your coins. Folioheron never asks to move your funds.":
    "Iniciar sesión es gratis y no da acceso a tus monedas. Folioheron nunca pide mover tus fondos.",
  "Your name, phone number or home address.": "Tu nombre, teléfono o domicilio.",
  "What you sign in with: the address of your wallet, or your email address. It's how Folioheron knows you when you come back.":
    "Con qué inicias sesión: la dirección de tu billetera o tu correo electrónico. Así te reconoce Folioheron cuando vuelves.",
  "If you ask for a code by email: that address and a scrambled form of the code, for a few minutes.":
    "Si pides un código por correo: ese correo y una forma cifrada del código, durante unos minutos.",
  "Wallet and email addresses, the names you give things, notes and messages are locked before they are stored, with a key that isn't in the database. Someone with a copy of the database alone can't read them. Which coins, how many and what you paid aren't locked, as Folioheron calculates with them.":
    "Las direcciones de billeteras y de correo, los nombres que pones a las cosas, las notas y los mensajes se cierran con llave antes de guardarse, con una clave que no está en la base de datos. Alguien que solo tenga una copia de la base de datos no puede leerlos. Qué monedas tienes, cuántas y lo que pagaste no va cerrado, porque Folioheron calcula con ello.",
  "That doesn't look like an email address": "Eso no parece un correo electrónico",
  "That's a lot of codes. Use the last one you got, or try again later.":
    "Son muchos códigos. Usa el último que recibiste, o inténtalo más tarde.",
  "The email couldn't be sent. Try again in a minute.":
    "No se pudo enviar el correo. Inténtalo de nuevo en un minuto.",
  "You asked for this code to sign in to Folioheron. It works for {0} minutes.":
    "Pediste este código para entrar en Folioheron. Funciona durante {0} minutos.",
  "Never give it to anyone, also not to someone who says they are from Folioheron.":
    "No se lo des a nadie, tampoco a quien diga ser de Folioheron.",
  "If you didn't ask for it, you can ignore this email. Nobody gets in without the code.":
    "Si no lo pediste, puedes ignorar este correo. Nadie entra sin el código.",
  "{0} is your Folioheron code": "{0} es tu código de Folioheron",
  "Folioheron shows what people's digital coins are worth. Many people sign in with their own <0>wallet</0>, an app that keeps your coins. For the demo, we lend you a practice one.":
    "Folioheron muestra lo que valen las monedas digitales de la gente. Muchas personas inician sesión con su propia <0>billetera</0>, una app que guarda tus monedas. Para la demo, te prestamos una de práctica.",
  "Sign in": "Iniciar sesión",
  "No password to remember. If you have an account with a wallet, sign in with that first, then add your email address in Settings.":
    "Sin contraseña que recordar. Si tienes una cuenta con billetera, entra primero con ella y añade tu correo en Ajustes.",
  "After this, you can sign in with your email address too.":
    "Después podrás iniciar sesión también con tu correo.",
  "Add it": "Añadir",
  "Add an email address": "Añadir un correo",
  "Connect a wallet": "Conectar una billetera",
  "Email address": "Correo electrónico",
  "Get a code by email instead of using a wallet.":
    "Recibe un código por correo en vez de usar una billetera.",
  "Not needed. It's another way to sign in, and Folioheron can read what's in it.":
    "No hace falta. Es otra forma de iniciar sesión, y Folioheron puede leer lo que contiene.",
  "How you sign in": "Cómo inicias sesión",
  "Yes, remove it": "Sí, quitar",
  "To see the coins in your wallet, add it under <0>Wallets</0>.":
    "Para ver las monedas de tu billetera, añádela en <0>Billeteras</0>.",
  "That email address already has an account of its own. Sign in with it to use that one.":
    "Ese correo ya tiene su propia cuenta. Inicia sesión con él para usarla.",
  "That wallet already has an account of its own. Sign in with it to use that one.":
    "Esa billetera ya tiene su propia cuenta. Inicia sesión con ella para usarla.",
  "That's your only way to sign in, so it has to stay.":
    "Es tu única forma de iniciar sesión, así que tiene que quedarse.",
  "That code isn't right. Try again.": "Ese código no es correcto. Inténtalo de nuevo.",
  "That signature wasn't accepted. Try again.": "Esa firma no fue aceptada. Inténtalo de nuevo.",
  "Send me news from Folioheron.": "Envíame novedades de Folioheron.",
  "News from Folioheron": "Novedades de Folioheron",
  "An email now and then about what's new. Every one has a link to stop them.":
    "Un correo de vez en cuando con las novedades. Cada uno tiene un enlace para dejar de recibirlos.",
  Newsletter: "Boletín",
  "Write to everyone who asked for news.": "Escribe a todos los que pidieron novedades.",
  Write: "Escribir",
  "Done. You won't get any more news from us.": "Listo. Ya no recibirás más novedades nuestras.",
  "Your account stays as it is. If you change your mind, switch it on again in <0>Settings</0>.":
    "Tu cuenta sigue igual. Si cambias de idea, actívalo de nuevo en <0>Ajustes</0>.",
  "One moment...": "Un momento...",
  "That link isn't complete. You can stop the emails in Settings too.":
    "Ese enlace no está completo. También puedes dejar de recibir los correos en Ajustes.",
  "Say yes or no": "Di sí o no",
  "If you ask for news from Folioheron: since when, and which emails you got. A link in each of them stops it, and so does Settings.":
    "Si pides novedades de Folioheron: desde cuándo y qué correos recibiste. Un enlace en cada uno las detiene, y también Ajustes.",
  "Famous wallets": "Billeteras famosas",
  "All famous wallets": "Todas las billeteras famosas",
  "What well-known owners hold, and when they move a lot of it":
    "Lo que tienen dueños conocidos, y cuándo mueven mucho",
  "Big moves": "Movimientos grandes",
  "Coins that leave aren't always sold. They may have been lent out, or gone to another wallet of the same owner that isn't listed here.":
    "Las monedas que salen no siempre se venden. Pueden haberse prestado, o haber ido a otra billetera del mismo dueño que no aparece aquí.",
  "Folioheron looks about every 15 minutes, and sends you a notification.":
    "Folioheron mira cada 15 minutos más o menos y te envía una notificación.",
  "From ${0} million": "Desde ${0} millones",
  "How big": "Qué tan grande",
  "Looked at {0}": "Visto {0}",
  "None of $1 million or more since Folioheron started to look.":
    "Ninguno de $1 millón o más desde que Folioheron empezó a mirar.",
  "Tell me about big moves": "Avísame de los movimientos grandes",
  "The owner said that these are theirs. <0>See where</0>.":
    "El propio dueño dijo que son suyas. <0>Mira dónde</0>.",
  "The wallets": "Las billeteras",
  "What it holds": "Lo que tiene",
  "{0} came in ({1})": "Entraron {0} ({1})",
  "{0} left ({1})": "Salieron {0} ({1})",
  Following: "Siguiendo",
  "No big move seen yet": "Aún no se ha visto un movimiento grande",
  "Only wallets whose owner said in public that they are theirs. They count about fifty well-known coins, and may have others. None of it counts in your own total.":
    "Solo billeteras cuyo dueño dijo en público que son suyas. Se cuentan unas cincuenta monedas conocidas, y pueden tener otras. Nada de esto cuenta en tu total.",
  "{0} made a big move": "{0} hizo un movimiento grande",
  "{0}, worth {1}, left its wallets.": "Salieron {0} de sus billeteras, por valor de {1}.",
  "{0}, worth {1}, came into its wallets.": "Entraron {0} en sus billeteras, por valor de {1}.",
  "There is no such famous wallet": "No existe esa billetera famosa",
  "Choose how big a move has to be": "Elige qué tan grande debe ser un movimiento",
  "These wallets can't be read just now. Try again in a minute.":
    "No se pueden leer estas billeteras ahora mismo. Inténtalo en un minuto.",
  "The country's Bitcoin reserve, published by its Bitcoin Office.":
    "La reserva de Bitcoin del país, publicada por su Oficina del Bitcoin.",
  "The company behind the dollar coin USDT. This is its main Bitcoin wallet.":
    "La empresa detrás de USDT, la moneda del dólar. Esta es su principal billetera de Bitcoin.",
  "The largest exchange. These are big wallets it published, mostly with its customers' coins.":
    "El mayor exchange. Son billeteras grandes que publicó, sobre todo con monedas de sus clientes.",
  "An exchange. These are the wallets where it stores coins, mostly its customers'.":
    "Un exchange. Son las billeteras donde guarda monedas, sobre todo de sus clientes.",
  "The treasury of the largest place to swap coins on Ethereum. Holders of UNI vote on it.":
    "La tesorería del mayor lugar para intercambiar monedas en Ethereum. Quienes tienen UNI votan sobre ella.",
  "The treasury of a network on top of Ethereum. Holders of ARB vote on it.":
    "La tesorería de una red sobre Ethereum. Quienes tienen ARB votan sobre ella.",
  "The treasury of the largest staking service. Holders of LDO vote on it.":
    "La tesorería del mayor servicio de staking. Quienes tienen LDO votan sobre ella.",
  "A founder of Ethereum. This is the public wallet, called vitalik.eth.":
    "Una de las personas que fundaron Ethereum. Es la billetera pública, llamada vitalik.eth.",
  "Folioheron: crypto portfolio tracker and alerts":
    "Folioheron: seguimiento de portafolios de criptomonedas y alertas",
  "All your crypto in one place: what it's worth, what you paid for it, and alerts when something happens. Free, and it never touches your coins.":
    "Todas tus criptomonedas en un solo lugar: lo que valen, lo que pagaste y alertas cuando pasa algo. Es gratis y nunca toca tus monedas.",
  "Crypto prices: the 1,000 largest coins": "Precios de criptomonedas: las 1,000 más grandes",
  "Prices, market caps and charts of the 1,000 largest cryptocurrencies, with top gainers and losers, categories and free price alerts.":
    "Precios, capitalización y gráficos de las 1,000 criptomonedas más grandes, con las que más suben y bajan, categorías y alertas de precio gratis.",
  "{0} ({1}) price and chart": "Precio y gráfico de {0} ({1})",
  "What {0} ({1}) costs today, with its chart, market cap, supply, highest price ever and a check for warning signs. Set a free price alert.":
    "Cuánto cuesta hoy {0} ({1}), con su gráfico, capitalización, monedas en circulación, precio máximo histórico y una revisión de señales de alerta. Pon una alerta de precio gratis.",
  "Put any two cryptocurrencies side by side: how each one did over a day, a month or a year, and how large they are.":
    "Pon dos criptomonedas lado a lado: cómo le fue a cada una en un día, un mes o un año, y qué tan grandes son.",
  "Famous crypto wallets and what they hold": "Billeteras de criptomonedas famosas y lo que tienen",
  "What Binance, Tether, El Salvador and other well-known owners hold right now, and an alert when they move a lot of it.":
    "Lo que tienen ahora Binance, Tether, El Salvador y otros dueños conocidos, y una alerta cuando mueven mucho.",
  "{0}: crypto wallets and big moves": "{0}: billeteras de criptomonedas y movimientos grandes",
  "What the known crypto wallets of {0} hold right now, coin by coin, and when a lot of it moves.":
    "Lo que tienen ahora las billeteras conocidas de {0}, moneda por moneda, y cuándo se mueve mucho.",
  "How Folioheron works and how to start, explained in plain words, with the most used crypto terms.":
    "Cómo funciona Folioheron y cómo empezar, en palabras sencillas, con los términos más usados.",
  "What Folioheron keeps about you, what it never asks for, and how to delete all of it yourself.":
    "Lo que Folioheron guarda sobre ti, lo que nunca pide y cómo borrarlo todo por tu cuenta.",
  "Getting started": "Primeros pasos",
  "You don't need a wallet for any of this. {0} of {1} done.":
    "No necesitas una billetera para nada de esto. {0} de {1} listos.",
  "Hide this": "Ocultar esto",
  "Add your first coin": "Agrega tu primera moneda",
  "Search for a coin you have and type in how much. Folioheron does the rest.":
    "Busca una moneda que tengas y escribe cuánto. Folioheron hace el resto.",
  "Write down what you paid": "Anota lo que pagaste",
  "Press a coin in your portfolio and add when you bought it. You then see what you made or lost.":
    "Toca una moneda de tu portafolio y agrega cuándo la compraste. Así ves lo que ganaste o perdiste.",
  "Set your first alert": "Crea tu primera alerta",
  "Choose a coin and a price, and Folioheron tells you when it gets there.":
    "Elige una moneda y un precio, y Folioheron te avisa cuando llegue.",
  "Follow something": "Sigue algo",
  "Star a coin in Market Watch, or hear about it when a famous wallet moves a lot.":
    "Marca una moneda con una estrella en el mercado, o entérate cuando una billetera famosa mueva mucho.",
  "You don't need a wallet. If you ever get one, add its address here, and your coins show up by themselves.":
    "No necesitas una billetera. Si algún día tienes una, agrega aquí su dirección y tus monedas aparecen solas.",
  "Start without a wallet": "Empieza sin billetera",
  "You only need an email address. This is all there is to it:":
    "Solo necesitas un correo electrónico. Esto es todo:",
  "If you have coins in a wallet, or want one, the next part is for you.":
    "Si tienes monedas en una billetera, o quieres una, la siguiente parte es para ti.",
  "Press \u201cSign in\u201d and type in your email address. You get a code of 6 digits, so there is no password to remember.":
    "Toca “Iniciar sesión” y escribe tu correo electrónico. Recibes un código de 6 dígitos, así que no hay contraseña que recordar.",
  "Under Portfolio, search for a coin you have and type in how much. It doesn't matter where you keep it.":
    "En Portafolio, busca una moneda que tengas y escribe cuánto. No importa dónde la guardes.",
  "Write down what you paid and when. Folioheron then shows what you made or lost.":
    "Anota cuánto pagaste y cuándo. Folioheron te muestra entonces lo que ganaste o perdiste.",
  "Under Alerts, choose a price to hear about. In Settings you can have it sent to your phone.":
    "En Alertas, elige un precio del que quieras enterarte. En Ajustes puedes hacer que te llegue al teléfono.",
  "Famous wallets you follow": "Billeteras famosas que sigues",
  "None yet. Follow one, and you hear about it when it moves a lot.":
    "Ninguna todavía. Sigue una y te enteras cuando mueva mucho.",
  "Moves from ${0} million": "Movimientos desde ${0} millones",
  "Stop following {0}": "Dejar de seguir a {0}",
  "The treasury of the service behind names such as vitalik.eth. Holders of ENS vote on it.":
    "El fondo del servicio detrás de nombres como vitalik.eth. Los dueños de ENS votan sobre él.",
  "Amounts are turned into it at today's rate, also what you paid in the past. The tax report can use the rate of each day. What you paid, and the price of a new alert, can be typed in that currency as well. Other notifications and downloads stay in US dollars.":
    "Los importes se convierten al cambio de hoy, también lo que pagaste en el pasado. El informe fiscal puede usar el cambio de cada día. También puedes escribir en ella lo que pagaste y el precio de una alerta nueva. Las demás notificaciones y descargas siguen en dólares estadounidenses.",
  "Price in {0}": "Precio en {0}",
  "Folioheron doesn't know that currency": "Folioheron no conoce esa moneda",
  "Above what I paid": "Por encima de lo que pagué",
  "Below what I paid": "Por debajo de lo que pagué",
  "When a coin of yours is up by a percentage since you bought it":
    "Cuando una moneda tuya ha subido un porcentaje desde que la compraste",
  "When a coin of yours is down by a percentage since you bought it":
    "Cuando una moneda tuya ha bajado un porcentaje desde que la compraste",
  "{0} is {1}% above what you paid": "{0} está {1}% por encima de lo que pagaste",
  "{0} is {1}% below what you paid": "{0} está {1}% por debajo de lo que pagaste",
  "{0} is at {1}, {2}% above what you paid on average.":
    "{0} está a {1}, {2}% por encima de lo que pagaste de media.",
  "{0} is at {1}, {2}% below what you paid on average.":
    "{0} está a {1}, {2}% por debajo de lo que pagaste de media.",
  "It goes by the purchases you wrote down for the coin, at their average price. Without one, it can't tell you anything.":
    "Se guía por las compras que anotaste de la moneda, a su precio medio. Sin ninguna, no puede avisarte de nada.",
  "Percent above what you paid": "Porcentaje por encima de lo que pagaste",
  "Percent below what you paid": "Porcentaje por debajo de lo que pagaste",
  "Waiting for a purchase of this coin": "Esperando una compra de esta moneda",
  "· You paid {0} on average": "· Pagaste {0} de media",
  "Share this": "Compartir",
  "Share this page": "Compartir esta página",
  "Link to this page": "Enlace a esta página",
  "Share it on": "Compartirlo en",
  "This browser didn't allow that. Select the link and copy it yourself.":
    "Este navegador no lo permitió. Selecciona el enlace y cópialo tú.",
  "Whoever opens it sees this page, and nothing about you or your coins.":
    "Quien lo abra verá esta página, y nada sobre ti ni tus monedas.",
  Email: "Correo",
  "Latest big moves": "Últimos movimientos grandes",
  "When famous wallets moved $1 million or more, the newest first":
    "Cuando billeteras famosas movieron $1 millón o más, lo más reciente primero",
  "The latest big crypto moves by famous wallets":
    "Los últimos movimientos grandes de cripto de billeteras famosas",
  "Every time Binance, Tether, El Salvador or another famous wallet moved $1 million or more, the newest first.":
    "Cada vez que Binance, Tether, El Salvador u otra billetera famosa movió $1 millón o más, lo más reciente primero.",
  "No move this big seen yet. Folioheron looks about every 15 minutes.":
    "Todavía no se vio un movimiento así de grande. Folioheron mira cada 15 minutos, más o menos.",
  "These are the latest {0}. Older ones are on the page of each wallet.":
    "Estos son los últimos {0}. Los anteriores están en la página de cada billetera.",
  "Open a wallet to be told about its next big move.":
    "Abre una billetera para que te avisemos de su próximo movimiento grande.",
  Visitors: "Visitantes",
  "How many come, and what they open.": "Cuántos vienen y qué abren.",
  Show: "Mostrar",
  "Folioheron counts how often each page is opened and how many visits come from well-known websites such as Google, and nothing about who it was. No cookie or number is used to recognize you, and for a coin in your portfolio it doesn't count which one it was.":
    "Folioheron cuenta cuántas veces se abre cada página y cuántas visitas llegan desde sitios conocidos como Google, y nada sobre quién era. No usa ninguna cookie ni número para reconocerte, y de una moneda de tu portafolio no cuenta cuál era.",
  "Crypto in plain words: short guides": "Cripto en palabras sencillas: guías cortas",
  "What Bitcoin, a stablecoin, a wallet and network fees are, and how to spot a scam. Each explained in about two minutes.":
    "Qué son Bitcoin, una stablecoin, una billetera y las comisiones de red, y cómo reconocer una estafa. Cada cosa explicada en unos dos minutos.",
  "Short guides": "Guías cortas",
  "Crypto in plain words, about two minutes each":
    "Cripto en palabras sencillas, unos dos minutos cada una",
  "All guides": "Todas las guías",
  "This explains how things work. It isn't advice on what to buy.":
    "Esto explica cómo funcionan las cosas. No es un consejo sobre qué comprar.",
  "More guides": "Más guías",
  "Want to know more? Read the <0>short guides</0>.":
    "¿Quieres saber más? Lee las <0>guías cortas</0>.",
  "Explained in plain words": "Explicado en palabras sencillas",
  "If you use your email address, Resend delivers what goes there: codes, and the news and alerts you asked for. It sees your address and that message. Alerts name the coin, but never how much you have. Your address is used for nothing else.":
    "Si usas tu correo, Resend entrega lo que va allí: los códigos, y las novedades y alertas que pediste. Ve tu correo y ese mensaje. Las alertas nombran la moneda, pero nunca cuánto tienes. Tu correo no se usa para nada más.",
  "If you switch on alerts by email: the language to write them in. A link in each of them stops it.":
    "Si activas las alertas por correo: el idioma en que se escriben. Un enlace en cada una las detiene.",
  "Where alerts reach you": "Dónde te llegan las alertas",
  "Emails from Folioheron": "Correos de Folioheron",
  "Done. You won't get alerts by email any more. They are still in Folioheron.":
    "Listo. Ya no recibirás alertas por correo. Siguen estando en Folioheron.",
  "Alerts by email": "Alertas por correo",
  "Add your email address in <0>Settings</0> to get your alerts there too.":
    "Agrega tu correo en <0>Ajustes</0> para recibir tus alertas también ahí.",
  "They go to {0}. How much you have is left out.": "Van a {0}. No dicen cuánto tienes.",
  "Get them at {0} too, without how much you have.": "Recíbelas también en {0}, sin cuánto tienes.",
  "This is the last email for today. If there is more, you find it in Folioheron.":
    "Este es el último correo de hoy. Si hay más, lo encuentras en Folioheron.",
  "You get this because you switched on alerts by email in Folioheron.":
    "Recibes esto porque activaste las alertas por correo en Folioheron.",
  "Open Folioheron": "Abrir Folioheron",
  "Stop these emails": "Dejar de recibir estos correos",
  "Alerts by email are on": "Las alertas por correo están activadas",
  "Add your email address in Settings first": "Agrega primero tu correo en Ajustes",
  "No more emails can go out today. Try again tomorrow.":
    "Hoy no pueden salir más correos. Inténtalo mañana.",
  "You have two accounts": "Tienes dos cuentas",
  "That email address already opens another account. In that one there is:":
    "Ese correo ya abre otra cuenta. En ella hay:",
  "That wallet already opens another account. In that one there is:":
    "Esa billetera ya abre otra cuenta. En ella hay:",
  "You can join the two. Everything moves to the account you have open now, and the other one is gone. What is in both isn't counted twice.":
    "Puedes unir las dos. Todo pasa a la cuenta que tienes abierta ahora, y la otra desaparece. Lo que está en ambas no se cuenta dos veces.",
  "If you chose something different in each, such as a goal, what you chose here stays. This can't be undone.":
    "Si elegiste algo distinto en cada una, como una meta, se queda lo que elegiste aquí. No se puede deshacer.",
  "The wallet you sign in to the other account with won't open this one.":
    "La billetera con la que entras en la otra cuenta no abrirá esta.",
  "The email address you sign in to the other account with won't open this one.":
    "El correo con el que entras en la otra cuenta no abrirá esta.",
  "Join my accounts": "Unir mis cuentas",
  "Keep them apart": "Dejarlas separadas",
  "Done. Your two accounts are one now.": "Listo. Tus dos cuentas ahora son una.",
  "That took too long, or something changed meanwhile. Start again.":
    "Pasó demasiado tiempo, o algo cambió mientras tanto. Empieza de nuevo.",
  "Both accounts have a long note about the same coin. Make one of them shorter first.":
    "Las dos cuentas tienen una nota larga sobre la misma moneda. Acorta una de ellas primero.",
  "Together they have more than {0} portfolios. Delete some first.":
    "Juntas tienen más de {0} portafolios. Elimina algunos primero.",
  "Together they follow more than {0} wallets. Remove some first.":
    "Juntas siguen más de {0} billeteras. Quita algunas primero.",
  "Together they have more than {0} alerts. Delete some first.":
    "Juntas tienen más de {0} alertas. Elimina algunas primero.",
  "Together they have more than fits in one account. Delete what you don't need first.":
    "Juntas tienen más de lo que cabe en una cuenta. Elimina primero lo que no necesites.",
  Portfolios: "Portafolios",
  "Crypto today: biggest winners and losers": "Cripto hoy: las que más suben y más bajan",
  "What happened in crypto in the last 24 hours: the coins that rose and fell the most, the size of the market, and the largest moves by famous wallets.":
    "Qué pasó en el mundo cripto en las últimas 24 horas: las monedas que más subieron y bajaron, el tamaño del mercado y los mayores movimientos de billeteras famosas.",
  "A coin that rose a lot can fall just as fast. This is no advice to buy or sell.":
    "Una moneda que subió mucho puede caer igual de rápido. Esto no es un consejo para comprar ni vender.",
  "All coins together are worth {0}, {1} less than a day ago.":
    "Todas las monedas juntas valen {0}, un {1} menos que hace un día.",
  "All coins together are worth {0}, {1} more than a day ago.":
    "Todas las monedas juntas valen {0}, un {1} más que hace un día.",
  "All coins together are worth {0}, about the same as a day ago.":
    "Todas las monedas juntas valen {0}, casi lo mismo que hace un día.",
  "Biggest losers": "Las que más bajan hoy",
  "Biggest winners": "Las que más suben hoy",
  "Bitcoin hardly moved, at {0}.": "Bitcoin apenas se movió y está en {0}.",
  "Bitcoin went down {0}, to {1}.": "Bitcoin bajó un {0}, hasta {1}.",
  "Bitcoin went up {0}, to {1}.": "Bitcoin subió un {0}, hasta {1}.",
  "Crypto today": "Cripto hoy",
  "No move of $1 million or more in the last day.":
    "Ningún movimiento de 1 millón de dólares o más en el último día.",
  "The largest coins": "Las monedas más grandes",
  "The last 24 hours": "Las últimas 24 horas",
  "What famous wallets moved": "Qué movieron las billeteras famosas",
  "Winners and losers are among the 1,000 largest coins, with at least {0} traded in a day. Changes are over the last 24 hours.":
    "Las que más suben y bajan se eligen entre las 1000 monedas más grandes, con al menos {0} negociados en un día. Los cambios son de las últimas 24 horas.",
  "What is staking?": "¿Qué es el staking?",
  "How to read a price chart": "Cómo leer un gráfico de precios",
  Converter: "Conversor",
  "Crypto converter": "Conversor de criptomonedas",
  "What Bitcoin, Ethereum or any of 1,000 coins is worth right now in dollars, euros, pesos and more than seventy currencies, and how much of a coin your money buys.":
    "Cuánto valen ahora mismo Bitcoin, Ethereum o cualquiera de 1,000 monedas en dólares, euros, pesos y más de setenta divisas, y cuánto puedes comprar con tu dinero.",
  "{0} ({1}) to {2} converter": "Conversor de {0} ({1}) a {2}",
  "What any amount of {0} ({1}) is worth in {2} right now, and how much {0} your {2} buys.":
    "Cuánto vale ahora mismo cualquier cantidad de {0} ({1}) en {2}, y cuánto {0} compras con tus {2}.",
  "Amount in {0}": "Cantidad en {0}",
  "Type a number, such as 0.5.": "Escribe un número, como 0.5.",
  "Nobody knows a price of {0} right now.": "Ahora mismo nadie conoce un precio de {0}.",
  "There is no exchange rate for this currency just now. Try another one.":
    "Ahora mismo no hay tipo de cambio para esta divisa. Prueba con otra.",
  "1 {0} is {1}": "1 {0} son {1}",
  "in US dollars, in a day": "en dólares, en un día",
  "{0} to {1}": "{0} a {1}",
  "Other currencies": "Otras divisas",
  "More about {0}": "Más sobre {0}",
  "Prices are an average of many exchanges, and currency rates are renewed every hour. An exchange or a card adds its own fee, so what you get or pay will differ a little.":
    "Los precios son un promedio de muchos exchanges y los tipos de cambio se renuevan cada hora. Un exchange o una tarjeta suma su propia comisión, así que lo que recibas o pagues será un poco distinto.",
  "What a coin is worth in your money, and what your money buys":
    "Lo que vale una moneda en tu dinero, y lo que compras con él",
  "Turn it into euros, pesos and more": "Pásalo a euros, pesos y más",
  "Share by private link": "Compartir con un enlace privado",
  "Whoever has the link sees which coins are in {0} and how it is divided right now, in percent.":
    "Quien tenga el enlace ve qué monedas hay en {0} y cómo se reparte ahora mismo, en porcentajes.",
  "Whoever has the link sees which coins are in all your portfolios together and how they are divided right now, in percent.":
    "Quien tenga el enlace ve qué monedas hay en todos tus portafolios juntos y cómo se reparten ahora mismo, en porcentajes.",
  "Never amounts, your wallets or who you are. Search engines don't list it.":
    "Nunca cantidades, tus billeteras ni quién eres. Los buscadores no lo muestran.",
  "Also show how much it gained since you bought, in percent":
    "Mostrar también cuánto ha ganado desde que compraste, en porcentaje",
  "Private link": "Enlace privado",
  "Anyone it is passed on to can open it as well, until you turn it off.":
    "Cualquiera a quien se lo reenvíen también puede abrirlo, hasta que lo desactives.",
  "Everyone who has this link sees nothing anymore. If you share again, that is a new link.":
    "Quienes tengan este enlace ya no verán nada. Si vuelves a compartir, será un enlace nuevo.",
  "Turn the link off": "Desactivar el enlace",
  "See what others see": "Ver lo que ven los demás",
  "Stop sharing": "Dejar de compartir",
  "Make a link": "Crear un enlace",
  "A shared portfolio": "Un portafolio compartido",
  "How it is divided": "Cómo se reparte",
  "How it is divided right now, in percent": "Cómo se reparte ahora mismo, en porcentajes",
  "Smaller amounts of other coins": "Cantidades más pequeñas de otras monedas",
  "This one is from the demo, so its coins are made up.":
    "Este es de la demo, así que sus monedas son inventadas.",
  "In 24 hours": "En 24 horas",
  "Since the coins were bought": "Desde que se compraron las monedas",
  "There is nothing in it right now.": "Ahora mismo no hay nada.",
  "Whoever shared this chose to show percentages only. What someone else has is no advice to buy it.":
    "Quien compartió esto eligió mostrar solo porcentajes. Lo que tiene otra persona no es un consejo de compra.",
  "Folioheron shows what your own coins are worth, all in one place. It's free.":
    "Folioheron te muestra cuánto valen tus propias monedas, todo en un solo lugar. Es gratis.",
  "Look at Folioheron": "Ver Folioheron",
  "This link was turned off, or part of it is missing.":
    "Este enlace fue desactivado, o le falta una parte.",
  "Say whether it shows the gain": "Indica si muestra la ganancia",
  "If you share a portfolio by private link: that link. Whoever has it sees which coins are in the portfolio and their share in percent, and how much it gained if you allow that. Never amounts, wallets or who you are. Turning the link off deletes it.":
    "Si compartes un portafolio con un enlace privado: ese enlace. Quien lo tenga ve qué monedas hay en el portafolio y su parte en porcentaje, y cuánto ha ganado si lo permites. Nunca cantidades, billeteras ni quién eres. Al desactivar el enlace, se borra.",
  "Choose a CSV or Excel file from:": "Elige un archivo CSV o de Excel de:",
  "Gemini:": "Gemini:",
  "OKX:": "OKX:",
  "Bybit:": "Bybit:",
  "the Exchange Transaction History, on the website under Settings, Statements and History. Choose it just as you downloaded it.":
    "el historial de transacciones (Exchange Transaction History), en el sitio web, en Settings, Statements and History. Elígelo tal como lo descargaste.",
  "the Trading history, on the website under Assets, Order center. For deposits and rewards, also the Funding history.":
    "el historial de trading (Trading history), en el sitio web, en Assets, Order center. Para depósitos y recompensas, también el historial de fondos (Funding history).",
  "the Transaction Log of your Unified Trading Account, on the website under Account, Data Export. For deposits and rewards, also that of your Funding Account.":
    "el registro de transacciones (Transaction Log) de tu Unified Trading Account, en el sitio web, en Account, Data Export. Para depósitos y recompensas, también el de tu Funding Account.",
  "Folioheron doesn't know this kind of file. The list above says which one to download from your exchange. A table with the columns Date, Type, Coin, Amount and Total works too.":
    "Folioheron no conoce este tipo de archivo. La lista de arriba dice cuál descargar de tu exchange. También sirve una tabla con las columnas Date, Type, Coin, Amount y Total.",
  "That's a zip file. Unpack it, and choose the file that was in it.":
    "Es un archivo zip. Descomprímelo y elige el archivo que contiene.",
  "The dates in this file can be read in two ways. Choose the Excel file just as you downloaded it from Gemini.":
    "Las fechas de este archivo se pueden leer de dos maneras. Elige el archivo de Excel tal como lo descargaste de Gemini.",
  "Cost {0}": "Costó {0}",
  "You bought some within the last 30 days, so this loss may not count right away.":
    "Compraste una parte en los últimos 30 días, así que quizá esta pérdida no cuente de inmediato.",
  "Your gains this tax year": "Tus ganancias de este año fiscal",
  "With this sale. {0} is above the tax-free {1}.":
    "Con esta venta. {0} pasan de los {1} libres de impuestos.",
  "With this sale. Up to {0} is tax-free.": "Con esta venta. Hasta {0} están libres de impuestos.",
  "Half of it counts": "Cuenta la mitad",
  "Can be taken off half of your other gains.":
    "Se puede restar de la mitad de tus otras ganancias.",
  "Added to your income for the year.": "Se suma a tus ingresos del año.",
  "What you'd get, less what those coins cost by HMRC's rules.":
    "Lo que recibirías, menos lo que costaron esas monedas según las reglas de HMRC.",
  "What you'd get, less the average of what your coins cost.":
    "Lo que recibirías, menos el promedio de lo que costaron tus monedas.",
  "United States": "Estados Unidos",
  "United Kingdom": "Reino Unido",
  Canada: "Canadá",
  "Whose taxes": "Impuestos de qué país",
  "What you'd gain or lose, worked out the way HMRC wants it. Nothing is sold.":
    "Lo que ganarías o perderías, calculado como lo pide HMRC. No se vende nada.",
  "What you'd sell is matched with what you bought today, and then with all your other coins of that kind at their average cost.":
    "Lo que venderías se compara con lo que compraste hoy, y luego con todas tus demás monedas de ese tipo a su costo promedio.",
  "Buying the same coin again within 30 days changes what the sale made, as it is then matched with that purchase first.":
    "Volver a comprar la misma moneda en los 30 días siguientes cambia lo que dejó la venta, porque entonces se compara primero con esa compra.",
  "The first £3,000 you gain in a tax year is tax-free, after taking off your losses. It is the same for 2026/27 and 2027/28. Above that you pay 18% or 24%, depending on your income.":
    "Las primeras £3,000 que ganas en un año fiscal están libres de impuestos, después de restar tus pérdidas. Es igual para 2026/27 y 2027/28. Por encima pagas el 18% o el 24%, según tus ingresos.",
  "Purchases count at the Bank of England's rate of their day, and today's price at its latest rate.":
    "Las compras cuentan al tipo de cambio del Bank of England de su día, y el precio de hoy al último que publicó.",
  "Purchases count at the Bank of Canada's rate of their day, and today's price at its latest rate.":
    "Las compras cuentan al tipo de cambio del Bank of Canada de su día, y el precio de hoy al último que publicó.",
  "Folioheron doesn't work out the tax itself, as that depends on your income. This is a record to help you, not tax advice.":
    "Folioheron no calcula el impuesto en sí, porque depende de tus ingresos. Es un registro para ayudarte, no asesoría fiscal.",
  "What you'd gain or lose, worked out the way Canada wants it. Nothing is sold.":
    "Lo que ganarías o perderías, calculado como lo pide Canadá. No se vende nada.",
  "Each coin you'd sell counts as costing the average of all you have of it, wherever it is and however long you kept it.":
    "Cada moneda que venderías cuenta con el costo promedio de todas las que tienes, estén donde estén y sin importar cuánto tiempo las guardaste.",
  "Half of what you gain is added to your income. Half of a loss can only be taken off gains, of this year or another.":
    "La mitad de lo que ganas se suma a tus ingresos. La mitad de una pérdida solo se puede restar de ganancias, de este año o de otro.",
  "A loss doesn't count right away when you buy the same coin within 30 days before or after the sale, and still have it 30 days after.":
    "Una pérdida no cuenta de inmediato si compras la misma moneda en los 30 días antes o después de la venta y todavía la tienes 30 días después.",
  "When you trade a lot, the tax office can see it as a business. Then all of it counts, not half.":
    "Si operas mucho, la autoridad fiscal puede verlo como un negocio. Entonces cuenta todo, no la mitad.",
  "Folioheron doesn't work out the tax itself, as that depends on your income and your province. This is a record to help you, not tax advice.":
    "Folioheron no calcula el impuesto en sí, porque depende de tus ingresos y de tu provincia. Es un registro para ayudarte, no asesoría fiscal.",
  "There are no exchange rates just now. Try again in a minute.":
    "No hay tipos de cambio en este momento. Inténtalo de nuevo en un minuto.",
  "What if I had bought?": "¿Y si hubiera comprado?",
  "What if I had bought crypto?": "¿Y si hubiera comprado criptomonedas?",
  "What if I had bought {0}?": "¿Y si hubiera comprado {0}?",
  "What if you had bought {0} of {1} on {2}?": "¿Y si hubieras comprado {0} de {1} el {2}?",
  "What if you had bought it years ago?": "¿Y si la hubieras comprado hace años?",
  "What if it was {0}?": "¿Y si fuera {0}?",
  "Pick a coin, an amount and a day, and see what it would be worth now. With real prices, for 1,000 coins and more than seventy currencies.":
    "Elige una moneda, una cantidad y un día, y mira cuánto valdría ahora. Con precios reales, para 1,000 monedas y más de setenta divisas.",
  "Pick a coin, an amount and a day, and see what it would be worth now":
    "Elige una moneda, una cantidad y un día, y mira cuánto valdría ahora",
  "Pick an amount and a day, and see what {0} bought back then would be worth now.":
    "Elige una cantidad y un día, y mira cuánto valdría ahora {0} comprado entonces.",
  "You would have bought": "Habrías comprado",
  "at {0} each": "a {0} cada una",
  "One {0} now": "Un {0} ahora",
  "The answer": "La respuesta",
  "The purchase": "La compra",
  "{0} would be {1} now": "{0} serían {1} ahora",
  "since {0}, if you had kept your {1}": "desde el {0}, si hubieras conservado tu {1}",
  "There is no price of {0} from {1}. The first one after it is from {2}, so this counts from then.":
    "No hay ningún precio de {0} del {1}. El primero después es del {2}, así que se cuenta desde entonces.",
  "Type a number, such as 100.": "Escribe un número, como 100.",
  "Choose a day between {0} and today.": "Elige un día entre el {0} y hoy.",
  "There is no exchange rate for that day in this currency. Try US dollars.":
    "No hay tipo de cambio de ese día para esta divisa. Prueba con dólares estadounidenses.",
  "Bought on": "Comprada el",
  "1 year ago": "Hace 1 año",
  "{0} years ago": "Hace {0} años",
  "Other coins": "Otras monedas",
  "{0} in {1} on {2}": "{0} en {1} el {2}",
  "What {0} ({1}) was worth in {2} on a day in the past, at the exchange rate of that day.":
    "Cuánto valía {0} ({1}) en {2} un día del pasado, al tipo de cambio de ese día.",
  "At the price of": "Al precio del",
  "At the price of {0}": "Al precio del {0}",
  "Back to today": "Volver a hoy",
  "Nobody recorded a price of {0} on {1}.": "Nadie registró un precio de {0} el {1}.",
  "1 {0} was {1} on {2}": "1 {0} valía {1} el {2}",
  "The price around noon, universal time, at that day's rate of this central bank: {0}.":
    "El precio cerca del mediodía, hora universal, al tipo de ese día de este banco central: {0}.",
  "The price around noon, universal time.": "El precio cerca del mediodía, hora universal.",
  "Selling a coin at a loss can lower your UK Capital Gains Tax. Here is what you could sell. Nothing is sold.":
    "Vender una moneda con pérdida puede bajar tu impuesto sobre ganancias de capital en el Reino Unido. Esto es lo que podrías vender. No se vende nada.",
  "Selling a coin at a loss can lower your taxes on gains in Canada. Here is what you could sell. Nothing is sold.":
    "Vender una moneda con pérdida puede bajar tus impuestos sobre las ganancias en Canadá. Esto es lo que podrías vender. No se vende nada.",
  "The UK tax year ends on April 5. A sale has to happen by then to count for this one.":
    "El año fiscal del Reino Unido termina el 5 de abril. Una venta tiene que hacerse hasta ese día para contar en este.",
  "All losses of a tax year come off the gains of that same year first, also off the first £3,000, which would have been tax-free anyway. So a loss helps most in a year with larger gains.":
    "Todas las pérdidas de un año fiscal se restan primero de las ganancias de ese mismo año, también de las primeras £3,000, que de todos modos no pagarían impuestos. Por eso una pérdida ayuda más en un año con ganancias mayores.",
  "Losses left over from earlier years only come off gains above £3,000, so nothing of those is wasted.":
    "Las pérdidas que quedan de años anteriores solo se restan de las ganancias por encima de £3,000, así que de esas no se pierde nada.",
  "A loss only counts once you tell HMRC about it, within 4 years after the end of the tax year. It never comes off your salary.":
    "Una pérdida solo cuenta cuando se la comunicas a HMRC, dentro de los 4 años después del final del año fiscal. Nunca se resta de tu salario.",
  "Don't buy the same coin back within 30 days. The sale would then be matched with that purchase, and most of the loss would be gone.":
    "No vuelvas a comprar la misma moneda en los 30 días siguientes. La venta se emparejaría entonces con esa compra y se perdería la mayor parte de la pérdida.",
  "Half of a loss comes off half of your gains. It never comes off your salary or other income.":
    "La mitad de una pérdida se resta de la mitad de tus ganancias. Nunca se resta de tu salario ni de otros ingresos.",
  "What is left can come off gains of the three years before, or of any later year.":
    "Lo que queda se puede restar de las ganancias de los tres años anteriores o de cualquier año posterior.",
  "Don't buy the same coin within 30 days before or after the sale if you still have it 30 days after. The loss then doesn't count now, and is added to what the coins you kept cost.":
    "No compres la misma moneda en los 30 días antes o después de la venta si la sigues teniendo 30 días después. La pérdida entonces no cuenta ahora, y se suma a lo que costaron las monedas que conservaste.",
  "Of that, above the tax-free part": "De eso, por encima de la parte exenta",
  "The first £3,000 of gains is tax-free, so only this lowers your tax.":
    "Las primeras £3,000 de ganancias están exentas, así que solo esto baja tu impuesto.",
  "Less income to pay tax on": "Menos ingresos por los que pagar impuestos",
  "Only half of a gain counts as income, and so half of the loss.":
    "Solo la mitad de una ganancia cuenta como ingreso, y por eso la mitad de la pérdida.",
  "Left for other years": "Queda para otros años",
  "It comes off gains above £3,000 in the next years":
    "Se resta de las ganancias por encima de £3,000 en los próximos años",
  "It comes off gains of the three years before, or any later year":
    "Se resta de las ganancias de los tres años anteriores o de cualquier año posterior",
  "Each amount is turned from US dollars into {0} at the rate of its own day from the {1}. On days without one, the last rate before it counts. For days before the first rate we have from it, it is an average of several central banks.":
    "Cada importe se pasa de dólares estadounidenses a {0} al cambio de su propio día según el {1}. En los días sin cambio cuenta el último anterior. Para los días antes del primer cambio que tenemos de ese banco, es un promedio de varios bancos centrales.",
  "Coins you kept for more than a year are tax-free in Germany, and a loss on them doesn't count either. For the others, all of the gain is taxed like your salary.":
    "En Alemania, las monedas que tuviste más de un año no pagan impuestos, y una pérdida con ellas tampoco cuenta. En las demás, toda la ganancia paga impuestos como tu sueldo.",
  "When your gains from private sales in a year stay under €1,000 together, none of it is taxed. From €1,000 on, all of it is. Until 2023 that was €600. It is one limit for everything you sold privately, not only coins.":
    "Si tus ganancias por ventas privadas de un año suman menos de 1000 €, no pagas nada por ellas. A partir de 1000 €, pagas por todo. Hasta 2023 eran 600 €. Es un solo límite para todo lo que vendiste de forma privada, no solo monedas.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own. The average cost is allowed too, if you stay with it for that wallet.":
    "Las monedas que compraste primero cuentan como vendidas primero, en cada billetera o exchange por separado. También se permite el costo promedio, si lo mantienes para esa billetera.",
  "Rewards and staking are taxed apart from this, unless they stay under €256 in a year. Coins you got that way have a year of their own, from the day they came in.":
    "Las recompensas y el staking pagan impuestos aparte, salvo que sumen menos de 256 € en un año. Las monedas que recibiste así tienen su propio año, desde el día en que llegaron.",
  "A loss comes off gains of the same kind only, of this year or another. For that it has to be in your tax return.":
    "Una pérdida solo se resta de ganancias del mismo tipo, de este año o de otro. Para eso tiene que estar en tu declaración de impuestos.",
  "The finance ministry proposed in September 2026 to tax coins bought from 2027 on however long you keep them. That wasn't law at the end of December 2026, so check it before you sell.":
    "En septiembre de 2026, el ministerio de finanzas propuso cobrar impuestos por las monedas compradas desde 2027 sin importar cuánto tiempo las tengas. A fines de diciembre de 2026 no era ley, así que compruébalo antes de vender.",
  "Half of the gain on coins you kept for at least 12 months doesn't count, without the day you bought and the day you sold. That is for people who live in Australia for tax.":
    "La mitad de la ganancia con monedas que tuviste al menos 12 meses no cuenta, sin contar el día de la compra ni el de la venta. Vale para quienes son residentes fiscales en Australia.",
  "Losses come off first, before that half is taken. Here they come off gains without a discount first, as that lowers your tax the most.":
    "Las pérdidas se restan primero, antes de tomar esa mitad. Aquí se restan primero de las ganancias sin descuento, porque así pagas menos impuestos.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own. You may choose other ones when your records show which coins you sold.":
    "Las monedas que compraste primero cuentan como vendidas primero, en cada billetera o exchange por separado. Puedes elegir otras si tus registros muestran qué monedas vendiste.",
  "The tax year runs from July 1 to June 30. 2025–26 is the one that began on July 1, 2025.":
    "El año fiscal va del 1 de julio al 30 de junio. 2025–26 es el que empezó el 1 de julio de 2025.",
  "From July 1, 2027 the discount makes way for one that follows inflation, with a tax of at least 30% on such gains. What coins gained before that day still gets the old discount. This report doesn't know those new rules yet.":
    "Desde el 1 de julio de 2027, el descuento se cambia por uno que sigue la inflación, con un impuesto de al menos el 30 % sobre esas ganancias. Lo que las monedas ganaron antes de ese día conserva el descuento anterior. Este informe todavía no conoce esas reglas nuevas.",
  "From July 1, 2027 the discount makes way for one that follows inflation, with a tax of at least 30% on such gains. What coins gained before that day still gets the old discount. This page doesn't know those new rules yet.":
    "Desde el 1 de julio de 2027, el descuento se cambia por uno que sigue la inflación, con un impuesto de al menos el 30 % sobre esas ganancias. Lo que las monedas ganaron antes de ese día conserva el descuento anterior. Esta página todavía no conoce esas reglas nuevas.",
  "The ATO can refuse a loss when you sell a coin and soon buy it back only for the tax.":
    "La ATO puede rechazar una pérdida si vendes una moneda y la vuelves a comprar pronto solo por los impuestos.",
  "Kept up to a year {0}": "Hasta un año {0}",
  "Tax-free {0}": "Libre de impuestos {0}",
  "{0} {1} become tax-free on {2}": "{0} {1} quedan libres de impuestos el {2}",
  "Under 12 months {0}": "Menos de 12 meses {0}",
  "12 months or more {0}": "12 meses o más {0}",
  "{0} {1} get the discount from {2}": "{0} {1} tienen el descuento desde el {2}",
  "What you'd gain or lose, and what of it Germany leaves tax-free. Nothing is sold.":
    "Lo que ganarías o perderías, y qué parte queda libre de impuestos en Alemania. No se vende nada.",
  "The coins you bought first count as sold first, wherever they are. Germany looks at each wallet or exchange on its own, so selling in one place can come out differently. The tax report does that with sales you write down.":
    "Las monedas que compraste primero cuentan como vendidas primero, estén donde estén. Alemania mira cada billetera o exchange por separado, así que vender en un solo lugar puede dar otro resultado. El informe de impuestos lo hace con las ventas que anotas.",
  "Purchases count at the European Central Bank's rate of their day, and today's price at its latest rate.":
    "Las compras cuentan al cambio de su día del Banco Central Europeo, y el precio de hoy a su último cambio.",
  "What you'd gain or lose, and how much of it Australia counts. Nothing is sold.":
    "Lo que ganarías o perderías, y cuánto de eso cuenta en Australia. No se vende nada.",
  "The coins you bought first count as sold first, wherever they are. You may choose other ones when your records show which coins you sold.":
    "Las monedas que compraste primero cuentan como vendidas primero, estén donde estén. Puedes elegir otras si tus registros muestran qué monedas vendiste.",
  "Purchases count at the Reserve Bank of Australia's rate of their day, or at an average of several central banks before 2023. Today's price counts at its latest rate.":
    "Las compras cuentan al cambio de su día del Banco de la Reserva de Australia, o antes de 2023 a un promedio de varios bancos centrales. El precio de hoy cuenta a su último cambio.",
  "Added to your income": "Se suma a tus ingresos",
  "With all sales of this tax year. {0} of losses is left.":
    "Con todas las ventas de este año fiscal. Quedan {0} de pérdidas.",
  "With all sales of this tax year, after losses and the discount.":
    "Con todas las ventas de este año fiscal, tras las pérdidas y el descuento.",
  "Taxed this year": "Paga impuestos este año",
  "With all sales of this year. From {0} on, all of it counts.":
    "Con todas las ventas de este año. Desde {0} cuenta todo.",
  "All sales of this year make {0}. Under {1} nothing is taxed.":
    "Todas las ventas de este año dan {0}. Por debajo de {1} no se paga nada.",
  "Counts for taxes.": "Cuenta para los impuestos.",
  "Tax-free": "Libre de impuestos",
  "Kept for more than a year.": "Las tuviste más de un año.",
  "Kept for less than 12 months": "Menos de 12 meses",
  "All of a gain counts.": "Cuenta toda la ganancia.",
  "Kept for 12 months or more": "12 meses o más",
  "Half of a gain counts, once losses are off.":
    "Cuenta la mitad de la ganancia, tras restar las pérdidas.",
  "Selling a coin at a loss can lower your German taxes on other sales. Here is what you could sell. Nothing is sold.":
    "Vender una moneda con pérdida puede bajar tus impuestos alemanes por otras ventas. Esto es lo que podrías vender. No se vende nada.",
  "Only coins you kept for a year or less count. After that a loss is worth nothing for your taxes.":
    "Solo cuentan las monedas que tuviste un año o menos. Después, una pérdida no sirve de nada para tus impuestos.",
  "The coins you bought first count as sold first. So for each coin, this is how much you'd sell, starting with the oldest, for the largest loss that counts.":
    "Las monedas que compraste primero cuentan como vendidas primero. Así que, para cada moneda, esto es lo que venderías, empezando por las más antiguas, para la mayor pérdida que cuenta.",
  "When your gains from private sales in a year stay under €1,000 together, none of it is taxed. A loss can bring you under that.":
    "Si tus ganancias por ventas privadas de un año suman menos de 1000 €, no pagas nada por ellas. Una pérdida puede dejarte por debajo.",
  "Selling a coin at a loss can lower your taxes on gains in Australia. Here is what you could sell. Nothing is sold.":
    "Vender una moneda con pérdida puede bajar tus impuestos por ganancias en Australia. Esto es lo que podrías vender. No se vende nada.",
  "The tax year ends on June 30. A sale has to happen by then to count for this one.":
    "El año fiscal termina el 30 de junio. Una venta tiene que hacerse hasta entonces para contar en este.",
  "A loss only comes off gains, never off your salary. What is left counts in later years.":
    "Una pérdida solo se resta de ganancias, nunca de tu sueldo. Lo que sobra cuenta en años posteriores.",
  "Losses come off before the discount of 50% is taken. So against gains on coins you kept for 12 months or more, a loss saves you half as much.":
    "Las pérdidas se restan antes de aplicar el descuento del 50 %. Así que, frente a ganancias con monedas que tuviste 12 meses o más, una pérdida te ahorra la mitad.",
  "Don't sell a coin and buy it back soon only for the tax. The ATO can refuse such a loss.":
    "No vendas una moneda para volver a comprarla pronto solo por los impuestos. La ATO puede rechazar esa pérdida.",
  "Under {0} nothing is taxed anyway.": "Por debajo de {0} no se paga nada de todos modos.",
  "Less than the loss when it comes off gains that get the discount.":
    "Menos que la pérdida cuando se resta de ganancias con descuento.",
  "It comes off gains of the same kind only": "Solo se resta de ganancias del mismo tipo",
  "German rules": "Reglas alemanas",
  "Australian rules": "Reglas australianas",
  "All sales with a known cost": "Todas las ventas con costo conocido",
  Discount: "Descuento",
  "Half of the gain on coins you kept for 12 months or more, once losses are off.":
    "La mitad de la ganancia con monedas que tuviste 12 meses o más, tras restar las pérdidas.",
  "From {0} on, all of it counts.": "Desde {0} cuenta todo.",
  "Under {0} nothing is taxed.": "Por debajo de {0} no se paga nada.",
  "{0} of losses is left for later years.": "Quedan {0} de pérdidas para años posteriores.",
  "After losses and the discount.": "Tras las pérdidas y el descuento.",
  "Taxed in {0}": "Paga impuestos en {0}",
  "What you sold them for, less what they cost.":
    "Lo que te dieron por ellas, menos lo que costaron.",
  "Coins you kept for more than a year. Neither a gain nor a loss on them counts.":
    "Monedas que tuviste más de un año. No cuentan ni las ganancias ni las pérdidas.",
  "Half of what is left of these gains counts, once losses are off.":
    "Cuenta la mitad de lo que queda de estas ganancias, tras restar las pérdidas.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Germany taxes that as income, unless it stays under €256 in the year with other income of that kind.":
    "{0} llegaron como recompensas en {1}, contados a lo que valían ese día. Alemania lo trata como ingreso, salvo que sume menos de 256 € en el año con otros ingresos de ese tipo.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Australia usually taxes that as income.":
    "{0} llegaron como recompensas en {1}, contados a lo que valían ese día. Australia suele cobrar impuestos por eso como ingreso.",
  "German tax report": "Informe de impuestos de Alemania",
  "Australian tax report": "Informe de impuestos de Australia",
  Germany: "Alemania",
  Australia: "Australia",
  "The coins you bought first count as sold first, wherever they are. Spain takes all your wallets and exchanges together.":
    "Las monedas que compraste primero cuentan como vendidas primero, estén donde estén. España junta todas tus billeteras y plataformas.",
  "How long you kept a coin doesn't matter. What you gain in a year goes with your savings income, taxed at 19% up to €6,000, 21% up to €50,000, 23% up to €200,000, and more above that.":
    "No importa cuánto tiempo tuviste una moneda. Lo que ganas en un año va a la base del ahorro, con un 19% hasta 6.000 €, un 21% hasta 50.000 €, un 23% hasta 200.000 € y más a partir de ahí.",
  "Losses come off gains of the same year first, then off up to a quarter of your interest, dividends and staking. What is left counts in the next four years.":
    "Las pérdidas se restan primero de las ganancias del mismo año y luego de hasta una cuarta parte de tus intereses, dividendos y staking. Lo que sobra cuenta en los cuatro años siguientes.",
  "Buying a coin back soon after selling it at a loss can delay that loss. It isn't clear which waiting time goes for coins, two months or a year, so ask before you count on it.":
    "Volver a comprar una moneda poco después de venderla con pérdida puede aplazar esa pérdida. No está claro qué plazo vale para las criptomonedas, dos meses o un año, así que pregunta antes de contar con ella.",
  "Staking counts as savings income in the year it came in. Coins someone gave you for free count apart from that.":
    "El staking cuenta como rendimiento del ahorro en el año en que llegó. Las monedas que te dieron gratis cuentan aparte.",
  "If your coins at foreign exchanges were worth more than €50,000 at the end of the year, you may have to report them on form 721.":
    "Si tus monedas en plataformas extranjeras valían más de 50.000 € al final del año, quizá tengas que declararlas en el modelo 721.",
  "Folioheron takes a sale and a purchase of about the same value on the same day as a swap. Check the list of swaps: if you had money in between, that sale does count.":
    "Folioheron toma una venta y una compra de más o menos el mismo valor en el mismo día como un intercambio. Revisa la lista de intercambios: si entre medias tuviste dinero, esa venta sí cuenta.",
  "Swapping a coin for a dollar coin such as USDC isn't taxed either. If only the sale is written down, it counts here as if you got money, so write down the purchase of the dollar coin too.":
    "Cambiar una moneda por una moneda en dólares como USDC tampoco paga impuestos. Si solo está anotada la venta, aquí cuenta como si hubieras recibido dinero, así que anota también la compra de la moneda en dólares.",
  "France looks at all your coins as one. A sale costs the part of everything you paid that it is of everything your coins were worth just before.":
    "Francia ve todas tus monedas como una sola cosa. Una venta cuesta la parte de todo lo que pagaste que esa venta representa del valor de todas tus monedas justo antes.",
  "So every coin you own has to be written down, wherever it is. A missing one makes the result wrong.":
    "Por eso cada moneda que tienes debe estar anotada, esté donde esté. Si falta una, el resultado sale mal.",
  "Swapping one coin for another isn't taxed. Selling for money, or paying with a coin, is.":
    "Cambiar una moneda por otra no paga impuestos. Vender por dinero, o pagar con una moneda, sí.",
  "When all your sales of a year bring in €305 or less together, none of it is taxed. Above that, the whole gain is taxed at 31.4% since 2026, or like your other income if you choose that.":
    "Cuando todas tus ventas de un año suman 305 € o menos, no se paga nada. Por encima, toda la ganancia paga un 31,4% desde 2026, o como tus otros ingresos si así lo eliges.",
  "A loss only comes off gains of the same year. What is left is lost.":
    "Una pérdida solo se resta de las ganancias del mismo año. Lo que sobra se pierde.",
  "The gains go on form 2086, line by line, and the result on form 2042 C. Accounts at foreign exchanges go on form 3916-bis.":
    "Las ganancias van en el formulario 2086, línea por línea, y el resultado en el 2042 C. Las cuentas en plataformas extranjeras van en el 3916-bis.",
  "What your coins were worth goes by their price around noon on the day of the sale.":
    "Lo que valían tus monedas va según su precio alrededor del mediodía del día de la venta.",
  "Coins you kept for 365 days or more are tax-free in Portugal, and a loss on them doesn't count either. For the others, the gain of the year is taxed at 28%, or like your other income if you choose that.":
    "Las monedas que tuviste 365 días o más están libres de impuestos en Portugal, y una pérdida en ellas tampoco cuenta. En las demás, la ganancia del año paga un 28%, o como tus otros ingresos si así lo eliges.",
  "The coins you bought first count as sold first, in each wallet or exchange on its own.":
    "Las monedas que compraste primero cuentan como vendidas primero, en cada billetera o plataforma por separado.",
  "Swapping one coin for another isn't taxed. The new coin takes over what the old one cost, and its 365 days begin again.":
    "Cambiar una moneda por otra no paga impuestos. La nueva hereda lo que costó la anterior, y sus 365 días empiezan de nuevo.",
  "Losses come off gains of the same year. What is left only counts in the next five years if you choose to have them taxed like your other income.":
    "Las pérdidas se restan de las ganancias del mismo año. Lo que sobra solo cuenta en los cinco años siguientes si eliges que tributen como tus otros ingresos.",
  "The 365 days don't help when the exchange or the buyer is in a country without a tax agreement with Portugal.":
    "Los 365 días no sirven si la plataforma o el comprador está en un país sin convenio fiscal con Portugal.",
  "Staking paid in coins is usually only taxed when you sell those. Here they cost what they were worth on the day they came in, so ask how to report them.":
    "El staking pagado en monedas normalmente solo tributa cuando las vendes. Aquí cuestan lo que valían el día en que llegaron, así que pregunta cómo declararlas.",
  "Each coin you sell counts as costing the average of all you had of it that day, in reais, wherever it was.":
    "Cada moneda que vendes cuenta con el costo promedio de todas las que tenías ese día, en reales, estuviera donde estuviera.",
  "In a month in which all your sales together bring in R$35,000 or less, no gain is taxed. Above that, all gains of that month are, at 15% up to R$5 million and more above it.":
    "En un mes en el que todas tus ventas suman R$35.000 o menos, ninguna ganancia paga impuestos. Por encima, pagan todas las de ese mes, un 15% hasta R$5 millones y más a partir de ahí.",
  "The tax is due by the last working day of the next month, with a DARF under code 1897.":
    "El impuesto se paga a más tardar el último día hábil del mes siguiente, con un DARF de código 1897.",
  "A loss doesn't come off gains, so each sale that made something counts in full.":
    "Una pérdida no se resta de las ganancias, así que cada venta que ganó algo cuenta entera.",
  "All of this is for coins at an exchange in Brazil or in your own wallet. For coins at an exchange abroad there is no R$35,000: their gains are taxed at 15% once a year, after losses abroad.":
    "Todo esto vale para monedas en una plataforma en Brasil o en tu propia billetera. En una plataforma en el extranjero no hay R$35.000: sus ganancias pagan un 15% una vez al año, después de restar las pérdidas en el extranjero.",
  "Under 365 days {0}": "Menos de 365 días {0}",
  "Gain or loss {0}": "Ganancia o pérdida {0}",
  "What you'd gain or lose, worked out the way Spain wants it. Nothing is sold.":
    "Lo que ganarías o perderías, calculado como lo quiere España. No se vende nada.",
  "Swapping a coin for another one counts as a sale too.":
    "Cambiar una moneda por otra también cuenta como venta.",
  "What you'd gain or lose, worked out the way France wants it. Nothing is sold.":
    "Lo que ganarías o perderías, calculado como lo quiere Francia. No se vende nada.",
  "This is for selling for money. Swapping one coin for another isn't taxed, also when the other is a dollar coin such as USDC.":
    "Esto vale para vender por dinero. Cambiar una moneda por otra no paga impuestos, tampoco si la otra es una moneda en dólares como USDC.",
  "What you'd gain or lose, and what of it Portugal leaves tax-free. Nothing is sold.":
    "Lo que ganarías o perderías, y qué parte deja Portugal libre de impuestos. No se vende nada.",
  "The coins you bought first count as sold first, wherever they are. Portugal looks at each wallet or exchange on its own, so selling in one place can come out differently. The tax report does that with sales you write down.":
    "Las monedas que compraste primero cuentan como vendidas primero, estén donde estén. Portugal mira cada billetera o plataforma por separado, así que vender en un solo lugar puede dar otro resultado. El informe de impuestos lo hace con las ventas que anotas.",
  "This is for selling for money. Swapping one coin for another isn't taxed, but the new coin's 365 days begin again.":
    "Esto vale para vender por dinero. Cambiar una moneda por otra no paga impuestos, pero los 365 días de la nueva empiezan de nuevo.",
  "What you'd gain or lose, worked out the way Brazil wants it. Nothing is sold.":
    "Lo que ganarías o perderías, calculado como lo quiere Brasil. No se vende nada.",
  "So spreading sales over several months can leave more of them tax-free.":
    "Por eso, repartir las ventas en varios meses puede dejar más de ellas libres de impuestos.",
  "Purchases count at the Central Bank of Brazil's rate of their day, and today's price at its latest rate.":
    "Las compras cuentan al tipo de cambio del Banco Central de Brasil de su día, y el precio de hoy al último que publicó.",
  "What you'd get, less its part of what all your coins cost.":
    "Lo que recibirías, menos su parte de lo que costaron todas tus monedas.",
  "With sales of {0} or less in a year, nothing is taxed.":
    "Con ventas de {0} o menos en un año, no se paga nada.",
  "With all sales of this year, after losses.":
    "Con todas las ventas de este año, después de las pérdidas.",
  "You have {0} of coins without a purchase written down. What they cost is missing, so the gain here is too high. Open the coin and add when you bought it.":
    "Tienes {0} en monedas sin una compra anotada. Falta lo que costaron, así que la ganancia de aquí es demasiado alta. Abre la moneda y añade cuándo la compraste.",
  "France counts the same part of every sale as a gain, whichever coin you sell.":
    "Francia cuenta como ganancia la misma parte de cada venta, vendas la moneda que vendas.",
  "Taxed this month": "Tributa este mes",
  "This month's sales would be {0}. Above {1}, gains are taxed.":
    "Las ventas de este mes serían {0}. Por encima de {1}, las ganancias pagan impuestos.",
  "This month's sales would be {0}. Up to {1}, nothing is taxed.":
    "Las ventas de este mes serían {0}. Hasta {1}, no se paga nada.",
  "There are no past prices just now. Try again in a minute.":
    "Ahora mismo no hay precios pasados. Inténtalo de nuevo en un minuto.",
  "With all sales of this year. {0} of losses is left.":
    "Con todas las ventas de este año. Sobran {0} de pérdidas.",
  "What you'd get, less what those coins cost.":
    "Lo que recibirías, menos lo que costaron esas monedas.",
  "Kept for less than 365 days": "Menos de 365 días en tu poder",
  "Kept for 365 days or more.": "365 días o más en tu poder.",
  "Selling a coin at a loss can lower your Spanish taxes on savings. Here is what you could sell. Nothing is sold.":
    "Vender una moneda con pérdida puede bajar tus impuestos del ahorro en España. Esto es lo que podrías vender. No se vende nada.",
  "In France, a sale only counts as a loss when all your coins together are worth less than they cost. Nothing is sold.":
    "En Francia, una venta solo cuenta como pérdida cuando todas tus monedas juntas valen menos de lo que costaron. No se vende nada.",
  "France looks at all your coins as one. So selling a coin that lost money can still count as a gain.":
    "Francia ve todas tus monedas como una sola cosa. Así que vender una moneda que perdió valor puede contar como ganancia.",
  "Selling a coin at a loss can lower your Portuguese taxes on other sales. Here is what you could sell. Nothing is sold.":
    "Vender una moneda con pérdida puede bajar tus impuestos portugueses por otras ventas. Esto es lo que podrías vender. No se vende nada.",
  "Only coins you kept for less than 365 days count. After that a loss is worth nothing for your taxes.":
    "Solo cuentan las monedas que tuviste menos de 365 días. Después, una pérdida no vale nada para tus impuestos.",
  "Sell for money. A swap for another coin isn't a sale in Portugal, so it doesn't give you a loss.":
    "Vende por dinero. Un intercambio por otra moneda no es una venta en Portugal, así que no te da una pérdida.",
  "In Brazil a loss mostly doesn't lower your taxes. Here is what you could sell at a loss. Nothing is sold.":
    "En Brasil una pérdida casi nunca baja tus impuestos. Esto es lo que podrías vender con pérdida. No se vende nada.",
  "For coins at an exchange in Brazil or in your own wallet, a loss doesn't come off gains.":
    "En monedas de una plataforma en Brasil o de tu propia billetera, una pérdida no se resta de las ganancias.",
  "For coins at an exchange abroad it does: it comes off gains abroad of the same year, and what is left counts in later years.":
    "En monedas de una plataforma en el extranjero sí: se resta de las ganancias en el extranjero del mismo año, y lo que sobra cuenta en años posteriores.",
  "A sale at a loss also counts for the R$35,000 of a month, so it can make gains of that month taxed.":
    "Una venta con pérdida también cuenta para los R$35.000 de un mes, así que puede hacer que las ganancias de ese mes paguen impuestos.",
  "Left over": "Sobra",
  "It comes off a part of your interest and dividends, or later gains":
    "Se resta de una parte de tus intereses y dividendos, o de ganancias posteriores",
  "It only counts in later years if you choose that":
    "Solo cuenta en años posteriores si así lo eliges",
  "Your coins are worth {0} together and cost {1}. So today every sale would count as a gain, also of a coin that lost money.":
    "Tus monedas valen {0} juntas y costaron {1}. Así que hoy toda venta contaría como ganancia, también la de una moneda que perdió valor.",
  Lost: "Se pierde",
  "A loss doesn't count in other years.": "Una pérdida no cuenta en otros años.",
  "Spanish rules": "Reglas de España",
  "French rules": "Reglas de Francia",
  "Portuguese rules": "Reglas de Portugal",
  "Brazilian rules": "Reglas de Brasil",
  "Spanish tax report": "Informe de impuestos de España",
  "French tax report": "Informe de impuestos de Francia",
  "Portuguese tax report": "Informe de impuestos de Portugal",
  "Brazilian tax report": "Informe de impuestos de Brasil",
  "What you made by selling, where all your coins count as one, and what came in as rewards.":
    "Lo que ganaste al vender, donde todas tus monedas cuentan como una sola cosa, y lo que llegó como recompensas.",
  "All your coins were worth {0} then, and had cost {1}":
    "Todas tus monedas valían {0} entonces y habían costado {1}",
  "Swaps, which aren't taxed": "Intercambios, que no pagan impuestos",
  "{0} {1} for {2} {3}": "{0} {1} por {2} {3}",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Spain taxes staking with your savings income.":
    "{0} llegaron como recompensas en {1}, contadas por lo que valían ese día. España grava el staking en la base del ahorro.",
  "Coins you kept for 365 days or more. Neither a gain nor a loss on them counts.":
    "Monedas que tuviste 365 días o más. No cuenta ni la ganancia ni la pérdida.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. Portugal usually only taxes that once you sell the coins.":
    "{0} llegaron como recompensas en {1}, contadas por lo que valían ese día. Portugal normalmente solo las grava cuando vendes las monedas.",
  "{0} of losses found no gain this year.": "{0} de pérdidas no encontraron ganancia este año.",
  "What is left of your gains after your losses.":
    "Lo que queda de tus ganancias después de tus pérdidas.",
  "You sold more of some coins than you wrote down buying. What those cost is missing, so the gain here is too high. Open the coin and add when you bought it.":
    "Vendiste más de algunas monedas de las que anotaste haber comprado. Falta lo que costaron, así que la ganancia de aquí es demasiado alta. Abre la moneda y añade cuándo la compraste.",
  "Nobody has a price for {0} on some of the days you sold. They count as worth nothing here, which makes the gain too low.":
    "Nadie tiene un precio de {0} en algunos de los días en que vendiste. Aquí cuentan como si no valieran nada, lo que hace la ganancia demasiado baja.",
  "Sold for money": "Vendido por dinero",
  "Swaps between coins aren't in it.": "No incluye los intercambios entre monedas.",
  "All sales of the year together": "Todas las ventas del año juntas",
  "With sales above {0} in a year, the whole gain is taxed.":
    "Con ventas de más de {0} en un año, toda la ganancia paga impuestos.",
  "What you sold each for, less its part of what all your coins cost.":
    "Por cuánto vendiste cada una, menos su parte de lo que costaron todas tus monedas.",
  "{0} came in as rewards in {1}, counted at what they were worth on the day. France usually taxes that as income.":
    "{0} llegaron como recompensas en {1}, contadas por lo que valían ese día. Francia normalmente las grava como ingresos.",
  "Gains of months with sales of {0} or less.": "Ganancias de los meses con ventas de {0} o menos.",
  "Gains of the other months. Losses don't come off them.":
    "Ganancias de los demás meses. Las pérdidas no se restan de ellas.",
  "Brazil looks at each month on its own. This goes for coins at an exchange in Brazil or in your own wallet.":
    "Brasil mira cada mes por separado. Esto vale para monedas en una plataforma en Brasil o en tu propia billetera.",
  "Sold for {0}, with gains of {1}": "Vendido por {0}, con ganancias de {1}",
  "{0} taxed": "Tributan {0}",
  "Nothing taxed": "Nada tributa",
  "The United States counts the coins you bought first, and Canada the average cost. The other countries here have rules of their own.":
    "Estados Unidos cuenta las monedas que compraste primero, y Canadá el costo promedio. Los demás países de aquí tienen sus propias reglas.",
  Spain: "España",
  France: "Francia",
  Portugal: "Portugal",
  Brazil: "Brasil",
  "Two weeks before you have kept coins long enough to pay less tax in your country":
    "Dos semanas antes de que lleves con unas monedas lo suficiente para pagar menos impuestos en tu país",
  "Coins you bought are almost tax-free in Germany":
    "Monedas que compraste están casi libres de impuestos en Alemania",
  "Coins you bought almost get the discount in Australia":
    "Monedas que compraste están por tener el descuento en Australia",
  "Coins you bought are almost tax-free in Portugal":
    "Monedas que compraste están casi libres de impuestos en Portugal",
  "The US usually taxes a gain less on coins you kept for more than a year.":
    "EE. UU. suele cobrar menos impuestos por la ganancia de monedas que tuviste más de un año.",
  "In Germany, coins you kept for more than a year are tax-free.":
    "En Alemania, las monedas que tuviste más de un año están libres de impuestos.",
  "In Australia, half of the gain doesn't count on coins you kept for at least 12 months.":
    "En Australia, la mitad de la ganancia no cuenta en monedas que tuviste al menos 12 meses.",
  "In Portugal, coins you kept for 365 days or more are tax-free.":
    "En Portugal, las monedas que tuviste 365 días o más están libres de impuestos.",
  "{0} will soon be tax-free": "{0} pronto estará libre de impuestos",
  "{0} coins will soon be tax-free": "{0} monedas pronto estarán libres de impuestos",
  "{0} will be tax-free tomorrow.": "{0} estará libre de impuestos mañana.",
  "{0} will be tax-free in {1} days.": "{0} estará libre de impuestos en {1} días.",
  "Tax-free within {0} days: {1}.": "Libres de impuestos en {0} días o menos: {1}.",
  "{0} will soon get the discount": "{0} pronto tendrá el descuento",
  "{0} coins will soon get the discount": "{0} monedas pronto tendrán el descuento",
  "{0} will get the discount tomorrow.": "{0} tendrá el descuento mañana.",
  "{0} will get the discount in {1} days.": "{0} tendrá el descuento en {1} días.",
  "Discount within {0} days: {1}.": "Con descuento en {0} días o menos: {1}.",
  "If you sell before then, Germany can tax a gain like your salary.":
    "Si vendes antes, Alemania puede gravar una ganancia como tu salario.",
  "If you sell before then, Australia counts all of a gain and not half.":
    "Si vendes antes, Australia cuenta toda la ganancia y no la mitad.",
  "If you sell before then, Portugal usually taxes a gain at 28%.":
    "Si vendes antes, Portugal suele gravar una ganancia al 28%.",
  "What if I had bought crypto every month?": "¿Y si hubiera comprado criptomonedas cada mes?",
  "What if I had bought {0} every week?": "¿Y si hubiera comprado {0} cada semana?",
  "What if I had bought {0} every two weeks?": "¿Y si hubiera comprado {0} cada dos semanas?",
  "What if I had bought {0} every month?": "¿Y si hubiera comprado {0} cada mes?",
  "What if you had bought {0} of {1} every week?":
    "¿Y si hubieras comprado {0} de {1} cada semana?",
  "What if you had bought {0} of {1} every two weeks?":
    "¿Y si hubieras comprado {0} de {1} cada dos semanas?",
  "What if you had bought {0} of {1} every month?": "¿Y si hubieras comprado {0} de {1} cada mes?",
  "See what buying a coin for the same amount every week or month would have made, and whether buying all at once did better. With real prices, for 1,000 coins and more than seventy currencies.":
    "Mira qué habría resultado de comprar una moneda por la misma cantidad cada semana o cada mes, y si comprar todo de una vez fue mejor. Con precios reales, para 1.000 monedas y más de setenta divisas.",
  "See what buying {0} for the same amount every week or month would have made, and whether buying all at once did better.":
    "Mira qué habría resultado de comprar {0} por la misma cantidad cada semana o cada mes, y si comprar todo de una vez fue mejor.",
  "See what buying for the same amount, again and again, would have made":
    "Mira qué habría resultado de comprar por la misma cantidad, una y otra vez",
  "There are no exchange rates for those days in this currency. Try US dollars.":
    "No hay tipos de cambio de esos días en esta divisa. Prueba con dólares estadounidenses.",
  "Each time, in {0}": "Cada vez, en {0}",
  "More to look at": "Más para ver",
  "Get a reminder to buy": "Recibir un recordatorio para comprar",
  "Crypto taxes by country": "Impuestos de criptomonedas por país",
  "How do these taxes work?": "¿Cómo funcionan estos impuestos?",
  "Work out your own gains with Folioheron": "Calcula tus propias ganancias con Folioheron",
  "This goes for people who live there and buy coins for themselves, by the rules as we knew them on {0}. It leaves out exceptions and isn't tax advice.":
    "Esto vale para quien vive allí y compra monedas para sí, con las reglas que conocíamos el {0}. Deja fuera las excepciones y no es asesoría fiscal.",
  "Check with the tax office": "Consultar a la oficina de impuestos",
  "Profit calculator": "Calculadora de ganancias",
  "Crypto profit calculator": "Calculadora de ganancias en cripto",
  "Work out what you would gain or lose when you sell a coin, with the fees of your platform, and the price at which you get your money back. In more than seventy currencies.":
    "Calcula cuánto ganarías o perderías al vender una moneda, con las comisiones de tu plataforma, y el precio con el que recuperas tu dinero. En más de setenta divisas.",
  "See what you would gain or lose when you sell, with the fees":
    "Mira cuánto ganarías o perderías al vender, con las comisiones",
  "Work out your profit": "Calcula tu ganancia",
  "You get back": "Recibes de vuelta",
  "Coins you buy": "Monedas que compras",
  "You lose nothing from a price of": "No pierdes nada a partir de un precio de",
  "You would lose {0} of what you paid": "Perderías el {0} de lo que pagaste",
  "You would gain {0} on what you paid": "Ganarías el {0} sobre lo que pagaste",
  "Taxes aren't in this. Your platform says how much it keeps when you buy and sell.":
    "Los impuestos no están incluidos. Tu plataforma dice cuánto se queda cuando compras y vendes.",
  "If the price does something else": "Si el precio hace otra cosa",
  "Selling price": "Precio de venta",
  "Your purchase and sale": "Tu compra y tu venta",
  "You pay, in {0}": "Pagas, en {0}",
  "Price of one coin when you buy": "Precio de una moneda al comprar",
  "Price of one coin when you sell": "Precio de una moneda al vender",
  "Fee when you buy, in %": "Comisión al comprar, en %",
  "Fee when you sell, in %": "Comisión al vender, en %",
  "Type a number in every field, such as 100. A fee can be 0, and is less than 100.":
    "Escribe un número en cada campo, como 100. Una comisión puede ser 0, y es menor que 100.",
  "As large as Bitcoin?": "¿Tan grande como Bitcoin?",
  "What if it was as large as Bitcoin?": "¿Y si fuera tan grande como Bitcoin?",
  "What if a coin was as large as Bitcoin?": "¿Y si una moneda fuera tan grande como Bitcoin?",
  "See what one coin would cost if it was as large as Bitcoin, or as any other of the 1,000 largest cryptocurrencies.":
    "Mira cuánto costaría una moneda si fuera tan grande como Bitcoin, o como cualquier otra de las 1,000 criptomonedas más grandes.",
  "What if {0} was as large as {1}?": "¿Y si {0} fuera tan grande como {1}?",
  "See what one {0} would cost if all of them together were worth as much as {1}.":
    "Mira cuánto costaría un {0} si todos juntos valieran tanto como {1}.",
  "Nobody knows how large one of these coins is, so this can't be worked out.":
    "Nadie sabe qué tan grande es una de estas monedas, así que esto no se puede calcular.",
  "Price now": "Precio ahora",
  "Market cap of {0}": "Capitalización de {0}",
  "{0} of it would be": "{0} en esta moneda serían",
  "One {0} would cost {1}": "Un {0} costaría {1}",
  "{0} times today's price": "{0} veces el precio de hoy",
  "This is only a sum, with as many coins around as now. It doesn't say that it will happen: most coins never get near the size of the largest ones.":
    "Es solo un cálculo, con tantas monedas en circulación como ahora. No dice que vaya a pasar: la mayoría de las monedas nunca se acerca al tamaño de las más grandes.",
  "What is a market cap?": "¿Qué es la capitalización?",
  "{0} at the size of other coins": "{0} con el tamaño de otras monedas",
  "As large as": "Tan grande como",
  "Times today's": "Veces el de hoy",
  "See what one coin would cost at the size of another":
    "Mira cuánto costaría una moneda con el tamaño de otra",
  "The two coins": "Las dos monedas",
  "The other way round": "Al revés",
  "Compare the two": "Comparar las dos",
  "Crypto words, explained simply": "Palabras de cripto, explicadas fácilmente",
  "What market cap, blockchain, staking, airdrop, halving and other crypto words mean, each in two or three plain sentences.":
    "Qué significan capitalización, blockchain, staking, airdrop, halving y otras palabras de cripto, cada una en dos o tres frases sencillas.",
  "In alphabetical order": "En orden alfabético",
  "Go to a word": "Ir a una palabra",
  "More crypto words": "Más palabras de cripto",
  "Crypto words": "Palabras de cripto",
  "From airdrop to whale: look up a word you came across.":
    "De airdrop a ballena: busca una palabra que hayas encontrado.",
  "What do these words mean?": "¿Qué significan estas palabras?",
  "A crypto price box for your website": "Un recuadro con precios de cripto para tu sitio web",
  "Show the price of Bitcoin or any of the 1,000 largest coins on your own website or blog. Free, without scripts or cookies, in four languages and more than seventy currencies.":
    "Muestra el precio de Bitcoin o de cualquiera de las 1,000 monedas más grandes en tu sitio web o blog. Gratis, sin scripts ni cookies, en cuatro idiomas y más de setenta divisas.",
  "A price box for your website": "Un recuadro con precios para tu sitio web",
  "Price of {0} by Folioheron": "Precio de {0} por Folioheron",
  "Same as the visitor's device": "Como el dispositivo del visitante",
  "How it looks": "Cómo se ve",
  "Only the 1,000 largest coins can be in a price box.":
    "Solo las 1,000 monedas más grandes pueden estar en un recuadro.",
  "Language of the box": "Idioma del recuadro",
  "This is what it looks like": "Así se ve",
  "Code for your website": "Código para tu sitio web",
  "Copy the code": "Copiar el código",
  "This browser didn't allow that. Select the code and copy it yourself.":
    "Este navegador no lo permitió. Selecciona el código y cópialo tú.",
  "How to use it": "Cómo usarlo",
  "Paste the code where the box should be. In WordPress, add a block called “Custom HTML” and paste it there.":
    "Pega el código donde quieras el recuadro. En WordPress, añade un bloque llamado “HTML personalizado” y pégalo ahí.",
  "The box has no scripts and no cookies, and doesn't follow your visitors. Whoever clicks it goes to the coin on Folioheron.":
    "El recuadro no tiene scripts ni cookies, y no sigue a tus visitantes. Quien haga clic en él va a la moneda en Folioheron.",
  "Show a price on your own website": "Muestra un precio en tu sitio web",
  "Show this price on your website": "Muestra este precio en tu sitio web",
  "Coin not found": "No se encontró la moneda",
  "The price is read each time someone opens your page, and the box says what time it is from.":
    "El precio se lee cada vez que alguien abre tu página, y el recuadro dice de qué hora es.",
  "Network fees right now: Bitcoin, Ethereum, Solana and more":
    "Comisiones de red ahora: Bitcoin, Ethereum, Solana y más",
  "What it costs to send a coin or a stablecoin right now on Bitcoin, Ethereum, Solana, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche, side by side.":
    "Lo que cuesta enviar una moneda o una stablecoin ahora en Bitcoin, Ethereum, Solana, Base, Arbitrum, Optimism, Polygon, BNB Chain y Avalanche, lado a lado.",
  "What does it cost to send right now?": "¿Cuánto cuesta enviar ahora?",
  "Network fees side by side, the cheapest first":
    "Comisiones de red lado a lado, la más barata primero",
  "Less than {0}": "Menos de {0}",
  "Not known just now": "No se sabe por ahora",
  "Not possible": "No es posible",
  "Paid in {0}": "Se paga en {0}",
  "Sending its own coin": "Enviar su propia moneda",
  "Sending a stablecoin": "Enviar una stablecoin",
  "Read from the networks themselves {0}.": "Leído de las propias redes {0}.",
  "These are estimates. Your wallet shows the exact fee before you agree to it.":
    "Son estimaciones. Tu billetera muestra la comisión exacta antes de que la aceptes.",
  "Before you send": "Antes de enviar",
  "Cheap only helps if it arrives. Send on a network that the other side says they accept, or your coins can be lost.":
    "Lo barato solo sirve si llega. Envía por una red que la otra parte diga que acepta, o puedes perder tus monedas.",
  "Keep a little of the network's own coin in your wallet. Without it you can't send anything there.":
    "Guarda un poco de la moneda propia de la red en tu billetera. Sin ella no puedes enviar nada ahí.",
  "Taking coins out of an exchange costs what the exchange asks, which is often more than this.":
    "Sacar monedas de una plataforma cuesta lo que ella pida, que a menudo es más que esto.",
  "Swapping coins or using an app usually costs several times as much.":
    "Intercambiar monedas o usar una app suele costar varias veces más.",
  "On Solana, sending a token to someone who never had it costs about 0.002 SOL more, to make room for it.":
    "En Solana, enviar un token a alguien que nunca lo tuvo cuesta unos 0.002 SOL más, para hacerle sitio.",
  "What are network fees?": "¿Qué son las comisiones de red?",
  "What you paid in fees so far": "Lo que has pagado en comisiones hasta ahora",
  "Stablecoin check: which ones are at $1 right now?":
    "Revisión de stablecoins: ¿cuáles están a $1 ahora?",
  "Whether USDT, USDC, DAI and the other dollar stablecoins are worth a dollar right now, which ones have drifted away, and how low each went this week.":
    "Si USDT, USDC, DAI y las demás stablecoins de dólar valen un dólar ahora, cuáles se han alejado y hasta dónde bajó cada una esta semana.",
  "At $1": "A $1",
  "Slightly off": "Algo desviada",
  "Away from $1": "Lejos de $1",
  "Lowest in 7 days": "Mínimo en 7 días",
  "Stablecoin check": "Revisión de stablecoins",
  "Are the coins that should be worth a dollar worth a dollar?":
    "¿Valen un dólar las monedas que deberían valerlo?",
  "All {0} are at $1 right now.": "Las {0} están a $1 ahora.",
  "{0} of {1} are at $1 right now.": "{0} de {1} están a $1 ahora.",
  "Prices from CoinGecko, {0}.": "Precios de CoinGecko, {0}.",
  "Up to half a cent more or less counts as $1, as trading alone does that.":
    "Hasta medio centavo más o menos cuenta como $1, porque el comercio normal ya causa eso.",
  "Not at $1": "No están a $1",
  "At $1, the largest first": "A $1, las más grandes primero",
  "Being at $1 today doesn't make a stablecoin safe. What counts is what stands behind it, and whether you can always change it back.":
    "Que hoy esté a $1 no hace segura a una stablecoin. Cuenta lo que la respalda y si siempre puedes cambiarla de vuelta.",
  "Small ones drift more easily, because few people trade them. Some that fell far never came back.":
    "Las pequeñas se desvían más fácilmente, porque poca gente las compra y vende. Algunas que cayeron mucho nunca volvieron.",
  "This shows the dollar stablecoins among the 1,000 largest coins. Those for euros or other currencies aren't here.":
    "Aquí están las stablecoins de dólar entre las 1,000 monedas más grandes. Las de euros u otras divisas no aparecen.",
  "What is a stablecoin?": "¿Qué es una stablecoin?",
  "Get an alert when one of yours slips below $1":
    "Recibe una alerta cuando una de las tuyas baje de $1",
  "Are stablecoins at $1?": "¿Las stablecoins están a $1?",
  "Show the prices of up to five coins on your own website or blog, for free":
    "Muestra gratis los precios de hasta cinco monedas en tu sitio web o blog",
  "Coins in the box, up to {0}": "Monedas en el recuadro, hasta {0}",
  "How far are Bitcoin and other coins from their record?":
    "¿Qué tan lejos están Bitcoin y otras monedas de su récord?",
  "The 100 largest coins with the highest price each ever had, when that was, how far below it they are today, and how much they would have to rise to get back.":
    "Las 100 monedas más grandes con el precio más alto que tuvo cada una, cuándo fue, cuánto por debajo están hoy y cuánto tendrían que subir para volver.",
  "How far from their record?": "¿Qué tan lejos de su récord?",
  "The largest coins, next to the most each ever cost":
    "Las monedas más grandes, junto a lo máximo que costó cada una",
  "The largest first": "Las más grandes primero",
  "Closest to their record first": "Las más cercanas a su récord primero",
  "Furthest from their record first": "Las más lejanas de su récord primero",
  "At its record": "En su récord",
  "Back there with {0}": "Vuelve con {0}",
  "The records aren't here yet. Try again in a few minutes.":
    "Los récords aún no están aquí. Inténtalo de nuevo en unos minutos.",
  "Half of these {0} coins are {1} or more below their record.":
    "La mitad de estas {0} monedas está {1} o más por debajo de su récord.",
  "Within {0} of it: {1}.": "A {0} o menos: {1}.",
  "Stablecoins are left out, as they are meant to stay where they are.":
    "No están las stablecoins, porque su precio no debe moverse.",
  Order: "Orden",
  Record: "Récord",
  "Below it": "Por debajo",
  "Being far below its record doesn't make a coin cheap. Many coins never get back there.":
    "Estar muy por debajo de su récord no hace barata a una moneda. Muchas nunca vuelven.",
  "The way back is longer than the way down: after losing half, a coin has to double.":
    "El camino de vuelta es más largo que la caída: tras perder la mitad, una moneda tiene que duplicarse.",
  "Records from a coin's first days can mislead, as a few people may have paid far too much then.":
    "Los récords de los primeros días de una moneda pueden engañar, porque quizá unas pocas personas pagaron demasiado.",
  "What if it grew as large as Bitcoin?": "¿Y si creciera tanto como Bitcoin?",
  "Portfolio checkup": "Chequeo del portafolio",
  "What stands out about your coins, in plain words.":
    "Lo que llama la atención de tus monedas, en palabras sencillas.",
  "Signs of a scam: {0}": "Señales de estafa: {0}",
  "Don't follow links that came with such a coin, and don't try to sell it on a site you don't know. Its page says what was found.":
    "No sigas enlaces que vengan con una moneda así, ni intentes venderla en un sitio que no conoces. Su página dice qué se encontró.",
  "Look at {0}": "Ver {0}",
  "Everything is in one coin: {0}": "Todo está en una sola moneda: {0}",
  "{0} is in one coin: {1}": "{0} está en una sola moneda: {1}",
  "No coin is more than {0} of everything": "Ninguna moneda pasa del {0} del total",
  "It is meant to stay at $1. If it ever lost that, most of the harm would be here.":
    "Su precio debe quedarse en $1. Si algún día lo perdiera, aquí estaría la mayor parte del daño.",
  "If {0} lost half its price, you would lose {1} of everything.":
    "Si {0} perdiera la mitad de su precio, perderías {1} del total.",
  "The largest is {0} with {1}. Trouble with one coin leaves most of the rest alone.":
    "La mayor es {0} con {1}. Un problema con una moneda deja en paz a casi todo lo demás.",
  "These usually rise and fall together: {0}": "Estas suelen subir y bajar juntas: {0}",
  "They are {0} of what you have. On a bad day for one, the others tend to fall too, so they protect you less than their number suggests.":
    "Son {0} de lo que tienes. En un mal día para una, las otras suelen caer también, así que te protegen menos de lo que parece por su cantidad.",
  "Your worst day would have been {0}: down {1}": "Tu peor día habría sido el {0}: {1} menos",
  "That is the largest fall in a day over the last {0} days, had you had the same coins as now. With what you have today it would be {1}.":
    "Es la mayor caída en un día de los últimos {0} días, si hubieras tenido las mismas monedas que ahora. Con lo que tienes hoy serían {1}.",
  "{0} is in coins outside the thousand largest":
    "{0} está en monedas fuera de las mil más grandes",
  "{0}. Coins this small can lose nearly everything in days, and may be hard to sell at the price you see.":
    "{0}. Monedas tan pequeñas pueden perder casi todo en días, y puede ser difícil venderlas al precio que ves.",
  "Far from the mix you want: {0}": "Lejos del reparto que quieres: {0}",
  "You wrote down a share for each coin, and these are five points or more away.":
    "Anotaste una parte para cada moneda, y estas están a cinco puntos o más.",
  "{0} is in stablecoins": "{0} está en stablecoins",
  "Nothing is in stablecoins": "Nada está en stablecoins",
  "That part hardly moves when the market does, so everything together falls and rises less.":
    "Esa parte casi no se mueve cuando lo hace el mercado, así que el total baja y sube menos.",
  "So everything moves with the market, up as well as down.":
    "Así que todo se mueve con el mercado, tanto al subir como al bajar.",
  "Worth a look": "Vale la pena mirarlo",
  "Nothing stands out.": "Nada llama la atención.",
  "One thing is worth a look.": "Hay una cosa que vale la pena mirar.",
  "{0} things are worth a look.": "Hay {0} cosas que vale la pena mirar.",
  "How this is worked out": "Cómo se calcula",
  "Which coins move together, and the worst day, come from one price a day over the last {0} days. The next {0} can be different.":
    "Qué monedas se mueven juntas y el peor día salen de un precio por día de los últimos {0} días. Los próximos {0} pueden ser distintos.",
  '"Worth a look" starts at {0} in one coin or in coins that move together, a fall of {1} in a day, or {2} in small coins.':
    '"Vale la pena mirarlo" empieza con {0} en una moneda o en monedas que se mueven juntas, una caída de {1} en un día, o {2} en monedas pequeñas.',
  "These are observations, not advice. What suits you depends on you.":
    "Son observaciones, no consejos. Lo que te conviene depende de ti.",
  "Check a crypto address before you send": "Revisa una dirección de cripto antes de enviar",
  "Paste a Bitcoin, Ethereum, Solana or other crypto address to see which network it belongs to, whether it was mistyped, and whether it is the one you were given. It never leaves your browser.":
    "Pega una dirección de Bitcoin, Ethereum, Solana u otra red para ver a qué red pertenece, si está mal escrita y si es la que te dieron. Nunca sale de tu navegador.",
  "Check an address before you send": "Revisa una dirección antes de enviar",
  "See which network it belongs to and whether something is wrong with it":
    "Mira a qué red pertenece y si algo está mal",
  "This address is for Bitcoin's test network": "Esta dirección es de la red de prueba de Bitcoin",
  "Coins there have no value. Real bitcoins can't arrive at it.":
    "Las monedas de ahí no valen nada. A ella no pueden llegar bitcoins reales.",
  "An address on Ethereum and networks like it": "Una dirección de Ethereum y redes parecidas",
  "It is the same on {0}. Coins arrive on the network you send them on, so ask which one the other side wants. Exchanges often take only some.":
    "Es la misma en {0}. Las monedas llegan por la red en la que las envías, así que pregunta cuál quiere la otra parte. Las plataformas suelen aceptar solo algunas.",
  "An address on {0}": "Una dirección de {0}",
  "Only send coins to it on the {0} network. Anything else is lost.":
    "Envíale monedas solo por la red de {0}. Cualquier otra cosa se pierde.",
  "It wasn't mistyped": "No está mal escrita",
  "Such an address has a check built in, and that is right.":
    "Una dirección así lleva una comprobación incorporada, y es correcta.",
  "Don't use it: a letter is wrong or missing": "No la uses: una letra está mal o falta",
  "The check built into it doesn't fit. Copy the address again from where you got it.":
    "La comprobación que lleva no coincide. Copia otra vez la dirección de donde la obtuviste.",
  "A typing mistake can't be seen here": "Aquí no se puede ver un error de escritura",
  "Addresses on Solana have no check built in, so compare the whole address.":
    "Las direcciones de Solana no llevan comprobación, así que compara la dirección entera.",
  "Its letters are all small or all large. With both, a check is built in. Compare the whole address.":
    "Sus letras son todas minúsculas o todas mayúsculas. Con ambas lleva una comprobación. Compara la dirección entera.",
  "your wallet": "tu billetera",
  "Nobody has the key to this address": "Nadie tiene la llave de esta dirección",
  "Whatever is sent there is gone for good.": "Lo que se envía ahí se pierde para siempre.",
  "This is the contract of {0}, not a wallet": "Este es el contrato de {0}, no una billetera",
  "Coins sent to a contract are usually lost. Ask for the address of the wallet.":
    "Las monedas enviadas a un contrato casi siempre se pierden. Pide la dirección de la billetera.",
  "It is in your list of wallets: {0}": "Está en tu lista de billeteras: {0}",
  "Every letter is the same.": "Todas las letras son iguales.",
  "{0} made this address public": "{0} hizo pública esta dirección",
  "It looks like {0}, but it is another address": "Se parece a {0}, pero es otra dirección",
  "It begins and ends the same and differs in the middle. Scammers make such addresses and hope that people only look at the ends.":
    "Empieza y termina igual, pero cambia en el medio. Los estafadores crean direcciones así y esperan que la gente solo mire los extremos.",
  Different: "Distinto",
  "That looks like a private key or a recovery phrase":
    "Eso parece una llave privada o una frase de recuperación",
  "Whoever has it can take your coins. Never paste it anywhere, not even here. We took it out of the field, and it wasn't sent to anyone.":
    "Quien la tenga puede llevarse tus monedas. No la pegues en ningún lugar, ni siquiera aquí. La quitamos del campo y no se envió a nadie.",
  "{0} is a name, not an address": "{0} es un nombre, no una dirección",
  "Your wallet looks up the address behind it. Copy that one from your wallet and check it here.":
    "Tu billetera busca la dirección que hay detrás. Cópiala de tu billetera y revísala aquí.",
  "Don't use it: the length is wrong": "No la uses: el largo no es correcto",
  "An address on Ethereum has {0} letters and digits, and this one has {1}.":
    "Una dirección de Ethereum tiene {0} letras y números, y esta tiene {1}.",
  "Folioheron doesn't know this kind of address": "Folioheron no conoce este tipo de dirección",
  "Something may be missing, or it belongs to a network that isn't known here. Copy it again to be sure.":
    "Puede que falte algo, o que sea de una red que aquí no se conoce. Cópiala otra vez para estar seguro.",
  "Both are the same, letter by letter": "Las dos son iguales, letra por letra",
  "Don't send: these are two different addresses": "No envíes: son dos direcciones distintas",
  "They differ from letter {0} on.": "Son distintas a partir de la letra {0}.",
  Address: "Dirección",
  "Paste the address here": "Pega la dirección aquí",
  "Compare with another (optional)": "Comparar con otra (opcional)",
  "Such as the one your wallet shows now": "Por ejemplo, la que muestra ahora tu billetera",
  "Everything is checked in your browser. The address isn't sent to Folioheron.":
    "Todo se revisa en tu navegador. La dirección no se envía a Folioheron.",
  "The two next to each other": "Las dos, una junto a otra",
  "Compare the whole address, not only how it begins and ends.":
    "Compara la dirección entera, no solo cómo empieza y termina.",
  "Ask the receiver for the address. Don't copy it from your past transactions, where scammers place lookalikes.":
    "Pide la dirección a quien va a recibir. No la copies de tus transacciones pasadas, donde los estafadores dejan imitaciones.",
  "After pasting, look again. Some harmful programs swap an address while it is being copied.":
    "Después de pegar, mira otra vez. Algunos programas dañinos cambian la dirección al copiarla.",
  "Send a small amount first, and the rest once it has arrived.":
    "Envía primero una cantidad pequeña, y el resto cuando haya llegado.",
  "Nobody can bring back what was sent. This page can't tell whether the person behind an address is honest.":
    "Nadie puede recuperar lo que se envió. Esta página no puede saber si la persona detrás de una dirección es honesta.",
  "How to spot a crypto scam": "Cómo reconocer una estafa cripto",
  "How bumpy is a coin?": "¿Qué tan inestable es una moneda?",
  "How bumpy is it?": "¿Qué tan inestable es?",
  "How bumpy is {0}?": "¿Qué tan inestable es {0}?",
  "See the best and worst day of any of 1,000 coins in the last year, its deepest fall, and how much it moves on a usual day next to Bitcoin.":
    "Mira el mejor y el peor día de cualquiera de 1,000 monedas en el último año, su mayor caída y cuánto se mueve en un día normal junto a Bitcoin.",
  "The best and worst day of {0} in the last year, its deepest fall, and how much it moves on a usual day next to Bitcoin.":
    "El mejor y el peor día de {0} en el último año, su mayor caída y cuánto se mueve en un día normal junto a Bitcoin.",
  "On a usual day {0} moves {1}, up or down.":
    "En un día normal, {0} se mueve {1}, hacia arriba o hacia abajo.",
  "That is about as much as Bitcoin.": "Es más o menos lo mismo que Bitcoin.",
  "That is {0} times as much as Bitcoin.": "Es {0} veces lo que se mueve Bitcoin.",
  "That is less than Bitcoin, which moves {0}.": "Es menos que Bitcoin, que se mueve {0}.",
  "Too few prices of {0} are known to say how bumpy it is.":
    "Se conocen muy pocos precios de {0} para decir qué tan inestable es.",
  "Usual day": "Día normal",
  "Best day": "Mejor día",
  "Worst day": "Peor día",
  "Deepest fall": "Mayor caída",
  "Days that moved more than {0}": "Días con más de {0} de movimiento",
  "The last year, from day to day": "El último año, de un día a otro",
  "{0} would have become {1} on the worst day.": "{0} se habrían vuelto {1} en el peor día.",
  "Bought at the top, before the deepest fall, it would have gone down to {0}.":
    "Comprando en lo más alto, antes de la mayor caída, habrían bajado a {0}.",
  "This goes by one price a day in dollars, around noon universal time. Within a day a price can swing further.":
    "Se basa en un precio por día en dólares, cerca del mediodía en hora universal. Dentro de un día el precio puede moverse más.",
  "A bumpy coin can fall as fast as it rises. Only put in what you could do without for years.":
    "Una moneda inestable puede caer tan rápido como sube. Pon solo lo que no vas a necesitar en años.",
  "A calm year doesn't promise another one.": "Un año tranquilo no promete otro igual.",
  "From {0} to {1}": "Del {0} al {1}",
  "Is the crypto market fearful or greedy?": "¿El mercado cripto tiene miedo o codicia?",
  "Is the market fearful or greedy?": "¿El mercado tiene miedo o codicia?",
  "One number from 0 to 100 for the mood of the crypto market today, with the four things it is made of explained in plain words, and how it was over the last year.":
    "Un número del 0 al 100 para el ánimo del mercado cripto hoy, con las cuatro cosas que lo forman explicadas en palabras sencillas, y cómo fue en el último año.",
  "Market mood": "Ánimo del mercado",
  Mood: "Ánimo",
  "Whether the market looks fearful or greedy, going by prices":
    "Si el mercado parece tener miedo o codicia, según los precios",
  "{0} of 100": "{0} de 100",
  "Worked out {0}": "Calculado {0}",
  "What it is made of": "De qué está hecho",
  "Four things count a quarter each, from 0 for fear to 100 for greed.":
    "Cuatro cosas cuentan un cuarto cada una, de 0 para miedo a 100 para codicia.",
  "Bitcoin against its own average": "Bitcoin frente a su propio promedio",
  "It costs {0} more than its average of the last 90 days.":
    "Cuesta {0} más que su promedio de los últimos 90 días.",
  "It costs {0} less than its average of the last 90 days.":
    "Cuesta {0} menos que su promedio de los últimos 90 días.",
  "How many large coins are rising": "Cuántas monedas grandes suben",
  "{0} of the {1} largest cost more than a month ago.":
    "{0} de las {1} más grandes cuestan más que hace un mes.",
  "How calm it is": "Qué tan tranquilo está",
  "Bitcoin moved more in the last month than on usual days of the year.":
    "Bitcoin se movió más en el último mes que en los días normales del año.",
  "Bitcoin moved less in the last month than on usual days of the year.":
    "Bitcoin se movió menos en el último mes que en los días normales del año.",
  "How far Bitcoin is from its high": "Qué tan lejos está Bitcoin de su máximo",
  "It is at its highest price in a year.": "Está en su precio más alto en un año.",
  "It is {0} below its highest price in a year.":
    "Está {0} por debajo de su precio más alto en un año.",
  "A week ago": "Hace una semana",
  "A month ago": "Hace un mes",
  "Half a year ago": "Hace medio año",
  "Over the last year it was between {0} and {1}.": "En el último año estuvo entre {0} y {1}.",
  "It says how prices behaved, and not what happens next. It is no sign to buy or sell.":
    "Dice cómo se portaron los precios, no lo que viene después. No es una señal para comprar ni vender.",
  "Stablecoins and copies of other coins are left out. The line goes by the coins that are large today.":
    "No cuentan las stablecoins ni las copias de otras monedas. La línea usa las monedas que son grandes hoy.",
  "Others have such a number too, and make it from other things. So theirs can differ.":
    "Otros también tienen un número así y lo forman con otras cosas. Por eso el suyo puede ser distinto.",
  "CoinGecko's, which Market Watch shows as fear and greed, is at {0} now.":
    "El de CoinGecko, que la página del mercado muestra como miedo y codicia, está ahora en {0}.",
  "When is the next Bitcoin halving?": "¿Cuándo es el próximo halving de Bitcoin?",
  "A countdown to the day when half as many new bitcoins are made, why that matters, and what the price did after each of the earlier halvings.":
    "Una cuenta regresiva hasta el día en que se crea la mitad de bitcoins nuevos, por qué importa y qué hizo el precio después de cada halving anterior.",
  "From then on, half as many new bitcoins are made":
    "Desde ese día se crea la mitad de bitcoins nuevos",
  "New bitcoins in each block now": "Bitcoins nuevos en cada bloque hoy",
  "After it": "Después",
  "Blocks to go": "Bloques que faltan",
  "Bitcoins that exist already": "Bitcoins que ya existen",
  "{0} of all there will ever be": "{0} de todos los que habrá",
  "Any hour now": "En cualquier momento",
  "In about 1 day": "En 1 día, más o menos",
  "In about {0} days": "En unos {0} días",
  "Around {0}": "Hacia {0}",
  "{0} of the way from the last halving": "{0} del camino desde el último halving",
  "It comes with block {0}, and the newest is {1}. Since the last halving a block took {2} minutes on average, so the day can still move.":
    "Llega con el bloque {0}, y el más nuevo es el {1}. Desde el último halving cada bloque tardó {2} minutos en promedio, así que el día aún puede cambiar.",
  "What the price did after earlier ones": "Qué hizo el precio después de los anteriores",
  Halving: "Halving",
  "Price that day": "Precio ese día",
  "A year later": "Un año después",
  "Two years later": "Dos años después",
  "Down to {0} a block": "Bajó a {0} por bloque",
  "Prices around noon, universal time. The first halving was before prices were kept here.":
    "Precios de alrededor del mediodía, hora universal. Del primer halving no tenemos el precio.",
  "Computers around the world add a block of transactions about every ten minutes. Whoever finds it gets new bitcoins.":
    "Computadoras de todo el mundo agregan un bloque de transacciones cada diez minutos, más o menos. Quien lo encuentra recibe bitcoins nuevos.",
  "Every 210,000 blocks, which is about four years, that reward is cut in half. There will never be more than 21 million bitcoins.":
    "Cada 210,000 bloques, unos cuatro años, esa recompensa se reduce a la mitad. Nunca habrá más de 21 millones de bitcoins.",
  "The bitcoins you have aren't cut in half. Only fewer new ones are added.":
    "Los bitcoins que tienes no se reducen a la mitad. Solo se agregan menos nuevos.",
  "Four times are too few to learn a rule from. Everyone knows the date, so the price may already count on it.":
    "Cuatro veces son muy pocas para sacar una regla. Todos conocen la fecha, así que el precio quizá ya la tenga en cuenta.",
  "Bitcoin's network can't be read just now. Try again in a minute.":
    "No se puede leer la red de Bitcoin en este momento. Inténtalo de nuevo en un minuto.",
  "What is Bitcoin?": "¿Qué es Bitcoin?",
  "Cheap to send": "Barato de enviar",
  "When the network fee on Bitcoin or Ethereum falls to an amount":
    "Cuando la comisión de red de Bitcoin o Ethereum baja a una cantidad",
  "Sending on {0} costs {1} or less": "Enviar en {0} cuesta {1} o menos",
  "Sending on {0} is cheap now": "Enviar en {0} está barato ahora",
  "A plain transaction on {0} costs about {1}. Your alert was set for {2} or less.":
    "Una transacción sencilla en {0} cuesta unos {1}. Tu alerta era para {2} o menos.",
  "A plain transaction costs about {0} now.": "Una transacción sencilla cuesta unos {0} ahora.",
  "Sending a stablecoin on Ethereum costs about three times as much, and using an app more. You hear about it twice a day at most.":
    "Enviar una stablecoin en Ethereum cuesta unas tres veces más, y usar una aplicación, todavía más. Te avisamos dos veces al día como máximo.",
  "Fee in {0}": "Comisión en {0}",
  "Fired, ready again once sending costs more": "Activada, lista de nuevo cuando enviar cueste más",
  "Get an alert when sending gets cheap": "Recibe una alerta cuando enviar sea barato",
  "Pick a network": "Elige una red",
  "Enter an amount": "Escribe una cantidad",
  "A sheet for your family": "Una hoja para tu familia",
  "What you have and where, on paper, for whoever may need it one day":
    "Lo que tienes y dónde, en papel, para quien lo necesite algún día",
  "And {0} more worth next to nothing": "Y {0} más que no valen casi nada",
  "And 1 more worth next to nothing": "Y 1 más que no vale casi nada",
  "Anything else": "Algo más",
  "As of {0}": "Al {0}",
  "Before you sell, ask someone you trust and know in person, and find out about taxes.":
    "Antes de vender, pregunta a alguien de confianza que conozcas en persona e infórmate sobre los impuestos.",
  "Ethereum and networks like it": "Ethereum y redes similares",
  "How to get to {0}": "Cómo llegar a {0}",
  "How to get to it": "Cómo llegar a esto",
  "Keep it like a will. It shows what you have. Leave a field empty for lines to write on by hand.":
    "Guárdala como un testamento: muestra lo que tienes. Deja un campo vacío para tener líneas donde escribir a mano.",
  "My crypto, and where it is": "Mis criptomonedas y dónde están",
  Print: "Imprimir",
  "Public address on {0}": "Dirección pública en {0}",
  "Read this first": "Lee esto primero",
  "Show how much there is": "Mostrar cuánto hay",
  "Someone you trust who knows about this, and how to reach them":
    "Alguien de confianza que sepa de esto y cómo contactarle",
  "That looks like a private key or a recovery phrase, so it was removed. Only write where it is kept.":
    "Eso parece una clave privada o una frase de recuperación, así que se borró. Escribe solo dónde se guarda.",
  "The account is on Coinbase, under my usual email":
    "La cuenta está en Coinbase, con mi correo de siempre",
  "The device is in the desk, and the envelope with the phrase in the safe":
    "El aparato está en el escritorio y el sobre con la frase, en la caja fuerte",
  "There is no hurry. The coins stay where they are, though their value goes up and down.":
    "No hay prisa. Las monedas se quedan donde están, aunque su valor sube y baja.",
  "There is nothing to write down yet. Add a wallet or a coin first.":
    "Todavía no hay nada que anotar. Agrega primero una billetera o una moneda.",
  "The sheet": "La hoja",
  "This sheet can't move any coins. For a wallet you need its device, or its recovery phrase. For an exchange, write to it through its own website. Most have a way for families.":
    "Esta hoja no puede mover monedas. Para una billetera necesitas su aparato o su frase de recuperación. Para una plataforma, escríbele desde su propio sitio web. La mayoría tiene un proceso para familias.",
  "Together {0}": "En total {0}",
  "What only you know": "Lo que solo tú sabes",
  "What you would like to happen with it": "Qué te gustaría que se hiciera con ello",
  "Who can help": "Quién puede ayudar",
  "Whoever has a wallet's recovery phrase can take everything in it. Never type it on a website, photograph it or tell it to anyone who calls or writes, whoever they say they are.":
    "Quien tenga la frase de recuperación de una billetera puede llevarse todo. Nunca la escribas en un sitio web, no le tomes fotos ni se la digas a nadie que llame o escriba, diga ser quien diga ser.",
  "Write where things are kept, never the recovery phrase, a private key or a password. What you type stays on this page: it isn't saved or sent, and is gone when you leave.":
    "Escribe dónde se guardan las cosas, nunca la frase de recuperación, una clave privada o una contraseña. Lo que escribes se queda en esta página: no se guarda ni se envía, y desaparece cuando sales.",
  "Written down by hand, for example an exchange": "Anotado a mano, por ejemplo una plataforma",
  "Wallet on {0}": "Billetera en {0}",
  "Staking calculator": "Calculadora de staking",
  "See what staking Ethereum, Solana and other coins could earn in a year, at the rates of today, and what is left of it when the price falls.":
    "Mira cuánto podría darte en un año el staking de Ethereum, Solana y otras monedas, con las tasas de hoy, y qué queda si el precio baja.",
  "A month, on average": "Al mes, en promedio",
  "Together after a year": "En total después de un año",
  "A price drop that eats it all": "Bajada del precio que se lo come todo",
  "About {0} in a year": "Unos {0} en un año",
  "If the price and the rate stay as they are. You are paid in the coin, not in money.":
    "Si el precio y la tasa siguen como están. Te pagan en la moneda, no en dinero.",
  "Large networks pay a few percent a year. A site that promises much more is often a scam.":
    "Las redes grandes pagan un pequeño porcentaje al año. Un sitio que promete mucho más suele ser una estafa.",
  "If the price changes in that year": "Si el precio cambia en ese año",
  "The price": "El precio",
  "You would have": "Tendrías",
  "Stays the same": "Sigue igual",
  "What staking earns now": "Lo que da el staking ahora",
  "In a year, going by the last 30 days, after what these services keep. Where there are several, it is the one in the middle.":
    "En un año, según los últimos 30 días y después de lo que se quedan estos servicios. Donde hay varios, es el del medio.",
  "Rates by DefiLlama, read on {0}. This is no advice to use any of these services.":
    "Tasas de DefiLlama, leídas el {0}. Esto no es una recomendación de usar ninguno de estos servicios.",
  "See what a coin could earn in a year, and what a price drop does to that":
    "Mira cuánto podría darte una moneda en un año y qué le hace una bajada del precio",
  "What you stake": "Lo que pones en staking",
  "Another coin": "Otra moneda",
  "It earns, in % a year": "Da, en % al año",
  "You stake, in {0}": "Pones en staking, en {0}",
  "Type an amount, and what the coin earns in a year, such as 3.":
    "Escribe una cantidad y lo que da la moneda en un año, por ejemplo 3.",
  "Before you stake": "Antes de hacer staking",
  "You often can't get staked coins back at once. It can take days or weeks, and the price can fall while you wait.":
    "Muchas veces no puedes recuperar enseguida las monedas en staking. Puede tardar días o semanas, y el precio puede bajar mientras esperas.",
  "Whoever stakes for you can fail or be hacked, and rewards may be taxed. No honest service asks for your recovery phrase.":
    "Quien hace staking por ti puede quebrar o ser hackeado, y las recompensas pueden pagar impuestos. Ningún servicio honesto te pide tu frase de recuperación.",
  "Today's staking rates can't be read just now. You can type one yourself.":
    "Ahora mismo no se pueden leer las tasas de staking de hoy. Puedes escribir una tú.",
  "Bitcoin month by month": "Bitcoin mes a mes",
  "How much Bitcoin's price rose or fell in each month since 2013, year by year, and how often each month of the calendar ended higher.":
    "Cuánto subió o bajó el precio de Bitcoin cada mes desde 2013, año por año, y cuántas veces cada mes del calendario terminó más alto.",
  "{0} of {1} years": "{0} de {1} años",
  "Are some months better than others?": "¿Hay meses mejores que otros?",
  "Best month": "Mejor mes",
  "Worst month": "Peor mes",
  "Bitcoin ended higher in {0} of {1} months.": "Bitcoin terminó más alto en {0} de {1} meses.",
  "Ended higher": "Terminó más alto",
  "From the first day of a month to the first day of the next, around noon in London. Prices from DefiLlama, and today's from CoinGecko. What happened before says little about what comes next.":
    "Del primer día de un mes al primer día del siguiente, hacia el mediodía de Londres. Precios de DefiLlama, y el de hoy de CoinGecko. Lo que pasó antes dice poco de lo que vendrá.",
  "How much the price rose or fell in each month since 2013":
    "Cuánto subió o bajó el precio cada mes desde 2013",
  "How often each month ended higher, and the change in the middle: as many years were better as were worse. With so few years, chance plays a large part.":
    "Cuántas veces cada mes terminó más alto, y el cambio del medio: hubo tantos años mejores como peores. Con tan pocos años, el azar influye mucho.",
  "In short": "En resumen",
  "In the middle": "En el medio",
  "so far": "hasta ahora",
  "These months together": "Estos meses juntos",
  "The whole year": "Todo el año",
  "Which coins have many more to come?": "¿De qué monedas faltan muchas por salir?",
  "The 100 largest coins with how many of each are out already and how many are still to come, which can weigh on the price.":
    "Las 100 monedas más grandes, con cuántas de cada una ya están en circulación y cuántas faltan por salir, algo que puede pesar en el precio.",
  "{0} of these {1} coins have more than a quarter still to come.":
    "En {0} de estas {1} monedas falta por salir más de una cuarta parte.",
  "Coins to come often belong to the team and early investors, who paid far less than today's price.":
    "Las monedas que faltan suelen ser del equipo y de los primeros inversores, que pagaron mucho menos que el precio de hoy.",
  "Most still to come first": "Primero las que más tienen por salir",
  "Fewest still to come first": "Primero las que menos tienen por salir",
  "It matters how fast they come. Bitcoin's last coins take more than a hundred years, while others release most of theirs in a few.":
    "Importa lo rápido que salgan. Los últimos bitcoins tardarán más de cien años, mientras que otras monedas sacan la mayoría en unos pocos.",
  "New coins are often sold by whoever gets them. If no more people want to buy, that pushes the price down.":
    "Quien recibe monedas nuevas muchas veces las vende. Si no hay más gente que quiera comprar, eso empuja el precio hacia abajo.",
  "no fixed limit": "sin límite fijo",
  "Projects report these numbers themselves.": "Los propios proyectos dan estas cifras.",
  "Stablecoins are left out, as they are made and destroyed all the time.":
    "No están las stablecoins, porque se crean y se destruyen todo el tiempo.",
  "Still to come": "Por salir",
  "The largest coins, and how many of each aren't out yet":
    "Las monedas más grandes y cuántas de cada una aún no han salido",
  "The numbers aren't here yet. Try again in a few minutes.":
    "Las cifras aún no están aquí. Inténtalo de nuevo en unos minutos.",
  "Without a fixed limit, only coins that exist but can't be sold yet are counted. New ones can be added to those forever.":
    "Sin un límite fijo, solo se cuentan las monedas que existen pero aún no se pueden vender. Siempre se pueden añadir más.",
  "Worth at today's price": "Valor al precio de hoy",
  "locked for now": "bloqueadas por ahora",
  "not made yet": "aún no creadas",
  "Locked coins exist already, and are released bit by bit. Those not made yet are the most that could still come, and some never will: BNB, for one, destroys coins for good.":
    "Las monedas bloqueadas ya existen y salen poco a poco. Las que aún no se han creado son el máximo que podría salir, y algunas nunca lo harán: BNB, por ejemplo, destruye monedas para siempre.",
  "All tools": "Todas las herramientas",
  "Free crypto calculators and tools": "Calculadoras y herramientas cripto gratis",
  "Every calculator and list in one place: profit, staking, converter, network fees, stablecoins, the Bitcoin halving and more. Free, and most work without an account.":
    "Todas las calculadoras y listas en un solo lugar: ganancias, staking, conversor, comisiones de red, stablecoins, el halving de Bitcoin y más. Gratis, y la mayoría funciona sin cuenta.",
  "Every calculator and list in one place. Most work without an account.":
    "Todas las calculadoras y listas en un solo lugar. La mayoría funciona sin cuenta.",
  "{0} tools": "{0} herramientas",
  "1 tool": "1 herramienta",
  "Find a tool": "Buscar una herramienta",
  "Nothing fits that. Try one word, such as fees.":
    "Nada coincide con eso. Prueba una sola palabra, como comisiones.",
  "These ask you to sign in, or to look around in the demo.":
    "Estas te piden iniciar sesión o entrar en la demo.",
  "Try fees, tax or staking": "Prueba comisiones, impuestos o staking",
  "Work something out": "Calcula algo",
  "See how the market is doing": "Mira cómo va el mercado",
  "Look into a coin or an address": "Examina una moneda o una dirección",
  "Learn and share": "Aprende y comparte",
  "For your own coins": "Para tus propias monedas",
  "What you gain or lose when you sell, with the fees.":
    "Lo que ganas o pierdes al vender, con las comisiones.",
  "What a coin is worth in dollars, euros or another currency.":
    "Cuánto vale una moneda en dólares, euros u otra divisa.",
  "What a coin could earn in a year, like interest.":
    "Lo que una moneda podría darte en un año, como intereses.",
  "What a purchase on a day in the past would be worth now.":
    "Lo que valdría ahora una compra hecha un día del pasado.",
  "The same small amount, week after week or month after month.":
    "La misma cantidad pequeña, semana tras semana o mes tras mes.",
  "The price a coin would have with the market cap of another.":
    "El precio que tendría una moneda con la capitalización de otra.",
  "The thousand largest coins with their prices.": "Las mil monedas más grandes con sus precios.",
  "The biggest winners and losers of the last 24 hours.":
    "Las que más subieron y bajaron en las últimas 24 horas.",
  "The mood from 0 to 100, and how it was over the last year.":
    "El ánimo de 0 a 100 y cómo fue durante el último año.",
  "Network fees, also called gas, on Bitcoin, Ethereum, Solana and more.":
    "Comisiones de red, también llamadas gas, en Bitcoin, Ethereum, Solana y más.",
  "Whether USDT, USDC and others are where they should be.":
    "Si USDT, USDC y otras están donde deben.",
  "The highest price each large coin ever had.": "El precio más alto que tuvo cada moneda grande.",
  "How many of each large coin aren't out yet.": "Cuántas de cada moneda grande aún no han salido.",
  "A countdown, and what the price did after earlier ones.":
    "Una cuenta atrás y lo que hizo el precio después de los anteriores.",
  "What well-known people and companies hold.": "Lo que tienen personas y empresas conocidas.",
  "The latest large amounts those wallets sent or received.":
    "Las últimas cantidades grandes que enviaron o recibieron esas billeteras.",
  "Typing mistakes, the wrong network, and signs of a scam.":
    "Errores al escribir, la red equivocada y señales de estafa.",
  "Price, size and change next to each other, with a chart.":
    "Precio, tamaño y cambio lado a lado, con un gráfico.",
  "How much its price jumps around, which says how risky it is.":
    "Cuánto salta su precio, lo que dice cuánto riesgo tiene.",
  "A small box with a live price, free to use.":
    "Un cuadro pequeño con el precio al momento, gratis.",
  "Whether you'd have done better just holding Bitcoin.":
    "Si te habría ido mejor teniendo solo Bitcoin.",
  "Your gain or loss on each coin, and the tax on it.":
    "Tu ganancia o pérdida en cada moneda y sus impuestos.",
  "Coins you could sell at a loss to pay less tax.":
    "Monedas que podrías vender con pérdida para pagar menos impuestos.",
  "Your sales of a year, ready for your tax return.":
    "Tus ventas de un año, listas para tu declaración de impuestos.",
  "Everything you bought and sold, in one list.":
    "Todo lo que compraste y vendiste, en una sola lista.",
  "How much of each coin you want, and what to buy or sell for that.":
    "Cuánto quieres de cada moneda y qué comprar o vender para lograrlo.",
  "A plan with reminders for your next purchase.":
    "Un plan con recordatorios para tu próxima compra.",
  "How your year went, with its best and worst moments.":
    "Cómo fue tu año, con sus mejores y peores momentos.",
  "What sending and swapping cost you.": "Lo que te costó enviar e intercambiar.",
  "A page to print that says which coins you have and where.":
    "Una página para imprimir que dice qué monedas tienes y dónde.",
  "Why you bought a coin, and when to look at it again.":
    "Por qué compraste una moneda y cuándo volver a mirarla.",
  "The pictures and collectibles in your wallets.":
    "Las imágenes y los coleccionables de tus billeteras.",
  "A message when a price, a fee or your total gets where you want it.":
    "Un mensaje cuando un precio, una comisión o tu total llega a donde quieres.",
  "What if a crash came?": "¿Y si llegara un desplome?",
  "What the crashes of the past would do to the coins you have now.":
    "Lo que los desplomes del pasado harían con las monedas que tienes ahora.",
  "{0} months": "{0} meses",
  "{0} of what you have had no price yet back then. It is counted as if it fell like Ethereum, though newer and smaller coins often fall further.":
    "El {0} de lo que tienes aún no tenía precio entonces. Se cuenta como si hubiera caído igual que Ethereum, aunque las monedas más nuevas y pequeñas suelen caer más.",
  "{0} to {1}.": "Del {0} al {1}.",
  "Bitcoin slid for over a year after its record.":
    "Bitcoin bajó durante más de un año después de su récord.",
  "Bitcoin took to get back": "Bitcoin tardó en recuperarse",
  "Counted like Ethereum": "Contada como Ethereum",
  "Each coin gets the change its own price had between Bitcoin's highest and lowest day of that crash.":
    "A cada moneda se le aplica el cambio que tuvo su propio precio entre el día más alto y el más bajo de Bitcoin en ese desplome.",
  "No crash is like the last one. This shows what has happened before, not what will happen. Only put in what you can afford to lose.":
    "Ningún desplome es igual al anterior. Esto muestra lo que ya pasó, no lo que pasará. Pon solo lo que puedas permitirte perder.",
  "Not back yet": "Aún no se ha recuperado",
  "Rates rose, and Terra, Celsius and the exchange FTX collapsed one after another.":
    "Subieron los tipos de interés, y Terra, Celsius y la plataforma FTX se hundieron una tras otra.",
  "The crash of 2018": "El desplome de 2018",
  "The crash of 2022": "El desplome de 2022",
  "The fall since October 2025": "La caída desde octubre de 2025",
  "The first big craze ended, and most small coins never came back.":
    "Terminó la primera gran fiebre, y la mayoría de las monedas pequeñas nunca se recuperó.",
  "The pandemic hit every market at once, within weeks.":
    "La pandemia golpeó a todos los mercados a la vez, en pocas semanas.",
  "The shock of March 2020": "El golpe de marzo de 2020",
  "To get back, it has to rise": "Para recuperarse, tiene que subir",
  "You have {0} now.": "Ahora tienes {0}.",
  "You would have left": "Te quedaría",
  "Did I buy at a good time?": "¿Compré en un buen momento?",
  "{0} each": "{0} cada una",
  "{0} for {1}": "{0} por {1}",
  "Each purchase next to the lowest and highest price of that year.":
    "Cada compra junto al precio más bajo y más alto de ese año.",
  "Highest in {0}: {1}": "Más alto en {0}: {1}",
  "Highest this year so far {0}": "Más alto este año hasta ahora: {0}",
  "Left out, as their past prices aren't known: {0}":
    "No incluidas, porque no se conocen sus precios pasados: {0}",
  "Lowest {0}": "Más bajo: {0}",
  "Near the highest": "Cerca del más alto",
  "Near the lowest": "Cerca del más bajo",
  "Nobody can know the lowest day beforehand. Buying a small amount regularly takes the guessing out of it.":
    "Nadie puede saber de antemano cuál será el día más bajo. Comprar un poco con regularidad evita tener que adivinar.",
  "On a scale from 0, the lowest price of the year, to 100, the highest, you are at {0}. Larger purchases count for more.":
    "En una escala de 0, el precio más bajo del año, a 100, el más alto, estás en {0}. Las compras más grandes cuentan más.",
  "Show all {0}": "Mostrar las {0}",
  "The lowest and highest go by one price a day. Rewards, gifts and stablecoins aren't in this.":
    "El más bajo y el más alto se toman de un precio por día. Las recompensas, los regalos y las stablecoins no se cuentan.",
  "There are no past prices for the coins you bought, so nothing can be said yet.":
    "No hay precios pasados de las monedas que compraste, así que aún no se puede decir nada.",
  "There is nothing to compare yet. Write down what you bought, other than stablecoins.":
    "Aún no hay nada que comparar. Anota lo que compraste, aparte de stablecoins.",
  "You bought at about the middle": "Compraste más o menos en el medio",
  "You mostly bought when prices were high": "Compraste sobre todo con precios altos",
  "You mostly bought when prices were low": "Compraste sobre todo con precios bajos",
  "Your purchases": "Tus compras",
  "Borrowing money against your coins? Work out at which price the lender would sell them, and how far the price can fall before that.":
    "¿Pides dinero prestado con tus monedas como garantía? Calcula a qué precio las vendería el prestamista y cuánto puede bajar el precio antes de eso.",
  "Crypto loan calculator": "Calculadora de préstamos con cripto",
  "{0} of what they are worth": "{0} de lo que valen",
  "A lender that goes bankrupt may not give your coins back. That happened with Celsius and BlockFi in 2022.":
    "Un prestamista que quiebra puede no devolverte tus monedas. Pasó con Celsius y BlockFi en 2022.",
  "Coins you put up": "Monedas que dejas en garantía",
  "Each lender has its own level, often lower for small coins. It is called the liquidation threshold or liquidation LTV.":
    "Cada prestamista tiene su propio nivel, a menudo más bajo para monedas pequeñas. Se llama umbral de liquidación o LTV de liquidación.",
  "If the price falls": "Si el precio baja",
  "Interest makes the loan larger every day, so the price at which your coins are sold rises too. Lenders often keep a fee when they sell.":
    "Los intereses hacen crecer el préstamo cada día, así que también sube el precio al que se venden tus monedas. Los prestamistas suelen quedarse una comisión al vender.",
  "Price of one coin": "Precio de una moneda",
  "Price of one coin now": "Precio de una moneda ahora",
  "See at which price a lender would sell the coins you put up for a loan":
    "Mira a qué precio un prestamista vendería las monedas que dejas en garantía",
  "At which price a lender would sell the coins you put up for a loan.":
    "A qué precio un prestamista vendería las monedas que dejas en garantía.",
  "The last one is what Bitcoin lost from November 2021 to November 2022.":
    "La última es lo que perdió Bitcoin de noviembre de 2021 a noviembre de 2022.",
  "The lender sells": "El prestamista vende",
  "The lender sells once it is": "El prestamista vende cuando llega al",
  "The lender sells at, in %": "El prestamista vende al llegar al, en %",
  "Your loan is now": "Tu préstamo es ahora el",
  "The price can fall {0} until then.": "El precio puede bajar un {0} hasta entonces.",
  "This loan is too large for these coins. The lender would sell them right away.":
    "Este préstamo es demasiado grande para estas monedas. El prestamista las vendería enseguida.",
  "To get through a fall of {0}, borrow at most":
    "Para aguantar una caída del {0}, pide como máximo",
  "Type a number in every field. The lender sells at 100% or less.":
    "Escribe un número en cada campo. El prestamista vende al 100 % o menos.",
  "What happens": "Qué pasa",
  "You borrow, in {0}": "Pides prestado, en {0}",
  "You keep them, the loan is {0}": "Las conservas, el préstamo es el {0}",
  "Your coins are sold at {0} each": "Tus monedas se venden a {0} cada una",
  "Your loan": "Tu préstamo",
  "Many more are still to come: {0}": "Aún faltan muchas por salir: {0}",
  "{0} of all {1} is locked for now.": "El {0} de todo {1} está bloqueado por ahora.",
  "{0} of all {1} isn't made yet.": "El {0} de todo {1} aún no se ha creado.",
  "When new coins reach the market faster than people buy them, the price tends to fall.":
    "Cuando llegan monedas nuevas al mercado más rápido de lo que la gente las compra, el precio suele bajar.",
  "Is this a crypto scam?": "¿Es esto una estafa cripto?",
  "Got a message, a call or an offer about crypto that you aren't sure about? Tick what fits, and see right away whether it looks like a scam and what to do now.":
    "¿Te llegó un mensaje, una llamada o una oferta sobre cripto y no estás seguro? Marca lo que coincida y mira enseguida si parece una estafa y qué hacer ahora.",
  "For a message, a call, a website or an offer you aren't sure about":
    "Para un mensaje, una llamada, una web o una oferta que te genera dudas",
  "Tick what fits a message, call or offer, and see whether to stay away.":
    "Marca lo que coincida con un mensaje, llamada u oferta y mira si debes alejarte.",
  "What fits?": "¿Qué coincide?",
  "What you tick stays on this device.": "Lo que marques se queda en este dispositivo.",
  "Start again": "Empezar de nuevo",
  "Stop. This is almost certainly a scam": "Alto. Es casi seguro una estafa",
  "Don't pay, don't answer and don't click on anything. This is why:":
    "No pagues, no respondas y no hagas clic en nada. Este es el motivo:",
  "This looks like a scam": "Esto parece una estafa",
  "Several signs come together here. Don't do anything until you talked with someone you trust.":
    "Aquí se juntan varias señales. No hagas nada hasta hablar con alguien de confianza.",
  "Be careful": "Ten cuidado",
  "This can be innocent, but many scams start this way.":
    "Puede ser inofensivo, pero muchas estafas empiezan así.",
  "Tick everything that fits": "Marca todo lo que coincida",
  "If nothing does, that is a good sign but no proof. If something feels wrong, wait and ask someone you trust.":
    "Si nada coincide, es buena señal, pero no una prueba. Si algo te da mala espina, espera y pregunta a alguien de confianza.",
  "If you already paid or shared something": "Si ya pagaste o compartiste algo",
  "Stop paying, also when they say that one last payment frees your money.":
    "Deja de pagar, aunque digan que un último pago liberará tu dinero.",
  "If someone has your recovery phrase, move what is left to a new wallet with a new phrase right away.":
    "Si alguien tiene tu frase de recuperación, mueve enseguida lo que quede a una billetera nueva con una frase nueva.",
  "Call your bank and your exchange. A payment that hasn't gone through yet can sometimes be stopped.":
    "Llama a tu banco y a tu plataforma. A veces se puede detener un pago que aún no se ha completado.",
  "Keep the messages and addresses, and report it to the police. It happens to careful people too.":
    "Guarda los mensajes y las direcciones, y denúncialo a la policía. También les pasa a personas cuidadosas.",
  "Someone asks for my recovery phrase, my secret key or a code I got":
    "Alguien me pide mi frase de recuperación, mi clave secreta o un código que recibí",
  "Whoever has these can take everything. No company, wallet maker or helper ever needs them.":
    "Quien los tenga puede llevarse todo. Ninguna empresa, fabricante de billeteras ni asistente los necesita nunca.",
  "I have to send coins first, and will get more back":
    "Tengo que enviar monedas primero y me devolverán más",
  "Nobody gives away money like this. What you send is gone, and nothing comes back.":
    "Nadie regala dinero así. Lo que envías se pierde y no vuelve nada.",
  "A profit is promised, or they say I can't lose":
    "Prometen una ganancia o dicen que no puedo perder",
  "Prices go up and down, and nobody can promise a profit. Only scams do.":
    "Los precios suben y bajan, y nadie puede prometer una ganancia. Solo lo hacen las estafas.",
  "I have to pay a fee or a tax before I can take my money out":
    "Tengo que pagar una comisión o un impuesto antes de poder sacar mi dinero",
  "The money on the screen isn't real. After this fee there is always another one.":
    "El dinero de la pantalla no es real. Después de este pago siempre hay otro.",
  "They say my account is in danger, and I must move my coins or let them see my screen":
    "Dicen que mi cuenta está en peligro y que debo mover mis monedas o dejarles ver mi pantalla",
  "A real bank, exchange or police officer never asks for this. Hang up, and call the number on their own website.":
    "Un banco, una plataforma o un policía de verdad nunca pide esto. Cuelga y llama al número que aparece en su propia web.",
  "They offer to get back coins I lost, for a fee":
    "Ofrecen recuperar monedas que perdí a cambio de un pago",
  "This is a second scam, aimed at people who were robbed before. Nobody can undo a crypto payment.":
    "Es una segunda estafa, dirigida a personas a las que ya robaron. Nadie puede deshacer un pago cripto.",
  "I have to pay a fine, a bill or bail with crypto, or at a crypto machine":
    "Tengo que pagar una multa, una factura o una fianza con cripto o en un cajero cripto",
  "No tax office, court, police or power company asks for crypto.":
    "Ninguna oficina de impuestos, tribunal, policía o compañía eléctrica pide cripto.",
  "It comes from someone I only know online": "Viene de alguien que solo conozco por internet",
  "Many scammers chat kindly for weeks or months before they bring up money.":
    "Muchos estafadores charlan con amabilidad durante semanas o meses antes de hablar de dinero.",
  "I have to decide quickly": "Tengo que decidir rápido",
  "Hurry keeps you from asking someone else. A good offer is still there tomorrow.":
    "La prisa evita que preguntes a otra persona. Una buena oferta seguirá ahí mañana.",
  "They tell me not to talk about it with my family or bank":
    "Me dicen que no hable de esto con mi familia ni con mi banco",
  "Whoever asks this knows that others would see through it.":
    "Quien pide esto sabe que otros se darían cuenta del engaño.",
  "A famous person or a company seems to recommend it":
    "Parece que lo recomienda una persona famosa o una empresa",
  "Faces, voices and whole videos are easy to fake, and so are accounts with many followers.":
    "Las caras, las voces y videos enteros son fáciles de falsificar, igual que las cuentas con muchos seguidores.",
  "It came with a link, a file or a QR code I didn't ask for":
    "Venía con un enlace, un archivo o un código QR que no pedí",
  "It can lead to a copy of a real website that takes what you type. Type the address yourself instead.":
    "Puede llevar a una copia de una web real que se queda con lo que escribes. Mejor escribe tú la dirección.",
  "I won something, or coins I never bought showed up":
    "Gané algo o aparecieron monedas que nunca compré",
  "It is bait. Whatever you do to collect it can give them your coins.":
    "Es un cebo. Lo que hagas para cobrarlo puede darles tus monedas.",
  "It is an easy job that is paid in crypto": "Es un trabajo fácil que se paga en cripto",
  "First you are paid a little, and then you have to put in money of your own.":
    "Primero te pagan un poco y luego tienes que poner dinero tuyo.",
  "See why": "Ver por qué",
  "Selling plan": "Plan de venta",
  "{0} from now": "{0} desde ahora",
  Add: "Añadir",
  "Add a coin to your portfolio first. Then you can plan at which prices to sell some.":
    "Añade primero una moneda a tu portafolio. Después puedes planear a qué precios vender una parte.",
  "Add a price": "Añade un precio",
  "At {0}": "A {0}",
  "Choose a price above {0}, what it costs now":
    "Elige un precio superior a {0}, lo que cuesta ahora",
  "Enter a share from 1 to 100": "Escribe un porcentaje de 1 a 100",
  "How much of it, in %": "Qué parte, en %",
  "If every price is reached, you get {0}.": "Si se alcanzan todos los precios, recibes {0}.",
  "It costs {0} now.": "Ahora cuesta {0}.",
  "Prices are checked every 15 minutes, so a short jump in between can be missed.":
    "Los precios se revisan cada 15 minutos, así que una subida breve entre medias puede pasar inadvertida.",
  "Reached on {0}": "Alcanzado el {0}",
  "Remove the price {0} for {1}": "Quitar el precio {0} de {1}",
  "See what a sale would cost": "Mira cuánto costaría una venta",
  "Sell {0} {1} for {2}": "Vender {0} {1} por {2}",
  "Sell at, in US dollars": "Vender a, en dólares",
  "Selling can mean paying tax.": "Al vender puede que tengas que pagar impuestos.",
  "That is {0} {1}, for {2} at that price.": "Son {0} {1}, por {2} a ese precio.",
  "Together this is more {0} than you have. Remove a price, or sell less at one.":
    "En total es más {0} de lo que tienes. Quita un precio o vende menos en alguno.",
  "Write down at which prices you want to sell some, and hear when one is reached.":
    "Anota a qué precios quieres vender una parte y entérate cuando se alcance uno.",
  "You hear about each price once, in <0>Alerts</0> and on devices with alerts on. Folioheron never sells anything by itself.":
    "Te avisamos una vez de cada precio, en <0>Alertas</0> y en los dispositivos con alertas activadas. Folioheron nunca vende nada por su cuenta.",
  "You keep {0} {1}.": "Te quedas con {0} {1}.",
  "Enter a price above zero": "Escribe un precio mayor que cero",
  "Enter how much you want to sell": "Escribe cuánto quieres vender",
  "Choose a coin you have": "Elige una moneda que tengas",
  "Choose a price above what the coin costs now":
    "Elige un precio superior a lo que cuesta ahora la moneda",
  "You can have up to {0} steps": "Puedes tener hasta {0} precios",
  "{0} reached {1}": "{0} llegó a {1}",
  "Your plan was to sell {0} at this price. Folioheron never sells anything by itself.":
    "Tu plan era vender {0} a este precio. Folioheron nunca vende nada por su cuenta.",
  "Save a loan and get a warning before your coins are sold":
    "Guarda un préstamo y recibe un aviso antes de que se vendan tus monedas",
  "Loan watch": "Vigilar préstamos",
  "{0} borrowed against {1} {2}": "{0} prestados con {1} {2} como garantía",
  "{0} more": "{0} más",
  "Add a loan": "Añade un préstamo",
  "Change the {0} loan": "Cambiar el préstamo con {0}",
  "Coin you put up": "Moneda que dejas en garantía",
  "How many you put up": "Cuántas dejas en garantía",
  "In a crash, prices can fall faster than a warning reaches you. Don't rely on Folioheron alone.":
    "En un desplome, los precios pueden caer más rápido de lo que te llega un aviso. No dependas solo de Folioheron.",
  "Interest makes the loan larger every day. Change what you owe here now and then, or the warning comes too late.":
    "Los intereses hacen crecer el préstamo cada día. Actualiza aquí de vez en cuando lo que debes, o el aviso llegará demasiado tarde.",
  "Save a loan and get a warning before the lender would sell your coins.":
    "Guarda un préstamo y recibe un aviso antes de que el prestamista venda tus monedas.",
  "Stop watching the {0} loan": "Dejar de vigilar el préstamo con {0}",
  "The lender can sell your coins now. Check with your lender right away.":
    "El prestamista ya puede vender tus monedas. Consulta con él de inmediato.",
  "The lender sells at": "El prestamista vende a",
  "The price can fall {0} more": "El precio puede caer un {0} más",
  "The price of this coin isn't known just now, so nobody can say how close it is.":
    "Ahora mismo no se conoce el precio de esta moneda, así que no se puede decir lo cerca que está.",
  "This is close. Paying some back or adding coins gives you more room.":
    "Está cerca. Devolver una parte o añadir monedas te da más margen.",
  "Try other numbers in the loan calculator": "Prueba otros números en la calculadora de préstamos",
  "Warnings come in <0>Alerts</0>, and to devices with alerts on. Prices are checked every 15 minutes.":
    "Los avisos llegan a <0>Alertas</0> y a los dispositivos con alertas activadas. Los precios se revisan cada 15 minutos.",
  "Warn me when the price can only fall": "Avísame cuando el precio solo pueda caer un",
  "Watch this loan": "Vigilar este préstamo",
  "What you owe, in US dollars": "Lo que debes, en dólares",
  "You get a warning once that is {0} or less.": "Recibes un aviso cuando sea un {0} o menos.",
  "Enter how many coins you put up": "Escribe cuántas monedas dejas en garantía",
  "Enter how much you owe": "Escribe cuánto debes",
  "Enter a percentage from 1 to 100": "Escribe un porcentaje de 1 a 100",
  "Choose when to be warned": "Elige cuándo quieres el aviso",
  "You can have up to {0} loans": "Puedes tener hasta {0} préstamos",
  "This loan isn't there anymore": "Este préstamo ya no está",
  "Your lender can sell your {0} now": "Tu prestamista ya puede vender tus {0}",
  "Your {0} loan is getting close": "Tu préstamo con {0} se acerca al límite",
  "{0} is at {1}. By what you saved, the lender sells at {2}. Check with your lender right away.":
    "{0} está a {1}. Según lo que guardaste, el prestamista vende a {2}. Consulta con él de inmediato.",
  "If {0} falls another {1}%, to {2}, the lender sells your coins. Paying some back or adding coins gives you more room.":
    "Si {0} cae otro {1}%, hasta {2}, el prestamista vende tus monedas. Devolver una parte o añadir monedas te da más margen.",
  "Did I beat inflation?": "¿Superé la inflación?",
  "For each purchase, Folioheron looks at how much prices rose since that month. Your coins had to grow by as much, or your money buys less than before.":
    "Para cada compra, Folioheron mira cuánto subieron los precios desde ese mes. Tus monedas tenían que crecer lo mismo, o tu dinero compra menos que antes.",
  "How far each coin is ahead of rising prices, or behind.":
    "Cuánto se adelantó cada moneda a la subida de los precios, o cuánto se quedó atrás.",
  "Keeping up with prices took": "Para seguir el ritmo de los precios hacían falta",
  "No, not so far": "No, por ahora no",
  "Prices in the shops since {0}": "Precios en las tiendas desde el {0}",
  "Rewards and staking cost you nothing, so all they are worth counts as a gain here.":
    "Las recompensas y el staking no te costaron nada, así que todo lo que valen cuenta aquí como ganancia.",
  "Taxes aren't taken off. They can be owed on gains that only kept up with prices.":
    "No se descuentan impuestos. Pueden deberse incluso por ganancias que solo siguieron el ritmo de los precios.",
  "The numbers are the consumer price index of the U.S. Bureau of Labor Statistics, through the Federal Reserve Bank of St. Louis. Folioheron uses the FRED® API but is not endorsed or certified by that bank.":
    "Los números son el índice de precios al consumidor de la Oficina de Estadísticas Laborales de EE. UU., a través del Banco de la Reserva Federal de St. Louis. Folioheron usa la API de FRED®, pero ese banco no lo respalda ni certifica.",
  "There is nothing to compare yet. Write down what you bought, and for how much.":
    "Todavía no hay nada que comparar. Anota qué compraste y por cuánto.",
  "These are prices in American shops, up to {0}. In other countries they rose more or less.":
    "Son los precios de las tiendas de Estados Unidos, hasta {0}. En otros países subieron más o menos.",
  "What cost $100 back then costs {0} now.": "Lo que entonces costaba $100 ahora cuesta {0}.",
  "Whether your coins grew faster than prices in the shops.":
    "Si tus monedas crecieron más rápido que los precios en las tiendas.",
  "Yes, you beat inflation": "Sí, superaste la inflación",
  "You are {0} short of what it took to keep up with prices.":
    "Te faltan {0} para haber seguido el ritmo de los precios.",
  "You made {0} more than it took to keep up with prices.":
    "Ganaste {0} más de lo que hacía falta para seguir el ritmo de los precios.",
  "Your coins made": "Tus monedas ganaron",
  "Prices in the shops can't be read just now. Try again in a minute.":
    "Ahora mismo no se pueden leer los precios de las tiendas. Inténtalo de nuevo en un minuto.",
  "Crypto calendar": "Calendario cripto",
  "Tax deadlines in seven countries, the days the Fed decides on interest rates, new inflation numbers and the next Bitcoin halving, to add to your own calendar.":
    "Plazos de impuestos en siete países, los días en que la Fed decide los tipos de interés, los nuevos datos de inflación y el próximo halving de Bitcoin, para añadir a tu calendario.",
  "Add these to my calendar": "Añadir a mi calendario",
  "Days can still move, and some people have more or less time. Check with your tax office before you count on one.":
    "Las fechas aún pueden cambiar, y algunas personas tienen más o menos tiempo. Consulta con tu agencia tributaria antes de confiar en una.",
  Everything: "Todo",
  "France and Brazil haven't said yet until when their tax returns for 2026 can be sent. In both it is usually in May or early June.":
    "Francia y Brasil aún no han dicho hasta cuándo se puede presentar la declaración de 2026. En ambos suele ser en mayo o a principios de junio.",
  "In {0} days": "En {0} días",
  "Nothing is known for this yet.": "Todavía no se sabe nada de esto.",
  "Tax deadlines, interest rates, inflation and the next Bitcoin halving":
    "Plazos de impuestos, tipos de interés, inflación y el próximo halving de Bitcoin",
  "The button saves a file. Open it, and your phone or computer asks to add the days to your own calendar.":
    "El botón guarda un archivo. Ábrelo, y tu teléfono u ordenador te preguntará si quieres añadir los días a tu calendario.",
  "The days come from the tax offices, the Federal Reserve and the U.S. Bureau of Labor Statistics, as they were at the end of December 2026.":
    "Las fechas vienen de las agencias tributarias, la Reserva Federal y la Oficina de Estadísticas Laborales de Estados Unidos, tal como estaban a finales de diciembre de 2026.",
  Today: "Hoy",
  Tomorrow: "Mañana",
  "What to show": "Qué mostrar",
  "Tax deadlines, interest rates, inflation numbers and the next halving.":
    "Plazos de impuestos, tipos de interés, datos de inflación y el próximo halving.",
  Taxes: "Impuestos",
  "Interest rates": "Tipos de interés",
  Inflation: "Inflación",
  Bitcoin: "Bitcoin",
  "For what you sold in 2026.": "Por lo que vendiste en 2026.",
  "United Kingdom: last day for your online tax return":
    "Reino Unido: último día para la declaración por internet",
  "For the tax year that ended on April 5, 2026.":
    "Para el año fiscal que terminó el 5 de abril de 2026.",
  "Spain: last day for form 721": "España: último día para el modelo 721",
  "For coins at foreign exchanges that were worth more than €50,000 at the end of 2026.":
    "Para monedas en plataformas extranjeras que valían más de 50.000 € a finales de 2026.",
  "United Kingdom: the tax year ends": "Reino Unido: termina el año fiscal",
  "What you sell after this day counts for the next one.":
    "Lo que vendas después de este día cuenta para el siguiente.",
  "United States: last day for your tax return": "Estados Unidos: último día para la declaración",
  "For what you sold in 2026. You can ask for more time to send it, but not to pay.":
    "Por lo que vendiste en 2026. Puedes pedir más tiempo para presentarla, pero no para pagar.",
  "Canada: last day for your tax return": "Canadá: último día para la declaración",
  "Spain: last day for your tax return": "España: último día para la declaración de la renta",
  "Portugal: last day for your tax return": "Portugal: último día para la declaración",
  "Australia: the tax year ends": "Australia: termina el año fiscal",
  "Germany: last day for your tax return": "Alemania: último día para la declaración",
  "For what you sold in 2026. July 31 is a Saturday, so you have until Monday.":
    "Por lo que vendiste en 2026. El 31 de julio es sábado, así que tienes hasta el lunes.",
  "Australia: last day for your tax return": "Australia: último día para la declaración",
  "For the tax year that ended on June 30. October 31 is a Sunday, so you have until Monday.":
    "Para el año fiscal que terminó el 30 de junio. El 31 de octubre es domingo, así que tienes hasta el lunes.",
  "The tax year ends in most countries": "Termina el año fiscal en la mayoría de los países",
  "The last day for sales that should still count for 2027, as in the United States, Canada, Germany, Spain, France, Portugal and Brazil.":
    "El último día para las ventas que aún deban contar para 2027, como en Estados Unidos, Canadá, Alemania, España, Francia, Portugal y Brasil.",
  "The Fed decides on American interest rates":
    "La Fed decide los tipos de interés de Estados Unidos",
  "At 2 PM in New York. Crypto often moves more than usual in the hours around it.":
    "A las 14:00 en Nueva York. Las criptomonedas suelen moverse más de lo normal en las horas cercanas.",
  "New American inflation numbers": "Nuevos datos de inflación de Estados Unidos",
  "At 8:30 AM in New York. They change what people expect of interest rates.":
    "A las 8:30 en Nueva York. Cambian lo que la gente espera de los tipos de interés.",
  "The next Bitcoin halving, more or less": "El próximo halving de Bitcoin, más o menos",
  "From then on, half as many new bitcoins are made. The day moves as blocks come faster or slower.":
    "Desde entonces se crea la mitad de bitcoins nuevos. El día cambia según los bloques lleguen más rápido o más despacio.",
  "Where are my coins kept?": "¿Dónde están guardadas mis monedas?",
  "How much is at exchanges, and what you'd lose if one failed.":
    "Cuánto tienes en plataformas y qué perderías si una quebrara.",
  "At an exchange": "En una plataforma",
  "In a wallet app of my own": "En una app de billetera mía",
  "On a device of my own, such as a Ledger": "En un dispositivo mío, como un Ledger",
  "Under {0}": "Menos del {0}",
  "At exchanges": "En plataformas",
  "In your own wallet apps": "En tus apps de billetera",
  "On your own devices": "En tus dispositivos",
  "Not said yet": "Aún sin indicar",
  "Say below where each is kept": "Indica abajo dónde se guarda cada una",
  "{0} of what you have is at exchanges": "{0} de lo que tienes está en plataformas",
  "Nothing at an exchange so far": "Por ahora, nada en una plataforma",
  "Nothing at an exchange. You have the keys to all of it.":
    "Nada en una plataforma. Tú tienes las claves de todo.",
  "If an exchange failed": "Si una plataforma quebrara",
  "{0}: you could lose {1}, or {2} of what you have.":
    "{0}: podrías perder {1}, es decir, {2} de lo que tienes.",
  "Where {0} is kept": "Dónde se guarda {0}",
  "There are no coins here yet. Add a wallet or a coin first.":
    "Aún no hay monedas aquí. Añade primero una billetera o una moneda.",
  "Your wallets and portfolios": "Tus billeteras y portafolios",
  "At an exchange, the exchange has the keys. If it fails or closes your account, getting your coins back can take years, and some people get only part of them.":
    "En una plataforma, la plataforma tiene las claves. Si quiebra o cierra tu cuenta, recuperar tus monedas puede llevar años, y algunas personas solo recuperan una parte.",
  "In a wallet of your own nobody can stop you, but nobody can help you either. Whoever loses the recovery phrase loses the coins.":
    "En una billetera tuya nadie puede detenerte, pero tampoco nadie puede ayudarte. Quien pierde la frase de recuperación pierde las monedas.",
  "Coins at two exchanges in one portfolio count as one. Make a portfolio for each, with the name of the exchange, to see them apart.":
    "Las monedas de dos plataformas en un mismo portafolio cuentan como una sola. Crea un portafolio para cada una, con el nombre de la plataforma, para verlas por separado.",
  "Crypto safety checklist": "Lista de seguridad cripto",
  "Are your coins safe? Thirteen simple steps against theft and loss, for coins at an exchange and in a wallet of your own, with how to do each. Tick what you have done.":
    "¿Están seguras tus monedas? Trece pasos sencillos contra el robo y la pérdida, para monedas en una plataforma y en una billetera tuya, con cómo hacer cada uno. Marca lo que ya hiciste.",
  "Simple steps so that nobody can take your coins, and you can't lose them":
    "Pasos sencillos para que nadie te quite tus monedas y no puedas perderlas",
  "Simple steps against theft and loss, to tick when they're done.":
    "Pasos sencillos contra el robo y la pérdida, para marcar cuando estén hechos.",
  "How far you are": "Cómo vas",
  "{0} of {1} done": "{0} de {1} hechos",
  "All done. Well protected!": "Todo hecho. ¡Bien protegido!",
  "Next: {0}": "Lo siguiente: {0}",
  "Look at this list again once a year, and when you get a new phone or computer.":
    "Vuelve a mirar esta lista una vez al año y cuando tengas un teléfono u ordenador nuevo.",
  "What you tick stays on this device. Nobody else can see it.":
    "Lo que marcas se queda en este dispositivo. Nadie más puede verlo.",
  "For everyone": "Para todos",
  "If you have coins at an exchange": "Si tienes monedas en una plataforma",
  "If you have a wallet of your own": "Si tienes una billetera propia",
  "My email has a password I use nowhere else, and two-step login":
    "Mi correo tiene una contraseña que no uso en ningún otro sitio y verificación en dos pasos",
  "Whoever gets into your email can ask for new passwords everywhere else. You find two-step login in the security settings of your email.":
    "Quien entra en tu correo puede pedir contraseñas nuevas en todos los demás sitios. La verificación en dos pasos está en los ajustes de seguridad de tu correo.",
  "A password manager remembers my passwords": "Un gestor de contraseñas recuerda mis contraseñas",
  "It makes a long password for each website, and you only have to remember one. It also doesn't fill in a password on a fake website.":
    "Crea una contraseña larga para cada sitio, y tú solo tienes que recordar una. Además, no la rellena en un sitio falso.",
  "My phone and computer update themselves": "Mi teléfono y mi ordenador se actualizan solos",
  "Updates close the holes that thieves use. Switch on automatic updates in the settings.":
    "Las actualizaciones cierran los huecos que usan los ladrones. Activa las actualizaciones automáticas en los ajustes.",
  "I never give anyone a code, a password or my screen":
    "Nunca doy a nadie un código, una contraseña ni acceso a mi pantalla",
  "No real company calls to ask for these. Hang up, and call the number on their own website.":
    "Ninguna empresa real llama para pedirlos. Cuelga y llama al número de su propia web.",
  "Logging in takes a second step from an app or a key":
    "Para entrar hace falta un segundo paso con una app o una llave",
  "Codes by text message are better than nothing, but thieves can take over a phone number. An app such as Google Authenticator or a passkey is safer.":
    "Los códigos por SMS son mejores que nada, pero los ladrones pueden apoderarse de un número de teléfono. Una app como Google Authenticator o una llave de acceso es más segura.",
  "Coins can only be sent to addresses I approved":
    "Las monedas solo se pueden enviar a direcciones que aprobé",
  "Many exchanges have a list of allowed addresses, often with a day of waiting for new ones. That gives you time if someone gets in.":
    "Muchas plataformas tienen una lista de direcciones permitidas, a menudo con un día de espera para las nuevas. Eso te da tiempo si alguien entra.",
  "I open the exchange from a bookmark or its own app":
    "Abro la plataforma desde un marcador o su propia app",
  "Fake websites buy ads above the real one in search results. Save the right address once, and always use that.":
    "Los sitios falsos compran anuncios por encima del verdadero en los buscadores. Guarda una vez la dirección correcta y usa siempre esa.",
  "My recovery phrase is on paper or metal, not on a phone or computer":
    "Mi frase de recuperación está en papel o metal, no en un teléfono ni un ordenador",
  "A photo or a file can be copied without you noticing. If yours was ever in one, make a new wallet and move your coins there.":
    "Una foto o un archivo se pueden copiar sin que te des cuenta. Si la tuya estuvo alguna vez en uno, crea una billetera nueva y lleva allí tus monedas.",
  "A second copy of it is in another safe place": "Hay una segunda copia en otro lugar seguro",
  "A fire or a flood can take one of them. Choose a place only you or someone you fully trust can get to.":
    "Un incendio o una inundación puede llevarse una. Elige un lugar al que solo llegues tú o alguien de total confianza.",
  "Larger amounts are on a device made for it":
    "Las cantidades grandes están en un dispositivo hecho para eso",
  "A Ledger, Trezor or similar device keeps the keys away from the internet. Buy it from its maker, never second-hand.":
    "Un Ledger, Trezor o similar mantiene las claves lejos de internet. Cómpralo a su fabricante, nunca de segunda mano.",
  "I check the whole address and send a small amount first":
    "Compruebo la dirección completa y envío primero una cantidad pequeña",
  "A payment can't be undone. Thieves send you tiny amounts from addresses that look like yours, hoping you copy the wrong one.":
    "Un pago no se puede deshacer. Los ladrones te envían cantidades mínimas desde direcciones parecidas a la tuya, esperando que copies la equivocada.",
  "I took back old permissions": "Retiré los permisos antiguos",
  "Websites you used once may still be allowed to take coins from your wallet. Wallets in Folioheron shows them for each wallet.":
    "Los sitios que usaste una vez quizá aún puedan sacar monedas de tu billetera. En Billeteras, Folioheron los muestra para cada una.",
  "Someone I trust knows how to find everything": "Alguien de confianza sabe cómo encontrarlo todo",
  "Without that, the coins can be lost to your family. Say where things are, not what the phrase is.":
    "Sin eso, tu familia puede perder las monedas. Di dónde están las cosas, no cuál es la frase.",
  "Your wallets": "Tus billeteras",
  "Why you bought it": "Por qué la compraste",
  "What would make you sell": "Qué te haría vender",
  "At $5,000, or if the team stops working on it":
    "A 5000 $, o si el equipo deja de trabajar en ella",
  "You see both again before you sell, when prices make it hard to think clearly.":
    "Vuelves a ver ambas cosas antes de vender, cuando los precios no dejan pensar con claridad.",
  "Write down <0>why you bought it and what would make you sell</0>, and you see it here before you sell.":
    "Anota <0>por qué la compraste y qué te haría vender</0>, y lo verás aquí antes de vender.",
  "Before you sell": "Antes de vender",
  "Before you sell, this is what you wrote": "Antes de vender, esto es lo que escribiste",
  "Learn crypto in 10 minutes": "Aprende cripto en 10 minutos",
  "Six short lessons for complete beginners, each with one question: what crypto is, where to keep it, why prices jump, how to buy your first coin, scams and taxes. Free, without an account.":
    "Seis lecciones cortas para empezar de cero, cada una con una pregunta: qué es cripto, dónde guardarla, por qué saltan los precios, cómo comprar tu primera moneda, estafas e impuestos. Gratis y sin cuenta.",
  "Six short lessons for complete beginners, with one question each":
    "Seis lecciones cortas para empezar de cero, con una pregunta cada una",
  "Lesson {0} of {1}": "Lección {0} de {1}",
  "That's right.": "Correcto.",
  "Not quite. Try another answer.": "No del todo. Prueba otra respuesta.",
  "{0} of {1} questions right": "{0} de {1} preguntas correctas",
  "All six right. Now you know the basics!": "Las seis correctas. ¡Ya sabes lo básico!",
  "Want to look around first? The demo has pretend coins at real prices.":
    "¿Quieres mirar primero? La demo tiene monedas de mentira a precios reales.",
  "Look at the demo": "Ver la demo",
  "What is crypto?": "¿Qué es cripto?",
  "Crypto is money that exists only on computers, without a bank behind it. Thousands of computers all over the world keep the same list of who has what. That list is called a blockchain.":
    "Cripto es dinero que existe solo en ordenadores, sin un banco detrás. Miles de ordenadores en todo el mundo guardan la misma lista de quién tiene qué. Esa lista se llama blockchain.",
  "Bitcoin was the first, in 2009. Today there are thousands of others, called coins or tokens. Most of them are small, and many disappear again.":
    "Bitcoin fue la primera, en 2009. Hoy hay miles de otras, llamadas monedas o tokens. La mayoría son pequeñas, y muchas vuelven a desaparecer.",
  "Who keeps track of who has which coins?": "¿Quién lleva la cuenta de quién tiene qué monedas?",
  "One large bank": "Un gran banco",
  "Thousands of computers that all keep the same list":
    "Miles de ordenadores que guardan todos la misma lista",
  "The government": "El gobierno",
  "Nobody is in charge of the list alone. That is why nobody can secretly change it, and also why nobody can undo a mistake for you.":
    "Nadie controla la lista por sí solo. Por eso nadie puede cambiarla en secreto, y por eso tampoco nadie puede deshacer un error por ti.",
  "Where do you keep it?": "¿Dónde se guarda?",
  "The easiest way is an exchange, a company where you buy and sell coins, a bit like a bank. It holds the coins for you. If it fails, you can lose them.":
    "Lo más fácil es una plataforma, una empresa donde compras y vendes monedas, un poco como un banco. Guarda las monedas por ti. Si quiebra, puedes perderlas.",
  "The other way is a wallet of your own, an app or a small device. You get a recovery phrase of 12 or 24 words. Whoever has those words has the coins, and whoever loses them loses the coins.":
    "La otra forma es una billetera tuya, una app o un pequeño dispositivo. Recibes una frase de recuperación de 12 o 24 palabras. Quien tiene esas palabras tiene las monedas, y quien las pierde, las pierde.",
  "What is a crypto wallet?": "¿Qué es una billetera cripto?",
  "Who should you give your recovery phrase to?": "¿A quién debes dar tu frase de recuperación?",
  "The helpdesk, when they ask for it": "Al servicio de ayuda, cuando la pida",
  "A friend who knows about crypto": "A un amigo que sabe de cripto",
  Nobody: "A nadie",
  "Whoever has the words can take everything. No real company or helper ever needs them.":
    "Quien tiene las palabras puede llevárselo todo. Ninguna empresa ni ayudante real las necesita nunca.",
  "Why do prices jump so much?": "¿Por qué saltan tanto los precios?",
  "A coin is worth what people pay for it at that moment. When many want to buy, the price goes up. When many want to sell, it falls, sometimes by half within weeks.":
    "Una moneda vale lo que la gente paga por ella en ese momento. Cuando muchos quieren comprar, el precio sube. Cuando muchos quieren vender, baja, a veces a la mitad en semanas.",
  "Bitcoin has lost more than three quarters of its value several times. It came back from earlier crashes, but most smaller coins never did, and nobody can promise it for the next one.":
    "Bitcoin ha perdido más de tres cuartas partes de su valor varias veces. Se recuperó de caídas anteriores, pero la mayoría de las monedas pequeñas nunca lo hizo, y nadie puede prometerlo para la próxima.",
  "How much should you put in?": "¿Cuánto deberías invertir?",
  "Only what you could lose without getting into trouble":
    "Solo lo que podrías perder sin meterte en problemas",
  "Everything, before the price goes up": "Todo, antes de que suba el precio",
  "What you can borrow": "Lo que puedas pedir prestado",
  "Nobody knows what a price will do next. Money for the rent or for emergencies doesn't belong in crypto.":
    "Nadie sabe qué hará un precio después. El dinero del alquiler o para emergencias no debe estar en cripto.",
  "How do you buy your first coin?": "¿Cómo compras tu primera moneda?",
  "You open an account at a well-known exchange, show who you are and send money from your bank. You don't need a whole bitcoin. A few dollars' worth is fine to start with.":
    "Abres una cuenta en una plataforma conocida, demuestras quién eres y envías dinero desde tu banco. No necesitas un bitcoin entero. Para empezar bastan unos pocos dólares.",
  "Look at the fees before you buy. And you don't have to buy everything at once. Many people buy a small amount every month, so that one bad day matters less.":
    "Mira las comisiones antes de comprar. Y no tienes que comprarlo todo de golpe. Muchas personas compran un poco cada mes, para que un mal día importe menos.",
  "One bitcoin costs too much for you. What now?": "Un bitcoin cuesta demasiado para ti. ¿Y ahora?",
  "Then you can't have any": "Entonces no puedes tener nada",
  "You can buy a small part of one": "Puedes comprar una pequeña parte",
  "Buy another coin, as a low price means it is cheap":
    "Compra otra moneda, porque un precio bajo significa que está barata",
  "Every bitcoin can be split into 100 million parts. And the price of one coin doesn't say whether it is cheap: that also depends on how many there are.":
    "Cada bitcoin se puede dividir en 100 millones de partes. Y el precio de una moneda no dice si está barata: también depende de cuántas haya.",
  "How do you stay safe?": "¿Cómo te proteges?",
  "Scammers love crypto, because a payment can't be undone. They promise profits, pretend to be a helpdesk or a famous person, or chat with you for weeks before they bring up money.":
    "A los estafadores les encanta cripto, porque un pago no se puede deshacer. Prometen ganancias, fingen ser un servicio de ayuda o alguien famoso, o chatean contigo durante semanas antes de hablar de dinero.",
  "Two rules stop almost all of them. Never send coins to get more back. And never let anyone hurry you.":
    "Dos reglas detienen a casi todos. Nunca envíes monedas para recibir más. Y nunca dejes que nadie te meta prisa.",
  "Someone promises to double the coins you send. What is it?":
    "Alguien promete duplicar las monedas que envíes. ¿Qué es?",
  "A scam, always": "Una estafa, siempre",
  "Fine, if a famous person says it": "Está bien, si lo dice alguien famoso",
  "Worth trying with a small amount": "Vale la pena probar con poco",
  "Nobody gives away money like this. Videos and voices of famous people are often fake.":
    "Nadie regala dinero así. Los vídeos y las voces de famosos a menudo son falsos.",
  "What about taxes?": "¿Y los impuestos?",
  "In most countries you pay tax on what you gain when you sell. Swapping one coin for another often counts as selling too. Just having coins usually doesn't.":
    "En la mayoría de los países pagas impuestos por lo que ganas al vender. Cambiar una moneda por otra a menudo también cuenta como venta. Solo tener monedas normalmente no.",
  "So write down from the first day what you bought, when, and what you paid. Finding that out years later is hard.":
    "Así que anota desde el primer día qué compraste, cuándo y cuánto pagaste. Averiguarlo años después es difícil.",
  "How do crypto taxes work?": "¿Cómo funcionan los impuestos de las criptomonedas?",
  "What should you write down from the first day?": "¿Qué deberías anotar desde el primer día?",
  "Nothing, until the tax office asks": "Nada, hasta que pregunte Hacienda",
  "Only what you sold": "Solo lo que vendiste",
  "What you bought, when, and what you paid": "Qué compraste, cuándo y cuánto pagaste",
  "Without what you paid, you can't show what you gained, and you may pay too much. Folioheron can keep this list for you.":
    "Sin lo que pagaste no puedes demostrar cuánto ganaste, y quizá pagues de más. Folioheron puede llevar esta lista por ti.",
  "What did I spend?": "¿Cuánto gasté?",
  "Coins you paid with or gave away, and what they'd be worth now.":
    "Las monedas con las que pagaste o que regalaste, y cuánto valdrían ahora.",
  "What happened to them?": "¿Qué pasó con ellas?",
  "I paid for something with them": "Pagué algo con ellas",
  "I gave them away": "Las regalé",
  spend: "gastaste",
  give: "regalaste",
  Spent: "Gastaste",
  "Gave away": "Regalaste",
  gift: "regalo",
  "{0} {1} {2}, worth {3}": "{0} {1} {2}, con un valor de {3}",
  "Paid with coins": "Pagado con monedas",
  "Given away": "Regalado",
  Altogether: "En total",
  "Those coins would be worth the same today.": "Esas monedas valdrían lo mismo hoy.",
  "Those coins would be worth {0} today, {1} more.": "Esas monedas valdrían {0} hoy, {1} más.",
  "Those coins would be worth {0} today, {1} less.": "Esas monedas valdrían {0} hoy, {1} menos.",
  "Coins without a price today aren't in that.": "Las monedas sin precio hoy no están incluidas.",
  "Gain when you spent them:": "Ganancia al gastarlas:",
  "{0} today": "{0} hoy",
  "By year": "Por año",
  "Everything you spent": "Todo lo que gastaste",
  "Add another one": "Agregar otro",
  "Nothing here yet": "Todavía no hay nada",
  "Open the coin in your <0>portfolio</0>, choose Add a sale, and say that you paid with the coins or gave them away. If you wrote it down as a sale before, choose Edit next to it.":
    "Abre la moneda en tu <0>portafolio</0>, elige Agregar una venta e indica que pagaste con las monedas o que las regalaste. Si ya la habías anotado como venta, elige Editar a su lado.",
  "Do I owe tax on this?": "¿Tengo que pagar impuestos por esto?",
  "Paying with coins counts as selling them in most countries, for what they were worth that day. So a coffee can have a small gain or loss.":
    "En la mayoría de los países, pagar con monedas cuenta como venderlas, por lo que valían ese día. Así que un café puede tener una pequeña ganancia o pérdida.",
  "Giving coins away isn't a sale in the United States, Germany, France and Portugal. In the United Kingdom, Canada, Australia and Brazil it usually is. Spain taxes the gain, but ignores a loss.":
    "Regalar monedas no es una venta en Estados Unidos, Alemania, Francia y Portugal. En el Reino Unido, Canadá, Australia y Brasil normalmente sí lo es. España grava la ganancia, pero no tiene en cuenta una pérdida.",
  "Gifts to a husband, wife or charity often have rules of their own, and there can be a gift tax too.":
    "Los regalos a un marido, una esposa o una organización benéfica suelen tener sus propias reglas, y también puede haber un impuesto sobre donaciones.",
  "The <0>tax report</0> follows these rules for the country you choose.":
    "El <0>informe de impuestos</0> sigue estas reglas para el país que elijas.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale. A large gift can need a Form 709.":
    "Las monedas que marcaste como regaladas no están en este informe, porque un regalo no es una venta. Un regalo grande puede requerir el formulario 709.",
  "Giving coins away counts as a sale in Canada too, for what they were worth that day. A gift to your husband or wife can be different.":
    "En Canadá, regalar monedas también cuenta como una venta, por lo que valían ese día. Un regalo a tu marido o esposa puede ser distinto.",
  "Giving coins away counts as a sale too, for what they were worth that day. A gift to your husband, wife, civil partner or a charity doesn't, so leave those out.":
    "Regalar monedas también cuenta como una venta, por lo que valían ese día. Un regalo a tu marido, esposa, pareja de hecho registrada o a una organización benéfica no cuenta, así que déjalos fuera.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale in Germany. Gift tax is something else, and can apply to a large gift.":
    "Las monedas que marcaste como regaladas no están en este informe, porque en Alemania un regalo no es una venta. El impuesto sobre donaciones es otra cosa, y puede aplicarse a un regalo grande.",
  "Giving coins away counts as a sale too, for what they were worth that day.":
    "Regalar monedas también cuenta como una venta, por lo que valían ese día.",
  "Giving coins away counts when they had gained, for what they were worth that day. A loss on a gift doesn't count, so it isn't here.":
    "Regalar monedas cuenta cuando habían ganado valor, por lo que valían ese día. Una pérdida en un regalo no cuenta, así que no aparece aquí.",
  "Giving coins away isn't taxed as a sale. Those coins do take their part of what everything cost with them. Gift tax is something else.":
    "Regalar monedas no tributa como una venta. Esas monedas sí se llevan su parte de lo que costó todo. El impuesto sobre donaciones es otra cosa.",
  "Coins you marked as given away aren't in this report, as a gift isn't a sale. Stamp duty can apply to whoever gets them.":
    "Las monedas que marcaste como regaladas no están en este informe, porque un regalo no es una venta. A quien las recibe se le puede aplicar el impuesto del timbre.",
  "Giving coins away counts as a sale too, for what they were worth that day. When a gift is declared at what the coins cost you there may be no gain, so ask how to report it.":
    "Regalar monedas también cuenta como una venta, por lo que valían ese día. Si el regalo se declara por lo que te costaron las monedas, puede que no haya ganancia, así que pregunta cómo declararlo.",
  "What needs fixing?": "¿Qué falta arreglar?",
  "What is missing in your records, and how to put it right.":
    "Lo que falta en tus registros y cómo corregirlo.",
  "What is missing in your records, with a button to put each right.":
    "Lo que falta en tus registros, con un botón para corregir cada cosa.",
  "What did your {0} cost?": "¿Cuánto te costó tu {0}?",
  "Nobody wrote down buying {0} of it. Until then your gain or loss leaves it out, and selling it would look like pure gain in a tax report.":
    "No está anotada la compra de {0}. Hasta entonces, tu ganancia o pérdida no los cuenta, y al venderlos parecerían pura ganancia en un informe fiscal.",
  "Add the purchase": "Agregar la compra",
  "When did you buy the {0} you sold?": "¿Cuándo compraste el {0} que vendiste?",
  "You sold {0} more than you wrote down buying before it. Without that purchase the gain looks too high in a tax report.":
    "Vendiste {0} más de lo que anotaste haber comprado antes. Sin esa compra, la ganancia parece demasiado alta en un informe fiscal.",
  "Where did your {0} go?": "¿Adónde fue tu {0}?",
  "Your purchases and sales leave {0} more than you have. Maybe you sold them, or they are in a place Folioheron doesn't know yet.":
    "Tus compras y ventas dejan {0} más de lo que tienes. Quizás los vendiste, o están en un lugar que Folioheron aún no conoce.",
  "Say what happened": "Decir qué pasó",
  "Was your {0} really free?": "¿Tu {0} fue gratis de verdad?",
  "{0} is written down as bought for nothing. That is right for a gift. If you paid, change the purchase.":
    "{0} está anotado como comprado por nada. Es correcto si fue un regalo. Si pagaste, cambia la compra.",
  "Look at the purchase": "Ver la compra",
  "Nothing needs fixing. Your records are complete.":
    "No hay nada que arreglar. Tus registros están completos.",
  "One thing needs fixing.": "Hay una cosa que arreglar.",
  "{0} things need fixing. What concerns the most money comes first.":
    "Hay {0} cosas que arreglar. Primero va lo que afecta a más dinero.",
  "Who has the keys to your coins?": "¿Quién tiene las llaves de tus monedas?",
  "You haven't said that for one wallet or portfolio. It shows what you would lose if an exchange failed.":
    "No lo has dicho para una billetera o un portafolio. Así se ve qué perderías si una plataforma quebrara.",
  "You haven't said that for {0} wallets or portfolios. It shows what you would lose if an exchange failed.":
    "No lo has dicho para {0} billeteras o portafolios. Así se ve qué perderías si una plataforma quebrara.",
  "Say where they are": "Decir dónde están",
  "There are no coins in your portfolio yet. Add some first.":
    "Todavía no hay monedas en tu portafolio. Agrega algunas primero.",
  "Folioheron compares the coins you have with the purchases and sales you wrote down, in all your portfolios together.":
    "Folioheron compara las monedas que tienes con las compras y ventas que anotaste, en todos tus portafolios juntos.",
  "Left out are amounts worth less than a dollar, coins without a price, and coins with signs of a scam. Those mostly came unasked.":
    "No se cuentan las cantidades que valen menos de un dólar, las monedas sin precio y las que tienen señales de estafa. Casi siempre llegaron sin que nadie las pidiera.",
  "Now that is {0}.": "Ahora son {0}.",
  "Not sure when you bought something? The history in your exchange or wallet app says so, and Folioheron suggests that day's price.":
    "¿No sabes cuándo compraste algo? El historial de tu plataforma o de tu billetera lo dice, y Folioheron sugiere el precio de ese día.",
  "Since your last visit": "Desde tu última visita",
  "You were last here {0}.": "Tu última visita fue {0}.",
  "What moved": "Qué se movió",
  "No coin moved much.": "Ninguna moneda se movió mucho.",
  "What arrived": "Qué llegó",
  "No coins arrived.": "No llegaron monedas.",
  "Your alerts": "Tus alertas",
  "None went off.": "No se activó ninguna.",
  "See all {0}": "Ver las {0}",
  "Money to set aside for taxes": "Dinero que apartar para impuestos",
  "An estimate of what this year's sales may cost you.":
    "Una estimación de lo que pueden costarte las ventas de este año.",
  "How much should I set aside?": "¿Cuánto debería apartar?",
  "What your sales and rewards may cost you, so that the money is there.":
    "Lo que pueden costarte tus ventas y recompensas, para que el dinero esté ahí.",
  "Your tax rate": "Tu tipo de impuesto",
  "On your income": "Sobre tus ingresos",
  "On your gains": "Sobre tus ganancias",
  "On coins kept for more than a year": "Sobre monedas guardadas más de un año",
  "Type a number from 0 to 100.": "Escribe un número de 0 a 100.",
  "These are only a start. Type your own: the rate on the last part of your income, which is on your last tax return. It stays in this browser.":
    "Esto es solo un punto de partida. Escribe el tuyo: el que se aplica a la última parte de tus ingresos, que está en tu última declaración. Se queda en este navegador.",
  "Gains that are taxed": "Ganancias que pagan impuestos",
  "Gains on coins kept for a year or less": "Ganancias de monedas guardadas un año o menos",
  "Gains on coins kept for more than a year": "Ganancias de monedas guardadas más de un año",
  "Half of your gains": "La mitad de tus ganancias",
  "{0} so far": "{0} hasta ahora",
  "Last tax year, {0}": "Último año fiscal, {0}",
  "{0} at {1}": "{0} al {1}",
  "Nothing you wrote down for this year is taxed.":
    "Nada de lo que anotaste para este año paga impuestos.",
  "Some sales have no purchase written down, so they aren't in this. <0>Put that right</0>":
    "Algunas ventas no tienen una compra anotada, así que no están incluidas. <0>Corregirlo</0>",
  "This is an estimate. Folioheron only knows the sales and rewards you wrote down, not the rest of your income, your deductions or what you paid already.":
    "Es una estimación. Folioheron solo conoce las ventas y recompensas que anotaste, no el resto de tus ingresos, tus deducciones ni lo que ya pagaste.",
  "A good habit: after each sale, move this much to a savings account in your own currency. Coins can fall before the tax is due, and the tax doesn't fall with them.":
    "Una buena costumbre: después de cada venta, pasa esta cantidad a una cuenta de ahorro en tu propia moneda. Las criptomonedas pueden caer antes de que toque pagar, y el impuesto no cae con ellas.",
  "Most people pay 15% on coins they kept for more than a year. It is 0% with a low income and 20% with a very high one. Your state may want its own part, so add that to both rates.":
    "La mayoría paga el 15% por las monedas que guardó más de un año. Es el 0% con ingresos bajos y el 20% con ingresos muy altos. Tu estado puede querer su parte, así que súmala a los dos tipos.",
  "In Canada half of a gain is added to your income. The rate differs by province.":
    "En Canadá, la mitad de una ganancia se suma a tus ingresos. El tipo cambia según la provincia.",
  "Gains are taxed at 18%, or at 24% above the basic rate band. The first {0} of all your gains in a year is already left out here.":
    "Las ganancias pagan el 18%, o el 24% por encima del tramo básico. Aquí ya se descuentan los primeros {0} de todas tus ganancias del año.",
  "Below the yearly limit for private sales nothing is taxed, and rewards are free below {0}. Both are left out here. Your other income of the same kind counts toward them too.":
    "Por debajo del límite anual para ventas privadas no se paga nada, y las recompensas están libres por debajo de {0}. Aquí ya se tienen en cuenta ambos. Tus otros ingresos del mismo tipo también cuentan para esos límites.",
  "The discount for coins you kept for 12 months or more is already taken off. Your rate depends on your income, and 2% for Medicare usually comes on top.":
    "El descuento por monedas guardadas 12 meses o más ya está aplicado. Tu tipo depende de tus ingresos, y normalmente se suma un 2% para Medicare.",
  "Spain taxes savings income in steps, from 19% to 30%, which are worked out here. Interest and dividends you get go up the same steps, so with those it can be more.":
    "España grava las rentas del ahorro por tramos, del 19% al 30%, que aquí ya se calculan. Los intereses y dividendos que recibes suben por los mismos tramos, así que con ellos puede ser más.",
  "The flat tax on gains is 31.4%. Rewards are usually taxed like your other income, with social charges on top.":
    "El impuesto único sobre las ganancias es del 31,4%. Las recompensas suelen pagar como tus otros ingresos, más cargas sociales.",
  "Portugal taxes gains on coins you kept for less than 365 days at 28%.":
    "Portugal grava al 28% las ganancias de monedas guardadas menos de 365 días.",
  "Brazil wants the tax by the last working day of the month after the sale, so don't wait for the end of the year. Above R$5 million of gains in a month the rate goes up.":
    "Brasil quiere el impuesto antes del último día hábil del mes siguiente a la venta, así que no esperes al final del año. Con más de R$5 millones de ganancias en un mes, el tipo sube.",
  "Practice with pretend money": "Practica con dinero de mentira",
  "Buy and sell coins at real prices without risking anything.":
    "Compra y vende monedas a precios reales sin arriesgar nada.",
  "Buy and sell crypto with $10,000 of pretend money at real prices, and see whether you beat simply holding Bitcoin. Free, without an account.":
    "Compra y vende criptomonedas con $10,000 de mentira a precios reales, y mira si te va mejor que solo guardando Bitcoin. Gratis y sin cuenta.",
  "How many dollars do you want to spend?": "¿Cuántos dólares quieres gastar?",
  "How many dollars' worth do you want to sell?": "¿Cuántos dólares quieres vender?",
  "That is more than you have. The most is {0}.": "Es más de lo que tienes. El máximo es {0}.",
  "That is {0} {1}.": "Son {0} {1}.",
  "You have {0} for this.": "Tienes {0} para esto.",
  All: "Todo",
  "Buy with pretend money": "Comprar con dinero de mentira",
  "Sell for pretend money": "Vender por dinero de mentira",
  "Your practice coins": "Tus monedas de práctica",
  "You have no practice coins now. Buy one to see how it does.":
    "Ahora no tienes monedas de práctica. Compra una para ver cómo le va.",
  "at its last known price": "a su último precio conocido",
  "Sell {0}": "Vender {0}",
  "Buy {0}": "Comprar {0}",
  "What you did": "Lo que hiciste",
  "Real prices, pretend dollars. Nothing here is ever bought, and you can't lose anything.":
    "Precios reales, dólares de mentira. Aquí nunca se compra nada, y no puedes perder nada.",
  "Your practice total": "Tu total de práctica",
  "since you started with {0}, {1}": "desde que empezaste con {0}, {1}",
  "All of it in Bitcoin would be {0} now.": "Todo en Bitcoin serían ahora {0}.",
  "Everyone starts with {0} of pretend money. Pick a coin, buy some, and come back in a few days to see what it did.":
    "Todos empiezan con {0} de mentira. Elige una moneda, compra un poco y vuelve en unos días para ver qué hizo.",
  "{0} left to spend": "Quedan {0} para gastar",
  "Buy a coin": "Comprar una moneda",
  "Start over": "Empezar de nuevo",
  "Start over?": "¿Empezar de nuevo?",
  "That is as many trades as fit here. Start over to go on.":
    "No caben más operaciones aquí. Empieza de nuevo para seguir.",
  "What is different with real money": "Qué cambia con dinero real",
  "Exchanges take a fee for each trade, often between 0.1% and 1.5%. Here there is none, so trading a lot looks better than it is.":
    "Las plataformas cobran una comisión por cada operación, a menudo entre el 0,1% y el 1,5%. Aquí no hay, así que operar mucho parece mejor de lo que es.",
  "Selling at a gain is taxed in most countries, and with real money a fall feels very different.":
    "Vender con ganancia paga impuestos en la mayoría de los países, y con dinero real una caída se siente muy distinta.",
  "Good luck in practice doesn't mean the same will happen with your savings.":
    "Tener suerte practicando no significa que pase lo mismo con tus ahorros.",
  "This is only kept in this browser, apart from your real coins. On another device you start fresh.":
    "Esto solo se guarda en este navegador, aparte de tus monedas reales. En otro dispositivo empiezas de cero.",
  "Which coin do you want to buy?": "¿Qué moneda quieres comprar?",
  "There is no price for this coin just now. Try again in a minute.":
    "No hay precio para esta moneda ahora mismo. Inténtalo de nuevo en un minuto.",
  "Your practice coins and trades go away, and you get {0} of pretend money again. Your real coins stay as they are.":
    "Tus monedas y operaciones de práctica se borran, y vuelves a tener {0} de mentira. Tus monedas reales se quedan como están.",
  "A folder for your accountant": "Una carpeta para tu contador",
  "Your tax report and all records in one download.":
    "Tu informe fiscal y todos tus registros en una sola descarga.",
  "One download with everything they need for a tax year.":
    "Una sola descarga con todo lo que necesita para un año fiscal.",
  "Where do you pay taxes?": "¿Dónde pagas impuestos?",
  "Nothing to hand over yet": "Todavía no hay nada que entregar",
  "You have no sales or rewards written down, so there is nothing to report. Come back after your first sale.":
    "No tienes ventas ni recompensas anotadas, así que no hay nada que declarar. Vuelve después de tu primera venta.",
  "One thing in your records needs fixing first, or the report may be wrong. <0>See what</0>":
    "Primero hay que corregir una cosa en tus registros, o el informe puede estar mal. <0>Ver qué</0>",
  "Some things in your records need fixing first, or the report may be wrong. <0>See what</0>":
    "Primero hay que corregir algunas cosas en tus registros, o el informe puede estar mal. <0>Ver qué</0>",
  "What is in this folder": "Qué hay en esta carpeta",
  "A page to read first, with the totals, how they were worked out and what is missing.":
    "Una página para leer primero, con los totales, cómo se calcularon y qué falta.",
  "The tax report for Excel, with each sale and reward of that year.":
    "El informe fiscal para Excel, con cada venta y recompensa de ese año.",
  "Every purchase, sale and move of all years for Excel.":
    "Todas las compras, ventas y traslados de todos los años para Excel.",
  "Download the folder for {0}": "Descargar la carpeta de {0}",
  "Before you send it": "Antes de enviarla",
  "It is a zip file. Open it and look through it yourself first. Your accountant can open it the same way.":
    "Es un archivo zip. Ábrelo y revísalo tú primero. Tu contador puede abrirlo de la misma forma.",
  "What you have now isn't in it, and neither are your name or email address. It does show what you paid and received, and the names you gave your wallets.":
    "No incluye lo que tienes ahora, ni tu nombre ni tu correo. Sí muestra lo que pagaste y recibiste, y los nombres que diste a tus billeteras.",
  "Email isn't private. If your accountant has a safe place to upload files, use that.":
    "El correo no es privado. Si tu contador tiene un lugar seguro para subir archivos, úsalo.",
  "Nobody needs your recovery phrase or passwords to do your taxes. Never give them away.":
    "Nadie necesita tu frase de recuperación ni tus contraseñas para hacer tus impuestos. Nunca las des.",
  "{0}: some of what there is now has no purchase written down.":
    "{0}: parte de lo que hay ahora no tiene una compra anotada.",
  "{0}: {1} more was sold than bought before it, so the gain can look too high.":
    "{0}: se vendió {1} más de lo comprado antes, así que la ganancia puede parecer demasiado alta.",
  "{0}: the purchases and sales leave {1} more than there is.":
    "{0}: las compras y ventas dejan {1} más de lo que hay.",
  "{0}: {1} is written down as bought for nothing.": "{0}: {1} figura como comprado gratis.",
  "Crypto records for the tax year {0}": "Registros de criptomonedas del año fiscal {0}",
  "Made with Folioheron on {0}.": "Hecho con Folioheron el {0}.",
  "All amounts are in US dollars.": "Todas las cantidades están en dólares estadounidenses.",
  "Received for what was sold": "Recibido por lo vendido",
  "What that had cost": "Lo que eso había costado",
  "This is before any allowance, exemption or discount.":
    "Esto es antes de cualquier mínimo exento, exención o descuento.",
  "The cost isn't known for some of what was sold, so it isn't in the gain.":
    "No se conoce el costo de parte de lo vendido, así que no está en la ganancia.",
  "The sales and rewards of this tax year, line by line.":
    "Las ventas y recompensas de este año fiscal, línea por línea.",
  "Every purchase, sale and move of all years, in US dollars, to check the report against.":
    "Todas las compras, ventas y traslados de todos los años, en dólares, para comprobar el informe.",
  "The headings in both files are in English.":
    "Los encabezados de ambos archivos están en inglés.",
  "What is missing": "Qué falta",
  "Folioheron found nothing missing in the records it has.":
    "Folioheron no encontró nada que falte en los registros que tiene.",
  "Wallets and exchanges that were never added to Folioheron aren't in here.":
    "Las billeteras y plataformas que nunca se agregaron a Folioheron no están aquí.",
  "How this was worked out": "Cómo se calculó esto",
  "A short crypto quiz": "Un breve cuestionario sobre cripto",
  "Ten questions, with a plain explanation after each one":
    "Diez preguntas, con una explicación sencilla después de cada una",
  "What if I had never sold?": "¿Y si nunca hubiera vendido?",
  "What have my coins earned?": "¿Cuánto han ganado mis monedas?",
  "Do my coins move together?": "¿Mis monedas se mueven juntas?",
  "Which apps can still move my coins?": "¿Qué aplicaciones pueden mover todavía mis monedas?",
  "Ten questions about crypto for beginners, with a plain explanation after each answer: wallets, scams, fees, stablecoins and taxes. Free, without an account.":
    "Diez preguntas sobre cripto para principiantes, con una explicación sencilla después de cada respuesta: billeteras, estafas, comisiones, stablecoins e impuestos. Gratis y sin cuenta.",
  Right: "Correcta",
  "Your answer": "Tu respuesta",
  "Your result": "Tu resultado",
  "Good to read again": "Conviene volver a leer",
  "Do it again": "Hacerlo otra vez",
  "Question {0} of {1}": "Pregunta {0} de {1}",
  "Not quite.": "No exactamente.",
  "Next question": "Siguiente pregunta",
  "See your result": "Ver tu resultado",
  "When it came in": "Cuando llegó",
  "A month, over the last {0}": "Al mes, en los últimos {0}",
  "The first reward came in on {0}.": "La primera recompensa llegó el {0}.",
  "The last {0} months": "Los últimos {0} meses",
  "{0} {1}, in one reward": "{0} {1}, en una recompensa",
  "{0} {1}, in {2} rewards": "{0} {1}, en {2} recompensas",
  "Your rewards and staking, by month and by coin.":
    "Tus recompensas y tu staking, por mes y por moneda.",
  "You have no rewards written down yet.": "Todavía no tienes recompensas anotadas.",
  "To write one down, open the coin in your portfolio, choose Add a purchase and say that it was a reward. Files from exchanges bring theirs along.":
    "Para anotar una, abre la moneda en tu portafolio, elige Agregar una compra e indica que fue una recompensa. Los archivos de las plataformas ya traen las suyas.",
  "Some coins, such as stETH, grow by themselves in your wallet. That isn't here, as nothing says when it came in.":
    "Algunas monedas, como stETH, crecen solas en tu billetera. Eso no aparece aquí, porque nada indica cuándo llegó.",
  "In many countries a reward counts as income on the day you get it, for what it was worth then.":
    "En muchos países una recompensa cuenta como ingreso el día en que la recibes, por lo que valía entonces.",
  "You received": "Recibiste",
  "They'd be worth now": "Ahora valdrían",
  "It made no difference.": "No hubo diferencia.",
  "Selling was the better choice.": "Vender fue la mejor decisión.",
  "Keeping them would have been better.": "Habría sido mejor conservarlas.",
  "The coins you sold would be worth {0} more today.":
    "Las monedas que vendiste valdrían hoy {0} más.",
  "The coins you sold would be worth {0} less today.":
    "Las monedas que vendiste valdrían hoy {0} menos.",
  "That one sale turned out well.": "Esa única venta salió bien.",
  "{0} of {1} sales turned out better than keeping the coins.":
    "{0} de {1} ventas salieron mejor que conservar las monedas.",
  "With them you would have {0} in coins now, and not {1}.":
    "Con ellas tendrías ahora {0} en monedas, y no {1}.",
  "Sold {0} {1} for {2}": "{0} {1} vendidos por {2}",
  "Good that you sold": "Hiciste bien en vender",
  "Keeping would have been better": "Habría sido mejor conservar",
  "About the same": "Más o menos igual",
  "Each sale": "Cada venta",
  "{0} {1} on {2}": "{0} {1} el {2}",
  "There is no price for it today.": "Hoy no hay precio para ella.",
  "What the coins you sold would be worth if you had kept them.":
    "Lo que valdrían las monedas que vendiste si las hubieras conservado.",
  "What your sold coins would be worth now.": "Lo que valdrían ahora las monedas que vendiste.",
  "You have no sales written down, so you kept everything.":
    "No tienes ventas anotadas, así que lo conservaste todo.",
  "What this leaves out": "Lo que esto no cuenta",
  "What you did with the money. If you bought another coin with it, that one may have done better or worse.":
    "Lo que hiciste con el dinero. Si compraste otra moneda con él, a esa pudo irle mejor o peor.",
  "Coins you paid with or gave away. Those are under What did I spend?, as you got something else for them.":
    "Las monedas con las que pagaste o que regalaste. Esas están en ¿Cuánto gasté?, porque no las cambiaste por dinero.",
  "Looking back is easy. Nobody knew the price of today when you sold, and it says nothing about what comes next.":
    "Mirar atrás es fácil. Nadie conocía el precio de hoy cuando vendiste, y no dice nada de lo que viene.",
  "Your coins move almost as one.": "Tus monedas se mueven casi como una sola.",
  "Your coins mostly move together.": "Tus monedas se mueven juntas la mayoría de las veces.",
  "Your coins move together a little.": "Tus monedas se mueven un poco juntas.",
  "Your coins go their own way.": "Tus monedas van cada una por su lado.",
  "Having several of them hardly spreads your risk. When one falls, expect the others to fall too.":
    "Tener varias casi no reparte tu riesgo. Cuando una baje, cuenta con que las otras también bajen.",
  "They spread your risk less than it looks. On a bad day most of them fall.":
    "Reparten tu riesgo menos de lo que parece. En un mal día la mayoría baja.",
  "They spread your risk somewhat, but don't count on it. In a crash nearly all coins fall.":
    "Reparten algo tu riesgo, pero no cuentes con ello. En un desplome bajan casi todas las monedas.",
  "That spreads your risk, for now. In a crash nearly all coins still fall together.":
    "Eso reparte tu riesgo, por ahora. En un desplome casi todas las monedas bajan juntas de todos modos.",
  "Almost as one": "Casi como una",
  "Mostly together": "Casi siempre juntas",
  "A little": "Un poco",
  "Its own way": "Por su lado",
  "On their worst day of the last {0}, {1}, {2} of these {3} coins fell.":
    "En su peor día de los últimos {0}, el {1}, bajaron {2} de estas {3} monedas.",
  "{0}% of what you have is in stablecoins. They stay close to $1, so they do soften a fall.":
    "El {0}% de lo que tienes está en stablecoins. Se mantienen cerca de $1, así que sí amortiguan una caída.",
  "You have no stablecoins, which would soften a fall.":
    "No tienes stablecoins, que amortiguarían una caída.",
  "{0} and {1}": "{0} y {1}",
  "Went the same way on {0} of {1} days": "Fueron en la misma dirección {0} de {1} días",
  "Each coin next to the others": "Cada moneda junto a las demás",
  "The most alike": "Las más parecidas",
  "Two by two": "De dos en dos",
  "The least alike": "Las menos parecidas",
  "Whether your coins spread your risk, or all fall at once.":
    "Si tus monedas reparten tu riesgo o bajan todas a la vez.",
  "Whether your coins really spread your risk.": "Si tus monedas de verdad reparten tu riesgo.",
  "This needs at least two coins with a known price over the last months. Stablecoins don't count.":
    "Para esto hacen falta al menos dos monedas con precio conocido en los últimos meses. Las stablecoins no cuentan.",
  "Folioheron compares how the prices of your {0} largest coins changed from day to day over the last {1} days. Coins you have more of count for more.":
    "Folioheron compara cómo cambiaron de un día a otro los precios de tus {0} monedas más grandes en los últimos {1} días. Las monedas de las que tienes más cuentan más.",
  "The next months can be different. This isn't advice to buy or sell.":
    "Los próximos meses pueden ser distintos. Esto no es un consejo para comprar ni vender.",
  "Looking at wallet {0} of {1}. Each can take half a minute.":
    "Revisando la billetera {0} de {1}. Cada una puede tardar medio minuto.",
  "None of your wallets could be read just now.":
    "Ahora mismo no se pudo leer ninguna de tus billeteras.",
  "Nobody can take anything out of your wallets right now.":
    "Ahora mismo nadie puede sacar nada de tus billeteras.",
  "One permission is worth a look.": "Conviene revisar un permiso.",
  "{0} permissions are worth a look.": "Conviene revisar {0} permisos.",
  "A personal address may take your coins. Apps don't work like that, but thieves do. Look at that one first.":
    "Una dirección personal puede llevarse tus monedas. Las aplicaciones no funcionan así, pero los ladrones sí. Revisa esa primero.",
  "This one is next.": "Esta es la siguiente.",
  "Permissions your wallets gave, and which of them to cancel.":
    "Los permisos que dieron tus billeteras, y cuáles cancelar.",
  "You have no wallet on Ethereum or a network like it. Only those can give such permissions, so there is nothing to check.":
    "No tienes ninguna billetera en Ethereum ni en una red parecida. Solo esas pueden dar estos permisos, así que no hay nada que revisar.",
  "What is a permission?": "¿Qué es un permiso?",
  "Cancel what you no longer use. If you need the app again, it simply asks again.":
    "Cancela lo que ya no uses. Si vuelves a necesitar la aplicación, simplemente te lo pedirá de nuevo.",
  "Permissions that were given by only signing a message can be missing here, and so can those on Solana.":
    "Aquí pueden faltar los permisos que se dieron con solo firmar un mensaje, y también los de Solana.",
  "You sent coins to the wrong address. Who can get them back?":
    "Enviaste monedas a la dirección equivocada. ¿Quién puede recuperarlas?",
  "Your bank": "Tu banco",
  "The maker of your wallet app": "El creador de tu aplicación de billetera",
  "Only whoever has that address": "Solo quien tenga esa dirección",
  "Nobody else can undo a payment. So send a small amount first, and compare the address before you send the rest.":
    "Nadie más puede deshacer un pago. Así que envía primero una cantidad pequeña y compara la dirección antes de enviar el resto.",
  "Where is the best place for your recovery phrase?":
    "¿Cuál es el mejor lugar para tu frase de recuperación?",
  "On paper, in a safe place at home": "En papel, en un lugar seguro en casa",
  "In a photo on your phone": "En una foto en tu teléfono",
  "In an email to yourself": "En un correo a ti mismo",
  "Photos and emails are copied to the internet, where someone can find them. Paper can't be broken into from far away.":
    "Las fotos y los correos se copian a internet, donde alguien puede encontrarlos. Al papel nadie puede entrar desde lejos.",
  "A coin that always goes up slowly": "Una moneda que siempre sube despacio",
  "A coin that is meant to stay at $1": "Una moneda pensada para mantenerse en $1",
  "A coin from a government": "Una moneda de un gobierno",
  "One stablecoin should always be worth about one dollar. Most hold to that, but some have lost it, and a few never came back.":
    "Una stablecoin debería valer siempre alrededor de un dólar. La mayoría lo cumple, pero algunas lo han perdido y unas pocas nunca volvieron.",
  "Your coin fell by 50%. How much must it rise to be back where it was?":
    "Tu moneda bajó un 50%. ¿Cuánto debe subir para volver a donde estaba?",
  "From $100 to $50 is half off. From $50 back to $100 is double. That is why a deep fall takes so long to make up.":
    "De $100 a $50 es la mitad. De $50 a $100 es el doble. Por eso cuesta tanto recuperarse de una gran caída.",
  "One coin costs $0.01 and another costs $1,000. Which one is cheaper?":
    "Una moneda cuesta $0.01 y otra cuesta $1,000. ¿Cuál es más barata?",
  "The one at $0.01": "La de $0.01",
  "You can't tell from the price alone": "No se puede saber solo por el precio",
  "The one at $1,000, as it is worth more": "La de $1,000, porque vale más",
  "It depends on how many coins there are. A trillion coins at one cent are worth 10 billion dollars together, and need a lot of money to rise.":
    "Depende de cuántas monedas haya. Un billón de monedas (un millón de millones) a un centavo valen juntas 10 mil millones de dólares, y hace falta mucho dinero para que suban.",
  "Someone from “support” writes to you first and wants to share your screen. What do you do?":
    "Alguien de “soporte” te escribe primero y quiere que compartas tu pantalla. ¿Qué haces?",
  "Stop, and look up the company's real website yourself":
    "Parar y buscar tú mismo el sitio web real de la empresa",
  "Let them help, but watch closely": "Dejar que ayude, pero mirando con atención",
  "Give them only your password": "Darle solo tu contraseña",
  "A real helpdesk doesn't write to you first. With your screen, a thief can see everything they need.":
    "Un servicio de ayuda real no te escribe primero. Con tu pantalla, un ladrón ve todo lo que necesita.",
  "What is a network fee?": "¿Qué es una comisión de red?",
  "A tax for the government": "Un impuesto para el gobierno",
  "What Folioheron asks": "Lo que cobra Folioheron",
  "What you pay the network for handling your payment":
    "Lo que pagas a la red por procesar tu pago",
  "It goes to the computers that keep the list. It is higher when many people send at the same time, so waiting can save money.":
    "Va a las computadoras que llevan la lista de los pagos. Es más alta cuando muchas personas envían a la vez, así que esperar puede ahorrar dinero.",
  "You swap Bitcoin for Ethereum and never touch dollars. Can there be tax?":
    "Cambias Bitcoin por Ethereum sin tocar dólares. ¿Puede haber impuestos?",
  "Yes, in many countries a swap counts as a sale":
    "Sí, en muchos países un intercambio cuenta como una venta",
  "No, only dollars are taxed": "No, solo los dólares pagan impuestos",
  "Only if you lose money": "Solo si pierdes dinero",
  "In the United States and many other countries you sold the Bitcoin that day, for what it was worth. So write swaps down too.":
    "En Estados Unidos y muchos otros países, ese día vendiste el Bitcoin por lo que valía. Así que anota también los intercambios.",
  "You have ten different coins. Is your risk well spread?":
    "Tienes diez monedas distintas. ¿Está bien repartido tu riesgo?",
  "Yes, ten is plenty": "Sí, diez son suficientes",
  "Not really, as most coins fall together":
    "No del todo, porque la mayoría de las monedas bajan juntas",
  "Yes, if they are all small coins": "Sí, si todas son monedas pequeñas",
  "On a bad day for Bitcoin nearly every other coin falls too, and small ones often fall more.":
    "En un mal día para Bitcoin casi todas las demás monedas también bajan, y las pequeñas suelen bajar más.",
  "A website promises 2% profit every day, guaranteed. What does that tell you?":
    "Un sitio web promete un 2% de ganancia cada día, garantizado. ¿Qué te dice eso?",
  "That they are good at trading": "Que son buenos comerciando",
  "That you should start small": "Que deberías empezar con poco",
  "That it is a scam": "Que es una estafa",
  "2% a day would turn $1,000 into more than a million within a year. Nobody can guarantee a profit, and whoever says so is lying.":
    "Un 2% al día convertiría $1,000 en más de un millón en un año. Nadie puede garantizar una ganancia, y quien lo diga miente.",
  "All of them right. You know your way around!": "Todas correctas. ¡Sabes moverte en este mundo!",
  "Well done. You know most of what matters.": "Bien hecho. Sabes casi todo lo importante.",
  "A good start. The lessons fill in the rest.":
    "Un buen comienzo. Las lecciones completan el resto.",
  "Now you know where to begin. The lessons explain it all from the start.":
    "Ahora sabes por dónde empezar. Las lecciones lo explican todo desde el principio.",
  "Nothing stands out so far, but not everything could be read.":
    "Por ahora nada llama la atención, pero no se pudo leer todo.",
  "Is money moving to smaller coins?": "¿Se está moviendo el dinero a monedas más pequeñas?",
  "Could I live off my coins?": "¿Podría vivir de mis monedas?",
  "Has my coin changed its name?": "¿Mi moneda cambió de nombre?",
  "What if I buy more?": "¿Y si compro más?",
  "Download every daily price": "Descargar el precio de cada día",
  "Bitcoin's share of the crypto market over the last year, also called Bitcoin dominance, and how many large coins did better than Bitcoin. Explained in plain words.":
    "La parte de Bitcoin en el mercado cripto durante el último año, también llamada dominancia de Bitcoin, y cuántas monedas grandes le ganaron. Explicado con palabras sencillas.",
  "Yes, smaller coins are gaining": "Sí, las monedas más pequeñas están ganando terreno",
  "No, Bitcoin is gaining": "No, Bitcoin está ganando terreno",
  "Not really, it is about the same": "En realidad no, está más o menos igual",
  "Bitcoin's share went from {0} to {1} in three months. Some call this altcoin season.":
    "La parte de Bitcoin pasó de {0} a {1} en tres meses. Algunos lo llaman temporada de altcoins.",
  "Bitcoin's share went from {0} to {1} in three months. The others together did worse than Bitcoin.":
    "La parte de Bitcoin pasó de {0} a {1} en tres meses. Las demás juntas fueron peor que Bitcoin.",
  "Bitcoin's share went from {0} to {1} in three months, which is hardly a change.":
    "La parte de Bitcoin pasó de {0} a {1} en tres meses, que casi no es un cambio.",
  "In the last month": "En el último mes",
  "In the last three months": "En los últimos tres meses",
  "In the last year": "En el último año",
  "Bitcoin's share over the last year": "La parte de Bitcoin en el último año",
  "The scale doesn't start at zero, so small changes look larger.":
    "La escala no empieza en cero, así que los cambios pequeños se ven más grandes.",
  "How many did better than Bitcoin?": "¿A cuántas les fue mejor que a Bitcoin?",
  "{0} of {1} coins": "{0} de {1} monedas",
  "Bitcoin next to the other large coins, also called Bitcoin dominance":
    "Bitcoin frente a las otras monedas grandes, también llamado dominancia de Bitcoin",
  "Smaller coins usually rise more in good times and fall more in bad ones. Many of those that did well once never came back.":
    "Las monedas más pequeñas suelen subir más en los buenos tiempos y caer más en los malos. Muchas de las que una vez fueron bien nunca se recuperaron.",
  "This is an estimate. It goes by coins that are large today and by how many there are now, so coins that failed since are missing. Stablecoins and copies of other coins don't count.":
    "Es una estimación. Se basa en las monedas que hoy son grandes y en cuántas hay ahora, así que faltan las que fracasaron desde entonces. Las monedas estables y las copias de otras no cuentan.",
  "Of the whole market, with all of those, Bitcoin is {0}.":
    "De todo el mercado, con todas ellas, Bitcoin es el {0}.",
  "It says what prices did, and not what happens next. It is no sign to buy or sell.":
    "Dice lo que hicieron los precios, no lo que viene después. No es una señal para comprar ni vender.",
  "This can't be worked out just now. Try again in a minute.":
    "Esto no se puede calcular ahora mismo. Inténtalo de nuevo en un minuto.",
  "Bitcoin's share of the market over the last year, also called dominance.":
    "La parte de Bitcoin en el mercado durante el último año, también llamada dominancia.",
  "Work out how long your crypto would last if you sold a little every month, also if prices fall, and how much you could take without running out.":
    "Calcula cuánto te durarían tus criptomonedas si vendieras un poco cada mes, también si bajan los precios, y cuánto podrías sacar sin que se acaben.",
  "How long they would last if you sold a little every month.":
    "Cuánto durarían si vendieras un poco cada mes.",
  "How long they would last if you sold a little every month":
    "Cuánto durarían si vendieras un poco cada mes",
  "Prices halve right at the start": "Los precios caen a la mitad justo al principio",
  "The price stays where it is": "El precio se queda donde está",
  "The price falls 10% every year": "El precio baja un 10% cada año",
  "More than {0} years": "Más de {0} años",
  "About {0} years": "Unos {0} años",
  "Less than a month": "Menos de un mes",
  "Your coins would last": "Tus monedas durarían",
  "To make them last {0} years, take at most {1} a month at first.":
    "Para que duren {0} años, saca como máximo {1} al mes al principio.",
  "If it goes differently": "Si las cosas salen de otra manera",
  "Your coins last": "Tus monedas duran",
  "Use the total of my portfolio": "Usar el total de mi portafolio",
  "Your plan": "Tu plan",
  "Your coins are worth": "Tus monedas valen",
  "You need each month": "Necesitas cada mes",
  "The price of your coins": "El precio de tus monedas",
  "rises {0}% a year": "sube un {0}% al año",
  "falls {0}% a year": "baja un {0}% al año",
  "stays the same": "se queda igual",
  "Life gets more expensive each year, in %": "La vida se encarece cada año, en %",
  "Type a number in every field.": "Escribe un número en cada campo.",
  "Nobody knows how prices will move. This is arithmetic and no promise, and crypto has lost more than half of its value several times.":
    "Nadie sabe cómo se moverán los precios. Esto es aritmética y no una promesa, y las criptomonedas ya perdieron más de la mitad de su valor varias veces.",
  "A crash in the first years does the most harm, as you have to sell more coins for the same money. Many people keep a year or two of expenses outside of crypto for that.":
    "Un desplome en los primeros años es lo que más daño hace, porque tienes que vender más monedas por el mismo dinero. Por eso mucha gente guarda uno o dos años de gastos fuera de las criptomonedas.",
  "Selling can mean paying tax, and exchanges keep a fee. Add both to what you need each month.":
    "Vender puede significar pagar impuestos, y las plataformas cobran una comisión. Suma ambas cosas a lo que necesitas cada mes.",
  "MATIC became POL, Toncoin became Gram and Fantom became Sonic. See which coins were renamed or swapped for a new one, and whether you have to do anything.":
    "MATIC ahora es POL, Toncoin es Gram y Fantom es Sonic. Mira qué monedas cambiaron de nombre o por una nueva, y si tienes que hacer algo.",
  "Coins that were renamed or swapped, such as MATIC, and what to do.":
    "Monedas que cambiaron de nombre o por otra, como MATIC, y qué hacer.",
  "Nothing to do": "No hay que hacer nada",
  "Can still be swapped": "Aún se puede cambiar",
  "Not every way works any more": "Ya no funcionan todas las formas",
  "Swapping has ended": "El cambio ya terminó",
  "{0} moved": "{0} cambió de red",
  "{0} is now {1}": "{0} ahora es {1}",
  "{0} became {1}": "{0} pasó a ser {1}",
  "{0} old for {1} new": "{0} antiguas por {1} nuevas",
  "Read more about {0} at {1}": "Leer más sobre {0} en {1}",
  "Coins that were renamed or swapped for a new one, and what you have to do":
    "Monedas que cambiaron de nombre o por una nueva, y qué tienes que hacer",
  "Search by the old or the new name": "Buscar por el nombre antiguo o el nuevo",
  "{0} found": "{0} encontradas",
  "Not on this list. It only has well-known coins, so look on the website of the coin too.":
    "No está en esta lista. Solo tiene monedas conocidas, así que mira también en la página web de la moneda.",
  "Stay safe when you swap": "Cuídate al cambiar",
  "Scammers love these changes. Never follow a link from a message, an ad or a coin that showed up in your wallet. Go to the website of the project yourself.":
    "A los estafadores les encantan estos cambios. Nunca sigas un enlace de un mensaje, un anuncio o una moneda que apareció en tu billetera. Ve tú mismo a la página web del proyecto.",
  "Nobody needs your recovery phrase for a swap. If someone says it has to happen today, take your time.":
    "Nadie necesita tu frase de recuperación para un cambio. Si alguien dice que tiene que ser hoy, tómate tu tiempo.",
  "A swap can count as a sale for your taxes in some countries. Write down the day and how many coins you got.":
    "En algunos países, un cambio puede contar como una venta para tus impuestos. Anota el día y cuántas monedas recibiste.",
  "Checked on {0}. Things may have changed since.":
    "Comprobado el {0}. Puede haber cambiado desde entonces.",
  "Only the name changed. Your coins and your address are the same. There is nothing to swap or claim, so whoever asks you to is a scammer.":
    "Solo cambió el nombre. Tus monedas y tu dirección son las mismas. No hay nada que cambiar ni reclamar, así que quien te lo pida es un estafador.",
  "On MANTRA's own network and at exchanges it happened by itself. Each coin became four, worth a quarter each. The old coin on Ethereum could only be moved until January 15, 2026.":
    "En la propia red de MANTRA y en las plataformas ocurrió solo. Cada moneda se convirtió en cuatro, que valen un cuarto cada una. La moneda antigua en Ethereum solo se pudo mover hasta el 15 de enero de 2026.",
  "Many exchanges swapped it for you. In your own wallet you do it yourself, on Vaulta's page. There is no last day.":
    "Muchas plataformas la cambiaron por ti. En tu propia billetera lo haces tú, en la página de Vaulta. No hay fecha límite.",
  "The old Fantom network was switched off on June 30, 2026, and coins still on it can't be swapped any more. FTM on Ethereum still can.":
    "La antigua red de Fantom se apagó el 30 de junio de 2026, y las monedas que quedaron en ella ya no se pueden cambiar. Las FTM en Ethereum todavía sí.",
  "On the Polygon network it happened by itself. MATIC on Ethereum you swap yourself, on Polygon's page. There is no last day so far.":
    "En la red Polygon ocurrió solo. Las MATIC en Ethereum las cambias tú, en la página de Polygon. Por ahora no hay fecha límite.",
  "You swap it yourself, and waiting costs you: since September 2025 a part is kept back, and it grows by one percentage point every three months. In the autumn of 2026 it was 5%.":
    "La cambias tú, y esperar te cuesta: desde septiembre de 2025 se quedan con una parte, que crece un punto porcentual cada tres meses. En el otoño de 2026 era un 5%.",
  "You don't have to. Both are stablecoins at about $1, and DAI goes on. Some exchanges, such as Binance, only have the new one.":
    "No tienes que hacerlo. Las dos son monedas estables de alrededor de $1, y DAI sigue existiendo. Algunas plataformas, como Binance, solo tienen la nueva.",
  "Swapping was stopped in September 2026 after a theft from the swap itself. Wait until the project says that it works again, and don't use any other page for it.":
    "El cambio se detuvo en septiembre de 2026 tras un robo en el propio sistema de cambio. Espera a que el proyecto diga que vuelve a funcionar, y no uses ninguna otra página para ello.",
  "It happened by itself, and your wallet still works. You may only have to change the name of the network in it.":
    "Ocurrió solo, y tu billetera sigue funcionando. Quizás solo tengas que cambiar en ella el nombre de la red.",
  "In your own wallet you swap it yourself. The page for it was promised until July 2025, so ask Galxe whether it still works.":
    "En tu propia billetera la cambias tú. La página para eso se prometió hasta julio de 2025, así que pregunta a Galxe si todavía funciona.",
  "It moved from Ethereum to Solana, so you need a Solana wallet for the new one. You swap it yourself, and there is no last day.":
    "Se mudó de Ethereum a Solana, así que necesitas una billetera de Solana para la nueva. La cambias tú, y no hay fecha límite.",
  "The name stayed, but it moved from Ethereum to Enjin's own network. You swap it yourself, best in the Enjin wallet. Ask your exchange which of the two it takes before you send any.":
    "El nombre se quedó, pero se mudó de Ethereum a la propia red de Enjin. La cambias tú, mejor en la billetera de Enjin. Pregunta a tu plataforma cuál de las dos acepta antes de enviar.",
  "EFI on Ethereum you swap yourself, best in the Enjin wallet. On its own network it happened by itself.":
    "Las EFI en Ethereum las cambias tú, mejor en la billetera de Enjin. En su propia red ocurrió solo.",
  "You swap it yourself, on Golem's page. There is no last day.":
    "La cambias tú, en la página de Golem. No hay fecha límite.",
  "Swapping has ended. It was open for years, until those who run Aave voted to close it.":
    "El cambio ya terminó. Estuvo abierto durante años, hasta que quienes dirigen Aave votaron por cerrarlo.",
  "Your new average price, before you buy.": "Tu nuevo precio promedio, antes de comprar.",
  "That is what it costs now.": "Eso es lo que cuesta ahora.",
  "The price has to rise {0} until your coins are worth what you paid.":
    "El precio tiene que subir {0} para que tus monedas valgan lo que pagaste.",
  "The price can fall {0} until your coins are worth less than you paid.":
    "El precio puede bajar {0} antes de que tus monedas valgan menos de lo que pagaste.",
  "Your average price now": "Tu precio promedio ahora",
  "You'd get": "Recibirías",
  "You'd have": "Tendrías",
  "Your new average price: {0}": "Tu nuevo precio promedio: {0}",
  "If you spent another amount": "Si gastaras otra cantidad",
  "You spend": "Gastas",
  "New average price": "Nuevo precio promedio",
  "Your purchase": "Tu compra",
  "You spend, in {0}": "Gastas, en {0}",
  "Price of one coin, in {0}": "Precio de una moneda, en {0}",
  "Folioheron doesn't know what your {0} cost.": "Folioheron no sabe cuánto costaron tus {0}.",
  "This goes by {0} of your {1} {2}, as nobody wrote down what the others cost.":
    "Esto se basa en {0} de tus {1} {2}, porque nadie anotó cuánto costaron las demás.",
  "See your new average price before you buy. Nothing is bought.":
    "Mira tu nuevo precio promedio antes de comprar. No se compra nada.",
  "Add a coin to your portfolio first. Then you can see what buying more would do.":
    "Agrega primero una moneda a tu portafolio. Luego podrás ver qué pasaría al comprar más.",
  "A lower average looks good, but it also means more of your money is in this one coin. If it keeps falling, you lose more.":
    "Un promedio más bajo se ve bien, pero también significa que más de tu dinero está en esta sola moneda. Si sigue bajando, pierdes más.",
  "An exchange keeps a fee, so you'd get a little less. Add the fee to the price to be exact.":
    "Una plataforma cobra una comisión, así que recibirías un poco menos. Suma la comisión al precio para ser exacto.",
  "Some countries don't go by an average for taxes. What if I sold today? shows it the way yours does.":
    "Algunos países no usan un promedio para los impuestos. ¿Y si vendiera hoy? lo muestra como lo hace el tuyo.",
  Day: "Día",
  "Price in US dollars": "Precio en dólares",
  "What one {0} cost around noon UTC each day. From DefiLlama.":
    "Lo que costó una unidad de {0} cada día alrededor del mediodía UTC. De DefiLlama.",
  "Nobody recorded prices for this coin.": "Nadie registró precios para esta moneda.",
  "What will my exchange charge me?": "¿Cuánto me cobrará mi plataforma?",
  "Compare what Coinbase, Kraken, Binance and other crypto exchanges keep of the same purchase, and see how to pay less.":
    "Compara lo que se quedan Coinbase, Kraken, Binance y otras plataformas cripto de la misma compra y descubre cómo pagar menos.",
  "What Coinbase, Kraken, Binance and others keep of the same purchase.":
    "Lo que se quedan Coinbase, Kraken, Binance y otras de la misma compra.",
  "What each one keeps of the same purchase, if you're new there":
    "Lo que se queda cada una de la misma compra, si eres cliente nuevo",
  "Buy at once": "Comprar al instante",
  "Name a price and wait": "Poner un precio y esperar",
  "Simple screen": "Pantalla sencilla",
  "Fees at {0}": "Comisiones en {0}",
  "You buy for": "Compras por",
  "Type an amount above zero.": "Escribe una cantidad mayor que cero.",
  "How to pay less": "Cómo pagar menos",
  "Most exchanges have two screens. The simple one with a big Buy button usually costs the most. The other is called Advanced, Pro or Trade, and the same account works there.":
    "La mayoría de las plataformas tienen dos pantallas. La sencilla, con un gran botón de Comprar, suele ser la más cara. La otra se llama Advanced, Pro o Trade, y funciona con la misma cuenta.",
  "On the simple screen a part of the cost often hides in the price. Compare the price you are offered with the one on Market Watch before you press Buy.":
    "En la pantalla sencilla, una parte del costo suele esconderse en el precio. Compara el precio que te ofrecen con el del mercado aquí en Folioheron antes de comprar.",
  "Naming a price and waiting is called a limit order. It costs less, but it may never be filled.":
    "Poner un precio y esperar se llama orden límite. Cuesta menos, pero puede que nunca se cumpla.",
  "Paying by card costs extra nearly everywhere, often 2% to 4%. A bank transfer is usually free.":
    "Pagar con tarjeta cuesta más en casi todas partes, a menudo entre 2% y 4%. Una transferencia bancaria suele ser gratis.",
  "Taking coins out to your own wallet costs a fee too, and it differs a lot between exchanges.":
    "Sacar monedas a tu propia billetera también tiene una comisión, y varía mucho entre plataformas.",
  "Folioheron isn't paid by any of them. A low fee doesn't make an exchange safe, and not every one takes people from your country.":
    "Ninguna de ellas le paga a Folioheron. Una comisión baja no hace segura a una plataforma, y no todas aceptan a personas de tu país.",
  "Not for people in the United States": "No para personas en Estados Unidos",
  "In the United States": "En Estados Unidos",
  "In Latin America": "En América Latina",
  "In many countries": "En muchos países",
  "In Europe": "En Europa",
  "In the EU and the UK": "En la UE y el Reino Unido",
  "In Brazil, India and some other countries": "En Brasil, India y algunos otros países",
  "In the United States and some other countries": "En Estados Unidos y algunos otros países",
  "In Brazil": "En Brasil",
  "A Bitcoin fund or the coin itself?": "¿Un fondo de Bitcoin o la propia moneda?",
  "What Bitcoin funds at banks and brokers, such as IBIT and FBTC, cost each year, next to buying and keeping the coin yourself.":
    "Lo que cuestan al año los fondos de Bitcoin de bancos y corredores, como IBIT y FBTC, frente a comprar y guardar la moneda tú mismo.",
  "What funds such as IBIT cost each year, also called ETFs.":
    "Lo que cuestan al año fondos como IBIT, también llamados ETF.",
  "What a fund at your bank or broker costs, next to owning the coin":
    "Lo que cuesta un fondo en tu banco o corredor, frente a tener la moneda",
  "Years you keep it": "Años que lo guardas",
  "What an exchange charges you, in %": "Lo que te cobra una plataforma, en %",
  "A fund like {0}, over {1} years": "Un fondo como {0}, en {1} años",
  "{0}% every year, taken out of the fund a little each day":
    "{0}% cada año, que se saca del fondo un poco cada día",
  "The coin itself": "La propia moneda",
  "Sold in the United States": "Se venden en Estados Unidos",
  "Sold in Europe": "Se venden en Europa",
  Fund: "Fondo",
  "Each year": "Cada año",
  "Over {0} years": "En {0} años",
  "What else is different": "Qué más es diferente",
  "With a fund you own a share of a fund that holds bitcoins. You can't send or spend them. There is no recovery phrase to lose either.":
    "Con un fondo tienes una parte de un fondo que guarda bitcoins. No puedes enviarlos ni gastarlos. Tampoco hay una frase de recuperación que perder.",
  "With the coin in your own wallet nobody can freeze it, and nobody can help you if you lose the phrase.":
    "Con la moneda en tu propia billetera nadie puede congelarla, y nadie puede ayudarte si pierdes la frase.",
  "A fund can sit in many retirement or savings accounts, which can save you tax. In some countries, coins kept for long are taxed less than funds. Look up the rules in yours.":
    "Un fondo cabe en muchas cuentas de jubilación o de ahorro, lo que puede ahorrarte impuestos. En algunos países, las monedas guardadas mucho tiempo pagan menos impuestos que los fondos. Consulta las reglas del tuyo.",
  "Funds trade when the stock market is open. Bitcoin's price also moves at night and on weekends.":
    "Los fondos se negocian cuando la bolsa está abierta. El precio de Bitcoin también se mueve de noche y en fin de semana.",
  "Your broker may add its own fee, and you pay a little more than you'd get when selling, for both.":
    "Tu corredor puede agregar su propia comisión, y en ambos casos pagas un poco más de lo que recibirías al vender.",
  "These amounts go by a price that stays the same. If it rises, a yearly fee takes more. This is no advice to buy either.":
    "Estas cantidades suponen un precio que no cambia. Si sube, una comisión anual se lleva más. No es un consejo para comprar ninguno de los dos.",
  "Is it worth mining Bitcoin at home?": "¿Vale la pena minar Bitcoin en casa?",
  "Enter what your electricity costs and see whether a Bitcoin mining machine would make or lose money today, and how long it takes to pay for itself.":
    "Escribe cuánto te cuesta la electricidad y mira si una máquina para minar Bitcoin ganaría o perdería dinero hoy, y cuánto tarda en pagarse sola.",
  "What a machine earns today, less what its electricity costs.":
    "Lo que gana hoy una máquina, menos lo que cuesta su electricidad.",
  "What a machine earns today, less what its electricity costs":
    "Lo que gana hoy una máquina, menos lo que cuesta su electricidad",
  "{0} days": "{0} días",
  "You'd make about {0} a month": "Ganarías unos {0} al mes",
  "You'd lose about {0} a month": "Perderías unos {0} al mes",
  "The machine would be paid for after: {0}. That is if nothing changed, though it always does.":
    "La máquina se pagaría en: {0}. Eso si nada cambiara, aunque siempre cambia.",
  "The electricity costs more than the bitcoins are worth, so the machine never pays for itself.":
    "La electricidad cuesta más de lo que valen los bitcoins, así que la máquina nunca se paga sola.",
  "Type what the machine costs to see how long it takes to pay for itself.":
    "Escribe cuánto cuesta la máquina para ver cuánto tarda en pagarse sola.",
  "How that adds up": "Cómo sale la cuenta",
  "Mined each day": "Minado al día",
  "Electricity each day": "Electricidad al día",
  "Electricity may cost at most, per kWh": "Precio máximo de la electricidad, por kWh",
  "Mined in a year": "Minado en un año",
  "Bitcoins you could buy for the price of the machine":
    "Bitcoins que podrías comprar por el precio de la máquina",
  "Your machine": "Tu máquina",
  Machine: "Máquina",
  "Electricity per kWh, in {0}": "Electricidad por kWh, en {0}",
  "Price of the machine, in {0}": "Precio de la máquina, en {0}",
  "It uses {0} watts all day and night. The price per kWh is on your electricity bill.":
    "Consume {0} vatios día y noche. El precio por kWh está en tu factura de la luz.",
  "The more machines there are in the world, the less each one earns. In most years that share shrank quickly, so a machine earns less every month.":
    "Cuantas más máquinas hay en el mundo, menos gana cada una. En la mayoría de los años esa parte se redujo rápido, así que una máquina suele ganar menos cada mes.",
  "In 2028 the new bitcoins in each block are cut in half, and so is what you'd earn.":
    "En 2028, los bitcoins nuevos de cada bloque se reducen a la mitad, y también lo que ganarías.",
  "The large machines are as loud as a vacuum cleaner, get as hot as a heater and need a strong circuit of their own. One with Hyd in its name also needs water cooling.":
    "Las máquinas grandes hacen tanto ruido como una aspiradora, calientan como un calefactor y necesitan un circuito eléctrico propio y potente. Las que llevan Hyd en el nombre necesitan además refrigeración por agua.",
  "Be careful with websites that mine for you, called cloud mining. Many of them are scams.":
    "Ten cuidado con los sitios que minan por ti, lo que se llama minería en la nube. Muchos son estafas.",
  "Bitcoins you mine are taxed as income in many countries.":
    "En muchos países, los bitcoins que minas pagan impuestos como ingresos.",
  "This goes by how hard mining is now and takes off {0}% for the group you mine in, called a pool. Fees that people pay for transactions add about one percent, which is left out.":
    "Se basa en lo difícil que es minar ahora y descuenta {0}% para el grupo con el que minas, llamado pool. Las comisiones que la gente paga por sus transacciones suman cerca de un uno por ciento, que aquí no se cuenta.",
  "Prices of machines are from {0}.": "Los precios de las máquinas son del {0}.",
  "Pick a day of the year": "Elige un día del año",
  "Bitcoin on this day": "Bitcoin un día como hoy",
  "What Bitcoin cost on today's date in every year since 2013, or on any other day you pick, and what happened in crypto on that day.":
    "Lo que costaba Bitcoin en la fecha de hoy cada año desde 2013, o en cualquier otro día que elijas, y qué pasó ese día en el mundo cripto.",
  "The price on the same date in earlier years, and what happened.":
    "El precio en la misma fecha de años anteriores, y qué pasó.",
  "What it cost on the same date in earlier years, and what happened":
    "Lo que costaba en la misma fecha de años anteriores, y qué pasó",
  "Since then": "Desde entonces",
  "There is no price for this day.": "No hay ningún precio para este día.",
  "Pick a day": "Elige un día",
  "What happened": "Qué pasó",
  "What happened on {0}": "Qué pasó el {0}",
  "Nothing big that is on our list.": "Nada importante que esté en nuestra lista.",
  "Before that: {0}": "Antes: {0}",
  "After that: {0}": "Después: {0}",
  "Bitcoin's price on {0}": "El precio de Bitcoin el {0}",
  "Each price is from around noon in London.":
    "Cada precio es de alrededor del mediodía en Londres.",
  "If you show prices in another currency, all of them go by what a dollar costs today.":
    "Si ves los precios en otra moneda, todos usan lo que cuesta un dólar hoy.",
  "What a price did in the past says nothing about what it does next.":
    "Lo que hizo un precio en el pasado no dice nada de lo que hará después.",
  Milestones: "Metas redondas",
  "When all your coins together pass a round number, such as $10,000":
    "Cuando todas tus monedas juntas pasan un número redondo, como $10,000",
  "All your coins together pass a round number": "Todas tus monedas juntas pasan un número redondo",
  "You hear about each number once, such as $1,000, $2,500, $5,000 and $10,000, in the currency you see now. It goes by what you have, so buying more counts too.":
    "Te avisa una vez por cada número, como $1,000, $2,500, $5,000 y $10,000, en la moneda en que ves los precios ahora. Se basa en lo que tienes, así que comprar más también cuenta.",
  "Your coins passed {0}": "Tus monedas pasaron de {0}",
  "Together they are worth {0} now.": "Juntas valen {0} ahora.",
  "The next round number is {0}.": "El próximo número redondo es {0}.",
  "The website bitcoin.org was registered.": "Se registró el sitio bitcoin.org.",
  "Satoshi Nakamoto published the paper that describes Bitcoin.":
    "Satoshi Nakamoto publicó el documento que describe Bitcoin.",
  "The first Bitcoin block was made.": "Se creó el primer bloque de Bitcoin.",
  "The first Bitcoin payment: Satoshi Nakamoto sent 10 bitcoins to Hal Finney.":
    "El primer pago con Bitcoin: Satoshi Nakamoto le envió 10 bitcoins a Hal Finney.",
  "Two pizzas were bought for 10,000 bitcoins. Fans call it Bitcoin Pizza Day.":
    "Alguien compró dos pizzas por 10,000 bitcoins. Los aficionados lo llaman el Bitcoin Pizza Day.",
  "One bitcoin cost $1 for the first time.": "Un bitcoin costó $1 por primera vez.",
  "The first Bitcoin halving, from 50 to 25 new bitcoins a block.":
    "El primer halving de Bitcoin, de 50 a 25 bitcoins nuevos por bloque.",
  "US police closed Silk Road, a black market that ran on Bitcoin.":
    "La policía de Estados Unidos cerró Silk Road, un mercado negro que funcionaba con Bitcoin.",
  "Mt. Gox, once the largest exchange, filed for bankruptcy.":
    "Mt. Gox, que fue la plataforma más grande, se declaró en quiebra.",
  "Ethereum started.": "Ethereum empezó a funcionar.",
  "The DAO, a large fund on Ethereum, was hacked.": "Hackearon The DAO, un gran fondo en Ethereum.",
  "The second Bitcoin halving, from 25 to 12.5 new bitcoins a block.":
    "El segundo halving de Bitcoin, de 25 a 12.5 bitcoins nuevos por bloque.",
  "Almost 120,000 bitcoins were stolen from the exchange Bitfinex.":
    "Robaron casi 120,000 bitcoins de la plataforma Bitfinex.",
  "Bitcoin Cash split off from Bitcoin.": "Bitcoin Cash se separó de Bitcoin.",
  "Bitcoin came close to $20,000, its record for three years.":
    "Bitcoin se acercó a $20,000, su récord durante tres años.",
  "Coins worth about $500 million were stolen from Coincheck in Japan.":
    "Robaron monedas por unos $500 millones de Coincheck, en Japón.",
  "Facebook announced Libra, a coin of its own that never came.":
    "Facebook anunció Libra, una moneda propia que nunca llegó.",
  "Bitcoin lost more than a third in a day as Covid scared the markets.":
    "Bitcoin perdió más de un tercio en un día, cuando el covid asustó a los mercados.",
  "The third Bitcoin halving, from 12.5 to 6.25 new bitcoins a block.":
    "El tercer halving de Bitcoin, de 12.5 a 6.25 bitcoins nuevos por bloque.",
  "MicroStrategy announced its first purchase of Bitcoin.":
    "MicroStrategy anunció su primera compra de Bitcoin.",
  "Bitcoin went above $20,000 for the first time.": "Bitcoin pasó de $20,000 por primera vez.",
  "Tesla said that it had bought Bitcoin for $1.5 billion.":
    "Tesla dijo que había comprado Bitcoin por $1,500 millones.",
  "Coinbase went on the stock market.": "Coinbase salió a la bolsa.",
  "Ethereum began to destroy a part of every network fee.":
    "Ethereum empezó a destruir una parte de cada comisión de red.",
  "Bitcoin became legal tender in El Salvador.":
    "Bitcoin se volvió moneda de curso legal en El Salvador.",
  "China declared all crypto trading illegal.":
    "China declaró ilegal todo el comercio con criptomonedas.",
  "The first US fund that follows Bitcoin futures started.":
    "Empezó el primer fondo de Estados Unidos que sigue los futuros de Bitcoin.",
  "Bitcoin reached about $69,000, its record for more than two years.":
    "Bitcoin llegó a unos $69,000, su récord durante más de dos años.",
  "The stablecoin TerraUSD fell far below $1 and never came back.":
    "La moneda estable TerraUSD cayó muy por debajo de $1 y nunca se recuperó.",
  "The lender Celsius stopped paying out its customers.":
    "La empresa de préstamos Celsius dejó de pagarles a sus clientes.",
  "Ethereum stopped mining and moved to staking, known as the Merge.":
    "Ethereum dejó la minería y pasó al staking, lo que se conoce como la Fusión (the Merge).",
  "The exchange FTX filed for bankruptcy.": "La plataforma FTX se declaró en quiebra.",
  "The stablecoin USDC fell below $0.90 for a short time.":
    "La moneda estable USDC cayó por debajo de $0.90 por poco tiempo.",
  "A US judge ruled that XRP sold on exchanges is no security.":
    "Una jueza de Estados Unidos decidió que XRP vendido en plataformas no es un valor financiero.",
  "Binance pleaded guilty in the US and its founder stepped down.":
    "Binance se declaró culpable en Estados Unidos y su fundador dejó el cargo.",
  "The US allowed funds that hold Bitcoin.":
    "Estados Unidos permitió los fondos que tienen Bitcoin.",
  "Sam Bankman-Fried, the founder of FTX, got 25 years in prison.":
    "Sam Bankman-Fried, fundador de FTX, fue condenado a 25 años de prisión.",
  "The fourth Bitcoin halving, from 6.25 to 3.125 new bitcoins a block.":
    "El cuarto halving de Bitcoin, de 6.25 a 3.125 bitcoins nuevos por bloque.",
  "Funds that hold ether started trading in the US.":
    "Los fondos que tienen ether empezaron a negociarse en Estados Unidos.",
  "Bitcoin went above $100,000 for the first time.": "Bitcoin pasó de $100,000 por primera vez.",
  "Ether worth about $1.5 billion was stolen from the exchange Bybit.":
    "Robaron ether por unos $1,500 millones de la plataforma Bybit.",
  "The US president ordered a national Bitcoin reserve.":
    "El presidente de Estados Unidos ordenó una reserva nacional de Bitcoin.",
  "Ethereum got its large update called Pectra.":
    "Ethereum recibió su gran actualización, llamada Pectra.",
  "The US got its first law for stablecoins, the GENIUS Act.":
    "Estados Unidos aprobó su primera ley para monedas estables, la GENIUS Act.",
  "Bitcoin went above $126,000, a new record.": "Bitcoin pasó de $126,000, un nuevo récord.",
  "More borrowed bets were wiped out in a day than ever before.":
    "Nunca antes se habían liquidado en un día tantas apuestas hechas con dinero prestado.",
  "24-hour drop": "Caída en 24 horas",
  Varies: "Varía",
  "When you buy, and about the same again if you sell. Keeping it costs nothing.":
    "Al comprar, y más o menos lo mismo otra vez si vendes. Guardarla no cuesta nada.",
  "After less than a year the fund has cost you more than buying the coin.":
    "En menos de un año, el fondo te habrá costado más que comprar la moneda.",
  "After about {0} years the fund has cost you more than buying the coin.":
    "Después de unos {0} años, el fondo te habrá costado más que comprar la moneda.",
  "Is this crypto website real?": "¿Es real esta página de criptomonedas?",
  "Paste a link to see whether it is the official address of Coinbase, Binance, MetaMask, Ledger or another well-known name, or only looks like it. The link never leaves your browser.":
    "Pega un enlace para ver si es la dirección oficial de Coinbase, Binance, MetaMask, Ledger u otro nombre conocido, o si solo se parece. El enlace nunca sale de tu navegador.",
  "Is this website real?": "¿Es real esta página web?",
  "See whether a link leads to a well-known exchange or wallet, or to a copy":
    "Mira si un enlace lleva a una plataforma o billetera conocida, o a una copia",
  "Whether a link leads to a real exchange or wallet, or to a copy.":
    "Si un enlace lleva a una plataforma o billetera real, o a una copia.",
  "{0} is only written in front. What counts is the end, and that is {1}.":
    "{0} solo está escrito delante. Lo que cuenta es el final, y ese es {1}.",
  "An exchange or a wallet wouldn't ask you to sign in on such a page.":
    "Una plataforma o una billetera no te pediría iniciar sesión en una página así.",
  "Anyone can make a page there for free": "Cualquiera puede crear una página ahí gratis",
  "Before you sign in, look at the top of your browser once more: the same has to be there.":
    "Antes de iniciar sesión, mira otra vez la parte de arriba de tu navegador: tiene que poner lo mismo.",
  "Being on this list only means that the address is right, not that we recommend it.":
    "Estar en esta lista solo significa que la dirección es correcta, no que la recomendemos.",
  "But an email can show any sender, also a false one. Don't click on links in it. Go to the website yourself.":
    "Pero un correo puede mostrar cualquier remitente, también uno falso. No hagas clic en sus enlaces. Ve tú a la página web.",
  "Companies use their name. Don't type anything there.":
    "Las empresas usan su nombre. No escribas nada ahí.",
  "Copy the whole link again, such as https://example.com":
    "Copia otra vez el enlace completo, como https://example.com",
  "Don't open it to find out. Ask whoever sent it for the whole address.":
    "No lo abras para averiguarlo. Pide la dirección completa a quien te lo envió.",
  "Don't sign in there: it isn't an address of {0} we know":
    "No inicies sesión ahí: no es una dirección de {0} que conozcamos",
  "Everything before the @ is ignored. This leads to {0}, not to {1}.":
    "Todo lo que está antes de la @ se ignora. Esto lleva a {0}, no a {1}.",
  "Everything is checked in your browser. The link isn't opened or sent to anyone.":
    "Todo se revisa en tu navegador. El enlace no se abre ni se envía a nadie.",
  "Folioheron doesn't know {0}": "Folioheron no conoce {0}",
  "Go to the real {0}": "Ir al verdadero {0}",
  "How to stay safe": "Cómo protegerte",
  "It can belong to someone else who is honest. If you were looking for {0}, go to {1}.":
    "Puede ser de otra persona o empresa honesta. Si buscabas {0}, ve a {1}.",
  "It has accents or letters of another alphabet in it": "Tiene acentos o letras de otro alfabeto",
  "It has the name {0} in it, but isn't an address of theirs we know":
    "Lleva el nombre {0}, pero no es una dirección suya que conozcamos",
  "It has the name in it, but {0} uses {1}. Anyone can buy an address with a famous name in it.":
    "Lleva el nombre, pero {0} usa {1}. Cualquiera puede comprar una dirección con un nombre famoso.",
  "It is a number instead of a name": "Es un número en lugar de un nombre",
  "It is spelled almost like {0}, but not quite. Scammers buy such addresses and hope that nobody looks closely.":
    "Se escribe casi como {0}, pero no igual. Los estafadores compran direcciones así y esperan que nadie se fije bien.",
  "Link or email address": "Enlace o dirección de correo",
  "No real website asks for your recovery phrase, also not to check or save it.":
    "Ninguna página real te pide tu frase de recuperación, tampoco para revisarla o guardarla.",
  "Paste it here, without opening it": "Pégalo aquí, sin abrirlo",
  "Read an address from the end. In login.example.com the owner is example.com, and whatever is before that can be anything.":
    "Lee una dirección desde el final. En login.example.com el dueño es example.com, y lo que va antes puede ser cualquier cosa.",
  "Some look just like ours, so the address can seem to be another one.":
    "Algunas se ven igual que las nuestras, así que la dirección puede parecer otra.",
  "That doesn't mean it is bad, and it doesn't mean it is safe. Search for its name together with the word “scam”, and ask someone you trust.":
    "Eso no significa que sea mala ni que sea segura. Busca su nombre junto con la palabra «estafa» y pregunta a alguien de confianza.",
  "That isn't the address of a website": "Eso no es la dirección de una página web",
  "The first result of a search can be an advert that a scammer paid for. Save the real address as a bookmark and use that.":
    "El primer resultado de una búsqueda puede ser un anuncio pagado por un estafador. Guarda la dirección real en tus favoritos y usa esa.",
  "The real addresses": "Las direcciones reales",
  "The small lock in the browser only says that nobody can listen in. Fake websites have it too.":
    "El pequeño candado del navegador solo dice que nadie puede espiar la conexión. Las páginas falsas también lo tienen.",
  "This is a real address of {0}": "Esta es una dirección real de {0}",
  "This short link hides where it leads": "Este enlace corto esconde a dónde lleva",
  "What is after the @ belongs to {0}": "Lo que va después de la @ es de {0}",
  Exchanges: "Plataformas",
  Others: "Otras",
  "Get paid in crypto with a QR code": "Cobra en criptomonedas con un código QR",
  "Make a payment request for Bitcoin, Ethereum, USDC, Solana and more: type your address and an amount in your own money, and let the other side scan the code. Free, without an account.":
    "Crea una solicitud de pago para Bitcoin, Ethereum, USDC, Solana y más: escribe tu dirección y una cantidad en tu moneda, y deja que la otra persona escanee el código. Gratis y sin cuenta.",
  "Get paid in crypto": "Cobrar en criptomonedas",
  "A payment request with a code that the other side scans":
    "Una solicitud de pago con un código que la otra persona escanea",
  "A payment request with a code that the other side scans.":
    "Una solicitud de pago con un código que la otra persona escanea.",
  "about {0}": "unos {0}",
  "Code to scan with a wallet": "Código para escanear con una billetera",
  coins: "monedas",
  "Compare the address on the request with the one in your wallet before you show it to anyone. A payment to a wrong address can't be undone.":
    "Compara la dirección de la solicitud con la de tu billetera antes de mostrársela a nadie. Un pago a una dirección equivocada no se puede deshacer.",
  "Copied. Paste it into an email or a chat.": "Copiado. Pégalo en un correo o un chat.",
  "Copy as a message": "Copiar como mensaje",
  "Counted in": "Contado en",
  "How much": "Cuánto",
  "If the address belongs to an exchange, it only takes certain coins and networks. For XRP it also needs a number, called a tag, which isn't in this code.":
    "Si la dirección es de una plataforma, solo acepta ciertas monedas y redes. Para XRP también hace falta un número, llamado etiqueta o tag, que no está en este código.",
  "In many countries, being paid in crypto counts as income for your taxes.":
    "En muchos países, cobrar en criptomonedas cuenta como ingreso para tus impuestos.",
  "In your wallet or at your exchange, choose “Receive” and copy the address there.":
    "En tu billetera o plataforma, elige «Recibir» y copia la dirección ahí.",
  "Only on the {0} network": "Solo en la red {0}",
  "Only the address, if a wallet can't read it":
    "Solo la dirección, si una billetera no puede leerlo",
  "Please pay {0}": "Por favor, paga {0}",
  "Please send {0} on the {1} network to this address:":
    "Por favor, envía {0} por la red {1} a esta dirección:",
  "Prices change by the minute. The number of coins stays as it was when you made the request.":
    "Los precios cambian cada minuto. La cantidad de monedas queda como estaba cuando hiciste la solicitud.",
  "That isn't an address coins can be sent to":
    "Esa no es una dirección a la que se puedan enviar monedas",
  "The address and the amount": "La dirección y la cantidad",
  "The code only holds the address. Type the amount yourself.":
    "El código solo contiene la dirección. Escribe tú la cantidad.",
  "The request is made in your browser. Nothing you type is sent to Folioheron.":
    "La solicitud se crea en tu navegador. Nada de lo que escribes se envía a Folioheron.",
  "This browser didn't allow that.": "Este navegador no lo permitió.",
  "Type how much you want to get.": "Escribe cuánto quieres recibir.",
  "Wait until the coins show up in your own wallet before you hand anything over. A picture of a payment proves nothing.":
    "Espera a que las monedas aparezcan en tu propia billetera antes de entregar nada. Una foto de un pago no prueba nada.",
  "We don't know the price right now. Count it in {0} instead.":
    "Ahora mismo no sabemos el precio. Cuéntalo en {0}.",
  "What the code holds": "Qué contiene el código",
  "What you are owed": "Lo que te deben",
  "What you want to get": "Lo que quieres recibir",
  "Your own address, where the coins should arrive":
    "Tu propia dirección, donde deben llegar las monedas",
  "Your payment request": "Tu solicitud de pago",
  "Answer a few simple questions about your savings and debts, and see an amount you could lose without it hurting you. Nothing you type leaves your browser.":
    "Responde unas preguntas sencillas sobre tus ahorros y deudas, y mira una cantidad que podrías perder sin que te haga daño. Nada de lo que escribes sale de tu navegador.",
  "How much should I put into crypto?": "¿Cuánto debería poner en criptomonedas?",
  "How much should I put in?": "¿Cuánto debería poner?",
  "About your money": "Sobre tu dinero",
  "A credit card or a loan like it often costs 15 to 30% a year. Paying it back earns you just that, for certain. No coin can promise as much.":
    "Una tarjeta de crédito o un préstamo parecido suele costar entre 15 y 30% al año. Al pagarlo te ahorras justo eso, con seguridad. Ninguna moneda puede prometer tanto.",
  "All your crypto": "Todas tus criptomonedas",
  "An amount you could lose without it hurting you":
    "Una cantidad que podrías perder sin que te haga daño",
  "An amount you could lose without it hurting you.":
    "Una cantidad que podrías perder sin que te haga daño.",
  "Bitcoin has lost about {0}% of its value several times, and many smaller coins never came back. Only put in what you could do without.":
    "Bitcoin ha perdido cerca del {0}% de su valor varias veces, y muchas monedas pequeñas nunca se recuperaron. Pon solo lo que no te haría falta.",
  "If you are more careful, or bolder": "Si eres más prudente, o más atrevido",
  "I have expensive debts, such as on a credit card":
    "Tengo deudas caras, como las de una tarjeta de crédito",
  "In a crash like earlier ones, {0} of your crypto could be gone. If that would keep you awake at night, put in less.":
    "En una caída como las anteriores, podrías perder {0} de tus criptomonedas. Si eso no te dejaría dormir, pon menos.",
  "It is {0}% of what you could invest. Even the bolder advice stops at 5%, which would be {1} for you.":
    "Es el {0}% de lo que podrías invertir. Hasta el consejo más atrevido se detiene en 5%, que en tu caso serían {1}.",
  "Lost in a crash of {0}%": "Perdido en una caída del {0}%",
  "Never borrow money to buy crypto, whoever tells you to.":
    "Nunca pidas dinero prestado para comprar criptomonedas, te lo diga quien te lo diga.",
  "Nothing yet: pay off your debts first": "Todavía nada: paga primero tus deudas",
  "Nothing yet: put something aside first": "Todavía nada: ahorra primero un poco",
  "Nothing you type is saved or sent to Folioheron.":
    "Nada de lo que escribes se guarda ni se envía a Folioheron.",
  Part: "Parte",
  "Parts of the {0} that are left after your expenses and what you need soon":
    "Partes de los {0} que quedan después de tus gastos y de lo que necesitas pronto",
  "This is a rule of thumb, not advice for you in person. It sets aside {0} months of expenses and what you need soon, and takes 3% of the rest.":
    "Es una regla general, no un consejo personal. Aparta {0} meses de gastos y lo que necesitas pronto, y toma el 3% del resto.",
  "Up to about {0}": "Hasta unos {0}",
  "What you already have in crypto": "Lo que ya tienes en criptomonedas",
  "What you'll need of them within five years":
    "Lo que necesitarás de ellos en los próximos cinco años",
  "What you spend in a month": "Lo que gastas en un mes",
  "You already have enough in crypto": "Ya tienes suficiente en criptomonedas",
  "You don't have to buy at once. The same small amount every month means that you never put in everything on a bad day.":
    "No tienes que comprar todo de una vez. Con la misma cantidad pequeña cada mes, nunca lo pones todo en un mal día.",
  "You're {0} short of {1} months of expenses and what you need soon. Without that you might have to sell your coins just when they are down.":
    "Te faltan {0} para cubrir {1} meses de gastos y lo que necesitas pronto. Sin eso, quizá tengas que vender tus monedas justo cuando están bajas.",
  "Your savings are just enough for {0} months of expenses and what you need soon.":
    "Tus ahorros alcanzan justo para {0} meses de gastos y lo que necesitas pronto.",
  "Your savings, without crypto": "Tus ahorros, sin criptomonedas",
  "Crypto for your children": "Criptomonedas para tus hijos",
  "{0} left to set aside": "Te quedan {0} para apartar",
  "Add a coin to your portfolio first. Then you can set some of it aside.":
    "Agrega primero una moneda a tu portafolio. Después puedes apartar una parte.",
  "Add child": "Agregar",
  "All that is left": "Todo lo que queda",
  "How many {0}": "Cuántos {0}",
  "It is only kept in this browser. You won't see it on another device, and it is gone if you clear your browser's data.":
    "Solo se guarda en este navegador. No lo verás en otro dispositivo, y desaparece si borras los datos del navegador.",
  "Nickname of a child": "Apodo de un hijo o hija",
  "Nothing is set aside yet.": "Todavía no hay nada apartado.",
  "Not in your portfolio": "No está en tu portafolio",
  "Really giving coins away can have to do with gift tax. Ask a tax adviser before you give a large amount.":
    "Regalar monedas de verdad puede implicar un impuesto sobre donaciones. Pregunta a un asesor fiscal antes de regalar una cantidad grande.",
  "Remove {0}?": "¿Quitar a {0}?",
  "Set aside": "Apartar",
  "Set coins aside": "Apartar monedas",
  "Set coins aside for {0}": "Apartar monedas para {0}",
  "Set some of your coins aside for each child, and watch them grow":
    "Aparta algunas de tus monedas para cada hijo y mira cómo crecen",
  "Set some of your coins aside for each child, and watch them grow.":
    "Aparta algunas de tus monedas para cada hijo y mira cómo crecen.",
  "Since {0}": "Desde el {0}",
  "Such as Bean or Little Star": "Como Garbanzo o Estrellita",
  "Take {0} back from {1}": "Quitarle {0} a {1}",
  "This is a note to yourself. The coins stay in your wallet, still count in your total and still belong to you, also for your taxes.":
    "Es una nota para ti. Las monedas siguen en tu billetera, siguen contando en tu total y siguen siendo tuyas, también para tus impuestos.",
  "This stays in this browser and isn't sent to Folioheron.":
    "Esto se queda en este navegador y no se envía a Folioheron.",
  "What you set aside is forgotten. Your coins stay where they are.":
    "Se olvida lo que apartaste. Tus monedas se quedan donde están.",
  "Worth {0} on the days you set it aside": "Valía {0} en los días en que lo apartaste",
  "Worth {0} today": "Vale {0} hoy",
  "You only have {0} left to set aside.": "Solo te quedan {0} para apartar.",
  "You set aside {0} {1}, but only have {2}. Take some back below.":
    "Apartaste {0} {1}, pero solo tienes {2}. Quita una parte abajo.",
  "What happens to my coins if I die?": "¿Qué pasa con mis monedas si muero?",
  "It failed. Nothing was sent": "Falló. No se envió nada",
  "It is still on its way": "Todavía está en camino",
  "Nothing was really sent": "En realidad no se envió nada",
  "New coins for whoever added a block": "Monedas nuevas para quien agregó un bloque",
  "Someone gave an app permission": "Alguien le dio permiso a una app",
  "Someone swapped one thing for another": "Alguien cambió una cosa por otra",
  "Someone sent something": "Alguien envió algo",
  "Someone collected something": "Alguien recogió algo",
  "Coins moved between others": "Se movieron monedas entre otros",
  "No coins were moved": "No se movió ninguna moneda",
  "The coins stayed where they were. The network keeps the fee also when something fails.":
    "Las monedas se quedaron donde estaban. La red se queda con la comisión también cuando algo falla.",
  "The network has seen it, but hasn't written it down yet. That usually takes from a few seconds to an hour. Nobody can count on it before that.":
    "La red la ha visto, pero todavía no la ha escrito. Suele tardar entre unos segundos y una hora. Antes de eso, nadie puede darla por segura.",
  "It is an amount of zero, made to look like a payment. Scammers do this so that an address of theirs shows up in your list, and you copy it by mistake.":
    "Es una cantidad de cero, hecha para parecer un pago. Los estafadores hacen esto para que una dirección suya aparezca en tu lista y la copies por error.",
  "This is how new coins come into the world. Nobody sent them.":
    "Así llegan monedas nuevas al mundo. Nadie las envió.",
  "No coins were moved. The app can now take that coin when it is asked to.":
    "No se movió ninguna moneda. Ahora la app puede tomar esa moneda cuando se lo pidan.",
  "They gave one thing and got another in the same moment.":
    "Dio una cosa y recibió otra en el mismo momento.",
  "It went through, and nobody can undo it.": "Se completó, y nadie puede deshacerla.",
  "They got something and gave nothing for it, such as a reward or a withdrawal.":
    "Recibió algo sin dar nada a cambio, como una recompensa o un retiro.",
  "Whoever paid for it neither gave nor got anything, as with an app that works for others.":
    "Quien la pagó no dio ni recibió nada, como pasa con una app que trabaja para otros.",
  "It asked an app to do something, such as a vote or a setting.":
    "Le pidió a una app que hiciera algo, como un voto o un ajuste.",
  "It may take all of that coin, without a limit": "Puede tomar toda esa moneda, sin límite",
  "It may take a certain amount of that coin": "Puede tomar cierta cantidad de esa moneda",
  "That is normal for apps you use. If it was your wallet and you don't know the app, take it back.":
    "Es normal en las apps que usas. Si fue tu billetera y no conoces la app, quítale el permiso.",
  "Anyone can make a coin with any name": "Cualquiera puede crear una moneda con cualquier nombre",
  "One of these isn't on our list of checked coins. It can be a new coin, or a worthless copy of a real one.":
    "Una de estas no está en nuestra lista de monedas revisadas. Puede ser una moneda nueva, o una copia sin valor de una verdadera.",
  "One of these is probably change": "Una de estas es probablemente el cambio",
  "Bitcoin works like banknotes: whoever pays gets the rest back, often at a new address. Nobody can see from outside which one that is.":
    "Bitcoin funciona como los billetes: quien paga recibe el resto de vuelta, a menudo en una dirección nueva. Nadie puede ver desde fuera cuál es.",
  "Something may be missing": "Puede faltar algo",
  "We couldn't see whether the network's own coin came back in the same transaction.":
    "No pudimos ver si la moneda propia de la red volvió en la misma transacción.",
  "Paid for by": "La pagó",
  "No longer allowed": "Ya no tiene permiso",
  "Allowed to take it": "Tiene permiso para tomarla",
  When: "Cuándo",
  Fee: "Comisión",
  "Someone took a permission back": "Alguien quitó un permiso",
  "No coins were moved. That app can no longer take the coin.":
    "No se movió ninguna moneda. Esa app ya no puede tomar la moneda.",
  "They gave": "Dio",
  "They got": "Recibió",
  "Who gave": "Quién dio",
  "Who got it": "Quién lo recibió",
  "And {0} smaller ones": "Y {0} más pequeños",
  "The amounts in money are what it was worth on that day.":
    "Las cantidades en dinero son lo que valía ese día.",
  "See every detail on {0}": "Ver todos los detalles en {0}",
  "Please paste the whole link": "Pega el enlace completo, por favor",
  "The number of a transaction looks just like a private key, which you should never paste anywhere. So we took it out of the field, and only read links, such as https://etherscan.io/tx/…":
    "El número de una transacción se ve igual que una clave privada, que nunca debes pegar en ningún lado. Por eso lo quitamos del campo, y solo leemos enlaces, como https://etherscan.io/tx/…",
  "That link isn't about a transaction": "Ese enlace no es de una transacción",
  "It may be about an address, a coin or a block. Click on the transaction there, and copy that link.":
    "Quizás sea de una dirección, una moneda o un bloque. Haz clic en la transacción allí y copia ese enlace.",
  "That is on a test network": "Eso está en una red de prueba",
  "Coins there are only for trying things out, and worth nothing.":
    "Las monedas de allí son solo para probar cosas, y no valen nada.",
  "We can't read that link": "No podemos leer ese enlace",
  "We know the usual websites, such as Etherscan, mempool.space and Solscan. Your wallet or exchange shows a link to one of them next to each payment.":
    "Conocemos los sitios habituales, como Etherscan, mempool.space y Solscan. Tu billetera o plataforma muestra un enlace a uno de ellos junto a cada pago.",
  "What is this transaction?": "¿Qué es esta transacción?",
  "Paste a link, and read in plain words who sent what, and what it cost":
    "Pega un enlace y lee en palabras sencillas quién envió qué, y cuánto costó",
  "I sent coins to the wrong place": "Envié monedas al lugar equivocado",
  "I was scammed, what now?": "Me estafaron, ¿y ahora qué?",
  "Link to the transaction": "Enlace a la transacción",
  "Show me an example: two pizzas for 10,000 bitcoins":
    "Muéstrame un ejemplo: dos pizzas por 10,000 bitcoins",
  "We only ask the network about this transaction, and don't save what you look up.":
    "Solo le preguntamos a la red por esta transacción, y no guardamos lo que buscas.",
  "Asking the network…": "Preguntando a la red…",
  "Where do I find the link?": "¿Dónde encuentro el enlace?",
  "Open the payment in your wallet or at your exchange, and look for “View on explorer”, “Transaction ID” or “TxID”. Tap it, and copy the address of the page that opens. We read Bitcoin, Solana, Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche.":
    "Abre el pago en tu billetera o en tu plataforma, y busca “View on explorer” (ver en el explorador), “Transaction ID” o “TxID”. Tócalo y copia la dirección de la página que se abre. Leemos Bitcoin, Solana, Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain y Avalanche.",
  "What is this crypto transaction?": "¿Qué es esta transacción de cripto?",
  "Paste a link from Etherscan, mempool.space, Solscan or another explorer, and read in plain words who sent what to whom, what it cost and whether it went through.":
    "Pega un enlace de Etherscan, mempool.space, Solscan u otro explorador, y lee en palabras sencillas quién envió qué a quién, cuánto costó y si se completó.",
  "Leaving it at a well-known exchange is fine for you":
    "Dejarlo en una plataforma conocida está bien para ti",
  "For a small amount, that is simpler than a wallet, and you can get a new password if you forget it. Turn on two-step login. If the amount grows, look at this page again.":
    "Para una cantidad pequeña es más sencillo que una billetera, y puedes pedir una contraseña nueva si la olvidas. Activa el inicio de sesión en dos pasos. Si la cantidad crece, vuelve a mirar esta página.",
  "A wallet app on your phone": "Una app de billetera en tu teléfono",
  "It is free and quick to set up. The key is on your phone, so keep no more in it than you'd carry in a real wallet.":
    "Es gratis y rápida de configurar. La clave está en tu teléfono, así que no guardes en ella más de lo que llevarías en una billetera de verdad.",
  "A hardware wallet": "Una billetera física",
  "This is a small device that keeps the key away from the internet, so a virus on your computer or phone can't take your coins. It usually costs between $50 and $200.":
    "Es un pequeño aparato que mantiene la clave lejos de internet, así que un virus en tu computadora o teléfono no puede llevarse tus monedas. Suele costar entre $50 y $200.",
  "A hardware wallet, and an app for small amounts":
    "Una billetera física, y una app para cantidades pequeñas",
  "Keep most of it on the device, and only what you use now and then in the app. The app then never sees the key to the rest.":
    "Guarda la mayor parte en el aparato, y en la app solo lo que usas de vez en cuando. Así la app nunca ve la clave del resto.",
  "A wallet without words to write down": "Una billetera sin palabras que anotar",
  "Tangem uses two or three cards that you hold to your phone, and each one is a spare for the others. Zengo is an app that brings your wallet back with your email, your face and a file. In return, you depend more on the maker.":
    "Tangem usa dos o tres tarjetas que acercas a tu teléfono, y cada una es el repuesto de las otras. Zengo es una app que recupera tu billetera con tu correo, tu cara y un archivo. A cambio, dependes más del fabricante.",
  "Hardware wallets": "Billeteras físicas",
  Apps: "Apps",
  "In the order of the alphabet. Nobody pays us for being here. Checked on {0}.":
    "En orden alfabético. Nadie nos paga por estar aquí. Revisado el {0}.",
  "Which wallet suits me?": "¿Qué billetera me conviene?",
  "Four short questions, and an honest answer": "Cuatro preguntas cortas y una respuesta honesta",
  "Move my coins off an exchange": "Sacar mis monedas de una plataforma",
  "One more question, and the answer appears here.":
    "Una pregunta más, y la respuesta aparece aquí.",
  "Good to know before you get one": "Conviene saber antes de elegir una",
  "Buy a device from its maker, never used. If it comes with words already written down, it is a trap.":
    "Compra el aparato a su fabricante, nunca usado. Si viene con palabras ya anotadas, es una trampa.",
  "Get an app through the link on the maker's website. There are fake ones in the app stores.":
    "Descarga la app desde el enlace del sitio del fabricante. En las tiendas de apps hay falsas.",
  "No wallet can bring your coins back if you lose both the device and the words.":
    "Ninguna billetera puede devolverte tus monedas si pierdes el aparato y también las palabras.",
  "What you answer stays on this device. Nobody else can see it.":
    "Lo que respondes se queda en este dispositivo. Nadie más puede verlo.",
  "Which crypto wallet suits me?": "¿Qué billetera de cripto me conviene?",
  "Answer four short questions, and see whether an app, a hardware wallet or an exchange fits you best, with the makers' real addresses.":
    "Responde cuatro preguntas cortas y descubre si te conviene más una app, una billetera física o una plataforma, con las direcciones verdaderas de los fabricantes.",
  "To a wallet of your own, with a small test first so that nothing gets lost":
    "A una billetera propia, con una pequeña prueba primero para que no se pierda nada",
  "The steps": "Los pasos",
  "All done. Your coins are yours alone now.": "Todo listo. Ahora tus monedas son solo tuyas.",
  "Which network?": "¿Qué red?",
  "Coins you bought with a card or a bank transfer can be locked for a few days. That is normal.":
    "Las monedas que compraste con tarjeta o transferencia pueden estar bloqueadas unos días. Es normal.",
  "The exchange may ask whose wallet it is. Many countries require that, and you can say that it is your own.":
    "La plataforma puede preguntar de quién es la billetera. Muchos países lo exigen, y puedes decir que es tuya.",
  "Is someone telling you to move your coins, because they are in danger or to a “safe wallet” they gave you? Stop. That is a scam.":
    "¿Alguien te dice que muevas tus monedas, porque están en peligro o a una “billetera segura” que te dio? Detente. Es una estafa.",
  "How to move crypto off an exchange": "Cómo sacar cripto de una plataforma",
  "Step by step from Coinbase, Binance, Kraken or another exchange to your own wallet, starting with a small test amount so that nothing gets lost.":
    "Paso a paso desde Coinbase, Binance, Kraken u otra plataforma a tu propia billetera, empezando con una pequeña cantidad de prueba para que no se pierda nada.",
  "What exchanges say about it": "Lo que dicen las plataformas",
  "Whether you can get them back, and whom to ask": "Si puedes recuperarlas, y a quién preguntar",
  "What happened?": "¿Qué pasó?",
  "Pick what fits best, and the answer appears here.":
    "Elige lo que mejor encaje, y la respuesta aparece aquí.",
  "Anyone who offers to bring your coins back for a fee is a scammer, also if they know all about your case. What you sent is there for everyone to see.":
    "Quien se ofrece a recuperar tus monedas a cambio de una comisión es un estafador, aunque sepa todo de tu caso. Lo que enviaste está a la vista de todos.",
  "I sent crypto to the wrong address": "Envié cripto a la dirección equivocada",
  "Whether you can get coins back that went to a wrong address, the wrong network or an exchange without a memo, and whom to ask.":
    "Si puedes recuperar monedas que fueron a una dirección equivocada, a la red equivocada o a una plataforma sin memo, y a quién preguntar.",
  Country: "País",
  "Choose your country": "Elige tu país",
  "Another country in the EU": "Otro país de la UE",
  "Another country": "Otro país",
  Phone: "Teléfono",
  "Go to your local police, and look for a page of your government about crimes on the internet. Make sure that the address is really theirs.":
    "Ve a la policía de tu zona, y busca una página de tu gobierno sobre delitos en internet. Asegúrate de que la dirección sea realmente suya.",
  "What to do in the first hour, and where to report it":
    "Qué hacer en la primera hora, y dónde denunciarlo",
  "Take a deep breath. This happens to careful and clever people every day.":
    "Respira hondo. Esto les pasa todos los días a personas cuidadosas e inteligentes.",
  "First: tick what happened": "Primero: marca lo que pasó",
  "The most urgent is at the top. What you tick stays on this device.":
    "Lo más urgente está arriba. Lo que marcas se queda en este dispositivo.",
  "Then, whatever happened": "Después, sea lo que sea que haya pasado",
  "Where to report it": "Dónde denunciarlo",
  "Will I get my money back?": "¿Recuperaré mi dinero?",
  "Often not, and it is better to know that. The chances are best when you act within hours: with a bank or card payment, or when the coins are still at an exchange. Talk to someone you trust. You don't have to go through this alone.":
    "A menudo no, y es mejor saberlo. Las posibilidades son mayores si actúas en cuestión de horas: con un pago por banco o tarjeta, o cuando las monedas siguen en una plataforma. Habla con alguien de confianza. No tienes que pasar por esto a solas.",
  "I was scammed with crypto. What now?": "Me estafaron con cripto. ¿Y ahora qué?",
  "What to do in the first hour after a crypto scam, what to keep as proof, and where to report it in your country.":
    "Qué hacer en la primera hora después de una estafa con cripto, qué guardar como prueba y dónde denunciarla en tu país.",
  "That isn't a transaction": "Eso no es una transacción",
  "The network didn't answer. Try again in a minute.":
    "La red no respondió. Inténtalo de nuevo en un minuto.",
  "This network doesn't know that transaction. If you just sent it, try again in a minute.":
    "Esta red no conoce esa transacción. Si la acabas de enviar, inténtalo de nuevo en un minuto.",
  "Paste a link, and read who sent what and what it cost.":
    "Pega un enlace y lee quién envió qué y cuánto costó.",
  "The first hour, and where to report it in your country.":
    "La primera hora, y dónde denunciarlo en tu país.",
  "Whether you can get them back, and whom to ask.": "Si puedes recuperarlas, y a quién preguntar.",
  "Four questions, and the kind of wallet that fits you.":
    "Cuatro preguntas, y el tipo de billetera que te conviene.",
  "Step by step to a wallet of your own, with a small test first.":
    "Paso a paso a una billetera propia, con una pequeña prueba primero.",
  "How much crypto do you have, or want to have?": "¿Cuánta cripto tienes, o quieres tener?",
  "A little. Losing it wouldn't hurt": "Un poco. Perderla no dolería",
  "Some. Losing it would hurt": "Algo. Perderla dolería",
  "A lot. Losing it would be very bad": "Mucha. Perderla sería muy grave",
  "What do you want to do with it?": "¿Qué quieres hacer con ella?",
  "Keep it for years": "Guardarla durante años",
  "Send some or pay with it now and then": "Enviar algo o pagar con ella de vez en cuando",
  "Use it often, with crypto apps and websites": "Usarla a menudo, con apps y sitios de cripto",
  "Which coins?": "¿Qué monedas?",
  "Only Bitcoin": "Solo Bitcoin",
  "Mostly Ethereum, and coins on it such as USDC":
    "Sobre todo Ethereum, y monedas de su red como USDC",
  "Mostly Solana": "Sobre todo Solana",
  "Many different ones": "Muchas distintas",
  "Could you keep 12 or 24 words on paper, safe and secret, for many years?":
    "¿Podrías guardar 12 o 24 palabras en papel, a salvo y en secreto, durante muchos años?",
  Yes: "Sí",
  "I'd rather not": "Prefiero que no",
  "Get a wallet of your own": "Consigue una billetera propia",
  "Take it from the maker's own website. An app is enough for a small amount, and a device is better for a large one.":
    "Descárgala o cómprala en el sitio del propio fabricante. Una app basta para una cantidad pequeña, y un aparato es mejor para una grande.",
  "Write down its recovery phrase on paper": "Anota su frase de recuperación en papel",
  "These 12 or 24 words are your coins. No photo, no email, no cloud. Whoever sees them can take everything, and without them nobody can help you.":
    "Esas 12 o 24 palabras son tus monedas. Ni foto, ni correo, ni nube. Quien las vea puede llevárselo todo, y sin ellas nadie puede ayudarte.",
  "Pick the same network on both sides": "Elige la misma red en ambos lados",
  "In your wallet, tap Receive and choose the coin. The network it shows there has to be the one you choose at the exchange. This is where most mistakes happen.":
    "En tu billetera, toca Recibir y elige la moneda. La red que muestra allí tiene que ser la que elijas en la plataforma. Aquí ocurre la mayoría de los errores.",
  "Copy the address, and compare it": "Copia la dirección y compárala",
  "Never type it. After pasting it at the exchange, compare the first six and the last six characters with your wallet, as some viruses swap a copied address.":
    "Nunca la escribas a mano. Después de pegarla en la plataforma, compara los seis primeros y los seis últimos caracteres con tu billetera, porque algunos virus cambian la dirección copiada.",
  "Send a small amount first": "Envía primero una cantidad pequeña",
  "Take the smallest amount the exchange allows. You pay the fee twice, and that is worth it.":
    "Usa la cantidad más pequeña que permita la plataforma. Pagas la comisión dos veces, y vale la pena.",
  "Wait until you see it in your wallet": "Espera hasta verla en tu billetera",
  "This can take from a minute to an hour. The exchange shows a link to the transaction, with which you can look it up.":
    "Puede tardar entre un minuto y una hora. La plataforma muestra un enlace a la transacción, con el que puedes consultarla.",
  "Send the rest to the same address": "Envía el resto a la misma dirección",
  "Compare the address and the network once more. With a large amount, you can also do it in two or three parts.":
    "Compara otra vez la dirección y la red. Si es una cantidad grande, también puedes hacerlo en dos o tres partes.",
  "Download your list of purchases from the exchange":
    "Descarga tu lista de compras de la plataforma",
  "You need it for your taxes, also years later, and an exchange can close. Moving coins to your own wallet isn't a sale in most countries.":
    "La necesitas para tus impuestos, también años después, y una plataforma puede cerrar. En la mayoría de los países, mover monedas a tu propia billetera no es una venta.",
  "The Bitcoin network. Its addresses start with bc1, 1 or 3.":
    "La red Bitcoin. Sus direcciones empiezan por bc1, 1 o 3.",
  "Ethereum, also called ERC-20. Base and Arbitrum cost less, if your wallet shows them.":
    "Ethereum, también llamada ERC-20. Base y Arbitrum cuestan menos, si tu billetera las muestra.",
  "The Solana network.": "La red Solana.",
  "They are on many networks. Pick one that your wallet shows, and keep a little of that network's own coin there to pay for fees later.":
    "Están en muchas redes. Elige una que muestre tu billetera, y guarda allí un poco de la moneda propia de esa red para pagar comisiones más adelante.",
  "You will probably have them": "Probablemente las tendrás",
  "Perhaps, with someone's help": "Quizás, con la ayuda de alguien",
  "Most likely they are gone": "Lo más probable es que se hayan perdido",
  "I sent them, and nothing has arrived": "Las envié, y no ha llegado nada",
  "They may still be on their way, or your wallet just doesn't show them.":
    "Quizás sigan en camino, o tu billetera simplemente no las muestra.",
  "Look the transaction up. While it waits, there is nothing to do but be patient. Don't send it again.":
    "Busca la transacción. Mientras espera, solo queda tener paciencia. No la envíes de nuevo.",
  "If it failed, the coins never left. You only lost the fee.":
    "Si falló, las monedas nunca salieron. Solo perdiste la comisión.",
  "If it is done and the address is right, the coins are there. Choose the right network in your wallet, or add the coin to the list it shows.":
    "Si está hecha y la dirección es correcta, las monedas están allí. Elige la red correcta en tu billetera, o agrega la moneda a la lista que muestra.",
  "To my own wallet, but on another network": "A mi propia billetera, pero en otra red",
  "Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain and Avalanche all use the same address, and your wallet has the key for each of them.":
    "Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Chain y Avalanche usan todas la misma dirección, y tu billetera tiene la clave para cada una.",
  "Open the network the coins were sent on in your wallet, or add it. They should show up.":
    "Abre en tu billetera la red en la que se enviaron las monedas, o agrégala. Deberían aparecer.",
  "To move them on, you need a little of that network's own coin for the fee.":
    "Para moverlas, necesitas un poco de la moneda propia de esa red para la comisión.",
  "If your wallet doesn't know that network, use another wallet of a well-known maker that does. Only ever type your recovery phrase into such a wallet itself, never on a website.":
    "Si tu billetera no conoce esa red, usa otra de un fabricante conocido que sí la conozca. Escribe tu frase de recuperación solo en la propia billetera, nunca en un sitio web.",
  "To an exchange, on a network it doesn't use for that coin":
    "A una plataforma, en una red que no usa para esa moneda",
  "Only the exchange has the key to that address. Some can get coins back, often for a fee, and others can't or won't.":
    "Solo la plataforma tiene la clave de esa dirección. Algunas pueden recuperar monedas, a menudo por una comisión, y otras no pueden o no quieren.",
  "Look for “deposit recovery” in the exchange's help, or write to its support from inside your account.":
    "Busca “deposit recovery” (recuperar un depósito) en la ayuda de la plataforma, o escribe a su soporte desde dentro de tu cuenta.",
  "Have the link to the transaction, the coin, the amount and the network ready.":
    "Ten a mano el enlace a la transacción, la moneda, la cantidad y la red.",
  "Be patient. It can take weeks, and they may say no for a small amount or a rare coin.":
    "Ten paciencia. Puede tardar semanas, y quizás digan que no por una cantidad pequeña o una moneda rara.",
  "To an exchange, without the memo or tag": "A una plataforma, sin el memo o la etiqueta",
  "Coins such as XRP and XLM need that number so that the exchange knows whose they are. Without it, they are at the exchange, but not in your account.":
    "Monedas como XRP y XLM necesitan ese número para que la plataforma sepa de quién son. Sin él, están en la plataforma, pero no en tu cuenta.",
  "Look for “missing memo” or “missing tag” in the exchange's help. Many have a form for it.":
    "Busca “missing memo” (falta el memo) o “missing tag” (falta la etiqueta) en la ayuda de la plataforma. Muchas tienen un formulario para eso.",
  "Have the link to the transaction ready, and proof that the coins came from you.":
    "Ten a mano el enlace a la transacción, y una prueba de que las monedas salieron de ti.",
  "To an address of someone else, or one with a mistake in it":
    "A la dirección de otra persona, o a una con un error",
  "Nobody can undo it, no bank and no company. Only whoever has the key to that address could send them back.":
    "Nadie puede deshacerlo, ni un banco ni una empresa. Solo quien tiene la clave de esa dirección podría devolverlas.",
  "If you know whose address it is, ask them. They can simply send the coins back.":
    "Si sabes de quién es la dirección, pregúntale. Puede simplemente devolver las monedas.",
  "If it belongs to an exchange, write to its support. They may be able to ask their customer.":
    "Si es de una plataforma, escribe a su soporte. Quizás puedan preguntarle a su cliente.",
  "If nobody has the key, the coins stay there forever.":
    "Si nadie tiene la clave, las monedas se quedan allí para siempre.",
  "To the contract address of a coin": "A la dirección del contrato de una moneda",
  "That is the program behind the coin, and not a wallet. Most of these have no way to send anything back.":
    "Es el programa detrás de la moneda, y no una billetera. La mayoría no tiene forma de devolver nada.",
  "Write to the makers of the coin through their own website. A few can free coins that got stuck.":
    "Escribe a los creadores de la moneda a través de su propio sitio web. Unos pocos pueden liberar monedas atrapadas.",
  "Don't answer anyone who writes to you first about it.":
    "No respondas a nadie que te escriba primero sobre esto.",
  "To someone who tricked me": "A alguien que me engañó",
  "Then this isn't a mistake but a crime, and the first hour counts.":
    "Entonces no es un error, sino un delito, y la primera hora cuenta.",
  "Don't send anything more, also not to get the first amount back.":
    "No envíes nada más, tampoco para recuperar lo primero.",
  "Tell the exchange you sent from right away. If the coins are still there, it can stop them.":
    "Avisa enseguida a la plataforma desde la que enviaste. Si las monedas siguen allí, puede detenerlas.",
  "Someone has my recovery phrase or secret key":
    "Alguien tiene mi frase de recuperación o mi clave secreta",
  "Make a new wallet with a new phrase, on another device if you can, and send everything that is left there now. The most valuable coins go first.":
    "Crea una billetera nueva con una frase nueva, en otro dispositivo si puedes, y envía allí ahora todo lo que quede. Primero las monedas más valiosas.",
  "Never use the old wallet again. A new password doesn't help, as the phrase opens it anywhere.":
    "No vuelvas a usar la billetera anterior. Una contraseña nueva no ayuda, porque la frase la abre en cualquier parte.",
  "I connected my wallet to a website, or approved something there":
    "Conecté mi billetera a un sitio web, o aprobé algo allí",
  "Take back what you allowed. Otherwise they can take coins from your wallet later on, too.":
    "Quita los permisos que diste. Si no, también más adelante pueden llevarse monedas de tu billetera.",
  "Move what is left to another wallet if you aren't sure what you signed.":
    "Mueve lo que quede a otra billetera si no sabes bien qué firmaste.",
  "They have a password or code of mine, or could see my screen":
    "Tienen una contraseña o un código mío, o pudieron ver mi pantalla",
  "Turn off the internet on that device, and remove the program they had you install.":
    "Apaga el internet en ese dispositivo, y elimina el programa que te hicieron instalar.",
  "From another device, change the password of your email first, then of your exchange and your bank. Sign out everywhere, and turn on two-step login.":
    "Desde otro dispositivo, cambia primero la contraseña de tu correo, luego la de tu plataforma y la de tu banco. Cierra la sesión en todas partes, y activa el inicio de sesión en dos pasos.",
  "Call your exchange and your bank, and ask them to lock your account for now.":
    "Llama a tu plataforma y a tu banco, y pide que bloqueen tu cuenta por ahora.",
  "I paid from my bank account or with a card": "Pagué desde mi cuenta bancaria o con tarjeta",
  "Call your bank now, at the number on your card. A payment can sometimes still be stopped or called back, but only for a short time.":
    "Llama a tu banco ahora, al número que está en tu tarjeta. A veces todavía se puede detener o devolver un pago, pero solo por poco tiempo.",
  "Say clearly that it was fraud, and ask for the number of your case.":
    "Di claramente que fue un fraude, y pide el número de tu caso.",
  "I sent them crypto": "Les envié cripto",
  "Write to the exchange or wallet you sent it from, with the link to the transaction. Nobody can undo it, but some exchanges warn others.":
    "Escribe a la plataforma o billetera desde la que lo enviaste, con el enlace a la transacción. Nadie puede deshacerla, pero algunas plataformas avisan a otras.",
  "Look at where the coins went. If that address belongs to an exchange, tell it as well. It can freeze coins that are still there, usually when the police ask.":
    "Mira adónde fueron las monedas. Si esa dirección es de una plataforma, avísale también. Puede congelar monedas que sigan allí, normalmente cuando lo pide la policía.",
  "Stop talking to them, and don't pay anything more. A fee or tax to get your money back is part of the scam.":
    "Deja de hablar con ellos, y no pagues nada más. Una comisión o un impuesto para recuperar tu dinero es parte de la estafa.",
  "Keep everything before it disappears: messages, names, phone numbers, websites, addresses, amounts and links to the transactions. Take pictures of the screen.":
    "Guarda todo antes de que desaparezca: mensajes, nombres, números de teléfono, sitios web, direcciones, cantidades y enlaces a las transacciones. Haz capturas de pantalla.",
  "Report it, also if the amount is small. Reports are put together, and that is how such groups are found.":
    "Denúncialo, aunque la cantidad sea pequeña. Las denuncias se juntan, y así se encuentra a esos grupos.",
  "Don't believe anyone who offers to get your coins back for a fee, also when they say they are from the police. This is the second scam.":
    "No creas a nadie que ofrezca recuperar tus monedas a cambio de una comisión, aunque diga que es de la policía. Es la segunda estafa.",
  Argentina: "Argentina",
  "The public prosecutors for crimes on the internet": "La fiscalía para delitos en internet",
  "Goes to the police, and helps by phone day and night":
    "Llega a la policía, y ayuda por teléfono de día y de noche",
  "A police report online, for twelve states. The others have a page of their own, or go to a police station.":
    "Una denuncia policial en línea, para doce estados. Los demás tienen su propia página, o hay que ir a una comisaría.",
  "The Canadian Anti-Fraud Centre and the federal police. Tell your local police too.":
    "El Centro Antifraude de Canadá y la policía federal. Avisa también a tu policía local.",
  Colombia: "Colombia",
  "A report to the police and the public prosecutors online":
    "Una denuncia en línea a la policía y la fiscalía",
  "A report to the police online, for scams on the internet":
    "Una denuncia en línea a la policía, por estafas en internet",
  "Free advice by phone, Monday to Friday": "Consejo gratis por teléfono, de lunes a viernes",
  "A report to the police of your state online":
    "Una denuncia en línea a la policía de tu estado federado",
  Mexico: "México",
  "Tells you by phone how and where to report it": "Te dice por teléfono cómo y dónde denunciarlo",
  "A report to the criminal police online, with your citizen card":
    "Una denuncia en línea a la policía judicial, con tu tarjeta de ciudadano",
  "A report to the police, which you can start online":
    "Una denuncia a la policía, que puedes empezar en línea",
  "Free advice by phone, every day from 8 AM to 11 PM":
    "Consejo gratis por teléfono, todos los días de 8:00 a 23:00",
  "The police for England, Wales and Northern Ireland. It replaced Action Fraud.":
    "La policía para Inglaterra, Gales e Irlanda del Norte. Sustituyó a Action Fraud.",
  "If you live in Scotland": "Si vives en Escocia",
  "The FBI's office for crimes on the internet. It never calls you, and never asks for money.":
    "La oficina del FBI para delitos en internet. Nunca te llama, y nunca pide dinero.",
  "The government's office for consumers": "La oficina del gobierno para los consumidores",
  "Links to where each country takes reports": "Enlaces a donde cada país recibe las denuncias",
  "{0} more questions, and the answer appears here.":
    "{0} preguntas más, y la respuesta aparece aquí.",
  "a coin without a name": "una moneda sin nombre",
  "a collectible without a name": "un coleccionable sin nombre",
  "an address of the first kind": "una dirección del primer tipo",
  "less than a cent": "menos de un centavo",
  "not on our list of checked coins": "no está en nuestra lista de monedas revisadas",
  "Could I sell all of it?": "¿Podría venderlo todo?",
  "How much you have, next to how much is traded in a day.":
    "Cuánto tienes, comparado con lo que se negocia en un día.",
  "Is this coin still alive?": "¿Sigue viva esta moneda?",
  "Signs that a coin was given up by its makers and buyers.":
    "Señales de que sus creadores y compradores abandonaron una moneda.",
  "What is my wallet asking me?": "¿Qué me está pidiendo mi billetera?",
  "What Connect, Sign and Approve mean, and when to say no.":
    "Qué significan Conectar, Firmar y Aprobar, y cuándo decir que no.",
  "Is this free coin real?": "¿Es real esta moneda gratis?",
  "Gifts, prizes and coins that show up on their own.":
    "Regalos, premios y monedas que aparecen solas.",
  "Would my backup work?": "¿Funcionaría mi copia de seguridad?",
  "Test your recovery phrase before you need it.":
    "Prueba tu frase de recuperación antes de necesitarla.",
  "This alone can't move your coins": "Esto por sí solo no puede mover tus monedas",
  "Read it closely, as this can cost you coins":
    "Léelo con atención, porque puede costarte monedas",
  "Never do this": "Nunca hagas esto",
  "Connect this website, or: Connect account": "Conectar este sitio web, o: Conectar cuenta",
  "The website gets to see your address, and with it everything you have there.":
    "El sitio web ve tu dirección y, con ella, todo lo que tienes ahí.",
  "You opened the website yourself, and want to use it with your wallet.":
    "Abriste el sitio web tú mismo y quieres usarlo con tu billetera.",
  "You came through an ad, a message or a link from a stranger. What follows after connecting is often the trap.":
    "Llegaste por un anuncio, un mensaje o un enlace de un desconocido. La trampa suele ser lo que viene después de conectar.",
  "Sign this message, with a text I can read": "Firmar este mensaje, con un texto que puedo leer",
  "You prove that the address is yours, as with a signature. Websites use it to sign you in.":
    "Demuestras que la dirección es tuya, como con una firma. Los sitios web lo usan para que inicies sesión.",
  "The text says that it is for signing in, and names the website you are on.":
    "El texto dice que es para iniciar sesión y nombra el sitio web en el que estás.",
  "It names another website, or talks about coins, amounts, a permit or an order.":
    "Nombra otro sitio web, o habla de monedas, cantidades, un permiso o una orden.",
  "Sign something with the words Permit, Spender, Order or Value":
    "Firmar algo con las palabras Permit, Spender, Order o Value",
  "It looks like signing in, costs no fee, and still allows someone to take coins of yours, now or later.":
    "Parece un inicio de sesión, no cobra comisión y aun así permite que alguien tome monedas tuyas, ahora o más tarde.",
  "You are just swapping or selling something there yourself, and the coin and the amount are right.":
    "Tú mismo estás cambiando o vendiendo algo ahí en este momento, y la moneda y la cantidad son correctas.",
  "You only wanted to sign in or collect something. Then it is a trap.":
    "Solo querías iniciar sesión o recoger algo. Entonces es una trampa.",
  "Approve, Spending cap or Permission to use my coins":
    "Aprobar, límite de gasto o permiso para usar mis monedas",
  "The app may take that coin out of your wallet up to the amount shown, also later, until you take it back.":
    "La aplicación puede sacar esa moneda de tu billetera hasta la cantidad que se muestra, también más adelante, hasta que le quites el permiso.",
  "You know the app and need it for a swap. Change the amount to what you use now, instead of unlimited.":
    "Conoces la aplicación y la necesitas para un cambio. Pon la cantidad que usas ahora, en lugar de ilimitada.",
  "You don't know the app, or it is about all of your collectibles.":
    "No conoces la aplicación, o se trata de todos tus coleccionables.",
  "Confirm a transaction": "Confirmar una transacción",
  "Something leaves your wallet, and nobody can undo it. Most wallets show what goes out and what comes in.":
    "Algo sale de tu billetera y nadie puede deshacerlo. La mayoría de las billeteras muestran qué sale y qué entra.",
  "Only what you expect goes out, and the address is right.":
    "Solo sale lo que esperas, y la dirección es correcta.",
  "More goes out than comes in, or it was only supposed to be a check, an update or a gift.":
    "Sale más de lo que entra, o solo debía ser una comprobación, una actualización o un regalo.",
  "Add or switch to another network": "Agregar otra red o cambiar a ella",
  "Your wallet looks at another network. Your coins stay where they are.":
    "Tu billetera mira otra red. Tus monedas se quedan donde están.",
  "It is a well-known network, such as Base, Arbitrum or Polygon, and you want to use it.":
    "Es una red conocida, como Base, Arbitrum o Polygon, y quieres usarla.",
  "You never heard of the network. A made-up one can show you coins that don't exist.":
    "Nunca oíste hablar de la red. Una inventada puede mostrarte monedas que no existen.",
  "Add a coin to my list": "Agregar una moneda a mi lista",
  "Your wallet shows that coin from now on. You don't get any by it.":
    "Tu billetera muestra esa moneda a partir de ahora. No recibes ninguna por ello.",
  "You own the coin, and took it from the website of its makers.":
    "Tienes esa moneda, y la tomaste del sitio web de sus creadores.",
  "Someone tells you that it is worth a lot. Anyone can make a coin with any name.":
    "Alguien te dice que vale mucho. Cualquiera puede crear una moneda con cualquier nombre.",
  "Sign something that is only numbers and letters": "Firmar algo que solo son números y letras",
  "Nobody can see from it what you agree to. It can be anything, also giving away all you have.":
    "Nadie puede ver ahí qué estás aceptando. Puede ser cualquier cosa, incluso entregar todo lo que tienes.",
  "Hardly ever. If you have to, use a wallet with little in it.":
    "Casi nunca. Si tienes que hacerlo, usa una billetera con poco dentro.",
  "Nearly always. A good app shows you in words what you sign.":
    "Casi siempre. Una buena aplicación te muestra con palabras lo que firmas.",
  "Type in my recovery phrase or secret key": "Escribir mi frase de recuperación o clave secreta",
  "Whoever has these words has your coins. A wallet only asks for them when you set it up on a new device.":
    "Quien tiene estas palabras tiene tus monedas. Una billetera solo las pide cuando la configuras en un dispositivo nuevo.",
  "Any website, form, chat or person that asks. Also when it looks like your wallet, says that it has to be checked, or wants to help you.":
    "Cualquier sitio web, formulario, chat o persona que las pida. También si parece tu billetera, dice que hay que comprobarla o quiere ayudarte.",
  "This can be real": "Esto puede ser real",
  "Most likely bait": "Lo más probable es que sea un cebo",
  "This is a scam": "Esto es una estafa",
  "Coins or pictures I never bought showed up in my wallet":
    "En mi billetera aparecieron monedas o imágenes que nunca compré",
  "Anyone can send anything to your address. Having them there is harmless. Trying to sell or collect them is what costs people their coins.":
    "Cualquiera puede enviar cualquier cosa a tu dirección. Tenerlas ahí no hace daño. Lo que le cuesta las monedas a la gente es intentar venderlas o cobrarlas.",
  "Leave them alone, and hide them in your wallet if it can do that.":
    "Déjalas en paz, y ocúltalas en tu billetera si lo permite.",
  "Never open a website that is named in the coin or in the picture.":
    "Nunca abras un sitio web que aparezca en el nombre de la moneda o en la imagen.",
  "Don't trust the value your wallet shows. The makers can make up a price, and stop everyone else from selling.":
    "No confíes en el valor que muestra tu billetera. Los creadores pueden inventar un precio e impedir que los demás vendan.",
  "A website says I can claim free coins": "Un sitio web dice que puedo recoger monedas gratis",
  "Real projects do give coins to people who used them early, but there are far more copies of such websites than real ones.":
    "Hay proyectos reales que dan monedas a quienes los usaron pronto, pero hay muchas más copias de esos sitios web que sitios reales.",
  "Go to the project's own website by typing its address, and look for the news there. If it isn't there, it isn't real.":
    "Ve al sitio web del proyecto escribiendo su dirección, y busca ahí la noticia. Si no está, no es real.",
  "Collecting should only cost the usual network fee. Nobody needs a permission to take your coins to give you some.":
    "Recogerlas solo debería costar la comisión normal de la red. Nadie necesita permiso para tomar tus monedas si quiere darte algunas.",
  "If you still want to, use a new wallet with nothing else in it.":
    "Si aun así quieres hacerlo, usa una billetera nueva sin nada más dentro.",
  "I have to send coins first, and get back more":
    "Primero tengo que enviar monedas, y me devuelven más",
  "Nobody gives away money like this, also no famous person or company. What you send is gone.":
    "Nadie regala dinero así, tampoco una persona o empresa famosa. Lo que envías se pierde.",
  "Don't send anything. The comments and payments of others below it are made up as well.":
    "No envíes nada. Los comentarios y pagos de otros que aparecen debajo también son inventados.",
  "Videos and voices of famous people are easy to fake, and accounts get stolen.":
    "Los videos y las voces de famosos son fáciles de falsificar, y las cuentas se roban.",
  "I need to type in my recovery phrase to collect it":
    "Tengo que escribir mi frase de recuperación para recogerlas",
  "Those words are only for opening your own wallet. With them, they take everything.":
    "Esas palabras solo sirven para abrir tu propia billetera. Con ellas, se llevan todo.",
  "Close the page. If you already typed them in, move your coins to a new wallet right now.":
    "Cierra la página. Si ya las escribiste, mueve tus monedas a una billetera nueva ahora mismo.",
  "Someone wrote to me that I won or was chosen": "Alguien me escribió que gané o fui elegido",
  "You can't win something you never took part in. Real projects don't write to people first.":
    "No puedes ganar algo en lo que nunca participaste. Los proyectos reales no escriben primero a la gente.",
  "Don't answer, and don't click on the link. Block the sender.":
    "No respondas ni hagas clic en el enlace. Bloquea a quien lo envía.",
  "A person who offers to help you collect it belongs to the scam.":
    "Quien se ofrece a ayudarte a recogerlo forma parte de la estafa.",
  "My exchange gives me some for signing up or learning":
    "Mi plataforma me da algunas por registrarme o aprender",
  "Well-known exchanges do this. It is advertising, and usually worth a few dollars.":
    "Las plataformas conocidas hacen esto. Es publicidad, y suele valer unos pocos dólares.",
  "Look it up in the exchange's own app, and not through a link in a message.":
    "Búscalo en la propia aplicación de la plataforma, y no por el enlace de un mensaje.",
  "Read what you have to do for it, such as trading a lot or leaving money there for months.":
    "Lee qué tienes que hacer a cambio, como negociar mucho o dejar dinero ahí durante meses.",
  "In many countries, such coins count as income for your taxes.":
    "En muchos países, estas monedas cuentan como ingresos para tus impuestos.",
  "A project I used a lot gives coins to its users":
    "Un proyecto que usé mucho da monedas a sus usuarios",
  "This is called an airdrop, and some were worth a lot. Scammers know the date as well as you do.":
    "Esto se llama airdrop, y algunos valieron mucho. Los estafadores conocen la fecha tan bien como tú.",
  "Only use the link on the project's own website. Copies appear within hours, also as ads in search results.":
    "Usa solo el enlace del propio sitio web del proyecto. Las copias aparecen en pocas horas, también como anuncios en los buscadores.",
  "Read what your wallet asks before you confirm. To collect, you never have to allow anyone to take your coins.":
    "Lee lo que pide tu billetera antes de confirmar. Para recogerlas, nunca tienes que permitir que alguien tome tus monedas.",
  "Afterwards, look at which apps can still move your coins.":
    "Después, mira qué aplicaciones pueden mover todavía tus monedas.",
  "A Ledger": "Una Ledger",
  "On your computer or phone, open Ledger Wallet, go to My Ledger and install the app “Recovery Check” on the device.":
    "En tu computadora o teléfono, abre Ledger Wallet, ve a My Ledger e instala la aplicación “Recovery Check” en el dispositivo.",
  "Open that app on the device itself, and enter your words there with its own buttons or screen.":
    "Abre esa aplicación en el propio dispositivo, y escribe tus palabras ahí con sus botones o su pantalla.",
  "It should say that the phrase is correct. Then you can remove the app again.":
    "Debería decir que la frase es correcta. Después puedes quitar la aplicación.",
  "A Trezor": "Una Trezor",
  "Open Trezor Suite, go to the settings of your device, and choose “Check backup”.":
    "Abre Trezor Suite, ve a los ajustes de tu dispositivo y elige “Check backup”.",
  "Follow what the device shows. On newer ones you enter the words on the device itself. The Model One asks for them on the computer in a mixed-up order, so use only the real Trezor Suite.":
    "Sigue lo que muestra el dispositivo. En los más nuevos, escribes las palabras en el propio dispositivo. La Model One las pide en la computadora en orden mezclado, así que usa solo la Trezor Suite auténtica.",
  "The device tells you whether they match. Nothing on it is changed.":
    "El dispositivo te dice si coinciden. No se cambia nada en él.",
  "A BitBox": "Una BitBox",
  "With a memory card: put it into the BitBox, open the BitBoxApp, go to Manage device and Manage backups, and choose “Check backup”.":
    "Con una tarjeta de memoria: ponla en la BitBox, abre la BitBoxApp, ve a Manage device y Manage backups, y elige “Check backup”.",
  "With words on paper: choose “Show recovery words” there, and compare every word on the device with your paper. Do it alone, away from cameras.":
    "Con palabras en papel: elige ahí “Show recovery words” y compara cada palabra del dispositivo con tu papel. Hazlo a solas, lejos de las cámaras.",
  "An app on my phone or computer, such as MetaMask or Phantom":
    "Una aplicación en mi teléfono o computadora, como MetaMask o Phantom",
  "Best is to test it while there is little in the wallet. Write down the first and last six characters of your address.":
    "Lo mejor es probarlo mientras hay poco en la billetera. Anota los seis primeros y los seis últimos caracteres de tu dirección.",
  "Take a second phone or computer of your own that you trust. Install the same app from the link on the maker's website.":
    "Toma un segundo teléfono o computadora tuyo en el que confíes. Instala la misma aplicación desde el enlace del sitio web de su fabricante.",
  "Choose there to use an existing wallet, and type the words from your paper, not from the first device.":
    "Elige ahí usar una billetera existente, y escribe las palabras de tu papel, no las del primer dispositivo.",
  "If the same address shows up, your backup works. Then remove the wallet from the second device again.":
    "Si aparece la misma dirección, tu copia funciona. Después, quita la billetera del segundo dispositivo.",
  "Without a second device, compare the paper with the words the app shows in its settings, letter by letter. Don't remove the wallet to try it out.":
    "Sin un segundo dispositivo, compara el papel con las palabras que la aplicación muestra en sus ajustes, letra por letra. No quites la billetera para probarlo.",
  "Cards or an app without words, such as Tangem or Zengo":
    "Tarjetas o una aplicación sin palabras, como Tangem o Zengo",
  "With cards: hold each of them to your phone, one after the other. Every one should open the same wallet.":
    "Con tarjetas: acerca cada una a tu teléfono, una tras otra. Todas deberían abrir la misma billetera.",
  "Keep them in different places, so that a fire or a thief can't take all of them.":
    "Guárdalas en lugares distintos, para que un incendio o un ladrón no se las lleve todas.",
  "With an app: look in its settings whether each part of the backup is set up, and whether you still get into the email it uses.":
    "Con una aplicación: mira en sus ajustes si cada parte de la copia está configurada, y si todavía puedes entrar al correo que usa.",
  "I have my coins at an exchange": "Tengo mis monedas en una plataforma",
  "There are no words for that. What you need is your password and the second step of the login.":
    "Ahí no hay palabras. Lo que necesitas es tu contraseña y el segundo paso para iniciar sesión.",
  "Look for the backup codes for the second step in the security settings, and keep them on paper. Without them, a lost phone can lock you out for weeks.":
    "Busca los códigos de respaldo del segundo paso en los ajustes de seguridad, y guárdalos en papel. Sin ellos, perder el teléfono puede dejarte fuera durante semanas.",
  "Make sure that you still get into the email address the account belongs to.":
    "Asegúrate de que todavía puedes entrar al correo al que pertenece la cuenta.",
  "Never type the words into a website, a form or a chat. There is no website that can check them for you.":
    "Nunca escribas las palabras en un sitio web, un formulario o un chat. No hay ningún sitio web que pueda comprobarlas por ti.",
  "No photo, no scan, no printer and no cloud. Only paper or metal.":
    "Ni foto, ni escáner, ni impresora, ni nube. Solo papel o metal.",
  "If one word is missing or can't be read, make a new wallet while the old one still works, and send everything there.":
    "Si falta una palabra o no se puede leer, crea una billetera nueva mientras la anterior todavía funciona, y envía todo ahí.",
  "Keep a second copy in another place, and test again once a year, or after moving house.":
    "Guarda una segunda copia en otro lugar, y vuelve a probarla una vez al año o después de una mudanza.",
  "With an extra password on top of the words, write that down as well, but keep it somewhere else. Without it, the words open another, empty wallet.":
    "Si usas una contraseña adicional además de las palabras, anótala también, pero guárdala en otro lugar. Sin ella, las palabras abren otra billetera, vacía.",
  "Fine when": "Está bien si",
  "Say no when": "Di que no si",
  "Read what a message means before you confirm it":
    "Lee qué significa un mensaje antes de confirmarlo",
  "What does it say?": "¿Qué dice?",
  "If you aren't sure, say no. Nothing is lost by it, and you can always do it again later. A website that hurries you is a reason to leave.":
    "Si no estás seguro, di que no. No pierdes nada, y siempre puedes hacerlo más tarde. Que un sitio web te meta prisa es razón para irte.",
  "What does this wallet message mean?": "¿Qué significa este mensaje de la billetera?",
  "Connect, Sign, Approve or Permit: pick what your crypto wallet shows, and read what it means, when to say yes and when to say no.":
    "Conectar, Firmar, Aprobar o Permit: elige lo que muestra tu billetera cripto, y lee qué significa, cuándo decir que sí y cuándo decir que no.",
  "Gifts, prizes and coins that show up on their own":
    "Regalos, premios y monedas que aparecen solas",
  "How did it come to you?": "¿Cómo te llegó?",
  "Three things are never part of a real gift: sending coins first, typing in your recovery phrase, and having to hurry.":
    "Tres cosas nunca forman parte de un regalo real: enviar monedas primero, escribir tu frase de recuperación y tener que darte prisa.",
  "Are these free crypto coins real?": "¿Son reales estas monedas cripto gratis?",
  "Coins that showed up in your wallet, a website to claim some, or a prize: see whether it can be real, and what to do.":
    "Monedas que aparecieron en tu billetera, un sitio web para recoger algunas o un premio: mira si puede ser real y qué hacer.",
  "Yes, easily": "Sí, fácilmente",
  "So much of it is traded that nobody would notice.": "Se negocia tanto que nadie lo notaría.",
  "Yes, but better in a few parts": "Sí, pero mejor en varias partes",
  "All at once, you would likely get a little less than the price shown.":
    "De una sola vez, probablemente recibirías un poco menos que el precio que se muestra.",
  "Only slowly": "Solo poco a poco",
  "All at once, you would push the price down, and get clearly less than it says.":
    "De una sola vez, harías bajar el precio y recibirías claramente menos de lo que dice.",
  Hardly: "Difícilmente",
  "There may not be enough buyers. What your coins are worth on paper isn't what you would get.":
    "Puede que no haya suficientes compradores. Lo que tus monedas valen en papel no es lo que recibirías.",
  "Nobody knows": "Nadie lo sabe",
  "The price of this coin or how much of it is traded isn't known, which is a warning sign by itself.":
    "No se conoce el precio de esta moneda o cuánto se negocia, lo que ya es una señal de advertencia.",
  "Yours are worth": "Las tuyas valen",
  "Traded in a day": "Se negocia en un día",
  "Yours are that much of it": "Las tuyas son esta parte de eso",
  "To sell without being noticed": "Para vender sin que se note",
  "More than 10 years": "Más de 10 años",
  "Small coins can be hard to sell, whatever the price says":
    "Las monedas pequeñas pueden ser difíciles de vender, diga lo que diga el precio",
  "Your question": "Tu pregunta",
  "How many you have": "Cuántas tienes",
  "Enter how many you have, and the answer appears here.":
    "Escribe cuántas tienes, y la respuesta aparece aquí.",
  "This is a rule of thumb: selling up to 1% of what is traded in a day usually doesn't move the price.":
    "Esto es una regla general: vender hasta el 1% de lo que se negocia en un día no suele mover el precio.",
  "Some exchanges report more trading than there is, so for small coins it can be harder than it looks.":
    "Algunas plataformas declaran más negociación de la que hay, así que con monedas pequeñas puede ser más difícil de lo que parece.",
  "It counts all exchanges together. On yours alone there may be far fewer buyers, so try a small part first.":
    "Cuenta todas las plataformas juntas. Solo en la tuya puede haber muchos menos compradores, así que prueba primero con una parte pequeña.",
  "On bad days, everyone wants to sell at once, and buyers disappear just when you need them.":
    "En los días malos, todos quieren vender a la vez, y los compradores desaparecen justo cuando los necesitas.",
  "Could I sell all of my coins?": "¿Podría vender todas mis monedas?",
  "Compare how much you have of a coin with how much of it is traded in a day. Small coins can be hard to sell without the price falling.":
    "Compara cuánto tienes de una moneda con cuánto se negocia en un día. Las monedas pequeñas pueden ser difíciles de vender sin que baje el precio.",
  "It looks alive": "Parece viva",
  "People trade it, and there is little that speaks against it. That doesn't make it a good buy.":
    "La gente la negocia, y hay poco que hable en su contra. Eso no la convierte en una buena compra.",
  "There are warning signs": "Hay señales de advertencia",
  "One of them alone means little. Together, they are a reason to look closer before you buy more.":
    "Una sola significa poco. Juntas, son una razón para mirar mejor antes de comprar más.",
  "Almost nobody trades it": "Casi nadie la negocia",
  "It may have been given up. Even if it hasn't, it will be hard to find someone who buys yours.":
    "Puede que la hayan abandonado. Y aunque no sea así, será difícil encontrar a alguien que compre las tuyas.",
  "Too little is known about it": "Se sabe muy poco de ella",
  "Nobody reports how much of it is traded, which is a warning sign by itself.":
    "Nadie informa cuánto se negocia, lo que ya es una señal de advertencia.",
  "{0}% below its record": "{0}% por debajo de su récord",
  "The record was {0} on {1}. Many coins that fall by more than 90% never get back there.":
    "El récord fue {0} el {1}. Muchas monedas que caen más del 90% nunca vuelven ahí.",
  "{0} traded in a day": "{0} negociados en un día",
  "There are buyers and sellers.": "Hay compradores y vendedores.",
  "That is very little for all exchanges in the world together.":
    "Eso es muy poco para todas las plataformas del mundo juntas.",
  "All of them are worth {0}": "Todas juntas valen {0}",
  "With a coin this small, a few people can move the price as they like.":
    "Con una moneda tan pequeña, unas pocas personas pueden mover el precio como quieran.",
  "It has a website": "Tiene un sitio web",
  "No website is known": "No se conoce ningún sitio web",
  "Look there for news from the last few months.": "Busca ahí noticias de los últimos meses.",
  "Its code is public": "Su código es público",
  "No public code is known": "No se conoce código público",
  "There you can see when someone last worked on it.":
    "Ahí puedes ver cuándo alguien trabajó en él por última vez.",
  "So nobody outside can see whether anyone still works on it.":
    "Así que nadie de fuera puede ver si alguien sigue trabajando en ella.",
  "Look for yourself": "Compruébalo tú mismo",
  "Is there anything new from the last three months? If the last news is from years ago, the people behind it have most likely left.":
    "¿Hay algo nuevo de los últimos tres meses? Si la última noticia es de hace años, lo más probable es que sus creadores se hayan ido.",
  "Signs that a coin was given up by its makers and buyers":
    "Señales de que sus creadores y compradores abandonaron una moneda",
  "Is this coin dead or alive?": "¿Está muerta o viva esta moneda?",
  "See the signs that a crypto coin was given up: how much is traded, how far it fell from its record, and whether it still has a website and code.":
    "Mira las señales de que una criptomoneda fue abandonada: cuánto se negocia, cuánto cayó desde su récord y si todavía tiene sitio web y código.",
  "Test your recovery phrase before you need it":
    "Prueba tu frase de recuperación antes de necesitarla",
  "Never type your recovery phrase into a website, also not into this one. Folioheron never asks for it.":
    "Nunca escribas tu frase de recuperación en un sitio web, tampoco en este. Folioheron nunca la pide.",
  "Where are your coins?": "¿Dónde están tus monedas?",
  "How to test it": "Cómo probarla",
  "How {0} explains it": "Cómo lo explica {0}",
  "How to test a crypto wallet backup": "Cómo probar la copia de seguridad de una billetera cripto",
  "Find out whether your recovery phrase works before you need it, on a Ledger, Trezor, BitBox or a wallet app, without typing it into a website.":
    "Averigua si tu frase de recuperación funciona antes de necesitarla, en una Ledger, Trezor, BitBox o una aplicación, sin escribirla en un sitio web.",
  "Move coins to another network": "Mover monedas a otra red",
  "The safe way for each case, and how long it takes.":
    "La forma segura en cada caso, y cuánto tarda.",
  "My exchange is dropping my coin": "Mi plataforma retira mi moneda",
  "What to do, and how much time you have.": "Qué hacer, y cuánto tiempo tienes.",
  "Is this crypto ATM a good deal?": "¿Me conviene este cajero cripto?",
  "See what the machine really keeps, before you put in any money.":
    "Mira lo que la máquina se queda de verdad, antes de meter dinero.",
  "Can I get my staked coins back?": "¿Puedo recuperar mis monedas en staking?",
  "How long each coin stays locked, and what can go wrong.":
    "Cuánto tiempo queda bloqueada cada moneda, y qué puede salir mal.",
  "Do you still have the old {0}?": "¿Todavía tienes el {0} antiguo?",
  "How to swap it safely": "Cómo cambiarlo con seguridad",
  "I also have an account at an exchange": "También tengo una cuenta en una plataforma",
  "Then this is the easiest way. The exchange does the moving for you.":
    "Entonces es la forma más fácil. La plataforma hace el traslado por ti.",
  "Look in the exchange's app whether it takes the coin on the network you have it on. If that network isn't on its list, stop here.":
    "Mira en la aplicación de la plataforma si acepta la moneda en la red en la que la tienes. Si esa red no está en su lista, no sigas.",
  "Send a small part there first, and wait until it shows up.":
    "Envía primero una parte pequeña, y espera a que aparezca.",
  "Then send the rest, and withdraw it on the network you want.":
    "Después envía el resto, y retíralo en la red que quieras.",
  "The exchange takes a fee for the withdrawal. It is shown before you confirm.":
    "La plataforma cobra una comisión por el retiro. Se muestra antes de confirmar.",
  "From Ethereum to a cheaper network, such as Base or Arbitrum":
    "De Ethereum a una red más barata, como Base o Arbitrum",
  "Use the network's own bridge. That takes minutes, and costs only the network fee.":
    "Usa el puente de la propia red. Tarda minutos, y solo cuesta la comisión de la red.",
  "Go to the bridge from the website of the network, and never from an ad or a message.":
    "Ve al puente desde el sitio web de la red, y nunca desde un anuncio o un mensaje.",
  "Move a small part first. Your address stays the same there.":
    "Mueve primero una parte pequeña. Tu dirección sigue siendo la misma ahí.",
  "Take some ETH along, as you need it there to pay fees too.":
    "Lleva algo de ETH, porque ahí también lo necesitas para pagar comisiones.",
  "Back to Ethereum": "De vuelta a Ethereum",
  "The network's own bridge takes about a week, on purpose. It is slow, but safe.":
    "El puente de la propia red tarda alrededor de una semana, a propósito. Es lento, pero seguro.",
  "Start it at the bridge, and write down when it will be ready.":
    "Empieza en el puente, y anota cuándo estará listo.",
  "Come back after the wait to collect the coins. They don't arrive by themselves, and don't get lost if you are late.":
    "Vuelve después de la espera para recoger las monedas. No llegan solas, y no se pierden si llegas tarde.",
  "Keep some ETH on Ethereum, as collecting costs a fee there.":
    "Guarda algo de ETH en Ethereum, porque recogerlas cuesta una comisión ahí.",
  "In a hurry? An exchange or a fast bridge takes minutes, for a small fee. With a fast bridge you trust another company.":
    "¿Tienes prisa? Una plataforma o un puente rápido tarda minutos, por una comisión pequeña. Con un puente rápido confías en otra empresa.",
  "From one cheaper network to another": "De una red más barata a otra",
  "There is no official way straight across. You need an exchange or a fast bridge.":
    "No hay un camino oficial directo. Necesitas una plataforma o un puente rápido.",
  "With an exchange, send the coins there on the one network, and withdraw them on the other.":
    "Con una plataforma, envía ahí las monedas en una red, y retíralas en la otra.",
  "Many wallets have a fast bridge built in, often called Swap or Bridge. Compare what you put in with what you get out before you confirm.":
    "Muchas billeteras tienen un puente rápido incluido, a menudo llamado Swap o Bridge. Compara lo que pones con lo que recibes antes de confirmar.",
  "Only use well-known ones. Bridges have lost billions to thieves, so never leave coins in one.":
    "Usa solo los conocidos. A los puentes les han robado miles de millones, así que nunca dejes monedas en uno.",
  "Digital dollars, such as USDC": "Dólares digitales, como USDC",
  "The same dollar can exist in several versions on one network. Only the real one is taken everywhere.":
    "El mismo dólar puede existir en varias versiones en una red. Solo la auténtica se acepta en todas partes.",
  "Before you move them, look up which version you will get. One with an extra letter, such as USDC.e, was made by a bridge.":
    "Antes de moverlos, mira qué versión recibirás. La que tiene una letra de más, como USDC.e, la creó un puente.",
  "Exchanges often take only the real one. What you send them in another version can be stuck.":
    "Las plataformas suelen aceptar solo la auténtica. Lo que les envíes en otra versión puede quedar atascado.",
  "The safest way is through an exchange, which gives you the real one.":
    "Lo más seguro es pasar por una plataforma, que te da la auténtica.",
  "To a network of another kind, such as Solana or Bitcoin":
    "A una red de otro tipo, como Solana o Bitcoin",
  "Take the way through an exchange. Your address there is a different one.":
    "Ve por una plataforma. Tu dirección ahí es otra.",
  "You need a wallet for the other network first. An Ethereum address doesn't work on Solana or Bitcoin.":
    "Primero necesitas una billetera para la otra red. Una dirección de Ethereum no funciona en Solana ni en Bitcoin.",
  "Sell the coin for the other one at the exchange, and withdraw that to your new address.":
    "Vende la moneda por la otra en la plataforma, y retira esa a tu dirección nueva.",
  "Whoever offers you “wrapped” coins gives you a promise, and not the coin itself. It is worth as much as the company behind it.":
    "Quien te ofrece monedas “wrapped” te da una promesa, y no la moneda misma. Vale tanto como la empresa que está detrás.",
  "In many countries, changing one coin into another counts as a sale for your taxes.":
    "En muchos países, cambiar una moneda por otra cuenta como venta para tus impuestos.",
  "You have time, but not forever": "Tienes tiempo, pero no para siempre",
  "Do it this week": "Hazlo esta semana",
  "Do it today": "Hazlo hoy",
  "It was announced, but I can still trade it": "Lo anunciaron, pero todavía puedo negociarla",
  "Your coins are still yours. There are usually two dates: the last day to trade, and a later one to take them out.":
    "Tus monedas siguen siendo tuyas. Suele haber dos fechas: el último día para negociar, y uno posterior para sacarlas.",
  "Find both dates in the exchange's own app or website, and write them down.":
    "Busca las dos fechas en la propia aplicación o sitio web de la plataforma, y anótalas.",
  "Decide whether you want to keep the coin. The price often falls after such news, and may not come back.":
    "Decide si quieres quedarte con la moneda. El precio suele caer tras una noticia así, y puede que no vuelva.",
  "To sell, do it before the last day to trade. To keep it, move it to a wallet of your own or another exchange that has it.":
    "Para vender, hazlo antes del último día para negociar. Para quedártela, muévela a una billetera propia o a otra plataforma que la tenga.",
  "Send a small part first, on a network that both sides take.":
    "Envía primero una parte pequeña, en una red que acepten los dos lados.",
  "I can't trade it any more, but I can still take it out":
    "Ya no puedo negociarla, pero todavía puedo sacarla",
  "Take it out before the second date. After that, it can get difficult or impossible.":
    "Sácala antes de la segunda fecha. Después puede ser difícil o imposible.",
  "Get a wallet that knows this coin and its network. Not every wallet does.":
    "Consigue una billetera que conozca esta moneda y su red. No todas la conocen.",
  "Look up which other exchange still trades it, if you want to sell.":
    "Mira qué otra plataforma todavía la negocia, si quieres vender.",
  "Send a small part first, wait until it is there, and then send the rest.":
    "Envía primero una parte pequeña, espera a que llegue, y después envía el resto.",
  "Download your list of trades, as you need it for your taxes later.":
    "Descarga tu lista de operaciones, porque la necesitarás para tus impuestos.",
  "The last day has already passed": "El último día ya pasó",
  "It isn't always too late. What happens now is in the rules of the exchange.":
    "No siempre es demasiado tarde. Lo que pasa ahora está en las reglas de la plataforma.",
  "Look in your account first. Some exchanges sell what is left, and put the money there.":
    "Mira primero en tu cuenta. Algunas plataformas venden lo que queda, y dejan ahí el dinero.",
  "Write to the support in the app. Some still send coins out by hand for a while, sometimes for a fee.":
    "Escribe al soporte en la aplicación. Algunas todavía envían monedas a mano durante un tiempo, a veces por una comisión.",
  "Keep the announcement and their answers. If they don't answer, complain to the authority that oversees them.":
    "Guarda el anuncio y sus respuestas. Si no responden, reclama ante la autoridad que las supervisa.",
  "Don't pay anyone who offers to get your coins back.":
    "No pagues a nadie que se ofrezca a recuperar tus monedas.",
  "The whole exchange is closing or leaving my country":
    "Toda la plataforma cierra o se va de mi país",
  "Move everything out, and not only the coins they name first.":
    "Saca todo, y no solo las monedas que nombran primero.",
  "Check that it is true, in the app and on their website. Scammers send such messages too.":
    "Comprueba que sea verdad, en la aplicación y en su sitio web. Los estafadores también envían mensajes así.",
  "Download all your trades and statements now. Once the account is closed, they may be gone.":
    "Descarga ahora todas tus operaciones y extractos. Cuando la cuenta se cierre, puede que ya no estén.",
  "Take back what is staked or lent out first, as that can take weeks.":
    "Recupera primero lo que está en staking o prestado, porque puede tardar semanas.",
  "Move the coins to your own wallet or another exchange, and the money to your bank.":
    "Mueve las monedas a tu propia billetera o a otra plataforma, y el dinero a tu banco.",
  "Nobody can take anything out any more": "Ya nadie puede sacar nada",
  "That is a bad sign. The exchange may be out of money, and you may have to ask a court for your share.":
    "Es una mala señal. Puede que la plataforma se haya quedado sin dinero, y que tengas que pedir tu parte ante un tribunal.",
  "Don't send any more money or coins there, whatever they promise.":
    "No envíes más dinero ni monedas, prometan lo que prometan.",
  "Take pictures of what you have there, and download everything you can.":
    "Haz capturas de lo que tienes ahí, y descarga todo lo que puedas.",
  "Look for the official news from the court or the authority in charge, and tell them what you are owed before the last day.":
    "Busca las noticias oficiales del tribunal o de la autoridad a cargo, y diles lo que te deben antes del último día.",
  "Beware of messages about getting your money back sooner. After every such case, scammers write to everyone.":
    "Cuidado con los mensajes que prometen devolverte antes tu dinero. Después de cada caso así, los estafadores escriben a todos.",
  "An exchange never tells you to send your coins to a “safe” address it gives you. A message that does is from a scammer, also when it comes with the right name and logo.":
    "Una plataforma nunca te dice que envíes tus monedas a una dirección “segura” que ella te da. Un mensaje así es de un estafador, aunque venga con el nombre y el logo correctos.",
  "From a few days to several weeks": "De unos días a varias semanas",
  "Everyone who wants out waits in one line. At the end of December 2026 it took about four weeks, and it was only a few days in some months before.":
    "Todos los que quieren salir esperan en una misma fila. A finales de diciembre de 2026 tardaba unas cuatro semanas, y en algunos meses anteriores solo unos días.",
  "One to three days": "De uno a tres días",
  "It ends with the current round of the network. After that, you have to withdraw it in your wallet.":
    "Termina con la ronda actual de la red. Después tienes que retirarlo en tu billetera.",
  "No wait at all": "Sin ninguna espera",
  "Your coins never leave your wallet, and you can send them at any time.":
    "Tus monedas nunca salen de tu billetera, y puedes enviarlas en cualquier momento.",
  "About two days": "Unos dos días",
  "It was 28 days until July 2026, and many guides still say so. After the wait, you have to withdraw it in your wallet.":
    "Eran 28 días hasta julio de 2026, y muchas guías todavía lo dicen. Después de la espera, tienes que retirarlo en tu billetera.",
  "21 days": "21 días",
  "You earn nothing during that time, and can't sell either.":
    "No ganas nada durante ese tiempo, y tampoco puedes vender.",
  "Until the day you chose": "Hasta el día que elegiste",
  "You pick the end when you start, between two weeks and a year. There is no way out before.":
    "Eliges el final al empezar, entre dos semanas y un año. No hay forma de salir antes.",
  "After the wait, you have to collect it yourself.":
    "Después de la espera, tienes que recogerlo tú mismo.",
  "14 days": "14 días",
  "After the wait, you have to withdraw it in your wallet.":
    "Después de la espera, tienes que retirarlo en tu billetera.",
  "Two to three days": "De dos a tres días",
  "About a day": "Alrededor de un día",
  "It ends with the current round of the network, which takes about a day.":
    "Termina con la ronda actual de la red, que dura alrededor de un día.",
  "While you wait, the price can fall, and you can't sell. Only stake what you won't need during that time.":
    "Mientras esperas, el precio puede caer, y no puedes vender. Pon en staking solo lo que no necesites durante ese tiempo.",
  "At an exchange, its own rules count. Some let you out at once, and others make you wait as long as the network does.":
    "En una plataforma valen sus propias reglas. Algunas te dejan salir al momento, y otras te hacen esperar tanto como la red.",
  "Coins such as stETH stand for staked ones, and you can sell them right away. In a panic, you may get a little less than they are worth.":
    "Monedas como stETH representan las que están en staking, y puedes venderlas enseguida. En un pánico, puede que recibas un poco menos de lo que valen.",
  "Is a website asking for a fee or a tax before it gives your staked coins back? Then it is a scam, and they are most likely gone.":
    "¿Un sitio web te pide una comisión o un impuesto antes de devolverte tus monedas en staking? Entonces es una estafa, y lo más probable es que ya no estén.",
  "The safe way for each case, and how long it takes":
    "La forma segura en cada caso, y cuánto tarda",
  "What do you want to do?": "¿Qué quieres hacer?",
  "Never just send coins to an exchange on a network it doesn't take. They can be lost for good.":
    "Nunca envíes monedas a una plataforma por una red que no acepta. Pueden perderse para siempre.",
  "Back to Ethereum with the official bridge": "De vuelta a Ethereum con el puente oficial",
  "How to move crypto to another network": "Cómo mover cripto a otra red",
  "From Ethereum to Base, Arbitrum or Solana and back: the safe way for each case, how long it takes, and the traps to avoid.":
    "De Ethereum a Base, Arbitrum o Solana y de vuelta: la forma segura en cada caso, cuánto tarda y qué trampas evitar.",
  "What to do, and how much time you have": "Qué hacer, y cuánto tiempo tienes",
  "How far is it?": "¿En qué punto está?",
  "My exchange is delisting my coin": "Mi plataforma va a retirar mi moneda",
  "What to do when an exchange drops your coin, closes or stops withdrawals: the steps for each case, and how much time you have.":
    "Qué hacer cuando una plataforma retira tu moneda, cierra o detiene los retiros: los pasos para cada caso, y cuánto tiempo tienes.",
  "That is a fair price, about as at an exchange.":
    "Es un precio justo, parecido al de una plataforma.",
  "That is a lot. At an exchange you usually pay much less.":
    "Es mucho. En una plataforma sueles pagar mucho menos.",
  "That is very expensive. The price has to rise by even more than that before you are even.":
    "Es carísimo. El precio tiene que subir incluso más que eso para que no pierdas.",
  "You would get more than you pay. Look at the numbers again, as no machine does that.":
    "Recibirías más de lo que pagas. Revisa los números, porque ninguna máquina hace eso.",
  "You pay": "Pagas",
  "The machine keeps": "La máquina se queda",
  "That can't be right": "Eso no puede ser",
  "The machine keeps {0}%": "La máquina se queda el {0}%",
  "See what the machine really keeps, before you put in any money":
    "Mira lo que la máquina se queda de verdad, antes de meter dinero",
  "Did someone on the phone or in a message send you to this machine? Stop, and hang up. No authority, bank or company takes payments through a crypto ATM.":
    "¿Alguien por teléfono o en un mensaje te envió a esta máquina? Detente y cuelga. Ninguna autoridad, banco o empresa cobra por un cajero cripto.",
  "What you pay, in {0}": "Lo que pagas, en {0}",
  "How many coins you get": "Cuántas monedas recibes",
  "The machine shows how many coins you get before you pay. Enter both numbers, and the answer appears here.":
    "La máquina muestra cuántas monedas recibes antes de pagar. Escribe los dos números, y la respuesta aparece aquí.",
  "According to the US Treasury, these machines take 7% to 20%. Part of it is often hidden in a worse price, and not called a fee.":
    "Según el Tesoro de Estados Unidos, estas máquinas se quedan entre el 7% y el 20%. Una parte suele estar escondida en un precio peor, y no se llama comisión.",
  "Only send to a wallet of your own, and scan the code from your own phone. A code someone sent you leads to their wallet.":
    "Envía solo a una billetera propia, y escanea el código de tu propio teléfono. Un código que alguien te envió lleva a su billetera.",
  "What you put in can't be called back. If it was a scam, call the company named on the machine and the police right away, and keep the receipt.":
    "Lo que metes no se puede recuperar. Si fue una estafa, llama enseguida a la empresa que figura en la máquina y a la policía, y guarda el recibo.",
  "The warning of the US Treasury": "El aviso del Tesoro de Estados Unidos",
  "What does a Bitcoin ATM really cost?": "¿Cuánto cuesta de verdad un cajero de Bitcoin?",
  "Type in what you pay and how many coins you get, and see how much the machine keeps. With the signs of the most common ATM scam.":
    "Escribe lo que pagas y cuántas monedas recibes, y mira cuánto se queda la máquina. Con las señales de la estafa de cajeros más común.",
  "How long each coin stays locked, and what can go wrong":
    "Cuánto tiempo queda bloqueada cada moneda, y qué puede salir mal",
  "Which coin is staked?": "¿Qué moneda está en staking?",
  "How long does unstaking take?": "¿Cuánto tarda en salir el staking?",
  "How long you wait to get staked coins back: Ethereum, Solana, Cardano, Polkadot, Cosmos, Avalanche, BNB and more, and what can go wrong.":
    "Cuánto esperas para recuperar monedas en staking: Ethereum, Solana, Cardano, Polkadot, Cosmos, Avalanche, BNB y más, y qué puede salir mal.",
  "My phone or wallet was lost or stolen": "Perdí mi teléfono o billetera, o me lo robaron",
  "What to do in the first hour, in the right order.":
    "Qué hacer en la primera hora, en el orden correcto.",
  "My payment is stuck": "Mi pago está atascado",
  "Why it hasn't arrived, and how to speed it up or cancel it.":
    "Por qué no ha llegado, y cómo acelerarlo o cancelarlo.",
  "I inherited crypto": "Heredé criptomonedas",
  "How to find it, move it safely, and what to ask a tax adviser.":
    "Cómo encontrarlas, moverlas con seguridad y qué preguntar a un asesor fiscal.",
  "Is this interest rate too good to be true?": "¿Este interés es demasiado bueno para ser verdad?",
  "What it comes to in a year, and how similar offers ended.":
    "Cuánto sería en un año, y cómo terminaron ofertas parecidas.",
  "Send money abroad": "Enviar dinero al extranjero",
  "What arrives by crypto, and by a regular money transfer.":
    "Lo que llega con criptomonedas y con una transferencia normal.",
  "My phone, with the app of an exchange on it": "Mi teléfono, con la aplicación de una plataforma",
  "Your coins are at the exchange, not on the phone":
    "Tus monedas están en la plataforma, no en el teléfono",
  "Whoever has the phone could still open the app, so lock the account first.":
    "Quien tenga el teléfono aún podría abrir la aplicación, así que bloquea primero la cuenta.",
  "Lock the phone from another device: Find My for an iPhone, Find Hub for an Android phone.":
    "Bloquea el teléfono desde otro dispositivo: Buscar para un iPhone, Find Hub para un teléfono Android.",
  "Sign in to the exchange on another device and sign out everywhere, or ask its support to lock the account.":
    "Entra en la plataforma desde otro dispositivo y cierra la sesión en todas partes, o pide a soporte que bloquee la cuenta.",
  "Ask your phone company to block the SIM card, so that nobody receives your codes.":
    "Pide a tu compañía telefónica que bloquee la tarjeta SIM, para que nadie reciba tus códigos.",
  "Change the password of your email, and then of the exchange. Set up two-step login on the new phone.":
    "Cambia la contraseña de tu correo y después la de la plataforma. Activa el acceso en dos pasos en el teléfono nuevo.",
  "My phone, with a wallet app on it, and I have the recovery phrase":
    "Mi teléfono, con una aplicación de billetera, y tengo la frase de recuperación",
  "You can get everything back": "Puedes recuperarlo todo",
  "The coins aren't on the phone. Your phrase opens the wallet on any device, so be faster than whoever has the phone.":
    "Las monedas no están en el teléfono. Tu frase abre la billetera en cualquier dispositivo, así que sé más rápido que quien tiene el teléfono.",
  "Install the same wallet app on another phone, from the official app store, and open the wallet with your phrase.":
    "Instala la misma aplicación de billetera en otro teléfono, desde la tienda oficial, y abre la billetera con tu frase.",
  "Make a second wallet with a new phrase, write that down on paper, and send everything there. The most valuable coins go first.":
    "Crea una segunda billetera con una frase nueva, anótala en papel y envía todo allí. Primero, las monedas más valiosas.",
  "Don't use the old wallet any more, even if the phone turns up.":
    "No vuelvas a usar la billetera anterior, aunque aparezca el teléfono.",
  "My phone, with a wallet app on it, but I have no recovery phrase":
    "Mi teléfono, con una aplicación de billetera, pero no tengo la frase de recuperación",
  "The phone may be your only key": "El teléfono puede ser tu única llave",
  "Nobody can reset a wallet, not even its makers. But there may be another copy.":
    "Nadie puede restablecer una billetera, ni siquiera quienes la hicieron. Pero puede haber otra copia.",
  "Lock the phone, but don't erase it. If it turns up, the coins can still be saved.":
    "Bloquea el teléfono, pero no lo borres. Si aparece, aún se pueden salvar las monedas.",
  "Look on your other devices. The same wallet may be open in a browser, on a tablet or on an old phone.":
    "Mira en tus otros dispositivos. La misma billetera puede estar abierta en un navegador, una tableta o un teléfono antiguo.",
  "Some wallets keep a copy in iCloud or Google Drive, or open with your email. Read that on the website of the wallet itself.":
    "Algunas billeteras guardan una copia en iCloud o Google Drive, o se abren con tu correo. Infórmate en el sitio web de la propia billetera.",
  "Is it open somewhere? Then write down the phrase, make a new wallet, and move everything today.":
    "¿Está abierta en algún lugar? Entonces anota la frase, crea una billetera nueva y mueve todo hoy mismo.",
  "Don't pay anyone who says they can get in. Those are scammers.":
    "No pagues a nadie que diga que puede entrar. Son estafadores.",
  "My hardware wallet, such as a Ledger or Trezor": "Mi billetera física, como una Ledger o Trezor",
  "Your coins are safe for now": "Por ahora, tus monedas están a salvo",
  "The device is locked with a PIN. You need your recovery phrase, and a new device.":
    "El dispositivo está bloqueado con un PIN. Necesitas tu frase de recuperación y un dispositivo nuevo.",
  "Check that you still have the recovery phrase, and that nobody else could have seen it.":
    "Comprueba que aún tienes la frase de recuperación y que nadie más pudo haberla visto.",
  "Buy a new device from the maker itself, and never a used one. Open the old wallet on it with your phrase.":
    "Compra un dispositivo nuevo al propio fabricante, nunca uno usado. Abre en él la billetera anterior con tu frase.",
  "Was the PIN easy to guess, or written down near the device? Then move everything to a wallet with a new phrase right away.":
    "¿El PIN era fácil de adivinar o estaba anotado cerca del dispositivo? Entonces mueve todo enseguida a una billetera con una frase nueva.",
  "Never type the phrase into a phone, a computer or a website. Only the device itself asks for it.":
    "Nunca escribas la frase en un teléfono, una computadora o un sitio web. Solo el propio dispositivo la pide.",
  "The paper with my recovery phrase, but I still have the wallet":
    "El papel con mi frase de recuperación, pero aún tengo la billetera",
  "Move your coins today": "Mueve tus monedas hoy mismo",
  "Whoever finds that paper can take everything, without your phone, your PIN or your password.":
    "Quien encuentre ese papel puede llevarse todo, sin tu teléfono, tu PIN ni tu contraseña.",
  "Make a new wallet with a new phrase, and write it down on paper.":
    "Crea una billetera nueva con una frase nueva y anótala en papel.",
  "Send a small part there first, and then everything else.":
    "Envía allí primero una parte pequeña y después todo lo demás.",
  "Take back coins that are staked or lent out as well, and send them on as soon as they are free.":
    "Retira también las monedas que tengas en staking o prestadas, y envíalas en cuanto queden libres.",
  "Don't use the old wallet any more. A new password or PIN doesn't change its phrase.":
    "No vuelvas a usar la billetera anterior. Una contraseña o un PIN nuevos no cambian su frase.",
  "My phone suddenly has no signal, or my number stopped working":
    "De pronto mi teléfono no tiene señal, o mi número dejó de funcionar",
  "Someone may have taken over your number": "Alguien puede haberse quedado con tu número",
  "Scammers ask phone companies to move a number to their own SIM card. Then they receive your codes.":
    "Los estafadores piden a las compañías telefónicas que pasen un número a su propia tarjeta SIM. Entonces reciben tus códigos.",
  "Call your phone company from another phone now. Ask whether your number was moved, and have it put back.":
    "Llama ahora a tu compañía telefónica desde otro teléfono. Pregunta si pasaron tu número a otra tarjeta y pide que te lo devuelvan.",
  "Change the password of your email over Wi-Fi, and sign out everywhere.":
    "Cambia la contraseña de tu correo por wifi y cierra la sesión en todas partes.",
  "Ask your exchange and your bank to lock your accounts.":
    "Pide a tu plataforma y a tu banco que bloqueen tus cuentas.",
  "Later, use an app for your codes instead of text messages, and ask the phone company for a lock on your number.":
    "Más adelante, usa una aplicación para tus códigos en lugar de mensajes de texto, y pide a la compañía telefónica un bloqueo para tu número.",
  "Right after a loss, scammers offer help in messages and search results. Nobody who really helps you needs your recovery phrase.":
    "Justo después de una pérdida, los estafadores ofrecen ayuda en mensajes y en buscadores. Nadie que de verdad te ayude necesita tu frase de recuperación.",
  "I sent bitcoin from my own wallet, and it is still waiting":
    "Envié bitcoin desde mi propia billetera y sigue en espera",
  "Nothing is lost": "No se ha perdido nada",
  "The fee was too low for how busy the network is. The payment waits until it is its turn, or comes back to you.":
    "La comisión fue demasiado baja para lo ocupada que está la red. El pago espera su turno, o vuelve a ti.",
  "Wait for a quiet moment first. At night and in the weekend, cheap payments often go through.":
    "Espera primero un momento tranquilo. De noche y en el fin de semana suelen pasar los pagos baratos.",
  "In a hurry? Look for “Speed up”, “Bump fee” or “Increase fee” next to the payment in your wallet. You pay more for the same payment, and it doesn't go out twice.":
    "¿Tienes prisa? Busca “Acelerar”, “Speed up”, “Bump fee” o “Aumentar comisión” junto al pago en tu billetera. Pagas más por el mismo pago, y no sale dos veces.",
  "To stop it, look for “Cancel” in the same place. That costs a fee too, and only works while it waits.":
    "Para detenerlo, busca “Cancelar” en el mismo lugar. También cuesta una comisión, y solo funciona mientras espera.",
  "Is there no such button? A payment that nobody takes is usually forgotten after about two weeks, and the coins are free again.":
    "¿No hay ese botón? Un pago que nadie recoge suele olvidarse tras unas dos semanas, y las monedas vuelven a estar libres.",
  "I sent on Ethereum, Base or a similar network, and it is still waiting":
    "Envié en Ethereum, Base o una red parecida, y sigue en espera",
  "Payments from one wallet go out one after the other. A single cheap one holds up all that come after it.":
    "Los pagos de una billetera salen uno tras otro. Uno solo barato retiene a todos los que vienen detrás.",
  "Close the wallet and open it again. Sometimes it is only the wallet that is behind.":
    "Cierra la billetera y ábrela de nuevo. A veces es solo la billetera la que va con retraso.",
  "Start with the oldest payment that waits, and choose “Speed up” to pay a higher fee for it.":
    "Empieza por el pago en espera más antiguo y elige “Acelerar” para pagar una comisión más alta por él.",
  "To stop it, choose “Cancel” instead. That costs a fee too, and only works while it waits.":
    "Para detenerlo, elige “Cancelar”. También cuesta una comisión, y solo funciona mientras espera.",
  "Don't send it again. The new one ends up behind the old one, and then both may go out.":
    "No lo envíes otra vez. El nuevo queda detrás del anterior, y entonces pueden salir los dos.",
  "I sent it from an exchange, which says it is being processed":
    "Lo envié desde una plataforma, que dice que se está procesando",
  "It hasn't left the exchange yet": "Aún no ha salido de la plataforma",
  "Only the exchange can do something. It often checks large amounts, new addresses and new accounts by hand.":
    "Solo la plataforma puede hacer algo. A menudo revisa a mano los montos grandes, las direcciones nuevas y las cuentas nuevas.",
  "Look in your email and in the app. The exchange may be waiting for you to confirm something.":
    "Mira en tu correo y en la aplicación. Puede que la plataforma espere que confirmes algo.",
  "Look at the status page of the exchange. It may have paused that coin or network for a while.":
    "Mira la página de estado de la plataforma. Puede haber pausado esa moneda o red por un tiempo.",
  "Is there a link to the transaction? Then it has left, and you can look it up here.":
    "¿Hay un enlace a la transacción? Entonces ya salió, y puedes buscarla aquí.",
  "Still nothing after a day? Write to the support in the app, and never to a number from a search result.":
    "¿Nada después de un día? Escribe al soporte en la aplicación, y nunca a un número de un buscador.",
  "It went through, but my exchange doesn't show it":
    "Se completó, pero mi plataforma no lo muestra",
  "The exchange waits, or it was the wrong network":
    "La plataforma espera, o fue la red equivocada",
  "Exchanges wait until a payment has been confirmed a number of times. For some networks that takes an hour.":
    "Las plataformas esperan hasta que un pago se confirma varias veces. En algunas redes eso tarda una hora.",
  "Look the transaction up, and compare the address with the one your exchange gave you.":
    "Busca la transacción y compara la dirección con la que te dio tu plataforma.",
  "Check that the exchange takes this coin on this network, and that the amount isn't below its minimum.":
    "Comprueba que la plataforma acepta esta moneda en esta red, y que el monto no está por debajo de su mínimo.",
  "Did the address come with a memo or tag that you left out? Tell the support, as it can usually still find the coins.":
    "¿La dirección venía con un memo o tag que no pusiste? Avisa al soporte, que normalmente aún puede encontrar las monedas.",
  "Send the support the link to the transaction. It is the proof that you paid.":
    "Envía al soporte el enlace a la transacción. Es la prueba de que pagaste.",
  "Someone says they paid me, but nothing arrived": "Alguien dice que me pagó, pero no llegó nada",
  "Ask for the link to the transaction": "Pide el enlace a la transacción",
  "Every payment can be looked up by anyone. A picture of a payment proves nothing.":
    "Cualquiera puede consultar cualquier pago. Una imagen de un pago no prueba nada.",
  "Look it up here. It shows whether it exists, how far it is, and which address it goes to.":
    "Búscala aquí. Muestra si existe, por dónde va y a qué dirección se dirige.",
  "Compare that address with yours, and check that your wallet shows that coin and network.":
    "Compara esa dirección con la tuya, y comprueba que tu billetera muestra esa moneda y esa red.",
  "Hand nothing over before it is confirmed. Until then, the sender can still take it back.":
    "No entregues nada antes de que se confirme. Hasta entonces, quien envía aún puede echarse atrás.",
  "Does someone ask you for a fee before it can arrive? That is a scam. Receiving never costs anything.":
    "¿Alguien te pide una comisión para que pueda llegar? Es una estafa. Recibir nunca cuesta nada.",
  "My wallet says that it failed": "Mi billetera dice que falló",
  "Your coins never left": "Tus monedas nunca salieron",
  "The payment was turned down as a whole. On some networks, such as Ethereum, the fee is still gone.":
    "El pago se rechazó por completo. En algunas redes, como Ethereum, la comisión se pierde de todos modos.",
  "Look the transaction up, to be sure that it failed.":
    "Busca la transacción, para asegurarte de que falló.",
  "Check that you have enough of the network's own coin for the fee, such as ETH or SOL.":
    "Comprueba que tienes suficiente moneda propia de la red para la comisión, como ETH o SOL.",
  "Was it a swap? The price may have moved too much. Try again with a smaller amount.":
    "¿Era un intercambio? Puede que el precio se moviera demasiado. Inténtalo de nuevo con un monto menor.",
  "Then simply send it again.": "Después, simplemente envíalo otra vez.",
  "Websites and people who offer to free a payment for money, or ask for your recovery phrase, are scams.":
    "Los sitios web y las personas que ofrecen liberar un pago por dinero, o piden tu frase de recuperación, son estafas.",
  "I don't know whether there is any": "No sé si hay algo",
  "Look for traces first": "Busca primero algún rastro",
  "Crypto leaves traces on paper, in the mail and at the bank. Take your time.":
    "Las criptomonedas dejan rastros en papeles, en el correo y en el banco. Tómate tu tiempo.",
  "Look through papers and safes for a list of 12, 20 or 24 English words. Don't throw away any note with such words.":
    "Busca entre papeles y cajas fuertes una lista de 12, 20 o 24 palabras en inglés. No tires ninguna nota con palabras así.",
  "Look for small devices that resemble a USB stick, with names such as Ledger or Trezor.":
    "Busca dispositivos pequeños parecidos a una memoria USB, con nombres como Ledger o Trezor.",
  "Look at bank statements for payments to an exchange, such as Coinbase, Kraken or Binance.":
    "Busca en los extractos del banco pagos a una plataforma, como Coinbase, Kraken o Binance.",
  "Look at old tax returns and emails, if you are allowed to open them.":
    "Mira declaraciones de impuestos y correos antiguos, si tienes permiso para abrirlos.",
  "Keep the phones and computers, and don't erase or sell any of them yet.":
    "Guarda los teléfonos y las computadoras, y no borres ni vendas ninguno todavía.",
  "It is at an exchange": "Está en una plataforma",
  "The exchange can hand it over": "La plataforma puede entregarlas",
  "Most have a special form for this. It takes weeks, but the coins don't disappear.":
    "La mayoría tiene un formulario especial para esto. Tarda semanas, pero las monedas no desaparecen.",
  "Tell the exchange about the death, through the form on its own website. It then locks the account.":
    "Informa a la plataforma del fallecimiento, con el formulario de su propio sitio web. Entonces bloquea la cuenta.",
  "Have the death certificate ready, the paper that says you may act for the estate, and your own ID.":
    "Ten a mano el certificado de defunción, el documento que dice que puedes actuar por la herencia y tu propia identificación.",
  "Don't sign in with their password. In many countries that isn't allowed, and it can delay everything.":
    "No entres con su contraseña. En muchos países no está permitido, y puede retrasarlo todo.",
  "Usually you need an account of your own there to receive the coins.":
    "Normalmente necesitas una cuenta propia allí para recibir las monedas.",
  "I found a list of 12, 20 or 24 words": "Encontré una lista de 12, 20 o 24 palabras",
  "Those words are the money": "Esas palabras son el dinero",
  "Whoever reads them can take everything. Treat the paper like cash.":
    "Quien las lea puede llevarse todo. Trata el papel como dinero en efectivo.",
  "Show it to nobody, take no picture of it, and type it into no website.":
    "No se la enseñes a nadie, no le tomes fotos y no la escribas en ningún sitio web.",
  "Find out which wallet it was for. The papers or apps around it usually tell.":
    "Averigua para qué billetera era. Los papeles o las aplicaciones que la acompañan suelen indicarlo.",
  "Settle first who the heirs are, and look at it together or with a notary or lawyer.":
    "Aclara primero quiénes son los herederos, y mírenla juntos o con un notario o abogado.",
  "Then open it with the wallet it belongs to, or on a new hardware wallet, and move everything to a wallet with a new phrase.":
    "Después ábrela con la billetera a la que pertenece, o en una billetera física nueva, y mueve todo a una billetera con una frase nueva.",
  "I found a hardware wallet, but don't know the PIN":
    "Encontré una billetera física, pero no sé el PIN",
  "Don't guess the PIN": "No intentes adivinar el PIN",
  "The device erases itself after some wrong tries. A Ledger does so after three. The coins aren't gone then, but you need the words.":
    "El dispositivo se borra tras unos intentos fallidos. Una Ledger lo hace después de tres. Las monedas no se pierden, pero necesitas las palabras.",
  "Look for the list of 12, 20 or 24 words. With it, you don't need this device or its PIN.":
    "Busca la lista de 12, 20 o 24 palabras. Con ella, no necesitas este dispositivo ni su PIN.",
  "Look for the PIN among the other notes. Try it only if you are fairly sure.":
    "Busca el PIN entre las demás notas. Pruébalo solo si estás bastante seguro.",
  "Keep the device, even if it seems useless now.":
    "Guarda el dispositivo, aunque ahora parezca inútil.",
  "Without the words and the PIN, nobody can get in. That includes the maker, and anyone who asks for money to try.":
    "Sin las palabras y sin el PIN, nadie puede entrar. Eso incluye al fabricante y a cualquiera que pida dinero por intentarlo.",
  "There is a wallet on their phone or computer": "Hay una billetera en su teléfono o computadora",
  "Keep it charged, and change nothing": "Mantenlo cargado y no cambies nada",
  "The wallet on it may be the only key. An update or a reset could erase it.":
    "La billetera que tiene puede ser la única llave. Una actualización o un restablecimiento podría borrarla.",
  "Don't erase it, don't sign out, and don't cancel the phone number or email yet. Codes may still be sent there.":
    "No lo borres, no cierres la sesión y no canceles todavía el número de teléfono ni el correo. Puede que aún lleguen códigos allí.",
  "If you can open it and are allowed to, look in the wallet's settings for the recovery phrase, and write it down on paper.":
    "Si puedes abrirlo y tienes permiso, busca la frase de recuperación en los ajustes de la billetera y anótala en papel.",
  "Can't you unlock it? Apple and Google have their own process for families. Neither gives you the code of the phone.":
    "¿No puedes desbloquearlo? Apple y Google tienen su propio trámite para familias. Ninguno te da el código del teléfono.",
  "Move the coins only once it is clear who the heirs are.":
    "Mueve las monedas solo cuando esté claro quiénes son los herederos.",
  "Write down each coin, how many there were, and the price on the day of death. In the US, that price usually counts as what you paid.":
    "Anota cada moneda, cuántas había y el precio del día del fallecimiento. En EE. UU., ese precio suele contar como lo que pagaste.",
  "In other countries, what the person who died once paid can count instead. Ask before you sell anything.":
    "En otros países puede contar lo que pagó en su día la persona fallecida. Pregunta antes de vender nada.",
  "Ask whether there is inheritance tax, who pays it, and before which day. It is due in money, and the price of the coins can fall before then.":
    "Pregunta si hay impuesto de sucesiones, quién lo paga y antes de qué día. Se paga en dinero, y el precio de las monedas puede caer antes.",
  "Keep every paper of the exchange, and the link to each transaction with which you moved coins.":
    "Guarda todos los papeles de la plataforma y el enlace a cada transacción con la que moviste monedas.",
  "Scammers read death notices. Be careful with anyone who writes to you about coins you didn't know of, or asks for a fee to release them.":
    "Los estafadores leen las esquelas. Ten cuidado con quien te escriba sobre monedas que no conocías, o pida una comisión para liberarlas.",
  "A day": "Al día",
  "A week": "A la semana",
  "A month": "Al mes",
  "A year": "Al año",
  "Lending to the US government for three months":
    "Prestar al gobierno de EE. UU. durante tres meses",
  "Lending out digital dollars at a large service":
    "Prestar dólares digitales en un servicio grande",
  "Staking ether": "Staking de ether",
  "Up to 40% a month. It closed in 2018, and US authorities say it took about $2 billion.":
    "Hasta un 40% al mes. Cerró en 2018, y las autoridades de EE. UU. dicen que se llevó unos $2 mil millones.",
  "Anchor (Terra)": "Anchor (Terra)",
  "Almost 20% a year on a digital dollar. In May 2022, that dollar became nearly worthless within days.":
    "Casi un 20% al año por un dólar digital. En mayo de 2022, ese dólar dejó de valer casi todo en pocos días.",
  "Up to 18% a year. In June 2022, nobody could take anything out any more, and it went bankrupt.":
    "Hasta un 18% al año. En junio de 2022 ya nadie pudo retirar nada, y quebró.",
  "Lost or stolen phone with crypto on it: what now?":
    "Teléfono con criptomonedas perdido o robado: ¿y ahora qué?",
  "What to do in the first hour when a phone, a hardware wallet or a recovery phrase with crypto is lost or stolen, in the right order.":
    "Qué hacer en la primera hora si se pierde o te roban un teléfono, una billetera física o una frase de recuperación con criptomonedas, en el orden correcto.",
  "What to do in the first hour, in the right order":
    "Qué hacer en la primera hora, en el orden correcto",
  "What is gone?": "¿Qué falta?",
  "Crypto payment stuck or pending: what now?":
    "Pago con criptomonedas atascado o pendiente: ¿y ahora qué?",
  "Why a Bitcoin or Ethereum payment hasn't arrived, how to speed it up or cancel it, and what to do when it is at an exchange.":
    "Por qué no ha llegado un pago de Bitcoin o Ethereum, cómo acelerarlo o cancelarlo, y qué hacer cuando está en una plataforma.",
  "Why it hasn't arrived, and how to speed it up or cancel it":
    "Por qué no ha llegado, y cómo acelerarlo o cancelarlo",
  "What do you see?": "¿Qué ves?",
  "I inherited crypto: what now?": "Heredé criptomonedas: ¿y ahora qué?",
  "How to find crypto someone left behind, get it from an exchange or a wallet, move it safely, and what to ask a tax adviser.":
    "Cómo encontrar las criptomonedas que alguien dejó, sacarlas de una plataforma o una billetera, moverlas con seguridad y qué preguntar a un asesor fiscal.",
  "How to find it, move it safely, and what to ask a tax adviser":
    "Cómo encontrarlas, moverlas con seguridad y qué preguntar a un asesor fiscal",
  "What do you know so far?": "¿Qué sabes hasta ahora?",
  "For the tax adviser": "Para el asesor fiscal",
  "What the US tax office says about inherited things":
    "Lo que dice la oficina de impuestos de EE. UU. sobre lo heredado",
  "Is this crypto interest rate too good to be true?":
    "¿Este interés en criptomonedas es demasiado bueno para ser verdad?",
  "Type in what someone promises, a day, a week or a month, and see what it comes to in a year, what is usual, and how similar offers ended.":
    "Escribe lo que alguien promete al día, a la semana o al mes, y mira cuánto sería en un año, qué es lo normal y cómo terminaron ofertas parecidas.",
  "The rate itself is nothing unusual. Still look at who pays it, and whether you can take your money out any time.":
    "El porcentaje en sí no tiene nada raro. Aun así, mira quién lo paga y si puedes sacar tu dinero en cualquier momento.",
  "That is well above what is usual. It pays for a risk, and you should be able to say which. If they can't tell you, leave it.":
    "Está muy por encima de lo normal. Paga por un riesgo, y deberías poder decir cuál. Si no saben explicártelo, déjalo.",
  "Nobody can pay that for long. Offers like this mostly pay old customers with the money of new ones, until it stops.":
    "Nadie puede pagar eso mucho tiempo. Ofertas así suelen pagar a los clientes antiguos con el dinero de los nuevos, hasta que se acaba.",
  "More than a million percent a year": "Más de un millón por ciento al año",
  "{0}% a year": "{0}% al año",
  "They promise to turn {0} into {1} in a year.": "Prometen convertir {0} en {1} en un año.",
  "What it comes to in a year, and how similar offers ended":
    "Cuánto sería en un año, y cómo terminaron ofertas parecidas",
  "What they promise, in percent": "Lo que prometen, en porcentaje",
  "How often do they pay that?": "¿Cada cuánto lo pagan?",
  "Type in the promise, such as 1% a day, and the answer appears here.":
    "Escribe la promesa, como 1% al día, y la respuesta aparecerá aquí.",
  "What is usual, a year": "Lo normal, al año",
  "About {0}%": "Alrededor del {0}%",
  "In countries where prices rise fast, rates in their own money are higher.":
    "En países donde los precios suben rápido, los intereses en su propia moneda son más altos.",
  "How such offers ended": "Cómo terminaron ofertas así",
  "What the authorities say about {0}": "Lo que dicen las autoridades sobre {0}",
  "“Guaranteed”, “no risk” and “only today” are the words of a scam, at any rate.":
    "“Garantizado”, “sin riesgo” y “solo hoy” son palabras de estafa, sea cual sea el interés.",
  "That you were paid at first proves nothing. Scammers let people take out a little, so that they put in more.":
    "Que al principio te pagaran no prueba nada. Los estafadores dejan sacar un poco para que la gente meta más.",
  "Money at a crypto service isn't protected the way money at a bank is.":
    "El dinero en un servicio de criptomonedas no está protegido como el dinero en un banco.",
  "The warning of the US authorities": "La advertencia de las autoridades de EE. UU.",
  "Send money abroad: crypto or a regular transfer?":
    "Enviar dinero al extranjero: ¿criptomonedas o una transferencia normal?",
  "Compare what arrives with a regular money transfer and with crypto, at the real exchange rate, with the costs that usually stay hidden.":
    "Compara lo que llega con una transferencia normal y con criptomonedas, al tipo de cambio real, con los costos que suelen quedar ocultos.",
  "{0} more arrives by crypto": "Con criptomonedas llegan {0} más",
  "Only if your family can turn coins into money at the cost you entered.":
    "Solo si tu familia puede convertir las monedas en dinero al costo que indicaste.",
  "{0} more arrives by the regular transfer": "Con la transferencia normal llegan {0} más",
  "It is also easier for both of you, and can be put right if something goes wrong.":
    "También es más fácil para ambas partes, y se puede corregir si algo sale mal.",
  "About the same arrives": "Llega más o menos lo mismo",
  "Then the regular transfer is the better choice. It is easier, and can be put right if something goes wrong.":
    "Entonces la transferencia normal es la mejor opción. Es más fácil, y se puede corregir si algo sale mal.",
  "More would arrive than the money is worth. Look at the amounts and the currency again.":
    "Llegaría más de lo que vale el dinero. Revisa los montos y la moneda.",
  "Regular transfer": "Transferencia normal",
  "{0}% is lost on the way": "Se pierde un {0}% por el camino",
  "You didn't enter what arrives, so this uses the average cost worldwide, {0}%.":
    "No indicaste lo que llega, así que se usa el costo medio mundial, {0}%.",
  "What arrives by crypto, and by a regular money transfer":
    "Lo que llega con criptomonedas y con una transferencia normal",
  "Their currency": "Su moneda",
  "What arrives by a regular service, in {0} (if you know)":
    "Lo que llega con un servicio normal, en {0} (si lo sabes)",
  "What buying the coins costs you, in %": "Lo que te cuesta comprar las monedas, en %",
  "What turning them into money costs there, in %":
    "Lo que cuesta allí convertirlas en dinero, en %",
  "There is no exchange rate for this currency just now.":
    "Ahora mismo no hay tipo de cambio para esta moneda.",
  "Enter the numbers, and the answer appears here.":
    "Escribe los números, y la respuesta aparecerá aquí.",
  "Look at what arrives, and not at the fee. Many services call themselves free, and hide their cost in a worse exchange rate.":
    "Fíjate en lo que llega, y no en la comisión. Muchos servicios se llaman gratuitos y esconden su costo en un tipo de cambio peor.",
  "The 1% for buying and for selling are only examples. Ask at both exchanges, as a card or cash often costs far more.":
    "El 1% por comprar y por vender es solo un ejemplo. Pregunta en ambas plataformas, ya que con tarjeta o efectivo suele costar mucho más.",
  "Digital dollars such as USDC keep their value on the way. Sending them costs cents on cheap networks, which isn't counted here.":
    "Los dólares digitales como USDC mantienen su valor por el camino. Enviarlos cuesta centavos en redes baratas, lo que aquí no se cuenta.",
  "First check that it is allowed there and that your family has a safe way to sell. Try it with a small amount.":
    "Comprueba primero que allí está permitido y que tu familia tiene una forma segura de vender. Pruébalo con un monto pequeño.",
  "Only send to people you know. Someone you met online who needs money by crypto is a scammer.":
    "Envía solo a personas que conoces. Alguien que conociste en internet y necesita dinero en criptomonedas es un estafador.",
  "What the World Bank says it costs, country by country":
    "Lo que cuesta según el Banco Mundial, país por país",
  Crypto: "Criptomonedas",
  "Someone I met online wants me to invest": "Alguien que conocí en internet quiere que invierta",
  "How this scam usually goes, and what to do at each step.":
    "Cómo suele ir esta estafa, y qué hacer en cada paso.",
  "My exchange locked my account": "Mi plataforma bloqueó mi cuenta",
  "Why it happens, what to send, and where to complain.":
    "Por qué pasa, qué enviar y dónde reclamar.",
  "I'm moving to another country": "Me mudo a otro país",
  "What to sort out for your coins, accounts and taxes before you go.":
    "Qué resolver con tus monedas, cuentas e impuestos antes de irte.",
  "Give crypto to charity": "Donar criptomonedas",
  "Coins or money, how to check the charity, and which papers you need.":
    "Monedas o dinero, cómo comprobar la organización y qué papeles necesitas.",
  "Is a crypto card worth it?": "¿Vale la pena una tarjeta cripto?",
  "What it brings or costs in a year, next to your normal card.":
    "Lo que da o cuesta en un año, junto a tu tarjeta normal.",
  "We only write to each other, and money hasn't come up":
    "Solo nos escribimos, y no se ha hablado de dinero",
  "It can be real, so take your time": "Puede ser real, así que tómate tu tiempo",
  "Scammers often write kindly for weeks before they say a word about money.":
    "Los estafadores suelen escribir con cariño durante semanas antes de decir una palabra sobre dinero.",
  "Look up their pictures with an image search. Stolen ones often show up under other names.":
    "Busca sus fotos con un buscador de imágenes. Las robadas suelen aparecer con otros nombres.",
  "Ask for a video call or a meeting. Again and again there is a reason why it can't be? That is a bad sign.":
    "Pide una videollamada o un encuentro. ¿Una y otra vez hay una razón para que no se pueda? Es mala señal.",
  "Tell a friend or someone in your family about them. Others see things that you don't.":
    "Cuéntaselo a un amigo o a alguien de tu familia. Otras personas ven cosas que tú no ves.",
  "Stop as soon as they mention investing, crypto or a loan.":
    "Déjalo en cuanto mencione invertir, criptomonedas o un préstamo.",
  "They told me how they make money with crypto, or offer to show me":
    "Me contó cómo gana dinero con criptomonedas, o se ofrece a enseñarme",
  "This is how the scam begins": "Así empieza la estafa",
  "Someone you never met in person has no reason to make you rich. This is the most costly kind of crypto scam there is.":
    "Quien nunca has visto en persona no tiene motivo para hacerte rico. Es la estafa con criptomonedas que más dinero cuesta.",
  "Don't open their link, and don't install their app. The website looks real, but it belongs to them.":
    "No abras su enlace ni instales su aplicación. El sitio web parece real, pero es suyo.",
  "Don't buy a small amount to try it out either. That small win is part of the plan.":
    "Tampoco compres un poco para probar. Esa pequeña ganancia es parte del plan.",
  "Don't explain yourself. Block them, and tell the app or website where you met.":
    "No des explicaciones. Bloquea a esa persona y avisa a la aplicación o al sitio donde se conocieron.",
  "I put money in, and I can see my profit grow": "Puse dinero, y veo cómo crece mi ganancia",
  "That profit is only a number on their website": "Esa ganancia es solo un número en su sitio web",
  "The money went to them the moment you sent it. That you could take a little out at first proves nothing.":
    "El dinero fue a parar a los estafadores en cuanto lo enviaste. Que al principio pudieras sacar un poco no prueba nada.",
  "Don't put in any more, whatever happens to the number.":
    "No pongas más, pase lo que pase con el número.",
  "Don't tell them that you know. Save the messages, addresses and links to the transactions first, and then block them.":
    "No digas que lo sabes. Guarda primero los mensajes, las direcciones y los enlaces a las transacciones, y después bloquea.",
  "Tell your bank and the exchange you paid from today. What hasn't gone through yet can sometimes be stopped.":
    "Avisa hoy a tu banco y a la plataforma desde la que pagaste. Lo que aún no se ha completado a veces se puede detener.",
  "Report it to the police. In the US, that is the FBI at ic3.gov.":
    "Denúncialo a la policía. En EE. UU., es el FBI en ic3.gov.",
  "I want my money out, but have to pay a tax or a fee first":
    "Quiero sacar mi dinero, pero antes tengo que pagar un impuesto o una comisión",
  "Don't pay it, as nothing will come out": "No lo pagues, porque no saldrá nada",
  "After this payment there is always another one. A real exchange takes its fee from what you have there.":
    "Después de este pago siempre hay otro. Una plataforma real toma su comisión de lo que tienes allí.",
  "Stop paying today, even if they threaten that you lose everything.":
    "Deja de pagar hoy, aunque amenacen con que lo pierdes todo.",
  "Save the messages, addresses and links to the transactions, and then block them.":
    "Guarda los mensajes, las direcciones y los enlaces a las transacciones, y después bloquea.",
  "Tell your bank and your exchange, and report it to the police.":
    "Avisa a tu banco y a tu plataforma, y denúncialo a la policía.",
  "Expect a second scam. People who offer to get your money back, for a fee, often work with the first ones.":
    "Cuenta con una segunda estafa. Quienes ofrecen recuperar tu dinero a cambio de un pago suelen trabajar con los primeros.",
  "They threaten me, or want to show my pictures to others":
    "Me amenazan, o quieren enseñar mis fotos a otras personas",
  "Don't pay, and don't stay alone with it": "No pagues, y no te quedes a solas con esto",
  "Whoever pays is asked for more. The police know this, and you did nothing wrong.":
    "A quien paga le piden más. La policía lo conoce, y tú no hiciste nada malo.",
  "Save what they wrote, and then stop answering.":
    "Guarda lo que escribieron, y después deja de responder.",
  "Report them to the app or website, and ask it to take the pictures down.":
    "Denúncialo a la aplicación o al sitio web, y pide que retiren las fotos.",
  "Go to the police. They see this every day.": "Ve a la policía. Ven esto todos los días.",
  "Talk to someone you trust today. If it gets too much, call a crisis line in your country.":
    "Habla hoy con alguien de confianza. Si te supera, llama a una línea de ayuda en crisis de tu país.",
  "It is happening to someone close to me": "Le está pasando a alguien cercano",
  "Be on their side": "Ponte de su lado",
  "They trust that person, and may be ashamed. Whoever is told that they are stupid stops talking.":
    "Confía en esa persona, y puede que le dé vergüenza. A quien le dicen que es tonto deja de hablar.",
  "Ask questions instead of proving it. Have you met? Could you take all of the money out today?":
    "Haz preguntas en lugar de demostrarlo. ¿Se han visto? ¿Podrías sacar hoy todo el dinero?",
  "Look at this page together, or at a report about someone it happened to.":
    "Miren juntos esta página, o un reportaje sobre alguien a quien le pasó.",
  "Suggest a test: taking out the whole amount. The excuse that follows often says it all.":
    "Propón una prueba: sacar todo el dinero. La excusa que sigue suele decirlo todo.",
  "Is money going out right now? Call their bank with them. It can often hold a payment back.":
    "¿Está saliendo dinero ahora mismo? Llamen juntos a su banco. A menudo puede retener un pago.",
  "A message that seems meant for someone else, or a match on a dating app.":
    "Un mensaje que parece dirigido a otra persona, o una coincidencia en una aplicación de citas.",
  "Many kind messages, soon on WhatsApp or Telegram, but never a real meeting.":
    "Muchos mensajes amables, pronto por WhatsApp o Telegram, pero nunca un encuentro de verdad.",
  "They mention, almost by chance, how much they earn with crypto.":
    "Mencionan, casi por casualidad, cuánto ganan con criptomonedas.",
  "They help you with a first small amount, and let you take the profit out.":
    "Te ayudan con un primer monto pequeño, y te dejan sacar la ganancia.",
  "You put in much more. When you want it back, there is a tax, a fee or a problem.":
    "Pones mucho más. Cuando quieres recuperarlo, hay un impuesto, una comisión o un problema.",
  "In 2025, people reported $7.2 billion lost to crypto investment scams to the FBI. Many of them began with a friendly message. It happens to clever people, too.":
    "En 2025, se denunciaron al FBI pérdidas de $7.2 mil millones por estafas de inversión en criptomonedas. Muchas empezaron con un mensaje amable. También les pasa a personas inteligentes.",
  "It asks me for documents or answers": "Me pide documentos o respuestas",
  "The usual reason, and it can be solved": "Es la razón habitual, y tiene solución",
  "Exchanges must know who their customers are and where larger amounts come from. The law asks for it.":
    "Las plataformas deben saber quiénes son sus clientes y de dónde vienen los montos grandes. Lo exige la ley.",
  "Open the app or type the address yourself, and answer there. Never go through a link in an email, as it may be fake.":
    "Abre la aplicación o escribe tú la dirección, y responde allí. Nunca uses un enlace de un correo, porque puede ser falso.",
  "Send a clear picture of a valid ID, with all four corners. The name and address must match your account.":
    "Envía una imagen clara de una identificación vigente, con las cuatro esquinas. El nombre y la dirección deben coincidir con tu cuenta.",
  "Do they ask where the money comes from? A bank statement, a payslip or the receipt of a sale is usually enough.":
    "¿Preguntan de dónde viene el dinero? Suele bastar un extracto del banco, un recibo de sueldo o el comprobante de una venta.",
  "Answer truthfully, and write down the day and the number of your case.":
    "Responde con la verdad, y anota el día y el número de tu caso.",
  "I can't sign in any more": "Ya no puedo entrar",
  "It may be protecting you": "Puede que te esté protegiendo",
  "A new phone, a new password or a login from another place often locks an account for a while.":
    "Un teléfono nuevo, una contraseña nueva o un acceso desde otro lugar suelen bloquear una cuenta por un tiempo.",
  "Did you do that yourself? If not, change the password of your email first, as someone else may be in it.":
    "¿Lo hiciste tú? Si no, cambia primero la contraseña de tu correo, porque otra persona puede estar dentro.",
  "Use “Forgot password” or “Unlock account” on the exchange's own website, and follow each step.":
    "Usa “Olvidé mi contraseña” o “Desbloquear cuenta” en el propio sitio de la plataforma, y sigue cada paso.",
  "Then wait as long as it says. A second try often starts the wait again.":
    "Después espera lo que indique. Un segundo intento suele reiniciar la espera.",
  "Never look for a support number with a search engine. Those are often scammers.":
    "Nunca busques un número de soporte en un buscador. Suelen ser de estafadores.",
  "I can sign in, but can't send or take anything out":
    "Puedo entrar, pero no enviar ni retirar nada",
  "Something is being checked": "Están comprobando algo",
  "After a new password, a new device or a fresh payment from your bank, many exchanges hold money for some days.":
    "Tras una contraseña nueva, un dispositivo nuevo o un pago reciente de tu banco, muchas plataformas retienen el dinero unos días.",
  "Look for a message in the app that says why, and until when.":
    "Busca en la aplicación un mensaje que diga por qué, y hasta cuándo.",
  "Did the money just come from your bank? Until it has really arrived, it often can't go out again.":
    "¿El dinero acaba de llegar de tu banco? Hasta que haya llegado de verdad, muchas veces no puede volver a salir.",
  "Try whether you can still sell and send the money to your own bank account. Some exchanges allow that.":
    "Prueba si aún puedes vender y enviar el dinero a tu propia cuenta bancaria. Algunas plataformas lo permiten.",
  "Did a payment come in from an address you don't know well? Say what it was for, and send the link to it.":
    "¿Entró un pago desde una dirección que no conoces bien? Di para qué era, y envía el enlace.",
  "I sent everything, but nothing happens": "Lo envié todo, pero no pasa nada",
  "Now make it a formal complaint": "Preséntalo ahora como reclamación formal",
  "A complaint goes to other people than a question to the support, and they usually have to answer in time.":
    "Una reclamación llega a otras personas que una pregunta al soporte, y normalmente tienen que responder a tiempo.",
  "Take pictures of your balance, your last payments and every message, with the date.":
    "Toma capturas de tu saldo, de tus últimos pagos y de cada mensaje, con la fecha.",
  "Look for “Complaints” on the exchange's website or in its terms, and write there. Put the word complaint in the first line.":
    "Busca “Reclamaciones” en el sitio de la plataforma o en sus condiciones, y escribe allí. Pon la palabra reclamación en la primera línea.",
  "Ask three things: what is the reason, what do you still need from me, and by when will it be solved?":
    "Pregunta tres cosas: ¿cuál es el motivo, qué más necesitan de mí y para cuándo estará resuelto?",
  "No good answer? Then go to the authority. You find it below.":
    "¿No hay una buena respuesta? Entonces acude a la autoridad. La encuentras abajo.",
  "It is closing my account for good": "Va a cerrar mi cuenta para siempre",
  "It may do so, but the money is still yours": "Puede hacerlo, pero el dinero sigue siendo tuyo",
  "Exchanges can end a contract and often don't say why. What you own there has to come back to you, unless a court or the law holds it.":
    "Las plataformas pueden terminar un contrato, y a menudo no dicen por qué. Lo que tienes allí debe volver a ti, salvo que un juez o la ley lo retenga.",
  "Take everything out before the last day it names. After that, it gets much slower.":
    "Saca todo antes del último día que indique. Después es mucho más lento.",
  "Send a small amount to your new address first, and then the rest.":
    "Envía primero un monto pequeño a tu nueva dirección, y después el resto.",
  "Download all your purchases and sales now. You need them for your taxes, and can't get them later.":
    "Descarga ahora todas tus compras y ventas. Las necesitas para tus impuestos, y después no podrás conseguirlas.",
  "Can't you take it out? Then write a formal complaint, and go to the authority after that.":
    "¿No puedes sacarlo? Entonces presenta una reclamación formal, y después acude a la autoridad.",
  "I have to pay something to unlock it": "Tengo que pagar algo para desbloquearla",
  "That is a scam": "Es una estafa",
  "No real exchange wants a payment, a tax or a deposit to unlock an account. The exchange itself may be fake.":
    "Ninguna plataforma real pide un pago, un impuesto o un depósito para desbloquear una cuenta. La propia plataforma puede ser falsa.",
  "Don't pay, and don't send your recovery phrase or a code.":
    "No pagues, y no envíes tu frase de recuperación ni un código.",
  "Did the message come by email, text or phone? Then open the real app yourself. Your account may be fine.":
    "¿El mensaje llegó por correo, SMS o teléfono? Entonces abre tú la aplicación real. Puede que tu cuenta esté bien.",
  "Did someone you met online show you this exchange? Then your money is most likely gone, and more would be too.":
    "¿Te enseñó esta plataforma alguien que conociste en internet? Entonces lo más probable es que tu dinero se haya perdido, y perderías más.",
  "Save everything, and report it.": "Guárdalo todo, y denúncialo.",
  "The consumer office CFPB sends your complaint to the company. Most answer within 15 days. The office in your state that oversees banks can help as well.":
    "La oficina del consumidor CFPB envía tu reclamación a la empresa. La mayoría responde en 15 días. También puede ayudar la oficina de tu estado que supervisa los bancos.",
  "Complain to the CFPB": "Reclamar ante la CFPB",
  "European Union": "Unión Europea",
  "Complaining to a crypto company is free, and it should decide within two months. After that, you can go to the authority of the country it is licensed in.":
    "Reclamar a una empresa de criptomonedas es gratis, y debería decidir en dos meses. Después puedes acudir a la autoridad del país donde tiene su licencia.",
  "The EU's rules for complaints": "Las reglas de la UE sobre reclamaciones",
  Elsewhere: "En otros países",
  "Look in the terms of the exchange for the authority that oversees it. The one in your country that oversees banks can tell you who is responsible.":
    "Busca en las condiciones de la plataforma qué autoridad la supervisa. La que supervisa los bancos en tu país puede decirte quién es responsable.",
  "The United States": "Estados Unidos",
  "The US still taxes you, wherever you live":
    "EE. UU. te sigue cobrando impuestos, vivas donde vivas",
  "Citizens and people with a green card pay US tax on their gains all over the world, even after they moved.":
    "Los ciudadanos y quienes tienen una green card pagan impuestos de EE. UU. por sus ganancias en todo el mundo, incluso después de mudarse.",
  "Keep filing a US tax return each year, and report your sales in it.":
    "Sigue presentando cada año una declaración en EE. UU., e incluye tus ventas.",
  "Ask how tax you pay in the new country counts in the US, so that you don't pay twice.":
    "Pregunta cómo cuenta en EE. UU. el impuesto que pagas en el nuevo país, para no pagar dos veces.",
  "Do you want to give up your passport or green card? Get advice first. It can count as if you had sold everything.":
    "¿Quieres renunciar a tu pasaporte o green card? Busca asesoría antes. Puede contar como si lo hubieras vendido todo.",
  "An exchange in your new country may count as a foreign account that you have to report.":
    "Una plataforma en tu nuevo país puede contar como una cuenta en el extranjero que debes declarar.",
  "Leaving counts as if you had sold": "Irte cuenta como si hubieras vendido",
  "Canada treats your coins as sold at their price on the day you leave, even if you keep them. A gain is taxed.":
    "Canadá trata tus monedas como vendidas al precio del día en que te vas, aunque las conserves. La ganancia paga impuestos.",
  "Write down what each coin was worth on the day you left, and what you paid for it.":
    "Anota cuánto valía cada moneda el día en que te fuiste, y cuánto pagaste por ella.",
  "Work out the tax before you go, as you need money for it, and not coins.":
    "Calcula el impuesto antes de irte, porque para pagarlo necesitas dinero, no monedas.",
  "You can ask to pay later, when you really sell. That has to be done by April 30 of the next year.":
    "Puedes pedir pagarlo más tarde, cuando de verdad vendas. Hay que hacerlo antes del 30 de abril del año siguiente, ese día incluido.",
  "Did you own more than $25,000 in Canadian dollars in all? Then you also have to hand in a list of it.":
    "¿Tenías en total más de $25,000 en dólares canadienses? Entonces también debes entregar una lista de lo que tenías.",
  "Leaving counts as if you had sold, unless you choose otherwise":
    "Irte cuenta como si hubieras vendido, salvo que elijas otra cosa",
  "Australia works out your gain at the price of the day on which you stop living there for tax. You can also choose to leave that out.":
    "Australia calcula tu ganancia al precio del día en que dejas de vivir allí a efectos fiscales. También puedes elegir dejarla fuera.",
  "Write down what each coin was worth on that day, and what you paid for it.":
    "Anota cuánto valía cada moneda ese día, y cuánto pagaste por ella.",
  "If you leave the gain out, Australia taxes the whole gain when you sell later, also what came after you left.":
    "Si dejas fuera la ganancia, Australia grava toda la ganancia cuando vendas, también la posterior a tu salida.",
  "Compare both with a tax adviser before you hand in your tax return for that year.":
    "Compara ambas opciones con un asesor fiscal antes de presentar la declaración de ese año.",
  "Being away for a while isn't the same as leaving. Find out first whether you still count as living there.":
    "Estar fuera un tiempo no es lo mismo que irse. Averigua primero si aún cuentas como residente allí.",
  "It depends on how long you had the coins": "Depende de cuánto tiempo tuviste las monedas",
  "Leaving counts as a sale at the price of that day. Coins you had for 365 days or more are left out.":
    "Irte cuenta como una venta al precio de ese día. Las monedas que tuviste 365 días o más quedan fuera.",
  "Find out for each purchase on which day it was. That decides everything here.":
    "Averigua de qué día es cada compra. Aquí eso lo decide todo.",
  "If some coins are almost a year old, a later moving day can save tax.":
    "Si algunas monedas tienen casi un año, mudarte más tarde puede ahorrar impuestos.",
  "Keep the proof of those days, as you may be asked for it years later.":
    "Guarda las pruebas de esos días, porque te las pueden pedir años después.",
  "Autoridade Tributária": "Autoridade Tributária",
  "The United Kingdom": "Reino Unido",
  "Leaving isn't taxed, but coming back soon can be":
    "Irte no paga impuestos, pero volver pronto puede pagarlos",
  "Did you live there for at least 4 of the last 7 tax years, and do you come back within 5 years? Then gains from in between can be taxed.":
    "¿Viviste allí al menos 4 de los últimos 7 años fiscales y vuelves antes de 5 años? Entonces las ganancias de ese tiempo pueden pagar impuestos.",
  "Find out from which day you no longer count as living there for tax. It isn't always the day you fly.":
    "Averigua desde qué día ya no cuentas como residente a efectos fiscales. No siempre es el día en que tomas el avión.",
  "Do you want to sell while you are away? Think first about whether you may come back.":
    "¿Quieres vender mientras estás fuera? Piensa antes si es posible que vuelvas.",
  "Tell the tax office that you leave, and keep the proof of your moving day.":
    "Avisa a la oficina de impuestos de que te vas, y guarda la prueba del día de tu mudanza.",
  "Ask one question before you go": "Haz una pregunta antes de irte",
  "Is there a tax on leaving, and does it count for coins? Germany, France and Spain, for example, have one for shares in companies, but not for coins you hold yourself.":
    "¿Hay un impuesto por irse, y cuenta para las monedas? Alemania, Francia y España, por ejemplo, tienen uno para participaciones en empresas, pero no para monedas que guardas tú mismo.",
  "Ask a tax adviser or the tax office, and get the answer in writing. Such rules change often.":
    "Pregunta a un asesor fiscal o a la oficina de impuestos, y pide la respuesta por escrito. Estas reglas cambian a menudo.",
  "Ask the same in the new country: does it count from the price you once paid, or from the day you arrive?":
    "Pregunta lo mismo en el nuevo país: ¿cuenta desde el precio que pagaste, o desde el día en que llegas?",
  "Is the tax lower where you live now? Then it can be better to sell before you move, and the other way around.":
    "¿El impuesto es más bajo donde vives ahora? Entonces puede convenir vender antes de mudarte, y al revés.",
  "Find out from which day you count as living in the new country. That day decides who may tax you.":
    "Averigua desde qué día cuentas como residente en el nuevo país. Ese día decide quién puede cobrarte impuestos.",
  "Download all purchases and sales from every exchange. After you close an account, you often can't.":
    "Descarga todas las compras y ventas de cada plataforma. Después de cerrar una cuenta, muchas veces ya no se puede.",
  "Ask each exchange whether it works in the new country. Some close your account, or stop offering some coins.":
    "Pregunta a cada plataforma si funciona en el nuevo país. Algunas cierran tu cuenta, o dejan de ofrecer ciertas monedas.",
  "Take open orders back and empty the cash in your account before you change your country. Some exchanges want that.":
    "Cancela las órdenes abiertas y vacía el dinero de tu cuenta antes de cambiar de país. Algunas plataformas lo exigen.",
  "Tell the exchange your new address once you live there. Pretending to be in the old country can get your account locked.":
    "Da a la plataforma tu nueva dirección en cuanto vivas allí. Fingir que sigues en el país anterior puede hacer que bloqueen tu cuenta.",
  "Keep your old phone number until every account has the new one. Otherwise the codes go to a number you no longer have.":
    "Conserva tu número de teléfono anterior hasta que todas las cuentas tengan el nuevo. Si no, los códigos irán a un número que ya no tienes.",
  "Coins in a wallet of your own move with you. Take your recovery phrase in your hand luggage, and don't send it by mail or email.":
    "Las monedas de tu propia billetera se mudan contigo. Lleva tu frase de recuperación en el equipaje de mano, y no la envíes por correo ni por email.",
  "Write down the price of each coin on the day you leave and on the day you arrive.":
    "Anota el precio de cada moneda el día en que te vas y el día en que llegas.",
  "More than a year": "Más de un año",
  "A year or less": "Un año o menos",
  "Type the address of the charity yourself. Scammers copy whole websites and change only the address for the coins.":
    "Escribe tú mismo la dirección de la organización. Los estafadores copian sitios enteros y solo cambian la dirección para las monedas.",
  "Look it up in the list of your country's tax office. In the US, only a gift to one on that list counts for your taxes.":
    "Búscala en la lista de la oficina de impuestos de tu país. En EE. UU., para tus impuestos solo cuenta un donativo a una de esa lista.",
  "Did someone ask you by phone, message or in a video of a famous person? Hang up, and go to the charity's own website.":
    "¿Te lo pidieron por teléfono, por mensaje o en un video de una persona famosa? Cuelga, y ve al sitio de la propia organización.",
  "Ask which coins it takes, and on which network. What goes to the wrong network is often lost.":
    "Pregunta qué monedas acepta, y en qué red. Lo que va a la red equivocada suele perderse.",
  "Send a small amount first. Nobody can undo a gift in crypto.":
    "Envía primero un monto pequeño. Nadie puede deshacer un donativo en criptomonedas.",
  "Ask for a receipt with the day, the coin and the number of coins.":
    "Pide un recibo con el día, la moneda y la cantidad.",
  "For $250 or more, you need that receipt in writing before you file your taxes.":
    "A partir de $250, necesitas ese recibo por escrito antes de presentar tus impuestos.",
  "Above $500, a form called 8283 goes with your tax return.":
    "Por encima de $500, un formulario llamado 8283 va con tu declaración.",
  "Above $5,000, you need an appraisal by an expert, even though everyone can look up the price.":
    "Por encima de $5,000, necesitas la valoración de un experto, aunque cualquiera pueda consultar el precio.",
  "Without listing your deductions one by one, only gifts of money count since 2026, up to $1,000, or $2,000 for a couple. Coins don't.":
    "Si no detallas tus deducciones una por una, desde 2026 solo cuentan los donativos en dinero, hasta $1,000, o $2,000 para una pareja. Las monedas no.",
  "Money or digital dollars, such as USDC": "Dinero o dólares digitales, como USDC",
  "Coins that go up and down, such as Bitcoin": "Monedas que suben y bajan, como Bitcoin",
  "Someone I met online wants me to invest in crypto":
    "Alguien que conocí en internet quiere que invierta en criptomonedas",
  "Is someone from a dating app or a chat telling you about crypto? See how this scam usually goes, and what to do at each step.":
    "¿Alguien de una aplicación de citas o de un chat te habla de criptomonedas? Mira cómo suele ir esta estafa, y qué hacer en cada paso.",
  "How this scam usually goes, and what to do at each step":
    "Cómo suele ir esta estafa, y qué hacer en cada paso",
  "How far has it gone?": "¿Hasta dónde ha llegado?",
  "How it usually goes": "Cómo suele ir",
  "Crypto exchange locked my account: what now?": "Una plataforma bloqueó mi cuenta: ¿y ahora qué?",
  "Why an exchange locks or limits an account, what to send, how long to wait, and where to complain when it doesn't answer.":
    "Por qué una plataforma bloquea o limita una cuenta, qué enviar, cuánto esperar y dónde reclamar cuando no responde.",
  "Why it happens, what to send, and where to complain":
    "Por qué pasa, qué enviar y dónde reclamar",
  "What does the exchange say?": "¿Qué dice la plataforma?",
  "If it doesn't answer": "Si no responde",
  "Moving to another country with crypto": "Mudarse a otro país con criptomonedas",
  "What to sort out before you move: which countries tax your coins when you leave, what happens to your exchange accounts, and what to write down.":
    "Qué resolver antes de mudarte: qué países cobran impuestos por tus monedas al irte, qué pasa con tus cuentas en plataformas y qué anotar.",
  "What to sort out for your coins, accounts and taxes before you go":
    "Qué resolver con tus monedas, cuentas e impuestos antes de irte",
  "Which country are you leaving?": "¿De qué país te vas?",
  "This is no tax advice. With larger amounts, ask an adviser who knows both countries.":
    "Esto no es asesoría fiscal. Con montos grandes, consulta a un asesor que conozca ambos países.",
  "Before you go, wherever you live": "Antes de irte, vivas donde vivas",
  "Give crypto to charity: coins or money?": "Donar criptomonedas: ¿monedas o dinero?",
  "See whether giving the coins themselves leaves more for the charity than selling them first, how to check a charity, and which papers you need.":
    "Mira si donar las propias monedas deja más para la organización que venderlas antes, cómo comprobar una organización y qué papeles necesitas.",
  "Give the coins themselves": "Dona las propias monedas",
  "If you sold them first, {0} would go to tax. The charity pays no tax when it sells them, and you can usually deduct their full value.":
    "Si las vendieras antes, {0} se irían en impuestos. La organización no paga impuestos al venderlas, y normalmente puedes deducir su valor completo.",
  "Wait until you had them for more than a year, if you can":
    "Si puedes, espera a tenerlas más de un año",
  "Until then, you can only deduct what you once paid for the coins, and not what they are worth now.":
    "Hasta entonces, solo puedes deducir lo que pagaste por las monedas, y no lo que valen ahora.",
  "Sell first, and give the money": "Vende primero, y dona el dinero",
  "These coins are worth less than you paid. If you sell them yourself, you can use the loss for your taxes. If you give them away, it is gone.":
    "Estas monedas valen menos de lo que pagaste. Si las vendes tú, puedes usar la pérdida en tus impuestos. Si las regalas, se pierde.",
  "It makes no difference for your taxes": "Para tus impuestos da igual",
  "Without tax on a sale, do what is easier for you and the charity.":
    "Sin impuesto por una venta, haz lo que sea más fácil para ti y para la organización.",
  "The charity gets, if you give the coins": "Recibe la organización, si donas las monedas",
  "If you sell, pay the tax and give the rest": "Si vendes, pagas el impuesto y donas el resto",
  "These are the rules in the US. In other countries, giving coins away can count as a sale. Ask before you send.":
    "Estas son las reglas de EE. UU. En otros países, regalar monedas puede contar como una venta. Pregunta antes de enviarlas.",
  "Coins or money, how to check the charity, and which papers you need":
    "Monedas o dinero, cómo comprobar la organización y qué papeles necesitas",
  "What the coins are worth now, in {0}": "Lo que valen ahora las monedas, en {0}",
  "What you paid for them, in {0}": "Lo que pagaste por ellas, en {0}",
  "Your tax on profits, in %": "Tu impuesto sobre las ganancias, en %",
  "How long have you had them?": "¿Cuánto tiempo hace que las tienes?",
  "Is it a real charity?": "¿Es una organización de verdad?",
  "The US list of charities": "La lista de organizaciones de EE. UU.",
  "Papers for your taxes in the US": "Papeles para tus impuestos en EE. UU.",
  "What the US tax office says about giving coins":
    "Lo que dice la oficina de impuestos de EE. UU. sobre donar monedas",
  "What paying with a crypto card really brings or costs in a year, with its fees and taxes, compared with your normal card.":
    "Lo que de verdad da o cuesta en un año pagar con una tarjeta cripto, con sus comisiones e impuestos, comparado con tu tarjeta normal.",
  "The crypto card brings you {0} more a year": "La tarjeta cripto te da {0} más al año",
  "Only as long as it keeps paying that much back. Many cards lowered it after a while.":
    "Solo mientras siga devolviendo tanto. Muchas tarjetas lo bajaron con el tiempo.",
  "Your normal card is better by {0} a year": "Tu tarjeta normal es mejor por {0} al año",
  "With the numbers you entered, the crypto card isn't worth it.":
    "Con los números que escribiste, la tarjeta cripto no vale la pena.",
  "It makes no real difference": "No hay una diferencia real",
  "Then your normal card is easier, as there is less to keep track of.":
    "Entonces tu tarjeta normal es más fácil, porque hay menos que controlar.",
  "Crypto card": "Tarjeta cripto",
  "Your normal card": "Tu tarjeta normal",
  "is what it costs you in a year": "es lo que te cuesta en un año",
  "is what you get in a year": "es lo que recibes en un año",
  "This includes {0} of tax on the profit of the coins you spend.":
    "Esto incluye {0} de impuestos sobre la ganancia de las monedas que gastas.",
  "What it brings or costs in a year, next to your normal card":
    "Lo que da o cuesta en un año, junto a tu tarjeta normal",
  "What you spend in a month, in {0}": "Lo que gastas al mes, en {0}",
  "What the crypto card costs in a month, in {0}": "Lo que cuesta la tarjeta cripto al mes, en {0}",
  "What it pays back, in %": "Lo que devuelve, en %",
  "What your normal card pays back, in %": "Lo que devuelve tu tarjeta normal, en %",
  "What would you pay with?": "¿Con qué pagarías?",
  "About your coins": "Sobre tus monedas",
  "What is lost when the card sells coins, in %":
    "Lo que se pierde cuando la tarjeta vende monedas, en %",
  "How far your coins are up since you bought them, in %":
    "Cuánto han subido tus monedas desde que las compraste, en %",
  "“No fees” is rarely the whole story. Many cards sell your coins below the market price, and don't say by how much.":
    "“Sin comisiones” rara vez es toda la verdad. Muchas tarjetas venden tus monedas por debajo del precio de mercado, y no dicen por cuánto.",
  "In the US and many other countries, each payment with coins is a sale. Every coffee then belongs in your tax return.":
    "En EE. UU. y muchos otros países, cada pago con monedas es una venta. Entonces cada café va en tu declaración de impuestos.",
  "Look for what else it costs: loading the card, paying abroad, cash from a machine, and months in which you don't use it.":
    "Mira qué más cuesta: cargar la tarjeta, pagar en el extranjero, sacar efectivo de un cajero y los meses en que no la usas.",
  "Is the reward paid in the card's own coin? Then it is worth only what that coin is worth when you sell it.":
    "¿La recompensa se paga en la moneda de la propia tarjeta? Entonces solo vale lo que valga esa moneda cuando la vendas.",
  "Do you have to lock coins away for a higher reward? If their price falls, that can cost far more than the card ever brings.":
    "¿Tienes que bloquear monedas para una recompensa mayor? Si su precio cae, puede costar mucho más de lo que la tarjeta dará jamás.",
  "What is on such a card is usually not protected like money at a bank. Keep only what you will soon spend there.":
    "Lo que hay en una tarjeta así no suele estar protegido como el dinero en un banco. Ten allí solo lo que vayas a gastar pronto.",
  "Crypto in a divorce": "Criptomonedas en un divorcio",
  "How coins are found, valued and split, and what to write down.":
    "Cómo se encuentran, valoran y reparten las monedas, y qué anotar.",
  "I get paid in crypto for my work": "Me pagan en criptomonedas por mi trabajo",
  "What to put on an invoice, and how much to keep for taxes.":
    "Qué poner en una factura, y cuánto guardar para impuestos.",
  "Crypto in a retirement account": "Criptomonedas en una cuenta de jubilación",
  "Coins of your own, a fund or an account with real coins, after fees and taxes.":
    "Monedas propias, un fondo o una cuenta con monedas reales, después de comisiones e impuestos.",
  "Is my crypto insured?": "¿Están aseguradas mis criptomonedas?",
  "What is and isn't covered, wherever your crypto is.":
    "Qué está cubierto y qué no, estén donde estén tus criptomonedas.",
  "Secure my accounts": "Proteger mis cuentas",
  "Email, phone number, passwords and exchange, in the right order.":
    "Correo, número de teléfono, contraseñas y plataforma, en el orden correcto.",
  "We are only starting": "Apenas estamos empezando",
  "Write everything down before anything moves": "Anótenlo todo antes de que algo se mueva",
  "Coins usually count like any other property. Which ones are shared depends on where you live and on when they were bought.":
    "Las monedas suelen contar como cualquier otro bien. Cuáles son compartidas depende de dónde vives y de cuándo se compraron.",
  "Make a list of all coins on one day: which ones, how many, where they are, and what they are worth.":
    "Haz una lista de todas las monedas en un mismo día: cuáles, cuántas, dónde están y cuánto valen.",
  "Download all purchases and sales from every exchange, for all the years you were together.":
    "Descarga todas las compras y ventas de cada plataforma, de todos los años que estuvieron juntos.",
  "Don't sell, move or hide anything without your lawyer. Many courts forbid it, and everyone can see it later.":
    "No vendas, muevas ni ocultes nada sin tu abogado. Muchos tribunales lo prohíben, y después todos pueden verlo.",
  "Do you share a wallet, or does the other person know the recovery phrase? Agree in writing who may touch it.":
    "¿Comparten una billetera, o la otra persona conoce la frase de recuperación? Acuerden por escrito quién puede tocarla.",
  "I think the other person has coins they don't mention":
    "Creo que la otra persona tiene monedas que no menciona",
  "Coins leave traces": "Las monedas dejan rastro",
  "Almost everyone buys them with money from a bank. From there, an expert can often follow them from one wallet to the next.":
    "Casi todos las compran con dinero de un banco. Desde ahí, un experto muchas veces puede seguirlas de una billetera a otra.",
  "Look for payments to exchanges in your shared bank and card statements.":
    "Busca pagos a plataformas en los extractos compartidos del banco y de la tarjeta.",
  "Look at your shared tax returns. In the US, the first page asks about digital assets.":
    "Mira las declaraciones de impuestos que presentaron juntos. En EE. UU., la primera página pregunta por activos digitales.",
  "Tell your lawyer. A court can order the other person and the exchange to show the accounts.":
    "Díselo a tu abogado. Un tribunal puede ordenar a la otra persona y a la plataforma que muestren las cuentas.",
  "Don't open their phone, email or wallet in secret. That can be a crime, and can hurt your case.":
    "No abras en secreto su teléfono, su correo ni su billetera. Puede ser un delito y perjudicar tu caso.",
  "We are deciding who gets what": "Estamos decidiendo quién se queda con qué",
  "The same worth isn't always the same share": "El mismo valor no siempre es la misma parte",
  "Two people can each get $10,000 in coins. If one half was bought for $9,000 and the other for $1,000, the second one brings a much larger tax bill.":
    "Dos personas pueden recibir $10,000 en monedas cada una. Si una mitad se compró por $9,000 y la otra por $1,000, la segunda trae una cuenta de impuestos mucho mayor.",
  "Ask for each part what was once paid for it, and compare what is left after tax.":
    "Pregunta cuánto se pagó por cada parte, y compara lo que queda después de impuestos.",
  "Agree on the day and the source of the price, because prices move a lot before a divorce is over.":
    "Acuerden el día y la fuente del precio, porque los precios se mueven mucho antes de que termine un divorcio.",
  "Splitting each coin in the same way is often the fairest. Then nobody carries more risk than the other.":
    "Repartir cada moneda de la misma manera suele ser lo más justo. Así nadie carga con más riesgo que el otro.",
  "Put coins that are staked, lent out or locked on the list as well, with the day they come free.":
    "Pongan también en la lista las monedas en staking, prestadas o bloqueadas, con el día en que quedan libres.",
  "I am getting coins from the other person": "Voy a recibir monedas de la otra persona",
  "In the US, you also take over the old purchase price":
    "En EE. UU., también heredas el precio de compra anterior",
  "Getting the coins usually isn't taxed there. But when you sell, you pay tax on the whole gain since the other person bought them.":
    "Recibir las monedas no suele pagar impuestos allí. Pero al vender, pagas impuestos por toda la ganancia desde que la otra persona las compró.",
  "Ask for the day and the price of each purchase. In the US, the other person has to give you those records.":
    "Pide el día y el precio de cada compra. En EE. UU., la otra persona tiene que darte esos datos.",
  "Make a wallet or an account of your own first. Never take over a wallet whose recovery phrase someone else knows.":
    "Crea antes una billetera o cuenta propia. Nunca te quedes con una billetera cuya frase de recuperación conoce otra persona.",
  "Ask for a small amount first, and then the rest.":
    "Pide primero un monto pequeño, y después el resto.",
  "Keep the agreement and the links to the payments with your tax papers.":
    "Guarda el acuerdo y los enlaces a los pagos con tus papeles de impuestos.",
  "I am giving coins to the other person": "Voy a dar monedas a la otra persona",
  "Send the coins, and think twice before you sell them":
    "Envía las monedas, y piénsalo bien antes de venderlas",
  "In the US, handing coins over because of the divorce usually isn't taxed. If you sell them first and share the money, it is.":
    "En EE. UU., entregar monedas por el divorcio no suele pagar impuestos. Si antes las vendes y repartes el dinero, sí.",
  "Do it within the time in your agreement. In the US, the first year after the divorce is the simplest.":
    "Hazlo dentro del plazo de su acuerdo. En EE. UU., el primer año después del divorcio es lo más sencillo.",
  "Does the other person live outside the US? Ask a tax adviser first, as this rule may not count then.":
    "¿La otra persona vive fuera de EE. UU.? Consulta antes a un asesor fiscal, porque entonces esta regla puede no valer.",
  "Have the address confirmed by phone, and send a small amount first. Nobody can undo a payment in crypto.":
    "Confirma la dirección por teléfono, y envía primero un monto pequeño. Nadie puede deshacer un pago en criptomonedas.",
  "Hand over the records of what you paid, and keep a copy.":
    "Entrega los datos de lo que pagaste, y guarda una copia.",
  "We are already divorced": "Ya estamos divorciados",
  "Close the doors that are still open": "Cierra las puertas que siguen abiertas",
  "Someone who once knew your phrase or your passwords may still know them.":
    "Quien conoció alguna vez tu frase o tus contraseñas puede seguir conociéndolas.",
  "Did the other person ever see your recovery phrase? Make a new wallet, and send your coins there.":
    "¿La otra persona vio alguna vez tu frase de recuperación? Crea una billetera nueva y envía allí tus monedas.",
  "Change the passwords of your email and your exchanges, and sign out all other devices.":
    "Cambia las contraseñas de tu correo y de tus plataformas, y cierra la sesión en los demás dispositivos.",
  "Remove their phone number and email from your accounts.":
    "Quita su número de teléfono y su correo de tus cuentas.",
  "Change who gets your coins if you die, in your will and with your exchange.":
    "Cambia quién recibe tus monedas si mueres, en tu testamento y en tu plataforma.",
  "Every exchange account, with the name on it":
    "Cada cuenta en una plataforma, con el nombre del titular",
  "Every wallet: apps, hardware wallets, and old ones too":
    "Cada billetera: aplicaciones, billeteras físicas y también las antiguas",
  "How many of each coin on the agreed day, and its price":
    "Cuánto hay de cada moneda en el día acordado, y su precio",
  "When each was bought, for how much, and with whose money":
    "Cuándo se compró cada una, por cuánto y con el dinero de quién",
  "Coins that are staked, lent out or locked, and loans against them":
    "Monedas en staking, prestadas o bloqueadas, y préstamos respaldados por ellas",
  "NFTs, and shares in crypto funds": "NFT, y participaciones en fondos de criptomonedas",
  "The price in your own currency, such as $500. The number of coins comes second.":
    "El precio en tu propia moneda, por ejemplo $500. La cantidad de criptomonedas va después.",
  "Where the exchange rate comes from, and at what time it counts":
    "De dónde sale el tipo de cambio, y a qué hora cuenta",
  "The coin and the network, such as USDC on Base": "La moneda y la red, por ejemplo USDC en Base",
  "Your address for the payment. Confirm it by phone, as scammers change addresses in emails.":
    "Tu dirección para el pago. Confírmala por teléfono, porque los estafadores cambian direcciones en los correos.",
  "Until when they have to pay, and who pays the network fee":
    "Hasta cuándo tienen que pagar, y quién paga la comisión de la red",
  "What a normal invoice needs: your name, theirs, the date, a number, and tax where it applies":
    "Lo que necesita una factura normal: tu nombre, el suyo, la fecha, un número y el impuesto donde corresponda",
  "Write down what the coins were worth in your currency on the day you got them. You pay tax on that, like on any other pay.":
    "Anota cuánto valían las criptomonedas en tu moneda el día en que las recibiste. Por eso pagas impuestos, como por cualquier otro ingreso.",
  "That worth is also your purchase price. If you sell later for more, you pay tax on the rest as well.":
    "Ese valor es también tu precio de compra. Si después vendes por más, también pagas impuestos por el resto.",
  "Digital dollars such as USDC hardly move. That saves you from most of the trouble on this page.":
    "Los dólares digitales como USDC casi no se mueven. Eso te ahorra la mayoría de los problemas de esta página.",
  "In the US, people who work for themselves pay a further tax on top, and usually pay four times a year.":
    "En EE. UU., quienes trabajan por su cuenta pagan además otro impuesto, y normalmente pagan cuatro veces al año.",
  "Are you employed? Then your employer normally takes the tax off, as with pay in money.":
    "¿Eres empleado? Entonces tu empleador normalmente descuenta el impuesto, como con un sueldo en dinero.",
  "Use an address only for work. Everyone you send an invoice to can see what else is on it.":
    "Usa una dirección solo para el trabajo. Todos a quienes envías una factura pueden ver qué más hay en ella.",
  "You can put in up to $7,500 a year in 2027, or $8,600 from the year you turn 50. That is for all your IRAs together.":
    "En 2027 puedes poner hasta $7,500 al año, o $8,600 desde el año en que cumples 50. Eso vale para todas tus cuentas IRA juntas.",
  "Only money can go in. Coins you already have must be sold first, and that sale is taxed.":
    "Solo puede entrar dinero. Las monedas que ya tienes hay que venderlas antes, y esa venta paga impuestos.",
  "If you take money out before you are 59½, you often pay 10% on top of the normal tax.":
    "Si sacas dinero antes de los 59 años y medio, muchas veces pagas un 10% además del impuesto normal.",
  "This comparison counts a Roth account: you put in money that was taxed, and take it out without tax. With a traditional one, what you take out is taxed like pay.":
    "Esta comparación cuenta una cuenta Roth: pones dinero que ya pagó impuestos y lo sacas sin impuestos. Con una tradicional, lo que sacas paga impuestos como un sueldo.",
  "In such an account, you can't use a loss for your taxes.":
    "En una cuenta así, no puedes usar una pérdida para tus impuestos.",
  "A company holds the coins for you. If you keep the keys at home, the tax office may treat it as if you had taken everything out.":
    "Una empresa guarda las monedas por ti. Si tienes las claves en casa, la oficina de impuestos puede tratarlo como si lo hubieras sacado todo.",
  "Ask for all the fees in writing. Some accounts also charge $250 a year or more, or fees to open and close them.":
    "Pide todas las comisiones por escrito. Algunas cuentas cobran además $250 al año o más, o comisiones por abrirlas y cerrarlas.",
  "Ask whether you can ever get the coins themselves, or only money.":
    "Pregunta si alguna vez puedes recibir las propias monedas, o solo dinero.",
  "Did someone call you, or promise a fixed gain? Then stay away. Retirement money is what scammers want most.":
    "¿Te llamó alguien, o te promete una ganancia fija? Entonces aléjate. El dinero de la jubilación es lo que más buscan los estafadores.",
  "Crypto can lose more than half within a year. The closer you are to retirement, the less of it should be in there.":
    "Las criptomonedas pueden perder más de la mitad en un año. Cuanto más cerca estés de jubilarte, menos debería haber ahí.",
  "Coins at an exchange": "Monedas en una plataforma",
  "Not like money at a bank": "No es como el dinero en un banco",
  "No state insurance pays if the exchange fails. Some exchanges have a policy of their own against break-ins, but only for a part of all coins.":
    "Ningún seguro del Estado paga si la plataforma quiebra. Algunas tienen su propia póliza contra robos, pero solo para una parte de todas las monedas.",
  "That policy is for a theft from the exchange. If someone gets in with your password, it normally pays nothing.":
    "Esa póliza es para un robo a la plataforma. Si alguien entra con tu contraseña, normalmente no paga nada.",
  "Look for the word insurance on the website of your exchange, and read what isn't covered.":
    "Busca la palabra seguro en el sitio de tu plataforma, y lee qué no está cubierto.",
  "Only keep there what you want to trade soon.": "Ten allí solo lo que quieras negociar pronto.",
  "Turn on two-step login with an app or a passkey, as this is the part you can do yourself.":
    "Activa el acceso en dos pasos con una aplicación o una llave de acceso, porque es la parte que puedes hacer tú.",
  "Dollars at an exchange": "Dólares en una plataforma",
  "Perhaps, but not against everything": "Quizás, pero no contra todo",
  "In the US, dollars that the exchange keeps at an insured bank can be covered up to $250,000. That only pays if the bank fails, and not if the exchange does.":
    "En EE. UU., los dólares que la plataforma guarda en un banco asegurado pueden estar cubiertos hasta $250,000. Eso solo paga si quiebra el banco, y no si quiebra la plataforma.",
  "Look up on the website of your exchange where it keeps dollars, and whether it says so clearly.":
    "Mira en el sitio de tu plataforma dónde guarda los dólares, y si lo dice con claridad.",
  "Part of it may be in funds instead of a bank. That part isn't covered.":
    "Una parte puede estar en fondos en lugar de un banco. Esa parte no está cubierta.",
  "Do you have other money at the same bank? It counts towards the same limit.":
    "¿Tienes más dinero en el mismo banco? Cuenta para el mismo límite.",
  "Send dollars you don't need soon back to your own bank.":
    "Devuelve a tu propio banco los dólares que no necesites pronto.",
  "Coins in a wallet of my own": "Monedas en una billetera propia",
  "Nobody pays if they are stolen or lost": "Nadie paga si las roban o se pierden",
  "There is no company behind it that could pay. Your protection is your recovery phrase, and that nobody else sees it.":
    "No hay una empresa detrás que pueda pagar. Tu protección es tu frase de recuperación, y que nadie más la vea.",
  "Write the phrase on paper or metal, and keep it in two safe places.":
    "Escribe la frase en papel o metal, y guárdala en dos lugares seguros.",
  "Never type it into a website, and never send it to anyone.":
    "Nunca la escribas en un sitio web, y nunca la envíes a nadie.",
  "With larger amounts, use a hardware wallet.": "Con montos grandes, usa una billetera física.",
  "Special insurers cover large amounts for a yearly price. Mistakes of your own are usually left out.":
    "Aseguradoras especiales cubren montos grandes por un precio anual. Tus propios errores suelen quedar fuera.",
  "I have home insurance": "Tengo un seguro del hogar",
  "It almost never pays for coins": "Casi nunca paga por monedas",
  "Most policies only cover things you can touch. In 2024, a US court decided that stolen coins aren't such a thing. Of about $170,000, the insurer paid $500.":
    "La mayoría de las pólizas solo cubre cosas que se pueden tocar. En 2024, un tribunal de EE. UU. decidió que las monedas robadas no lo son. De unos $170,000, la aseguradora pagó $500.",
  "Search your policy for the words cryptocurrency, digital and money.":
    "Busca en tu póliza las palabras criptomoneda, digital y dinero.",
  "Ask your insurer in writing whether stolen coins are covered, and up to how much.":
    "Pregunta por escrito a tu aseguradora si las monedas robadas están cubiertas, y hasta cuánto.",
  "A stolen hardware wallet may be covered as a device, but not the coins behind it.":
    "Una billetera física robada puede estar cubierta como aparato, pero no las monedas que hay detrás.",
  "Were you robbed? Report it to the police and your insurer anyway, as other things may be covered.":
    "¿Te robaron? Avisa de todos modos a la policía y a tu aseguradora, porque otras cosas pueden estar cubiertas.",
  "Not insured, even though it says dollar": "No están asegurados, aunque digan dólar",
  "A company promises to give you a dollar for each one. If it can't, no state insurance steps in.":
    "Una empresa promete darte un dólar por cada uno. Si no puede, ningún seguro del Estado responde.",
  "Only use large ones whose reserves are checked and published.":
    "Usa solo los grandes, con reservas comprobadas y publicadas.",
  "Don't keep all your savings in one of them.": "No guardes todos tus ahorros en uno solo.",
  "Does someone offer insured digital dollars? Look up the bank behind them yourself.":
    "¿Alguien ofrece dólares digitales asegurados? Busca tú mismo el banco que hay detrás.",
  "Money you can't do without belongs in an insured bank account.":
    "El dinero del que no puedes prescindir debe estar en una cuenta de un banco asegurado.",
  "A Bitcoin or Ether fund at my broker": "Un fondo de Bitcoin o Ether en mi bróker",
  "The shares are protected, but not their price":
    "Las participaciones están protegidas, pero no su precio",
  "In the US, SIPC steps in if a broker fails and your shares are missing, up to $500,000. If the price of Bitcoin falls, or the fund loses coins, it pays nothing.":
    "En EE. UU., SIPC responde si un bróker quiebra y faltan tus participaciones, hasta $500,000. Si cae el precio de Bitcoin, o el fondo pierde monedas, no paga nada.",
  "Look on your broker's website for the words Member SIPC.":
    "Busca en el sitio de tu bróker las palabras Member SIPC.",
  "Coins you buy directly at a broker usually aren't covered, even in the same app.":
    "Las monedas que compras directamente en un bróker no suelen estar cubiertas, ni siquiera en la misma aplicación.",
  "Look up who keeps the coins for the fund. It says so in its papers.":
    "Busca quién guarda las monedas del fondo. Lo dice en sus documentos.",
  "“Insured” without a name means nothing. Ask who pays, for what, and up to how much.":
    "“Asegurado” sin un nombre no significa nada. Pregunta quién paga, por qué y hasta cuánto.",
  "In the UK and the EU, the schemes that protect savings don't cover coins either.":
    "En el Reino Unido y la UE, los sistemas que protegen los ahorros tampoco cubren las monedas.",
  "Did someone call or write to offer you insurance for your wallet? That is a scam if they ask for your recovery phrase or want you to move your coins.":
    "¿Alguien te llamó o escribió para ofrecerte un seguro para tu billetera? Es una estafa si pide tu frase de recuperación o quiere que muevas tus monedas.",
  "Insurance never pays because a price fell.": "Un seguro nunca paga porque bajó un precio.",
  "How do you sign in to your email?": "¿Cómo entras en tu correo?",
  "With a passkey, a security key or an app that shows codes":
    "Con una llave de acceso, una llave de seguridad o una aplicación que muestra códigos",
  "With a password and a code by text message": "Con una contraseña y un código por SMS",
  "Only with a password": "Solo con una contraseña",
  "Start with your email": "Empieza por tu correo",
  "Whoever is in your email can ask for a new password almost everywhere else. That is why thieves try it first.":
    "Quien está en tu correo puede pedir una contraseña nueva en casi todos los demás sitios. Por eso los ladrones lo intentan primero ahí.",
  "Open the security settings of your email. With Gmail, Outlook and iCloud, they are in your account.":
    "Abre los ajustes de seguridad de tu correo. En Gmail, Outlook e iCloud, están en tu cuenta.",
  "Add a passkey, or an app that shows codes, such as Google Authenticator.":
    "Agrega una llave de acceso, o una aplicación que muestra códigos, como Google Authenticator.",
  "Then take out codes by text message, and your phone number as a way to get back in, if you can.":
    "Después quita los códigos por SMS, y tu número de teléfono como forma de recuperar el acceso, si puedes.",
  "Write down the backup codes on paper, and keep them where you keep important papers.":
    "Anota en papel los códigos de respaldo, y guárdalos con tus papeles importantes.",
  "Look at the list of devices, and sign out those you don't know.":
    "Mira la lista de dispositivos, y cierra la sesión en los que no conozcas.",
  "Can someone move your phone number to another phone?":
    "¿Puede alguien pasar tu número de teléfono a otro teléfono?",
  "No, I locked it with my phone company": "No, lo bloqueé con mi compañía telefónica",
  "I don't know, or I haven't locked it": "No lo sé, o no lo he bloqueado",
  "Now lock your phone number": "Ahora bloquea tu número de teléfono",
  "Thieves talk phone companies into moving a number to their own phone. Then your codes arrive there.":
    "Los ladrones convencen a las compañías telefónicas de pasar un número a su propio teléfono. Entonces tus códigos llegan allí.",
  "Open the app of your phone company, or call it, and ask for a lock against moving your number. In the US, it has to offer one for free.":
    "Abre la aplicación de tu compañía telefónica, o llámala, y pide un bloqueo para que nadie pueda mover tu número. En EE. UU., tiene que ofrecerlo gratis.",
  "Set a PIN for your account there that you use nowhere else.":
    "Pon allí un PIN para tu cuenta que no uses en ningún otro sitio.",
  "Does your phone suddenly have no signal? Call the company from another phone right away.":
    "¿Tu teléfono se queda de pronto sin señal? Llama enseguida a la compañía desde otro teléfono.",
  "Never read a code to someone who calls you, even if they say they are from the company.":
    "Nunca leas un código a quien te llama, aunque diga que es de la compañía.",
  "Do you use the same password twice?": "¿Usas la misma contraseña dos veces?",
  "No, each account has its own": "No, cada cuenta tiene la suya",
  "Yes, or almost the same": "Sí, o casi la misma",
  "Now give each account its own password": "Ahora da a cada cuenta su propia contraseña",
  "When one website is broken into, thieves try the same password everywhere else within hours.":
    "Cuando entran a robar en un sitio web, los ladrones prueban la misma contraseña en todas partes en pocas horas.",
  "Use a password manager, such as the one in your phone, Bitwarden or KeePassXC. It makes long passwords and remembers them.":
    "Usa un gestor de contraseñas, como el de tu teléfono, Bitwarden o KeePassXC. Crea contraseñas largas y las recuerda.",
  "Begin with your email, your bank and your exchanges. The rest can wait.":
    "Empieza por tu correo, tu banco y tus plataformas. Lo demás puede esperar.",
  "Protect the manager itself with a long sentence that only you know.":
    "Protege el propio gestor con una frase larga que solo tú conozcas.",
  "Don't keep your recovery phrase in it. That belongs on paper.":
    "No guardes en él tu frase de recuperación. Esa va en papel.",
  "How do you sign in to your exchange?": "¿Cómo entras en tu plataforma?",
  "With a code by text message or email, or only a password":
    "Con un código por SMS o correo, o solo una contraseña",
  "I have no account at an exchange": "No tengo cuenta en ninguna plataforma",
  "Now your exchange": "Ahora tu plataforma",
  "This is where the money is. A code by text message can be caught on the way.":
    "Aquí está el dinero. Un código por SMS se puede interceptar en el camino.",
  "Turn on a passkey or an app that shows codes in the security settings, and take out text messages.":
    "Activa en los ajustes de seguridad una llave de acceso o una aplicación que muestra códigos, y quita los SMS.",
  "Turn on the list of allowed addresses. Then coins can only go to addresses you added earlier.":
    "Activa la lista de direcciones permitidas. Así las monedas solo pueden ir a direcciones que agregaste antes.",
  "Set the word that has to be in every real email from the exchange, if it offers that.":
    "Elige la palabra que debe aparecer en cada correo real de la plataforma, si lo ofrece.",
  "Delete old keys for other programs, often called API keys, and sign out old devices.":
    "Borra las claves antiguas para otros programas, a menudo llamadas claves API, y cierra la sesión en los dispositivos viejos.",
  "Turn on a message for each sign-in and each payment.":
    "Activa un aviso para cada acceso y cada pago.",
  "How coins are found, valued and split in a divorce, what is taxed, and what each of you should write down.":
    "Cómo se encuentran, valoran y reparten las monedas en un divorcio, qué paga impuestos y qué debe anotar cada uno.",
  "How coins are found, valued and split, and what to write down":
    "Cómo se encuentran, valoran y reparten las monedas, y qué anotar",
  "Where are you now?": "¿En qué punto estás?",
  "This is no legal advice. The rules differ from place to place, so ask a lawyer.":
    "Esto no es asesoría legal. Las reglas cambian de un lugar a otro, así que consulta a un abogado.",
  "What belongs on the list": "Qué debe estar en la lista",
  "Getting paid in crypto for work": "Cobrar en criptomonedas por tu trabajo",
  "What to put on an invoice, how much to keep for taxes, and when to change it into money.":
    "Qué poner en una factura, cuánto guardar para impuestos y cuándo cambiarlo a dinero.",
  "Change {0} into money right away, for taxes":
    "Cambia {0} a dinero enseguida, para los impuestos",
  "The tax goes by the price on the day you were paid, even if the coins fall later.":
    "El impuesto se calcula con el precio del día en que te pagaron, aunque después las monedas caigan.",
  "Otherwise your coins may not even pay the tax":
    "Si no, puede que tus monedas no alcancen ni para el impuesto",
  "With this fall, {0} would be missing.": "Con esta caída, faltarían {0}.",
  "What you have left after tax, if the price falls that far":
    "Lo que te queda después de impuestos, si el precio cae tanto",
  "Tax changed into money at once": "Con el impuesto cambiado a dinero enseguida",
  "Everything kept in coins": "Con todo guardado en monedas",
  "Without the tax on a later sale, which depends on when you sell.":
    "Sin el impuesto de una venta posterior, que depende de cuándo vendas.",
  "What to put on an invoice, and how much to keep for taxes":
    "Qué poner en una factura, y cuánto guardar para impuestos",
  "What the coins were worth when you got them, in {0}":
    "Lo que valían las monedas cuando las recibiste, en {0}",
  "Your tax on pay, in %": "Tu impuesto sobre los ingresos, en %",
  "How far the price falls before the tax is due, in %":
    "Cuánto cae el precio antes de pagar el impuesto, en %",
  "What to put on your invoice": "Qué poner en tu factura",
  "What the US tax office says about digital assets":
    "Lo que dice la oficina de impuestos de EE. UU. sobre los activos digitales",
  "Crypto in a retirement account: is it worth it?":
    "Criptomonedas en una cuenta de jubilación: ¿vale la pena?",
  "Compare coins of your own, a Bitcoin fund and real coins in a US retirement account, with their fees, taxes and rules.":
    "Compara monedas propias, un fondo de Bitcoin y monedas reales en una cuenta de jubilación de EE. UU., con sus comisiones, impuestos y reglas.",
  "The account leaves you {0} more": "La cuenta te deja {0} más",
  "With these numbers, the fund is the cheapest way.":
    "Con estos números, el fondo es la opción más barata.",
  "With these numbers, real coins in the account are the cheapest way.":
    "Con estos números, las monedas reales en la cuenta son la opción más barata.",
  "The account doesn't pay off with these numbers": "Con estos números, la cuenta no vale la pena",
  "Its fees cost more than the tax it saves you.":
    "Sus comisiones cuestan más que el impuesto que te ahorra.",
  "What you can take out in the end": "Lo que puedes sacar al final",
  "Coins of your own, after tax": "Monedas propias, después de impuestos",
  "A Bitcoin fund in a retirement account": "Un fondo de Bitcoin en una cuenta de jubilación",
  "Real coins in a retirement account": "Monedas reales en una cuenta de jubilación",
  "Nobody knows how the price will move. For coins of your own, exchange fees aren't in it.":
    "Nadie sabe cómo se moverá el precio. En las monedas propias no se cuentan las comisiones de la plataforma.",
  "What you put in once, in {0}": "Lo que pones una sola vez, en {0}",
  "For how many years": "Durante cuántos años",
  "How far the price goes up a year, in %": "Cuánto sube el precio al año, en %",
  "What the fund costs a year, in %": "Lo que cuesta el fondo al año, en %",
  "What the account with real coins takes per purchase and sale, in %":
    "Lo que cobra la cuenta con monedas reales por cada compra y venta, en %",
  "Coins of your own, a fund or an account with real coins, after fees and taxes":
    "Monedas propias, un fondo o una cuenta con monedas reales, después de comisiones e impuestos",
  "The rules in the US": "Las reglas en EE. UU.",
  "The limits for 2027 from the US tax office":
    "Los límites para 2027 de la oficina de impuestos de EE. UU.",
  "Before you open one": "Antes de abrir una",
  "What is and isn't covered at an exchange, in your own wallet, by home insurance and at a broker.":
    "Qué está cubierto y qué no en una plataforma, en tu propia billetera, por el seguro del hogar y en un bróker.",
  "What is and isn't covered, wherever your crypto is":
    "Qué está cubierto y qué no, estén donde estén tus criptomonedas",
  "What do you want to know about?": "¿Sobre qué quieres saber?",
  "When someone says insured": "Cuando alguien dice asegurado",
  "Secure my accounts, step by step": "Proteger mis cuentas, paso a paso",
  "Four questions about your email, phone number, passwords and exchange, and what to do first. Your answers stay with you.":
    "Cuatro preguntas sobre tu correo, tu número de teléfono, tus contraseñas y tu plataforma, y qué hacer primero. Tus respuestas se quedan contigo.",
  "Email, phone number, passwords and exchange, in the right order":
    "Correo, número de teléfono, contraseñas y plataforma, en el orden correcto",
  "Done? Change your answer, and the next step appears.":
    "¿Listo? Cambia tu respuesta, y aparece el siguiente paso.",
  "All four are well locked": "Los cuatro están bien protegidos",
  "Look at them again in a year, or when you get a new phone.":
    "Revísalos dentro de un año, o cuando tengas un teléfono nuevo.",
  "Answer the questions, and what to do first appears here.":
    "Responde las preguntas, y aquí aparece qué hacer primero.",
  "Your answers stay on this page. Nobody else sees them.":
    "Tus respuestas se quedan en esta página. Nadie más las ve.",
  "An email with a link or a button": "Un correo con un enlace o un botón",
  "Don't click, and look in the app instead": "No hagas clic y mira en la aplicación",
  "The name and even the address of the sender can be faked. If something is really wrong with your account, the app says so too.":
    "El nombre e incluso la dirección del remitente se pueden falsificar. Si de verdad pasa algo con tu cuenta, la aplicación también lo dice.",
  "Close the email. Open the app, or type the address of your exchange yourself.":
    "Cierra el correo. Abre la aplicación o escribe tú la dirección de tu plataforma.",
  "Is there no message about it? Then the email was most likely fake.":
    "¿No hay ningún mensaje sobre eso? Entonces lo más probable es que el correo fuera falso.",
  "Look at the address behind the sender's name. One wrong letter is enough to know that it's fake. A right one proves nothing.":
    "Mira la dirección que hay detrás del nombre del remitente. Una sola letra equivocada basta para saber que es falso. Una correcta no demuestra nada.",
  "Forward it to your exchange, whose website says where to, and then delete it.":
    "Reenvíalo a tu plataforma, cuya web dice a dónde, y después bórralo.",
  "A text message on my phone": "Un mensaje de texto en mi teléfono",
  "Treat it as fake": "Trátalo como falso",
  "A fake text can appear right below the real ones from your exchange, as phones sort them by the sender's name.":
    "Un mensaje falso puede aparecer justo debajo de los verdaderos de tu plataforma, porque los teléfonos los ordenan por el nombre del remitente.",
  "Don't tap the link, and don't call the number in it.":
    "No toques el enlace ni llames al número que aparece.",
  "Did you get a code you didn't ask for? Someone may know your password. Open the app and change it.":
    "¿Recibiste un código que no pediste? Puede que alguien sepa tu contraseña. Abre la aplicación y cámbiala.",
  "Never pass on a code, not even to someone who says they need it to stop a theft.":
    "Nunca des un código, ni siquiera a quien diga que lo necesita para evitar un robo.",
  "Delete the text, and report it as junk.": "Borra el mensaje y márcalo como no deseado.",
  "Someone is calling me": "Alguien me está llamando",
  "Hang up now": "Cuelga ahora",
  "The number on your screen can be faked. That they know your name, your address or your balance proves nothing, as such data has been stolen from exchanges before.":
    "El número que ves en la pantalla se puede falsificar. Que sepan tu nombre, tu dirección o tu saldo no demuestra nada, porque esos datos ya se han robado a plataformas antes.",
  "Hang up, even if they say that your money is being stolen right now. Rushing you is part of the trick.":
    "Cuelga aunque digan que te están robando el dinero en este momento. Meterte prisa es parte del truco.",
  "Open the app yourself, and look whether anything has happened.":
    "Abre tú la aplicación y mira si ha pasado algo.",
  "If you want to talk to someone, start the call or chat from inside the app.":
    "Si quieres hablar con alguien, empieza la llamada o el chat desde la aplicación.",
  "Never install a program for them, and never share your screen.":
    "Nunca instales un programa por ellos ni compartas tu pantalla.",
  "I should move my coins to a safe wallet": "Me piden mover mis monedas a una billetera segura",
  "That is always a scam": "Eso siempre es una estafa",
  "No exchange asks you to bring your coins to safety. The new wallet belongs to the scammer, even if you made it yourself with a recovery phrase they gave you.":
    "Ninguna plataforma te pide que pongas tus monedas a salvo. La billetera nueva es del estafador, aunque la hayas creado tú con una frase de recuperación que te dieron.",
  "Don't send anything, and stop answering.": "No envíes nada y deja de responder.",
  "Never use a recovery phrase that someone else gave you.":
    "Nunca uses una frase de recuperación que te haya dado otra persona.",
  "Did you already send coins? Go on with the page below right away.":
    "¿Ya enviaste monedas? Sigue ahora mismo con la página de abajo.",
  "Someone from support wrote to me in a chat or on social media":
    "Alguien de soporte me escribió en un chat o en redes sociales",
  "Real support doesn't write to you first": "El soporte real no te escribe primero",
  "Scammers watch for people who ask a question in public, and then answer as if they were the support.":
    "Los estafadores buscan a quienes hacen una pregunta en público y responden como si fueran el soporte.",
  "Block the account, even if it has the right name and picture.":
    "Bloquea la cuenta, aunque tenga el nombre y la imagen correctos.",
  "Ask for help only inside the app or on the exchange's own website.":
    "Pide ayuda solo en la aplicación o en la web de la propia plataforma.",
  "Don't look for a support number with a search engine. Fake ones pay to be on top.":
    "No busques un número de soporte en un buscador. Los falsos pagan por salir los primeros.",
  "I already clicked, but didn't type anything": "Ya hice clic, pero no escribí nada",
  "Probably nothing happened yet": "Probablemente aún no ha pasado nada",
  "Opening a page is rarely enough to steal something. What you do next matters.":
    "Abrir una página rara vez basta para robar algo. Importa lo que hagas después.",
  "Close the page. Did it download something? Delete that without opening it.":
    "Cierra la página. ¿Descargó algo? Bórralo sin abrirlo.",
  "Update your phone or computer and its browser.":
    "Actualiza tu teléfono u ordenador y su navegador.",
  "Look in your exchange's app for sign-ins and devices you don't know.":
    "Busca en la aplicación de tu plataforma inicios de sesión y dispositivos que no conozcas.",
  "Did you connect a wallet or approve something there? Go on with the page below.":
    "¿Conectaste una billetera o aprobaste algo allí? Sigue con la página de abajo.",
  "I already typed my password, a code or my recovery phrase":
    "Ya escribí mi contraseña, un código o mi frase de recuperación",
  "Act now, minutes count": "Actúa ahora, cada minuto cuenta",
  "Whoever has them can get in at once. You may still be faster.":
    "Quien los tenga puede entrar enseguida. Quizá tú aún seas más rápido.",
  "Was it a recovery phrase? Make a new wallet and send everything there, the most valuable coins first.":
    "¿Era una frase de recuperación? Crea una billetera nueva y envía todo allí, primero las monedas más valiosas.",
  "Was it a password? Change it in the exchange's own app, and then the one of your email.":
    "¿Era una contraseña? Cámbiala en la aplicación de la propia plataforma y después la de tu correo.",
  "Sign out all other devices, and lock the account if the app offers it.":
    "Cierra la sesión en todos los demás dispositivos y bloquea la cuenta si la aplicación lo permite.",
  "Tell the exchange from inside the app. Ask it to stop all withdrawals.":
    "Avisa a la plataforma desde la aplicación. Pide que detenga todos los retiros.",
  "Your password, or a code from a text or an app":
    "Tu contraseña, o un código de un mensaje o de una aplicación",
  "Your recovery phrase, not even a part of it": "Tu frase de recuperación, ni siquiera una parte",
  "To send coins somewhere, to test or to protect them":
    "Que envíes monedas a algún sitio, para probar o para protegerlas",
  "To install a program so that they can see or control your device":
    "Que instales un programa para que puedan ver o controlar tu dispositivo",
  "To keep the call secret from your family or your bank":
    "Que no cuentes la llamada a tu familia ni a tu banco",
  "Save your exchange's address as a bookmark, and only ever go there that way.":
    "Guarda la dirección de tu plataforma como marcador y entra siempre desde ahí.",
  "Sign in with a passkey where you can. It doesn't work on a fake website, even if you are fooled.":
    "Entra con una llave de acceso donde puedas. No funciona en una web falsa, aunque te engañen.",
  "Some exchanges let you choose a word that stands in each of their real emails. Turn that on.":
    "Algunas plataformas te dejan elegir una palabra que aparece en cada uno de sus correos verdaderos. Actívalo.",
  "Use an email address for your exchange that nobody else knows.":
    "Usa para tu plataforma una dirección de correo que nadie más conozca.",
  "It has a QR code, or came by email, text or phone":
    "Tiene un código QR, o llegó por correo electrónico, mensaje o teléfono",
  "It is most likely fake": "Lo más probable es que sea falsa",
  "In July 2026, the US tax office warned of fake paper letters that tell people to sign up for a “Digital Asset Compliance Portal”. There is no such thing.":
    "En julio de 2026, la oficina de impuestos de Estados Unidos advirtió de cartas falsas en papel que piden registrarse en un “Digital Asset Compliance Portal”. Eso no existe.",
  "Don't scan the code, don't open the link, and don't call the number in it.":
    "No escanees el código, no abras el enlace y no llames al número que aparece.",
  "Type the address of your tax office yourself, and ask there whether the letter is real.":
    "Escribe tú la dirección de tu oficina de impuestos y pregunta allí si la carta es real.",
  "No tax office ever needs your recovery phrase or the password of your exchange, or wants to be paid in crypto.":
    "Ninguna oficina de impuestos necesita tu frase de recuperación ni la contraseña de tu plataforma, ni quiere que le pagues en criptomonedas.",
  "Did you already type something there? Go on with the page below.":
    "¿Ya escribiste algo allí? Sigue con la página de abajo.",
  "US: Letter 6174 or 6174-A": "EE. UU.: carta 6174 o 6174-A",
  "You don't have to answer, but do check": "No tienes que responder, pero revisa",
  "The tax office knows that you had crypto, and reminds you of the rules. It isn't an audit. The number of the letter is in its bottom corner.":
    "La oficina de impuestos sabe que tuviste criptomonedas y te recuerda las reglas. No es una auditoría. El número de la carta está en la esquina de abajo.",
  "Compare your tax returns of the past years with your sales, swaps and rewards.":
    "Compara tus declaraciones de los últimos años con tus ventas, intercambios y recompensas.",
  "Was everything in them? Keep the letter with your records, and you are done.":
    "¿Estaba todo? Guarda la carta con tus registros y ya está.",
  "Is something missing? Correct those returns now. That usually costs less than waiting until they find it.":
    "¿Falta algo? Corrige ahora esas declaraciones. Suele costar menos que esperar a que lo encuentren.",
  "Write the number of the letter at the top of the first page of each corrected return.":
    "Escribe el número de la carta arriba en la primera página de cada declaración corregida.",
  "US: Letter 6173": "EE. UU.: carta 6173",
  "You have to answer by the date in it": "Tienes que responder antes de la fecha que indica",
  "The tax office thinks that something is missing. If you don't answer, it may audit you, even if you did everything right.":
    "La oficina de impuestos cree que falta algo. Si no respondes, puede hacerte una auditoría, aunque lo hayas hecho todo bien.",
  "Find the date after “respond by”, and write it in your calendar.":
    "Busca la fecha después de “respond by” y anótala en tu calendario.",
  "Is something missing in your returns? Send corrected ones, with “Letter 6173” at the top.":
    "¿Falta algo en tus declaraciones? Envíalas corregidas, con “Letter 6173” arriba.",
  "Was everything right? Then send a signed statement that explains it. You sign that it's true, so don't write it from memory.":
    "¿Estaba todo bien? Entonces envía una declaración firmada que lo explique. Firmas que es verdad, así que no la escribas de memoria.",
  "Do you need more time? Ask for 30 more days in writing, before the date is over.":
    "¿Necesitas más tiempo? Pide 30 días más por escrito antes de que pase la fecha.",
  "Get help from a tax advisor before you sign, above all if something was missing.":
    "Pide ayuda a un asesor fiscal antes de firmar, sobre todo si faltaba algo.",
  "US: Notice CP2000": "EE. UU.: aviso CP2000",
  "It is a proposal, not a bill": "Es una propuesta, no una factura",
  "What your exchange reported doesn't match your tax return. Often the exchange didn't say what you paid, and then the whole sale looks like a gain.":
    "Lo que informó tu plataforma no coincide con tu declaración. A menudo la plataforma no dijo cuánto pagaste, y entonces toda la venta parece ganancia.",
  "Look for the date by which you have to answer. It is usually 30 days away.":
    "Busca la fecha límite para responder. Suele ser a los 30 días.",
  "Look up what you paid for each coin on the list, and when.":
    "Busca cuánto pagaste por cada moneda de la lista y cuándo.",
  "Is their amount too high? Say that you disagree, and send a list of your purchases and sales along.":
    "¿Su importe es demasiado alto? Di que no estás de acuerdo y adjunta una lista de tus compras y ventas.",
  "Is it right? Sign and send it back. You can pay in parts if you ask for it.":
    "¿Es correcto? Firma y devuélvelo. Puedes pagar a plazos si lo pides.",
  "Don't let the date pass. After it, the proposal becomes a real bill.":
    "No dejes pasar la fecha. Después, la propuesta se convierte en una factura de verdad.",
  "A bill, a last warning or an audit": "Una factura, un último aviso o una auditoría",
  "Get help this week": "Busca ayuda esta semana",
  "Now there are dates that can't be moved, and rights you lose once they are over. This isn't the time to do it alone.":
    "Ahora hay fechas que no se pueden mover y derechos que pierdes cuando pasan. No es momento de hacerlo sin ayuda.",
  "Look for the date, and for what you can still do until then.":
    "Busca la fecha y lo que aún puedes hacer hasta entonces.",
  "Call a tax advisor or tax lawyer who knows crypto, and send them the letter at once.":
    "Llama a un asesor fiscal o a un abogado fiscal que sepa de criptomonedas y envíale la carta enseguida.",
  "Can't you afford one? In the US, Low Income Taxpayer Clinics help for little or nothing.":
    "¿No puedes pagarlo? En Estados Unidos, las Low Income Taxpayer Clinics ayudan por poco o nada.",
  "Don't ignore it. Interest grows, and later they can take money from your account.":
    "No la ignores. Los intereses crecen, y más tarde pueden tomar dinero de tu cuenta.",
  "Say nothing that isn't true, and don't delete any records.":
    "No digas nada que no sea verdad y no borres ningún registro.",
  "UK: a letter from HMRC about crypto": "Reino Unido: una carta de HMRC sobre criptomonedas",
  "It asks you to check, and doesn't mean that you owe something":
    "Te pide que revises, y no significa que debas algo",
  "HMRC sends such letters to people who may have left something out. From 2027, it also gets data directly from exchanges.":
    "HMRC envía estas cartas a quienes quizá olvidaron algo. Desde 2027 también recibe datos directamente de las plataformas.",
  "Look at your sales, swaps, payments and gifts of the years in the letter.":
    "Revisa tus ventas, intercambios, pagos y regalos de los años que dice la carta.",
  "Were your gains below the limit, and nothing is missing? Keep the letter and your numbers.":
    "¿Tus ganancias no llegaban al límite y no falta nada? Guarda la carta y tus números.",
  "Is something missing? Report it yourself through the disclosure service for crypto. Penalties are usually lower if you come first.":
    "¿Falta algo? Decláralo tú en el servicio de HMRC para criptomonedas. Las multas suelen ser menores si te adelantas.",
  "Is there a date in the letter? Then answer before it, even if you owe nothing.":
    "¿Hay una fecha en la carta? Entonces responde antes, aunque no debas nada.",
  "A letter in another country": "Una carta en otro país",
  "Three things count everywhere": "Tres cosas cuentan en todas partes",
  "Is it real, does it want an answer, and until when? More and more countries get the data of exchanges, so such letters are normal by now.":
    "¿Es real, pide una respuesta y hasta cuándo? Cada vez más países reciben los datos de las plataformas, así que estas cartas ya son normales.",
  "Look up the number of your tax office yourself, and ask whether the letter is real.":
    "Busca tú el número de tu oficina de impuestos y pregunta si la carta es real.",
  "Write down the date by which you have to answer, and which years it's about.":
    "Anota la fecha límite para responder y de qué años se trata.",
  "Check those years. If something is missing, ask a tax advisor how to correct it yourself before they do.":
    "Revisa esos años. Si falta algo, pregunta a un asesor fiscal cómo corregirlo tú antes de que lo hagan ellos.",
  "Answer in writing, and keep a copy and the proof that you sent it.":
    "Responde por escrito y guarda una copia y la prueba de que la enviaste.",
  "The whole letter, with its envelope": "La carta completa, con su sobre",
  "Your tax returns of the years it's about": "Tus declaraciones de los años de que se trata",
  "The full history from every exchange you used, also from those you left long ago":
    "El historial completo de cada plataforma que usaste, también de las que dejaste hace tiempo",
  "The addresses of your own wallets, so that moving coins between them doesn't look like a sale":
    "Las direcciones de tus propias billeteras, para que mover monedas entre ellas no parezca una venta",
  "What you paid for each coin, and when": "Lo que pagaste por cada moneda y cuándo",
  "Forms your exchange sent you, such as the 1099-DA in the US":
    "Formularios que te envió tu plataforma, como el 1099-DA en Estados Unidos",
  "You didn't report crypto for several years, or left it out on purpose. Talk to a tax lawyer first, and not to the tax office.":
    "No declaraste criptomonedas durante varios años, o lo omitiste a propósito. Habla primero con un abogado fiscal, y no con la oficina de impuestos.",
  "The amount is more than you could pay.": "El importe es más de lo que podrías pagar.",
  "The letter speaks of an audit, a court or a penalty.":
    "La carta habla de una auditoría, un tribunal o una multa.",
  "You can't find out any more what you paid for your coins.":
    "Ya no puedes averiguar cuánto pagaste por tus monedas.",
  "It just stopped paying out": "Acaba de dejar de pagar",
  "Save your proof today": "Guarda tus pruebas hoy",
  "The website may be gone tomorrow. What you can show later decides how easily you get your share.":
    "La web puede desaparecer mañana. Lo que puedas mostrar después decide lo fácil que será recibir tu parte.",
  "Take pictures of your balance for each coin, with the date, and download your full history.":
    "Haz capturas de tu saldo de cada moneda, con la fecha, y descarga tu historial completo.",
  "Save emails about your account, and the bank statements of what you paid in.":
    "Guarda los correos sobre tu cuenta y los extractos del banco de lo que ingresaste.",
  "Try to take your coins out once, but don't pay anyone for it.":
    "Intenta retirar tus monedas una vez, pero no pagues a nadie por ello.",
  "Don't send new money there, even if they promise to open again.":
    "No envíes dinero nuevo allí, aunque prometan volver a abrir.",
  "Look up who is in charge now: a court, or someone it named. Only what they write counts.":
    "Averigua quién está a cargo ahora: un tribunal, o alguien que este nombró. Solo cuenta lo que ellos escriben.",
  "I have to claim my money": "Tengo que reclamar mi dinero",
  "Do it before the last day": "Hazlo antes del último día",
  "Whoever claims too late often gets nothing. Claiming itself costs nothing, and you don't need a lawyer for a normal account.":
    "Quien reclama demasiado tarde a menudo no recibe nada. Reclamar no cuesta nada, y para una cuenta normal no necesitas abogado.",
  "Find the official page through the website of the court, or through the company's own address that you typed yourself.":
    "Busca la página oficial en la web del tribunal, o en la dirección de la propia empresa escrita por ti.",
  "Look whether your claim is already listed, and whether the amount is right.":
    "Mira si tu reclamación ya está en la lista y si el importe es correcto.",
  "If it's missing or wrong, send the form called proof of claim, with your pictures and your history.":
    "Si falta o está mal, envía el formulario llamado “proof of claim”, con tus capturas y tu historial.",
  "Keep the confirmation with its number.": "Guarda la confirmación con su número.",
  "Tell them if your email or address changes. Many people miss their payment because of that.":
    "Avísales si cambia tu correo o tu dirección. Mucha gente pierde su pago por eso.",
  "I claimed, and now I'm waiting": "Ya reclamé y ahora espero",
  "Patience, but don't miss a step": "Paciencia, pero no te saltes ningún paso",
  "It usually takes years, and the money comes in several parts. Before the first one, you have to show who you are.":
    "Suele tardar años, y el dinero llega en varias partes. Antes de la primera tienes que demostrar quién eres.",
  "Sign in to the official page every few months, and look for open tasks.":
    "Entra en la página oficial cada pocos meses y busca tareas pendientes.",
  "Most ask for your ID, a tax form and an account where the money should go.":
    "La mayoría pide tu documento de identidad, un formulario de impuestos y una cuenta a la que enviar el dinero.",
  "Each of these has a last day. Write it in your calendar.":
    "Cada una tiene un último día. Anótalo en tu calendario.",
  "Keep a list of every payment you get, as you need it for your taxes.":
    "Lleva una lista de cada pago que recibas, porque la necesitas para tus impuestos.",
  "I missed the last day": "Se me pasó el último día",
  "Ask anyway, and do it now": "Pregunta de todos modos, y hazlo ya",
  "It's hard, but courts sometimes accept a late claim if there is a good reason.":
    "Es difícil, pero a veces los tribunales aceptan una reclamación tardía si hay un buen motivo.",
  "Write to the official address the same day, and say why you are late.":
    "Escribe a la dirección oficial el mismo día y di por qué llegas tarde.",
  "Look whether your claim was listed without you. Then you may not have needed to do anything.":
    "Mira si tu reclamación se incluyó sin ti. Entonces quizá no tenías que hacer nada.",
  "With a larger amount, ask a lawyer for bankruptcies what it would cost to try.":
    "Con un importe mayor, pregunta a un abogado de quiebras cuánto costaría intentarlo.",
  "Ask a tax advisor whether you can count the loss in your tax return.":
    "Pregunta a un asesor fiscal si puedes incluir la pérdida en tu declaración.",
  "Someone wants to buy my claim": "Alguien quiere comprar mi reclamación",
  "That can be real, but is often too cheap": "Puede ser real, pero a menudo pagan muy poco",
  "Some companies pay at once, and get your share later. People who sold their FTX claims early got a small part of what was paid out in the end.":
    "Algunas empresas pagan enseguida y reciben tu parte más tarde. Quienes vendieron pronto sus reclamaciones de FTX recibieron una pequeña parte de lo que se pagó al final.",
  "Look up first how much is expected to come back. It's in the papers of the court.":
    "Mira primero cuánto se espera que vuelva. Está en los papeles del tribunal.",
  "Get offers from several buyers, and never pay one of them anything.":
    "Pide ofertas a varios compradores y nunca pagues nada a ninguno.",
  "Read what happens if your claim is cut later. Some contracts make you pay the money back.":
    "Lee qué pasa si más tarde reducen tu reclamación. Algunos contratos te obligan a devolver el dinero.",
  "Ask a lawyer to read the contract if it's a larger amount.":
    "Si es un importe mayor, pide a un abogado que lea el contrato.",
  "Someone says they can get my money back faster":
    "Alguien dice que puede recuperar mi dinero más rápido",
  "Lists of customers were stolen after several bankruptcies. Scammers know your name, and how much you lost.":
    "Tras varias quiebras se robaron listas de clientes. Los estafadores saben tu nombre y cuánto perdiste.",
  "Never pay a fee or a tax in advance to get your money.":
    "Nunca pagues una comisión o un impuesto por adelantado para recibir tu dinero.",
  "Never connect a wallet to get a payment. FTX, for one, says that it will never ask for that.":
    "Nunca conectes una billetera para recibir un pago. FTX, por ejemplo, dice que nunca lo pedirá.",
  "Never type your recovery phrase anywhere.":
    "Nunca escribas tu frase de recuperación en ningún sitio.",
  "Don't use the link in the message. Go to the official page the way you always do.":
    "No uses el enlace del mensaje. Ve a la página oficial como siempre.",
  "105% for most customers, by July 2026":
    "105% para la mayoría de los clientes, hasta julio de 2026",
  "About 72% for most customers, by early 2026":
    "Cerca del 72% para la mayoría de los clientes, hasta principios de 2026",
  "A part of the coins themselves, over ten years later. Some people are still waiting.":
    "Una parte de las propias monedas, más de diez años después. Algunas personas siguen esperando.",
  "Your claim is usually in money, by the price on the day it failed. If the coins go up later, you get nothing of that.":
    "Tu reclamación suele ser en dinero, al precio del día de la quiebra. Si las monedas suben después, no recibes nada de eso.",
  "So 105% can still be less than the coins would be worth today.":
    "Por eso, un 105% puede ser menos de lo que las monedas valdrían hoy.",
  "It matters where your coins were. Those in an account that paid interest usually belonged to the company.":
    "Importa dónde estaban tus monedas. Las de una cuenta que pagaba intereses solían pertenecer a la empresa.",
  "Coins in a wallet of your own aren't part of it at all.":
    "Las monedas de tu propia billetera no entran en esto.",
  "They already have a wallet or an account at an exchange":
    "Ya tiene una billetera o una cuenta en una plataforma",
  "Send the coins there": "Envía las monedas allí",
  "This is the easiest way, and it only costs the network fee.":
    "Es la forma más fácil, y solo cuesta la comisión de la red.",
  "Let them send you their address, and ask which coin and which network it is for.":
    "Pide que te envíe su dirección, y pregunta para qué moneda y qué red es.",
  "Confirm the first and last characters by phone.":
    "Confirma por teléfono los primeros y los últimos caracteres.",
  "Send a small amount first. Send the rest once they can see it.":
    "Envía primero una cantidad pequeña. Envía el resto cuando la vea.",
  "They are new to crypto": "Las criptomonedas son algo nuevo para esa persona",
  "Set it up together, and let them keep the keys":
    "Prepárenlo juntos y deja que guarde las claves",
  "A gift they can't open later is lost. Take half an hour for it.":
    "Un regalo que luego no puede abrir está perdido. Tómate media hora.",
  "Install a well-known wallet on their phone together, from the official app store.":
    "Instalen juntos una billetera conocida en su teléfono, desde la tienda oficial de aplicaciones.",
  "Let them write down the recovery phrase themselves, on paper. You shouldn't see it or keep it.":
    "Deja que anote la frase de recuperación en papel. Tú no deberías verla ni guardarla.",
  "Send a small amount, and let them send a bit of it back to you as practice.":
    "Envía una cantidad pequeña y pide que te devuelva un poco para practicar.",
  "Show them the two rules: never tell anyone the phrase, and never hurry.":
    "Enséñale las dos reglas: no decir la frase a nadie y no tener prisa nunca.",
  "They don't want to deal with wallets": "No quiere complicarse con billeteras",
  "Give money, or help them buy a fund": "Regala dinero, o ayuda a comprar un fondo",
  "With money, they can buy coins at their own exchange or shares of a Bitcoin fund at their bank or broker.":
    "Con el dinero puede comprar monedas en su propia plataforma, o participaciones de un fondo de Bitcoin en su banco o bróker.",
  "Giving money causes no tax on a gain, unless you have to sell coins for it.":
    "Regalar dinero no causa impuestos por una ganancia, salvo que tengas que vender monedas para ello.",
  "They then have a purchase price of their own, which makes their taxes easy.":
    "Así tiene su propio precio de compra, lo que facilita sus impuestos.",
  "Don't give them the login to your own account. Many exchanges lock it for that.":
    "No le des acceso a tu propia cuenta. Muchas plataformas la bloquean por eso.",
  "I want something to hand over": "Quiero algo que se pueda entregar",
  "A hardware wallet is fine, a paper with a key isn't":
    "Una billetera física está bien, un papel con una clave no",
  "Whoever has seen a key can take the coins at any time, also years later.":
    "Quien haya visto una clave puede llevarse las monedas en cualquier momento, también años después.",
  "Buy the device new from its maker, and leave it closed. They should set it up themselves.":
    "Compra el aparato nuevo al fabricante y déjalo cerrado. Debe configurarlo quien lo recibe.",
  "Send the coins afterwards, once they have an address.":
    "Envía las monedas después, cuando tenga una dirección.",
  "Don't buy coins with a key already inside from a stranger.":
    "No compres a un desconocido monedas que ya llevan una clave dentro.",
  "Gift cards of an exchange are fine, but look at the fee and the last day first.":
    "Las tarjetas de regalo de una plataforma están bien, pero mira antes la comisión y la fecha de caducidad.",
  "Usually no tax for either of you": "Normalmente sin impuestos para ninguno de los dos",
  "Giving isn't selling. You only have to report it above $20,000 per person in 2027, and $19,000 in 2026. Even then, you almost never pay.":
    "Regalar no es vender. Solo tienes que declararlo por encima de $20,000 por persona en 2027, y de $19,000 en 2026. Incluso entonces, casi nunca pagas.",
  "Tell them what you paid and when, as they take over both. They pay tax on the whole gain when they sell.":
    "Dile cuánto pagaste y cuándo, porque hereda las dos cosas. Pagará impuestos por toda la ganancia cuando venda.",
  "Write down what the coins were worth on the day you gave them.":
    "Anota cuánto valían las monedas el día que las regalaste.",
  "Above the limit, send Form 709 with your tax return.":
    "Por encima del límite, envía el formulario 709 con tu declaración.",
  "Are the coins worth less than you paid? Sell them yourself and give the money, or your loss is gone for taxes.":
    "¿Las monedas valen menos de lo que pagaste? Véndelas tú y regala el dinero, o tu pérdida ya no cuenta para los impuestos.",
  "It counts as if you had sold": "Cuenta como si hubieras vendido",
  "You may have to pay tax on your gain, although you got nothing for it. A gift to your husband, wife or civil partner is free of it.":
    "Puede que tengas que pagar impuestos por tu ganancia, aunque no hayas recibido nada. Un regalo a tu cónyuge o pareja registrada está libre.",
  "Your gain is what the coins are worth that day, less what you paid.":
    "Tu ganancia es lo que valen las monedas ese día menos lo que pagaste.",
  "Together with your other gains, up to £3,000 a year is free.":
    "Junto con tus otras ganancias, hasta £3,000 al año están libres.",
  "Write down the worth in pounds on that day. It's also their purchase price.":
    "Anota el valor en libras de ese día. También es su precio de compra.",
  "With large gifts, inheritance tax can come in if you die within seven years.":
    "Con regalos grandes, puede haber impuesto de sucesiones si mueres en los siete años siguientes.",
  "Canada or Australia": "Canadá o Australia",
  "You pay tax on your gain up to that day, although you got nothing for it. They pay nothing when they get the coins.":
    "Pagas impuestos por tu ganancia hasta ese día, aunque no hayas recibido nada. Quien recibe las monedas no paga nada en ese momento.",
  "Write down what the coins are worth on that day. It's also their purchase price.":
    "Anota cuánto valen las monedas ese día. También es su precio de compra.",
  "In Canada, a gift to your husband, wife or partner usually isn't taxed right away.":
    "En Canadá, un regalo a tu cónyuge o pareja normalmente no paga impuestos de inmediato.",
  "In Australia, that only holds after a separation.":
    "En Australia, eso solo vale después de una separación.",
  "Giving money instead avoids this, unless you have to sell coins for it.":
    "Regalar dinero lo evita, salvo que tengas que vender monedas para ello.",
  "Free up to a limit that depends on who it is": "Libre hasta un límite que depende de quién sea",
  "Within ten years, €500,000 are free for your husband or wife, €400,000 for a child, and €20,000 for a friend.":
    "En diez años, €500,000 están libres para tu cónyuge, €400,000 para un hijo y €20,000 para un amigo.",
  "Giving isn't selling, so you don't pay income tax on your gain.":
    "Regalar no es vender, así que no pagas impuesto sobre la renta por tu ganancia.",
  "They take over your purchase day and price. For coins you had for more than a year, they can usually sell without tax.":
    "Quien las recibe hereda tu fecha y tu precio de compra. Las monedas que tuviste más de un año normalmente se pueden vender sin impuestos.",
  "Gifts have to be reported to the tax office within three months, also below the limit.":
    "Los regalos se declaran a la oficina de impuestos en tres meses, también por debajo del límite.",
  "Write down in two sentences who gave what to whom, and when.":
    "Escribe en dos frases quién dio qué a quién y cuándo.",
  "Ask two questions before you give": "Haz dos preguntas antes de regalar",
  "The rules differ a lot, and in some countries both of you can owe something.":
    "Las reglas cambian mucho, y en algunos países los dos pueden deber algo.",
  "Does a gift count as a sale for you? In Spain, for example, you pay tax on your gain.":
    "¿Un regalo cuenta como una venta para ti? En España, por ejemplo, pagas impuestos por tu ganancia.",
  "Do they have to pay tax on gifts? That often depends on how close you are. Friends usually pay the most.":
    "¿Tiene que pagar impuestos quien recibe el regalo? A menudo depende de la cercanía. Los amigos suelen pagar más.",
  "Is there a limit below which nobody has to do anything?":
    "¿Hay un límite por debajo del cual nadie tiene que hacer nada?",
  "With small gifts it's rarely a problem. With larger ones, ask a tax advisor first.":
    "Con regalos pequeños rara vez hay problema. Con los grandes, pregunta antes a un asesor fiscal.",
  "Nobody can undo it. Only give what you won't need again.":
    "Nadie puede deshacerlo. Regala solo lo que no volverás a necesitar.",
  "Write down the day, the coin, the number of coins, their worth, what you paid and when. Give them a copy.":
    "Anota el día, la moneda, la cantidad, su valor, lo que pagaste y cuándo. Dale una copia.",
  "Record it here as given away, and not as sold. Then your tax report is right.":
    "Regístralo aquí como regalado, y no como vendido. Así tu informe de impuestos será correcto.",
  "Moving coins to a wallet that stays yours isn't a gift, also if someone else may look at it.":
    "Mover monedas a una billetera que sigue siendo tuya no es un regalo, aunque otra persona pueda verla.",
  "Did you meet them online, and they ask for coins? Then it isn't a gift but most likely a scam.":
    "¿Conociste a esa persona por internet y te pide monedas? Entonces no es un regalo, sino muy probablemente una estafa.",
  "1.5% for digital dollars. You get normal money. In the US, but not in New York.":
    "1.5% por dólares digitales. Recibes dinero normal. En Estados Unidos, pero no en Nueva York.",
  "1% for Bitcoin since January 1, 2027. You get dollars or Bitcoin. In the US, but not in New York.":
    "1% por Bitcoin desde el 1 de enero de 2027. Recibes dólares o Bitcoin. En Estados Unidos, pero no en Nueva York.",
  "1% to 2% and 25 cents, depending on how much you sell. Takes many coins, and pays out normal money.":
    "Del 1% al 2% y 25 centavos, según cuánto vendas. Acepta muchas monedas y paga en dinero normal.",
  "Write your prices in your own currency. The number of coins is worked out when someone pays.":
    "Pon tus precios en tu moneda. La cantidad de criptomonedas se calcula cuando alguien paga.",
  "Let the service change everything into money at once. Then you never own a coin that can fall.":
    "Deja que el servicio lo cambie todo a dinero enseguida. Así nunca tienes una moneda que pueda caer.",
  "Or take digital dollars only, such as USDC. They hardly move.":
    "O acepta solo dólares digitales, como USDC. Apenas se mueven.",
  "Do you want to keep some coins? Decide on a fixed part, such as 10%, and change the rest.":
    "¿Quieres quedarte algunas monedas? Decide una parte fija, como el 10%, y cambia el resto.",
  "A payment in crypto can't be called back. That protects you from fraud, but refunds are up to you.":
    "Un pago en criptomonedas no se puede anular. Eso te protege del fraude, pero las devoluciones dependen de ti.",
  "Give refunds in the worth of that day in your currency, and say so in your terms.":
    "Haz las devoluciones por el valor de aquel día en tu moneda, y dilo en tus condiciones.",
  "For taxes, it is a normal sale by its worth that day. Sales tax or VAT applies as well.":
    "Para los impuestos, es una venta normal por su valor de ese día. También se aplica el IVA o el impuesto sobre las ventas.",
  "If you keep coins and their price changes, that is a gain or loss of its own.":
    "Si te quedas monedas y su precio cambia, eso es una ganancia o pérdida aparte.",
  "Never hand over goods because of a picture of a payment. Look in your own app.":
    "Nunca entregues nada por la imagen de un pago. Mira en tu propia aplicación.",
  "Did someone pay too much and wants the rest back? That is a known scam.":
    "¿Alguien pagó de más y quiere que le devuelvas la diferencia? Es una estafa conocida.",
  "Without a service, you only pay network fees. But you do the prices, the records and the refunds yourself.":
    "Sin un servicio solo pagas comisiones de red. Pero haces tú los precios, los registros y las devoluciones.",
  "Ask your customers first. If hardly anyone wants to pay that way, it isn't worth the work.":
    "Pregunta antes a tus clientes. Si casi nadie quiere pagar así, no vale la pena el trabajo.",
  "Is this message really from my exchange?": "¿Este mensaje es de verdad de mi plataforma?",
  "How to tell a real email, text or call from a fake one, and what to do if you already clicked.":
    "Cómo distinguir un correo, un mensaje o una llamada real de uno falso, y qué hacer si ya hiciste clic.",
  "Real or fake, and what to do if you already clicked":
    "Real o falso, y qué hacer si ya hiciste clic",
  "What did you get?": "¿Qué recibiste?",
  "What a real exchange never asks for": "Lo que una plataforma real nunca pide",
  "So that fake messages can't hurt you": "Para que los mensajes falsos no puedan hacerte daño",
  "I got a letter from the tax office about crypto":
    "Recibí una carta de la oficina de impuestos sobre criptomonedas",
  "What the common letters mean, what to gather, and when to get help.":
    "Qué significan las cartas habituales, qué reunir y cuándo pedir ayuda.",
  "What it means, what to gather, and when to get help":
    "Qué significa, qué reunir y cuándo pedir ayuda",
  "Which letter is it?": "¿Qué carta es?",
  "What to gather": "Qué reunir",
  "When to get help": "Cuándo pedir ayuda",
  "My exchange went bankrupt": "Mi plataforma quebró",
  "How to claim your money, what came back in other cases, and which scams follow.":
    "Cómo reclamar tu dinero, qué volvió en otros casos y qué estafas vienen después.",
  "How to claim your money, and what usually comes back":
    "Cómo reclamar tu dinero y qué suele volver",
  "Where do you stand?": "¿En qué punto estás?",
  "What came back in other cases": "Lo que volvió en otros casos",
  "Measured by what the coins were worth on the day it failed":
    "Medido por lo que valían las monedas el día de la quiebra",
  "Why a high percentage can still be little": "Por qué un porcentaje alto puede ser poco",
  "Give crypto to a friend or family member": "Regalar criptomonedas a un amigo o familiar",
  "The easiest way to do it, and when it matters for taxes.":
    "La forma más fácil de hacerlo, y cuándo importa para los impuestos.",
  "The easiest way, and when it matters for taxes":
    "La forma más fácil, y cuándo importa para los impuestos",
  "Who is it for?": "¿Para quién es?",
  "What it means for taxes": "Qué significa para los impuestos",
  "Take crypto payments in my shop": "Aceptar pagos en criptomonedas en mi tienda",
  "What it costs compared with cards, and how to avoid price swings.":
    "Lo que cuesta frente a las tarjetas, y cómo evitar los cambios de precio.",
  "Crypto saves you {0} a month": "Las criptomonedas te ahorran {0} al mes",
  "That is what you pay less in fees for the same sales.":
    "Es lo que pagas de menos en comisiones por las mismas ventas.",
  "Crypto doesn't save you anything": "Las criptomonedas no te ahorran nada",
  "With these numbers, cards cost the same or less.":
    "Con estos números, las tarjetas cuestan lo mismo o menos.",
  "Change the coins into money right away": "Cambia las monedas a dinero enseguida",
  "If their price falls by only {0} before you do, what you saved is gone.":
    "Si su precio cae solo un {0} antes de que lo hagas, lo ahorrado se pierde.",
  "Fees in a month": "Comisiones en un mes",
  "Paid by card": "Pagado con tarjeta",
  "Paid in crypto": "Pagado en criptomonedas",
  "What customers would pay in crypto in a month, in {0}":
    "Lo que los clientes pagarían en criptomonedas en un mes, en {0}",
  "What one customer usually pays, in {0}": "Lo que suele pagar un cliente, en {0}",
  "Your card fee, in %": "Tu comisión por tarjeta, en %",
  "Fixed part of each card payment, in {0}": "Parte fija de cada pago con tarjeta, en {0}",
  "Fee for a payment in crypto, in %": "Comisión por un pago en criptomonedas, en %",
  "What it costs next to cards, and how to avoid price swings":
    "Lo que cuesta frente a las tarjetas, y cómo evitar los cambios de precio",
  "How to avoid price swings": "Cómo evitar los cambios de precio",
  "Services that do it for you": "Servicios que lo hacen por ti",
  "We earn nothing from these links.": "No ganamos nada con estos enlaces.",
  "Real or fake emails, texts and calls, and what to do if you already clicked.":
    "Correos, mensajes y llamadas reales o falsos, y qué hacer si ya hiciste clic.",
  "What the letter means, what to gather, and when to get help.":
    "Qué significa la carta, qué reunir y cuándo pedir ayuda.",
  "How to claim your money, and what came back in other cases.":
    "Cómo reclamar tu dinero y qué volvió en otros casos.",
  "What it costs next to cards, and how to avoid price swings.":
    "Lo que cuesta frente a las tarjetas, y cómo evitar los cambios de precio.",
  "Someone I only know online told me about it":
    "Me habló de ella alguien que solo conozco por internet",
  "That is how most fake exchanges find their victims. They look real, and even show you a profit.":
    "Así encuentran a sus víctimas la mayoría de las plataformas falsas. Parecen reales y hasta te muestran una ganancia.",
  "I have to pay a fee or a tax before I can take money out":
    "Tengo que pagar una comisión o un impuesto antes de poder retirar dinero",
  "A real exchange takes its fee from what you have there. This is always a scam.":
    "Una plataforma real descuenta su comisión de lo que tienes allí. Esto siempre es una estafa.",
  "It promises a fixed profit, or that I can't lose":
    "Promete una ganancia fija, o que no puedo perder",
  "Nobody can promise that with crypto.": "Nadie puede prometer eso con las criptomonedas.",
  "I have to install its app from a link, and not from the official app store":
    "Tengo que instalar su aplicación desde un enlace, y no desde la tienda oficial",
  "Such an app can show you any number it likes, and it can spy on your phone.":
    "Una aplicación así puede mostrarte cualquier número, y puede espiar tu teléfono.",
  "An authority has warned about it": "Una autoridad ha advertido sobre ella",
  "Authorities only publish a warning once they have good reasons.":
    "Las autoridades solo publican una advertencia cuando tienen buenas razones.",
  "I found it in my country's official register": "La encontré en el registro oficial de mi país",
  "Look up the company behind it in the register itself. What its own website says about a license proves nothing.":
    "Busca en el propio registro la empresa que está detrás. Lo que su sitio web dice sobre una licencia no demuestra nada.",
  "I know which company runs it, and in which country": "Sé qué empresa la maneja, y en qué país",
  "It has to be in its terms, with an address. If you can't find it, nobody is there to complain to.":
    "Tiene que estar en sus condiciones, con una dirección. Si no la encuentras, no hay nadie a quien reclamar.",
  "It has been around for several years": "Existe desde hace varios años",
  "Look for news about it from more than three years ago. Most fake exchanges only last some months.":
    "Busca noticias sobre ella de hace más de tres años. La mayoría de las plataformas falsas solo duran unos meses.",
  "I know what buying, selling and taking money out costs":
    "Sé cuánto cuesta comprar, vender y retirar dinero",
  "Look for the list of fees before you sign up. A missing one is a bad sign.":
    "Busca la lista de comisiones antes de registrarte. Si falta, es mala señal.",
  "It lets me sign in with an app or a passkey":
    "Me deja iniciar sesión con una aplicación o una llave de acceso",
  "Codes by text message alone aren't enough to protect money.":
    "Los códigos por mensaje de texto no bastan por sí solos para proteger dinero.",
  "I sent a small amount there and got it back": "Envié allí una cantidad pequeña y la recuperé",
  "Try it with a little money first, all the way back to your bank. It's no proof, as scammers pay out small amounts too.":
    "Pruébala primero con poco dinero, hasta que vuelva a tu banco. No es una prueba, porque los estafadores también pagan cantidades pequeñas.",
  "For the EU. Since July 2026, an exchange needs a license to serve people there.":
    "Para la UE. Desde julio de 2026, una plataforma necesita una licencia para atender a las personas de allí.",
  "For the UK. It also shows firms that used to be on the list, so look at the status.":
    "Para el Reino Unido. También muestra empresas que antes estaban en la lista, así que fíjate en el estado.",
  "For the US. Being on it only means that the company signed up, not that someone checked it.":
    "Para EE. UU. Estar en él solo significa que la empresa se inscribió, no que alguien la revisó.",
  "Even a good exchange can fail or be robbed. Only keep there what you want to trade soon.":
    "Incluso una buena plataforma puede quebrar o sufrir un robo. Deja allí solo lo que quieras negociar pronto.",
  "“Proof of reserves” shows which coins it had on one day. It doesn't show what it owes.":
    "La “prueba de reservas” muestra qué monedas tenía un día concreto. No muestra lo que debe.",
  "Stars in an app store and nice comments can be bought. Look for what people write about taking money out.":
    "Las estrellas en una tienda de aplicaciones y los comentarios amables se pueden comprar. Busca lo que la gente cuenta sobre retirar dinero.",
  "Type the address yourself. Ads above the search results sometimes lead to copies.":
    "Escribe tú la dirección. Los anuncios encima de los resultados de búsqueda a veces llevan a copias.",
  "They are about to pay, or are on the phone with them":
    "Está a punto de pagar, o está hablando por teléfono con ellos",
  "Win time, even one hour": "Gana tiempo, aunque sea una hora",
  "Scammers live from hurry. Almost everyone sees more clearly after a break.":
    "Los estafadores viven de la prisa. Casi todo el mundo ve más claro después de una pausa.",
  "Ask them to hang up and wait until you are there. Say that a real offer is still there tomorrow.":
    "Pídele que cuelgue y que espere a que llegues. Dile que una oferta real seguirá ahí mañana.",
  "Call their bank or exchange with them, at the number on the card or in the app.":
    "Llamen juntos a su banco o a su plataforma, al número de la tarjeta o de la aplicación.",
  "Did they let someone see their screen? Turn off the internet on that device.":
    "¿Dejó que alguien viera su pantalla? Desconecta internet en ese dispositivo.",
  "Stay with them, in person or on the phone. The scammer will call again.":
    "Quédate a su lado, en persona o por teléfono. El estafador volverá a llamar.",
  "They don't believe me": "No me cree",
  "Ask questions instead of arguing": "Haz preguntas en vez de discutir",
  "Scammers warn them that the family won't understand. If you argue, you prove the scammer right.":
    "Los estafadores le advierten que la familia no lo entenderá. Si discutes, le das la razón al estafador.",
  "Ask calmly: how did you meet them? Have you ever met in person? Why does it have to be crypto?":
    "Pregunta con calma: ¿cómo los conociste? ¿Los has visto alguna vez en persona? ¿Por qué tiene que ser en criptomonedas?",
  "Suggest a test: let them take out a large part of the money. An excuse or a fee for it says everything.":
    "Propón una prueba: que retire una gran parte del dinero. Una excusa o una comisión por ello lo dice todo.",
  "Show them a report about the same trick, and let them compare it themselves.":
    "Muéstrale un informe sobre el mismo truco, y deja que lo compare por su cuenta.",
  "Let someone else say it too, such as their bank, a friend or the police.":
    "Que se lo diga también otra persona, como su banco, un amigo o la policía.",
  "Don't call them stupid, and don't threaten. They should be able to come to you later.":
    "No le digas que es tonto, ni amenaces. Más adelante debería poder acudir a ti.",
  "It is about love, or a friend from the internet":
    "Se trata de amor, o de una amistad de internet",
  "For them, it isn't about money": "Para esa persona, no se trata de dinero",
  "They would lose someone they love. That hurts, also when the person never existed.":
    "Perdería a alguien a quien ama. Eso duele, aunque esa persona nunca haya existido.",
  "Take the feelings seriously. Don't laugh about them.":
    "Toma en serio sus sentimientos. No te burles de ellos.",
  "Look up the pictures together with an image search.":
    "Busquen juntos las fotos con una búsqueda por imagen.",
  "Ask them to suggest a video call or a meeting, and to watch what happens.":
    "Pídele que proponga una videollamada o un encuentro, y que observe qué pasa.",
  "Agree on one thing: no more money until the two have met in person.":
    "Acuerden una cosa: no más dinero hasta que los dos se hayan visto en persona.",
  "Spend more time together. Many scammers fill a gap.":
    "Pasen más tiempo juntos. Muchos estafadores llenan un vacío.",
  "They already paid, and now they know it": "Ya pagó, y ahora lo sabe",
  "First help, then ask": "Primero ayuda, después pregunta",
  "Most feel ashamed and would rather hide it. The first hours matter.":
    "La mayoría siente vergüenza y preferiría ocultarlo. Las primeras horas cuentan.",
  "Say that it isn't their fault. These are professionals who do this all day.":
    "Dile que no es su culpa. Son profesionales que hacen esto todo el día.",
  "Call the bank and the exchange together. Some payments can still be stopped.":
    "Llamen juntos al banco y a la plataforma. Algunos pagos todavía se pueden detener.",
  "Save all messages, addresses and receipts before anyone deletes them.":
    "Guarda todos los mensajes, direcciones y recibos antes de que alguien los borre.",
  "Report it to the police together.": "Denúncienlo juntos a la policía.",
  "Warn them: soon someone will offer to get the money back for a fee. That is the next scam.":
    "Avísale: pronto alguien ofrecerá recuperar el dinero a cambio de una comisión. Esa es la próxima estafa.",
  "They keep paying, and I can't stop it": "Sigue pagando, y no puedo evitarlo",
  "Bring in others": "Busca ayuda de otros",
  "You can't simply lock an adult's account. But banks, the police and doctors can do things that you can't.":
    "No puedes simplemente bloquear la cuenta de un adulto. Pero los bancos, la policía y los médicos pueden hacer cosas que tú no.",
  "Tell their bank what you see. It may not tell you anything, but it can look closer and hold a payment.":
    "Cuéntale a su banco lo que ves. Quizá no pueda decirte nada, pero sí puede prestar más atención y retener un pago.",
  "Report the scam to the police yourself. You don't have to be the victim for that.":
    "Denuncia tú la estafa a la policía. No hace falta ser la víctima para eso.",
  "In the US, Adult Protective Services help if an older person is being taken advantage of.":
    "En EE. UU., los Adult Protective Services ayudan si alguien se aprovecha de una persona mayor.",
  "Do they forget a lot lately? Talk to their doctor, and ask a lawyer about power of attorney.":
    "¿Olvida muchas cosas últimamente? Habla con su médico, y pregunta a un abogado por un poder notarial.",
  "Don't lend them money for it, not even for a “last payment”.":
    "No le prestes dinero para eso, ni siquiera para un “último pago”.",
  "Nothing has happened, and I want it to stay that way":
    "No ha pasado nada, y quiero que siga así",
  "Half an hour now saves a lot": "Media hora ahora ahorra mucho",
  "Talk about it as equals. Ask what strange messages they got, and tell them about yours.":
    "Hablen de igual a igual. Pregunta qué mensajes raros ha recibido, y cuéntale los tuyos.",
  "Agree on a family word. Whoever calls in an emergency has to know it, as voices can be faked.":
    "Acuerden una palabra familiar. Quien llame por una emergencia tiene que saberla, porque las voces se pueden falsificar.",
  "Agree on a rule: above a certain amount, they call you first, and you call them.":
    "Acuerden una regla: a partir de cierta cantidad, primero te llama, y tú haces lo mismo.",
  "Name a trusted contact at the bank or broker. It may call that person if something looks wrong.":
    "Registren un contacto de confianza en el banco o bróker. Puede llamar a esa persona si algo parece raro.",
  "Set up alerts for payments, and a daily limit for transfers.":
    "Activen avisos de pagos y un límite diario para las transferencias.",
  "“That sounds interesting. Can you show me?”": "“Suena interesante. ¿Me lo enseñas?”",
  "“I'd like to understand it. What happens if you take the money out?”":
    "“Me gustaría entenderlo. ¿Qué pasa si retiras el dinero?”",
  "“I got such a message too. What would you have done?”":
    "“A mí también me llegó un mensaje así. ¿Qué habrías hecho tú?”",
  "“Whatever happened, we'll solve it together.”": "“Pase lo que pase, lo resolveremos juntos.”",
  "“How could you fall for that?”": "“¿Cómo pudiste caer en eso?”",
  "“Give me your phone.”": "“Dame tu teléfono.”",
  "“I told you so.”": "“Te lo dije.”",
  "“You are never doing anything with money again.”": "“Nunca más vas a manejar dinero.”",
  "I think the price goes up": "Creo que el precio sube",
  "I think the price goes down": "Creo que el precio baja",
  "You can be right in the end and still lose everything, if the price goes the wrong way for a minute first.":
    "Puedes tener razón al final y aun así perderlo todo, si antes el precio va un minuto en la dirección equivocada.",
  "It costs a fee every few hours for as long as you hold it. Over weeks, that can eat up your money without any move.":
    "Cobra una comisión cada pocas horas mientras la mantengas abierta. En semanas, eso puede comerse tu dinero sin que el precio se mueva.",
  "The fee for buying and selling counts for the whole trade, and not only for your own money.":
    "La comisión de compra y venta se calcula sobre toda la operación, y no solo sobre tu propio dinero.",
  "With “cross margin”, the exchange takes the rest of your account too. With “isolated margin”, you only lose what you put into this trade.":
    "Con el “margen cruzado”, la plataforma toma también el resto de tu cuenta. Con el “margen aislado”, solo pierdes lo que pusiste en esta operación.",
  "The exchange usually sells by itself, and doesn't call you first.":
    "La plataforma suele vender por su cuenta, sin llamarte antes.",
  "In some countries, such as the UK, this isn't allowed for private customers.":
    "En algunos países, como el Reino Unido, esto no está permitido para clientes particulares.",
  "Use your own money only. Then a fall hurts, but nobody closes your trade.":
    "Usa solo tu propio dinero. Así una caída duele, pero nadie cierra tu operación.",
  "Try it with pretend money first, for at least a month.":
    "Pruébalo antes con dinero ficticio, al menos durante un mes.",
  "If you do it anyway, stay at 2 times or less, and only use money you can lose completely.":
    "Si lo haces de todos modos, quédate en 2 veces o menos, y usa solo dinero que puedas perder por completo.",
  "Never put in more to save a trade that is going wrong.":
    "Nunca pongas más dinero para salvar una operación que va mal.",
  "Does it feel like gambling, or do you hide it from others? Then stop, and talk to someone about it.":
    "¿Se siente como apostar, o lo ocultas a los demás? Entonces para, y habla con alguien.",
  "Buy or sell right away": "Comprar o vender de inmediato",
  "Use a market order": "Usa una orden de mercado",
  "You take the best price there is at this moment. It's certain that it happens, but not at which price.":
    "Tomas el mejor precio que hay en ese momento. Es seguro que se hace, pero no a qué precio.",
  "This is fine for large coins such as Bitcoin, and for normal amounts.":
    "Está bien para monedas grandes como Bitcoin, y para cantidades normales.",
  "With a small coin or a large amount, the price can move against you while you buy.":
    "Con una moneda pequeña o una cantidad grande, el precio puede moverse en tu contra mientras compras.",
  "Look at the price and the fee on the last screen before you confirm.":
    "Mira el precio y la comisión en la última pantalla antes de confirmar.",
  "Buy cheaper or sell higher than today": "Comprar más barato o vender más caro que hoy",
  "Use a limit order": "Usa una orden límite",
  "You name your price. It's certain that you don't get a worse one, but not that it ever happens.":
    "Tú pones el precio. Es seguro que no obtienes uno peor, pero no que llegue a hacerse.",
  "Example: Bitcoin is at $50,000, and you want to buy at $45,000. The order waits until someone sells to you at that price.":
    "Ejemplo: Bitcoin está en $50,000 y quieres comprar a $45,000. La orden espera hasta que alguien te venda a ese precio.",
  "If the price never gets there, nothing happens, and you pay nothing.":
    "Si el precio nunca llega ahí, no pasa nada y no pagas nada.",
  "It can also happen in parts, if only a few coins are for sale at your price.":
    "También puede hacerse por partes, si solo hay unas pocas monedas a la venta a tu precio.",
  "Many exchanges take a lower fee for it.":
    "Muchas plataformas cobran una comisión más baja por ella.",
  "Look at your open orders from time to time. Forgotten ones still count months later.":
    "Revisa de vez en cuando tus órdenes abiertas. Las olvidadas siguen valiendo meses después.",
  "Sell by itself if the price falls too far": "Que se venda solo si el precio cae demasiado",
  "Use a stop order, and know its limits": "Usa una orden stop, y conoce sus límites",
  "It sells as soon as the price falls to the one you set. In a fast fall, you may get much less than that.":
    "Vende en cuanto el precio cae hasta el que pusiste. En una caída rápida, puedes recibir mucho menos.",
  "Example: Bitcoin is at $50,000, and your stop is at $42,000. Once it gets there, your coins are sold at the next price.":
    "Ejemplo: Bitcoin está en $50,000 y tu stop está en $42,000. Cuando llega ahí, tus monedas se venden al siguiente precio.",
  "Don't set it too close. Crypto often falls by 10% and comes back, and then you have sold for nothing.":
    "No lo pongas demasiado cerca. Las criptomonedas suelen caer un 10% y recuperarse, y entonces habrás vendido para nada.",
  "It's a real sale, so it also counts for your taxes.":
    "Es una venta real, así que también cuenta para tus impuestos.",
  "It only works for coins at the exchange, and not for those in your own wallet.":
    "Solo funciona con las monedas que están en la plataforma, y no con las de tu propia billetera.",
  "The same, but not below a certain price": "Lo mismo, pero no por debajo de cierto precio",
  "Use a stop-limit order, but it may not sell at all":
    "Usa una orden stop-limit, pero puede que no venda nada",
  "It has two prices: one that starts the sale, and one you want at least. If the price falls past both, you keep the coins.":
    "Tiene dos precios: uno que inicia la venta y otro que quieres como mínimo. Si el precio cae por debajo de ambos, te quedas con las monedas.",
  "Example: start at $42,000, and sell for at least $41,000. If the price jumps to $39,000, nothing is sold.":
    "Ejemplo: empieza en $42,000 y vende por al menos $41,000. Si el precio salta a $39,000, no se vende nada.",
  "Leave enough room between the two.": "Deja suficiente espacio entre los dos.",
  "Is it more important to get out than to get a good price? Then use a normal stop order.":
    "¿Es más importante salir que obtener un buen precio? Entonces usa una orden stop normal.",
  "Take my profit, or limit my loss, whichever comes first":
    "Tomar mi ganancia o limitar mi pérdida, lo que ocurra primero",
  "Use a bracket order, if your exchange has it":
    "Usa una orden bracket, si tu plataforma la tiene",
  "It sets a higher and a lower price at once. When one of them happens, the other is taken away.":
    "Pone a la vez un precio más alto y uno más bajo. Cuando se cumple uno, el otro se anula.",
  "Other names for it are OCO, or take profit and stop loss.":
    "También se llama OCO, o take profit y stop loss.",
  "Without it, don't place two single orders for the same coins. Most exchanges don't allow it.":
    "Si no la tiene, no pongas dos órdenes separadas por las mismas monedas. La mayoría de las plataformas no lo permite.",
  "Decide on both prices before you buy, while you are calm.":
    "Decide ambos precios antes de comprar, mientras tienes calma.",
  "Buy a bit every week or month": "Comprar un poco cada semana o cada mes",
  "Use a recurring order": "Usa una orden recurrente",
  "The exchange buys for the same amount each time. You don't have to guess the right day.":
    "La plataforma compra cada vez por la misma cantidad. No tienes que adivinar el día correcto.",
  "Look at the fee first. For small amounts, it's often much higher than for a limit order.":
    "Mira antes la comisión. Con cantidades pequeñas suele ser mucho más alta que la de una orden límite.",
  "Make sure that there is enough money in the account.":
    "Asegúrate de que haya suficiente dinero en la cuenta.",
  "Write down when you want to look at it again, so that it doesn't run on forever.":
    "Anota cuándo quieres volver a revisarla, para que no siga para siempre.",
  "A zero too many. Read the amount and the price aloud before you confirm.":
    "Un cero de más. Lee en voz alta la cantidad y el precio antes de confirmar.",
  "Buy and sell mixed up. The button usually has another color, but not everywhere.":
    "Confundir comprar y vender. El botón suele tener otro color, pero no en todas partes.",
  "The amount in the wrong unit, such as 100 coins instead of 100 dollars.":
    "La cantidad en la unidad equivocada, como 100 monedas en vez de 100 dólares.",
  "A limit order to buy above today's price. It happens right away.":
    "Una orden límite de compra por encima del precio de hoy. Se ejecuta de inmediato.",
  "An order for more than you have, because you switched on borrowed money by mistake.":
    "Una orden por más de lo que tienes, porque activaste el dinero prestado por error.",
  "A house, with a loan from the bank": "Una casa, con un préstamo del banco",
  "Sell early, and keep every paper": "Vende pronto, y guarda cada papel",
  "In the US, most loans accept money from crypto for the down payment, but only once it's in dollars and you can show that the coins were yours.":
    "En EE. UU., la mayoría de los préstamos acepta dinero de criptomonedas para el pago inicial, pero solo cuando ya está en dólares y puedes demostrar que las monedas eran tuyas.",
  "Ask the lender first what it wants to see, before you sell anything.":
    "Antes de vender nada, pregunta al prestamista qué quiere ver.",
  "Move the dollars to your bank account well before the closing. A large sum that just came in raises questions.":
    "Pasa los dólares a tu cuenta bancaria bastante antes del cierre. Una suma grande recién llegada genera preguntas.",
  "Keep the records from the purchase of the coins up to the money in your bank account.":
    "Guarda los registros desde la compra de las monedas hasta el dinero en tu cuenta bancaria.",
  "The first deposit with the offer, called earnest money, has to come from normal money.":
    "El primer depósito con la oferta, llamado “earnest money”, tiene que venir de dinero normal.",
  "Pay in crypto for your work? Most lenders don't count that as income.":
    "¿Te pagan en criptomonedas por tu trabajo? La mayoría de los prestamistas no lo cuenta como ingreso.",
  "A house, without a loan": "Una casa, sin préstamo",
  "The seller almost always wants normal money": "El vendedor casi siempre quiere dinero normal",
  "Usually you sell the coins first. Some payment services do both in one step, but for taxes it's the same.":
    "Normalmente vendes antes las monedas. Algunos servicios de pago hacen las dos cosas a la vez, pero para los impuestos es lo mismo.",
  "Ask the title company, notary or lawyer early whether the money may come from crypto, and what they need.":
    "Pregunta pronto a la compañía de títulos, al notario o al abogado si el dinero puede venir de criptomonedas, y qué necesitan.",
  "Have proof ready of where the coins came from. They have to ask because of money laundering.":
    "Ten lista la prueba de dónde vinieron las monedas. Tienen que preguntar por el lavado de dinero.",
  "Sell enough at once, or the price may fall between the contract and the payment.":
    "Vende lo suficiente de una vez, o el precio puede caer entre el contrato y el pago.",
  "Call the office at a number you know before you send money. Scammers send fake bank details by email.":
    "Llama a la oficina a un número que conozcas antes de enviar dinero. Los estafadores envían datos bancarios falsos por correo.",
  "Never send coins to the seller directly without a neutral party in between.":
    "Nunca envíes monedas directamente al vendedor sin un tercero neutral de por medio.",
  "A car from a dealer": "Un auto de un concesionario",
  "Possible at some dealers, and easy with dollars everywhere":
    "Posible en algunos concesionarios, y fácil con dólares en todos",
  "Dealers who take crypto nearly always use a payment service, which changes it into money at once.":
    "Los concesionarios que aceptan criptomonedas casi siempre usan un servicio de pago que las convierte en dinero al momento.",
  "Ask for the price in normal money, and how many coins that is, with all fees.":
    "Pide el precio en dinero normal, y cuántas monedas son con todas las comisiones.",
  "Compare it with selling the coins yourself and paying by bank transfer.":
    "Compáralo con vender tú las monedas y pagar por transferencia.",
  "Bring your ID. They may ask where the coins come from.":
    "Lleva tu documento de identidad. Pueden preguntar de dónde vienen las monedas.",
  "Get a receipt that says the day, the coin, the number and the worth in money.":
    "Pide un recibo con el día, la moneda, la cantidad y el valor en dinero.",
  "Ask what you get back if you return the car: coins or money.":
    "Pregunta qué te devuelven si regresas el auto: monedas o dinero.",
  "A car or something else from a private person": "Un auto u otra cosa de una persona particular",
  "Be very careful with coins here": "Ten mucho cuidado con las monedas aquí",
  "A payment in crypto can't be undone, so scammers love to ask for it.":
    "Un pago en criptomonedas no se puede deshacer, por eso a los estafadores les encanta pedirlo.",
  "Never pay before you have seen the car and its papers, not even a small part.":
    "Nunca pagues antes de haber visto el auto y sus papeles, ni siquiera una parte pequeña.",
  "Does the seller only want crypto, and can't show you the car? That is a scam.":
    "¿El vendedor solo quiere criptomonedas y no puede enseñarte el auto? Es una estafa.",
  "An escrow service that the seller picks is often fake. Pick one yourself.":
    "Un servicio de depósito en garantía que elige el vendedor suele ser falso. Elige tú uno.",
  "It's safer to sell the coins and pay at the bank, with both of you there.":
    "Es más seguro vender las monedas y pagar en el banco, con los dos presentes.",
  "I want to keep my coins and borrow against them":
    "Quiero conservar mis monedas y pedir un préstamo con ellas de garantía",
  "No sale and no tax, but a real danger": "Sin venta ni impuesto, pero con un peligro real",
  "If the price falls too far, the lender sells your coins. Then you have the tax after all, and the loan for the rest.":
    "Si el precio cae demasiado, el prestamista vende tus monedas. Entonces tienes el impuesto de todos modos, y el préstamo por el resto.",
  "Work out how far the price can fall until that happens.":
    "Calcula cuánto puede caer el precio hasta que eso ocurra.",
  "Only borrow as much as would survive a fall by half.":
    "Pide solo un préstamo que aguante una caída a la mitad.",
  "Ask where your coins are kept, and whether the lender may lend them on.":
    "Pregunta dónde se guardan tus monedas, y si el prestamista puede prestarlas a otros.",
  "Compare the interest with a normal loan.": "Compara el interés con el de un préstamo normal.",
  "Paying with coins counts as selling them in most countries, also if you never see any money.":
    "En la mayoría de los países, pagar con monedas cuenta como venderlas, aunque nunca veas dinero.",
  "Put the tax into a separate account right away. It's often due months later.":
    "Pon el impuesto enseguida en una cuenta aparte. Muchas veces se paga meses después.",
  "In the US, coins you had for more than a year are taxed less. Waiting a few weeks can save a lot.":
    "En EE. UU., las monedas que tuviste más de un año pagan menos impuestos. Esperar unas semanas puede ahorrar mucho.",
  "Sell those coins first that went up the least, if your country lets you choose.":
    "Vende primero las monedas que menos subieron, si tu país te deja elegir.",
  "For a large amount, one hour with a tax advisor costs less than a mistake.":
    "Para una cantidad grande, una hora con un asesor fiscal cuesta menos que un error.",
  "Can I trust this exchange?": "¿Puedo confiar en esta plataforma?",
  "What to check before you open an account or send money.":
    "Qué revisar antes de abrir una cuenta o enviar dinero.",
  "Don't send any money there": "No envíes dinero allí",
  "One of these is enough. Real exchanges don't work like this.":
    "Basta con una de estas señales. Las plataformas reales no funcionan así.",
  "That looks good": "Eso se ve bien",
  "You checked what can be checked. Still, only keep there what you want to trade soon.":
    "Revisaste lo que se puede revisar. Aun así, deja allí solo lo que quieras negociar pronto.",
  "Not yet": "Todavía no",
  "Check what is missing below before you send more than a small amount.":
    "Revisa lo que falta abajo antes de enviar más que una cantidad pequeña.",
  "Tick what you know for sure": "Marca lo que sabes con seguridad",
  "What is left shows you what to check.": "Lo que queda te muestra qué revisar.",
  "What to check before you open an account or send money":
    "Qué revisar antes de abrir una cuenta o enviar dinero",
  "Is one of these true?": "¿Es verdad alguna de estas cosas?",
  "What did you already check?": "¿Qué has revisado ya?",
  "Official registers": "Registros oficiales",
  "Someone in my family is being scammed": "Están estafando a alguien de mi familia",
  "How to talk to them, and how to stop the next payment.":
    "Cómo hablar con esa persona, y cómo frenar el próximo pago.",
  "How to talk to them, and how to stop the next payment":
    "Cómo hablar con esa persona, y cómo frenar el próximo pago",
  "What is going on?": "¿Qué está pasando?",
  "What helps": "Lo que ayuda",
  "What makes them shut down": "Lo que hace que se cierre",
  "Trading with borrowed money": "Operar con dinero prestado",
  "How small a move of the price takes everything you put in.":
    "Qué movimiento tan pequeño del precio se lleva todo lo que pusiste.",
  "The exchange would close this trade at once":
    "La plataforma cerraría esta operación de inmediato",
  "If the price falls by {0}, your {1} are gone": "Si el precio cae un {0}, tus {1} desaparecen",
  "If the price rises by {0}, your {1} are gone": "Si el precio sube un {0}, tus {1} desaparecen",
  "The exchange then closes the trade, even if the price comes back a minute later.":
    "La plataforma cierra entonces la operación, aunque el precio se recupere un minuto después.",
  "What you really trade with": "Con cuánto operas en realidad",
  "Won or lost with each 1% the price moves": "Ganas o pierdes con cada 1% que se mueve el precio",
  "How far the price may move against you": "Cuánto puede moverse el precio en tu contra",
  "{0} times your money": "{0} veces tu dinero",
  "An estimate without fees. Your exchange shows the exact price before you confirm.":
    "Una estimación sin comisiones. Tu plataforma muestra el precio exacto antes de confirmar.",
  "Also called leverage, margin or perpetual futures":
    "También se llama apalancamiento, margen o futuros perpetuos",
  "Which kind of order should I use?": "¿Qué tipo de orden debo usar?",
  "Your own money in the trade, in {0}": "Tu propio dinero en la operación, en {0}",
  "How many times your money you trade with, such as 10 for 10x":
    "Con cuántas veces tu dinero operas, como 10 para 10x",
  "What the exchange wants left, in % (maintenance margin)":
    "Lo que la plataforma quiere que quede, en % (margen de mantenimiento)",
  "Which way do you bet?": "¿En qué dirección apuestas?",
  "What most people find out too late": "Lo que la mayoría descubre demasiado tarde",
  "Safer ways": "Formas más seguras",
  "Buying right away, at a set price, or selling by itself if the price falls.":
    "Comprar de inmediato, a un precio fijado, o vender solo si el precio cae.",
  "Right away, at a price you set, or by itself if the price falls":
    "De inmediato, al precio que pongas, o automáticamente si el precio cae",
  "Mistakes that cost the most": "Los errores que más cuestan",
  "You place orders at your exchange. Folioheron never buys or sells anything for you.":
    "Las órdenes se ponen en tu plataforma. Folioheron nunca compra ni vende nada por ti.",
  "Buy a house or car with crypto": "Comprar una casa o un auto con criptomonedas",
  "What the bank or seller wants to see, and what it means for taxes.":
    "Qué quiere ver el banco o el vendedor, y qué significa para los impuestos.",
  "What the bank or seller wants to see, and what it means for taxes":
    "Qué quiere ver el banco o el vendedor, y qué significa para los impuestos",
  "What do you want to buy, and how?": "¿Qué quieres comprar, y cómo?",
  "How much do I have to sell?": "¿Cuánto tengo que vender?",
  "What you have to pay, in {0}": "Lo que tienes que pagar, en {0}",
  "Your tax on the gain, in %": "Tu impuesto sobre la ganancia, en %",
  "What you have to sell": "Lo que tienes que vender",
  "Sell coins for {0}": "Vende monedas por {0}",
  "No tax is due with these numbers.": "Con estos números no hay que pagar impuesto.",
  "Keep {0} of it for taxes, and pay with the rest.":
    "Guarda {0} de eso para impuestos, y paga con el resto.",
  "An estimate without the fees of your exchange. Are your coins down? Enter 0.":
    "Una estimación sin las comisiones de tu plataforma. ¿Tus monedas han bajado? Escribe 0.",
  "Gone at once": "Se pierde de inmediato",
  Tools: "Herramientas",
  "How am I doing?": "¿Cómo me va?",
  "A checkup, your gains, and how you compare": "Un chequeo, tus ganancias y cómo te comparas",
  "Plan ahead": "Planificar",
  "What to buy, when to sell, and what a crash would do":
    "Qué comprar, cuándo vender y qué haría una caída",
  "Taxes and records": "Impuestos y registros",
  "Purchases, sales, fees and your tax report": "Compras, ventas, comisiones y tu informe fiscal",
  "Keep it in order": "Mantenerlo en orden",
  "Missing records, where coins are kept, notes and family":
    "Registros que faltan, dónde están las monedas, notas y familia",
  "Do more with your portfolio": "Haz más con tu portafolio",
  "Portfolio: everything you have": "Portafolio: todo lo que tienes",
  "The big number is what all your coins are worth together. Below it is each coin with its price and its value.":
    "El número grande es lo que valen todas tus monedas juntas. Debajo está cada moneda con su precio y su valor.",
  "Tools: for when you need them": "Herramientas: para cuando las necesites",
  "Calculators, checks and help, sorted by what they are for. You don't need them every day.":
    "Calculadoras, comprobaciones y ayuda, ordenadas por su uso. No las necesitas todos los días.",
  "Every coin and wallet in one place, what you made or lost, and alerts that matter. Folioheron keeps watch and never touches your coins.":
    "Todas tus monedas y billeteras en un solo lugar, lo que ganaste o perdiste y alertas que importan. Folioheron vigila y nunca toca tus monedas.",
  "Start my portfolio": "Empezar mi portafolio",
  "Free. With your email address or your wallet.":
    "Gratis. Con tu correo electrónico o tu billetera.",
  "Check before you send or sign": "Comprueba antes de enviar o firmar",
  "Something went wrong?": "¿Algo salió mal?",
  "We help you see your crypto clearly, so you can decide with confidence.":
    "Te ayudamos a ver tus criptomonedas con claridad, para que decidas con confianza.",
  Clear: "Claro",
  Honest: "Honesto",
  Safe: "Seguro",
  "Plain words and simple pages that anyone can understand.":
    "Palabras claras y páginas sencillas que cualquiera puede entender.",
  "We show losses as plainly as gains, and never tell you what to buy.":
    "Mostramos las pérdidas con la misma claridad que las ganancias, y nunca te decimos qué comprar.",
  "We can look, but never move your coins. We don't ask for your name or phone number.":
    "Podemos mirar, pero nunca mover tus monedas. No te pedimos tu nombre ni tu teléfono.",
  About: "Acerca de",
  "About Folioheron": "Acerca de Folioheron",
  "Why Folioheron exists": "Por qué existe Folioheron",
  "Crypto ends up in many places: a wallet here, an exchange there. That makes it hard to see what you have, what it cost and how it's doing. Folioheron puts it all on one page and explains it in plain words.":
    "Las criptomonedas acaban en muchos sitios: una billetera aquí, una plataforma allá. Así es difícil ver qué tienes, cuánto te costó y cómo va. Folioheron lo reúne todo en una página y lo explica con palabras claras.",
  "Where the name comes from": "De dónde viene el nombre",
  "Folio is short for portfolio. A heron is a bird that stands still and watches before it moves. That's the idea: take a calm look first, then decide.":
    "Folio viene de «portfolio», portafolio en inglés. «Heron» es la garza, un ave que se queda quieta y observa antes de moverse. Esa es la idea: primero mirar con calma y después decidir.",
  "What Folioheron doesn't do": "Lo que Folioheron no hace",
  "It doesn't sell coins or keep them for you.": "No vende monedas ni las guarda por ti.",
  "It can't send, swap or spend anything in your wallet.":
    "No puede enviar, cambiar ni gastar nada de tu billetera.",
  "It doesn't give financial advice. What to buy or sell is up to you.":
    "No da consejos financieros. Qué comprar o vender lo decides tú.",
  "The mix you want, your selling plan, and what a crash would do":
    "La mezcla que quieres, tu plan de venta y qué haría una caída fuerte",
  "Chainlink fell 3.1% in a day": "Chainlink bajó un 3.1% en un día",
  "Ethereum arrived in your wallet": "Llegó Ethereum a tu billetera",
  "This demo is yours for {0} more days. Add your email address to keep what you made.":
    "Esta demostración es tuya durante {0} días más. Añade tu correo electrónico para conservar lo que hiciste.",
  "This demo ends within a day. Add your email address now to keep what you made.":
    "Esta demostración termina en menos de un día. Añade ahora tu correo electrónico para conservar lo que hiciste.",
  "Keep my portfolio": "Conservar mi portafolio",
  "Keep your portfolio": "Conserva tu portafolio",
  "Add your email address and this demo becomes your own account, free. What you added stays. The pretend coins go, so you see only what is yours.":
    "Añade tu correo electrónico y esta demostración se convierte en tu propia cuenta, gratis. Lo que añadiste se queda. Las monedas de mentira se van, para que veas solo lo tuyo.",
  "Done. This is your own account now, with everything you added. The pretend coins are gone.":
    "Listo. Ahora esta es tu propia cuenta, con todo lo que añadiste. Las monedas de mentira ya no están.",
  "From then on, you sign in with your email address. No password to remember.":
    "A partir de entonces, entras con tu correo electrónico. Sin contraseña que recordar.",
  "Leave the demo?": "¿Salir de la demostración?",
  "If you leave now, you can't come back to this demo, and what you added in it is lost.":
    "Si sales ahora, no podrás volver a esta demostración y se perderá lo que añadiste.",
  "Add your email address to keep it. That's free.":
    "Añade tu correo electrónico para conservarlo. Es gratis.",
  "Leave anyway": "Salir de todos modos",
  "Everything is open for a week. To keep what you made, add your email address before then.":
    "Todo está abierto durante una semana. Para conservar lo que hagas, añade tu correo electrónico antes de que termine.",
  "Free. Look around for a week without signing up, or start with your email address or wallet.":
    "Gratis. Pruébalo una semana sin registrarte, o empieza con tu correo electrónico o tu billetera.",
  "The demo uses a pretend wallet, and everything in it is deleted after a week. If you add your email address before then, it becomes your own account and the pretend coins go. Feedback you send is kept without your name.":
    "La demostración usa una billetera de mentira, y todo lo que hay en ella se borra al cabo de una semana. Si añades tu correo electrónico antes, se convierte en tu propia cuenta y las monedas de mentira se van. Los comentarios que envías se guardan sin tu nombre.",
  "Add your email address to keep this demo first.":
    "Primero añade tu correo electrónico para conservar esta demostración.",
  "This demo can't be kept. Open a new one first.":
    "Esta demostración no se puede conservar. Abre una nueva primero.",
  "Show my portfolio": "Ver mi portafolio",
};
