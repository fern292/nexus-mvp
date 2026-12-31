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
  "how-crypto-taxes-work": {
    title: "¿Cómo funcionan los impuestos de las criptomonedas?",
    short:
      "En la mayoría de los países pagas impuestos cuando vendes una moneda por más de lo que te costó. Solo tenerla normalmente no paga.",
    parts: [
      [
        "Qué suele contar",
        "Vender una moneda por dinero. En muchos países también cuenta cambiar una moneda por otra o pagar con ella, aunque no haya llegado dinero a tu banco.",
        "Mover monedas entre dos billeteras tuyas normalmente no cuenta. La comisión de red que pagas por ello sí puede contar.",
      ],
      [
        "Cómo se calcula una ganancia",
        "Es lo que recibiste menos lo que te costaron esas monedas, comisiones incluidas. Si compraste por $400 y vendiste por $1,000, tu ganancia es de $600. Si vendiste por menos de lo que pagaste, es una pérdida, y en muchos países reduce el impuesto sobre tus ganancias.",
      ],
      [
        "Cuando compraste más de una vez",
        "Entonces hace falta una regla que diga qué monedas vendiste. En Estados Unidos suelen ser las que compraste primero, y las que guardaste más de un año normalmente pagan menos. Otros lugares, como el Reino Unido, usan un costo promedio.",
      ],
      [
        "Monedas que recibiste gratis",
        "Las recompensas por staking, y algunos regalos de monedas nuevas, suelen contar como ingreso el día en que las recibes, por lo que valen ese día.",
      ],
      [
        "Lleva un registro desde el principio",
        "Anota el día, la cantidad y el precio de todo lo que compras y vendes. Folioheron puede guardar esa lista, calcular tus ganancias por año y darte un archivo para quien te haga los impuestos.",
        "Las reglas son distintas en cada país y cambian a menudo. Pregunta a tu oficina de impuestos o a un asesor qué vale en tu caso.",
      ],
    ],
  },
  "what-is-staking": {
    title: "¿Qué es el staking?",
    short:
      "Hacer staking es bloquear monedas para ayudar a que funcione su red. A cambio recibes monedas nuevas, algo parecido a un interés, pero no está libre de riesgo.",
    parts: [
      [
        "Cómo funciona",
        "Redes como Ethereum y Solana necesitan personas que revisen cada transacción. Quien quiere hacerlo pone monedas como garantía. Los que lo hacen bien ganan monedas nuevas, y los que hacen trampa pueden perder parte de las suyas.",
        "No tienes que manejar una computadora tú. Puedes dejar que otra persona haga la revisión con el respaldo de tus monedas, y ella se queda con una pequeña parte de lo que ganas.",
      ],
      [
        "Cuánto da",
        "Un pequeño porcentaje al año en la mayoría de las redes grandes. La tasa cambia todo el tiempo, y te pagan en la misma moneda. Si su precio cae un tercio, tener algunas monedas más no lo compensa.",
      ],
      [
        "Qué puede salir mal",
        "Muchas veces no puedes recuperar tus monedas enseguida. Puede tardar días, o incluso semanas, y el precio puede caer mientras esperas.",
        "Si haces staking por medio de una empresa o una app, también confías en que no quiebre ni sufra un hackeo.",
      ],
      [
        "Una promesa de la que desconfiar",
        "Nadie puede garantizar una ganancia alta. Un sitio que ofrece un 1% al día por hacer staking es casi seguro una estafa.",
      ],
      [
        "Cómo verlo en Folioheron",
        "Folioheron cuenta el SOL en staking de una billetera que sigues, y puede anotar lo que gana cada mes. Las recompensas pueden pagar impuestos, así que conviene tener ese registro.",
      ],
    ],
  },
  "how-to-read-a-price-chart": {
    title: "Cómo leer un gráfico de precios",
    short:
      "Un gráfico de precios muestra cuánto costó una moneda con el tiempo: el pasado a la izquierda, el presente a la derecha. Cuanto más alta la línea, más alto el precio.",
    parts: [
      [
        "Empieza por el tiempo",
        "Primero mira cuánto tiempo abarca el gráfico. La misma moneda puede bajar hoy, subir este mes y bajar este año. Cambia entre un día, un mes y un año antes de decidir qué estás viendo.",
      ],
      [
        "Mira los números del costado",
        "Un gráfico suele estirarse para llenar el espacio. Una línea que sale disparada de abajo arriba puede ser una subida del 1% o del 100%. Solo los números te lo dicen.",
      ],
      [
        "Los porcentajes engañan",
        "Después de una caída del 50%, una moneda tiene que subir un 100% para volver a donde estaba. $100 se convierten en $50, y $50 tienen que duplicarse.",
      ],
      [
        "Lo que no puede decirte",
        "Un gráfico muestra lo que pasó, no lo que viene. La gente ve patrones en líneas dibujadas por el azar, y nadie puede decir con seguridad a partir de un gráfico adónde va el precio.",
      ],
      [
        "Mejor que mirarlo todo el día",
        "Pon una alerta en Folioheron para el precio que te importa. Así te enteras cuando llegue, y puedes dejar el gráfico en paz.",
      ],
    ],
  },
  "what-happens-to-my-coins-if-i-die": {
    title: "¿Qué pasa con mis monedas si muero?",
    short:
      "Tus monedas son de tus herederos, pero nadie puede llegar a ellas sin la clave. Anota ahora qué tienes y cómo llegar a ello.",
    parts: [
      [
        "Por qué las criptomonedas son distintas",
        "Cuando alguien muere, su familia puede ir al banco con los papeles correctos. Con una billetera propia no hay banco al que ir. Quien no tiene la frase de recuperación no puede mover las monedas, diga lo que diga un testamento o un juez.",
        "Así que hay que ocuparse de dos cosas: que tu familia sepa de tus monedas y que pueda llegar a ellas.",
      ],
      [
        "Monedas en una plataforma",
        "Una plataforma guarda las monedas por ti, así que tu familia puede pedirlas. La mayoría quiere ver un certificado de defunción y documentos que digan quién hereda. Puede tardar semanas o meses, pero funciona, siempre que tu familia sepa qué plataforma es.",
        "Algunas plataformas te dejan nombrar a quien debe recibir tu cuenta. Mira en los ajustes o pregunta a su servicio de ayuda.",
      ],
      [
        "Monedas en tu propia billetera",
        "Tu familia necesita la frase de recuperación, o el dispositivo con su PIN. Escribe la frase en papel o haz que la graben en metal, y guárdala en un lugar seguro, como una caja fuerte en casa o en un banco.",
        "No escribas la frase en tu testamento. En muchos lugares otras personas pueden leer un testamento después de una muerte. Escribe solo dónde está.",
      ],
      [
        "Qué anotar",
        "Haz una lista de cada plataforma y billetera, qué hay en ella y dónde se guarda la frase o el dispositivo. Nunca pongas la frase misma en esa lista. Agrega a alguien de confianza que sepa de criptomonedas y pueda ayudar.",
        "Folioheron te prepara una hoja así para imprimir, con las monedas que tienes y espacio para lo demás.",
      ],
      [
        "Hazlo oficial",
        "Un testamento dice quién debe recibir qué, y un abogado o notario puede decirte qué es válido donde vives. Cuéntale que tienes criptomonedas. Puede que tus herederos tengan que pagar impuestos por ellas.",
        "Revisa tus notas una vez al año. Una lista con una billetera vieja no le sirve a nadie.",
      ],
      [
        "Para quienes se quedan",
        "No hay prisa: las monedas no desaparecen. Cuidado con quien ofrece recuperarlas a cambio de dinero, porque es una estafa muy conocida. Nunca le digas a nadie la frase de recuperación, y pasa primero las monedas a una billetera tuya.",
      ],
    ],
  },
};
