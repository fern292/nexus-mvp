import type { GuideTexts } from "@/lib/guides";

export const es: GuideTexts = {
  "what-is-bitcoin": {
    title: "¿Qué es Bitcoin?",
    short:
      "Bitcoin es dinero digital que no maneja ningún banco ni gobierno. Cualquiera puede enviárselo a cualquiera, en cualquier lugar, por internet.",
    parts: [
      [
        "Cómo funciona",
        "Miles de computadoras en todo el mundo guardan la misma lista de quién envió cuánto a qué dirección. Cada diez minutos, más o menos, se agrega una página nueva a esa lista. Como todos tienen una copia, nadie puede cambiarla a escondidas.",
        "Bitcoin empezó en 2009. Su inventor usó el nombre Satoshi Nakamoto, y nadie sabe con seguridad quién es.",
      ],
      [
        "Por qué tiene un precio",
        "Nunca habrá más de 21 millones de bitcoins. El precio es simplemente lo que acuerdan compradores y vendedores en ese momento, así que puede subir o bajar mucho, a veces en un solo día.",
      ],
      [
        "¿Hay que comprar uno entero?",
        "No. Un bitcoin se puede dividir en 100 millones de partes, llamadas satoshis. Puedes tener el valor de unos pocos dólares.",
      ],
      [
        "Bueno saberlo",
        "Un pago no se puede deshacer una vez confirmado. Revisa la dirección antes de enviar, y pon solo dinero que puedas permitirte perder.",
      ],
    ],
  },
  "what-is-a-stablecoin": {
    title: "¿Qué es una stablecoin?",
    short:
      "Una stablecoin, o moneda estable, es una criptomoneda hecha para valer siempre lo mismo, normalmente un dólar. Las más grandes son USDT y USDC.",
    parts: [
      [
        "Para qué se usan",
        "La mayoría de las monedas sube y baja todo el día. Una stablecoin permite tener dólares en una billetera de cripto, enviarlos a otro país en minutos o esperar entre la compra y la venta de otras monedas.",
      ],
      [
        "Cómo se mantienen en un dólar",
        "La empresa que está detrás de la mayoría dice que guarda un dólar, o algo igual de seguro, por cada moneda. Los grandes clientes pueden entregar una moneda y recibir un dólar, y eso mantiene el precio en su lugar.",
        "Otras usan monedas distintas como garantía, o solo un conjunto de reglas. Las que dependen solo de reglas son las más riesgosas.",
      ],
      [
        "¿Pueden perder su valor?",
        "Sí. En mayo de 2022 una moneda llamada TerraUSD cayó de un dólar a unos diez centavos en una semana. En marzo de 2023 USDC bajó de los 90 centavos por poco tiempo, porque parte de su dinero estaba en un banco que quebró. Se recuperó en unos días.",
        "Una stablecoin no es una cuenta bancaria. Normalmente no paga intereses por sí sola, y ningún gobierno promete devolverte tu dinero.",
      ],
      [
        "Cómo vigilar una",
        "Pon una alerta en Folioheron para cuando su precio baje de $0.99. Si ocurre, recibes un mensaje.",
      ],
    ],
  },
  "what-is-a-crypto-wallet": {
    title: "¿Qué es una billetera de cripto?",
    short:
      "Una billetera de cripto es una app o un pequeño dispositivo que guarda la llave de tus monedas. Las monedas en sí están en la red, no dentro de la billetera.",
    parts: [
      [
        "Dirección y llave",
        "Una billetera tiene una dirección, que es como un número de cuenta. Puedes dársela a quien quiera enviarte monedas.",
        "También tiene una llave secreta, normalmente escrita en 12 o 24 palabras. Esas palabras se llaman frase de recuperación. Quien las tenga puede llevarse todo, así que nunca las compartas.",
      ],
      [
        "Qué tipos hay",
        "Una app como MetaMask es gratis y rápida para empezar. Una billetera física es un pequeño dispositivo que mantiene la llave fuera de internet, lo que es más seguro para cantidades mayores.",
        "Las monedas que dejas en un exchange como Coinbase o Binance son otra cosa: el exchange tiene la llave, y tú confías en que te dé tus monedas cuando las pidas.",
      ],
      [
        "Si pierdes el teléfono",
        "Con la frase de recuperación puedes abrir la misma billetera en otro dispositivo. Sin ella nadie puede ayudarte, ni siquiera quien hizo la billetera. Escribe las palabras en papel y guárdalas en un lugar seguro.",
      ],
      [
        "Qué pueden ver los demás",
        "Cualquiera que conozca tu dirección puede ver lo que hay en ella. Por eso Folioheron puede mostrar tus monedas sin poder moverlas nunca.",
      ],
    ],
  },
  "what-is-market-cap": {
    title: "¿Qué es la capitalización de mercado?",
    short:
      "La capitalización de mercado es lo que valen juntas todas las monedas de un mismo tipo: el precio de una, por la cantidad que existe.",
    parts: [
      [
        "Un ejemplo",
        "Si una moneda cuesta $2 y hay 10 millones, su capitalización es de $20 millones.",
      ],
      [
        "Por qué el precio solo dice poco",
        "Una moneda de una décima de centavo no es barata cuando hay cientos de miles de millones. Para que llegue a un dólar, todas juntas tendrían que valer cientos de miles de millones de dólares. La capitalización lo muestra de un vistazo.",
      ],
      [
        "Grandes y pequeñas",
        "Las monedas con una capitalización grande suelen moverse con menos brusquedad. Una pequeña puede duplicarse en un día, y perder casi todo igual de rápido.",
      ],
      [
        "Lo que no te dice",
        "No es el dinero que se puso, y no todos podrían vender a ese precio. Mira también el volumen, que es cuánto se negoció en un día. Con poco volumen puede ser difícil vender.",
      ],
    ],
  },
  "what-are-network-fees": {
    title: "¿Qué son las comisiones de red?",
    short:
      "Una comisión de red es lo que pagas a las computadoras que mantienen una red por procesar tu transacción. Muchas veces se le llama gas.",
    parts: [
      [
        "Quién la recibe",
        "No es tu billetera, ni Folioheron. Va a quienes mantienen la red en marcha, y en algunas redes una parte se destruye.",
      ],
      [
        "Por qué cambia",
        "Solo hay espacio para cierto número de transacciones a la vez. Cuando muchas personas quieren enviar algo, ofrecen más para ir primero, y las comisiones suben. En la mayoría de las redes la comisión no depende de cuánto envías.",
      ],
      [
        "Cómo pagar menos",
        "Espera un momento más tranquilo, como el fin de semana. O usa una red más barata, como Base, Arbitrum o Solana, donde una transacción suele costar unos centavos o menos.",
        "Comprueba siempre que la persona o el exchange al que envías acepte esa misma red. Las monedas enviadas por la red equivocada se pueden perder.",
      ],
      [
        "Ten un poco de la moneda correcta",
        "Cada red quiere su comisión en su propia moneda: ETH en Ethereum y Base, SOL en Solana. Si no tienes nada de ella, tampoco puedes enviar tus otras monedas.",
      ],
    ],
  },
  "how-to-spot-a-crypto-scam": {
    title: "Cómo reconocer una estafa con cripto",
    short:
      "La mayoría de las estafas con cripto usa los mismos trucos. Si alguien te apura, te promete una ganancia segura o te pide tu frase de recuperación, detente.",
    parts: [
      [
        "Nadie de verdad te pide esto",
        "Tu frase de recuperación o tu llave secreta. Ninguna empresa, billetera ni ayudante la necesita, y Folioheron nunca te la pedirá.",
      ],
      [
        "Trucos comunes",
        "Alguien famoso parece prometer que te devolverá el doble de lo que envíes. El video o la cuenta es falso.",
        "Una nueva amistad o un amor por internet te enseña cómo gana con cripto, en un sitio que no conoces. Las ganancias en la pantalla no son reales, y no puedes sacar tu dinero.",
        "En tu billetera aparecen monedas que nunca compraste, con la dirección de un sitio para cobrar un premio. No las toques.",
        "Alguien te llama y dice que tu cuenta está en peligro y que debes mover tus monedas a una billetera segura. Cuelga.",
      ],
      [
        "Antes de comprar una moneda desconocida",
        "Búscala por la dirección de su contrato y no por su nombre, porque cualquiera puede copiar un nombre. En la página de una moneda, Folioheron avisa si encuentra señales de alerta, como una moneda que se puede comprar pero no vender.",
      ],
      [
        "Si te pasó a ti",
        "Mueve lo que quede a una billetera nueva con una frase de recuperación nueva. Denúncialo a la policía y a tu exchange. No le pagues a nadie que diga que puede recuperar tus monedas: suele ser la siguiente estafa.",
      ],
    ],
  },
};
