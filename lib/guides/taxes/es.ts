import { inParts } from "@/lib/guides/taxes/parts";

const guide = inParts([
  "Por qué se paga",
  "Cuánto se paga",
  "Cómo se calcula una ganancia",
  "Si perdiste dinero",
  "Recompensas y staking",
  "Cómo declararlo",
]);

export const es = {
  "crypto-taxes-in-the-united-states": guide(
    "¿Cómo se pagan impuestos por criptomonedas en Estados Unidos?",
    "Pagas cuando vendes, cambias o gastas monedas que subieron. Si las tuviste más de un año, normalmente pagas menos.",
    "Vender monedas por dólares, cambiar una moneda por otra y pagar con monedas cuentan como una venta. Comprar con dólares, guardarlas y moverlas entre tus propias billeteras no cuentan.",
    "Las monedas que tuviste más de un año pagan un 0%, un 15% o un 20%, según tus ingresos. Las que tuviste un año o menos pagan como tu sueldo. Quien tiene ingresos altos paga un 3.8% más, y muchos estados también cobran por las ganancias.",
    "Es lo que recibiste menos lo que te costaron esas monedas, comisiones incluidas. Desde 2025 se calcula por separado para cada billetera o plataforma. Las monedas que compraste primero cuentan como vendidas primero, salvo que hayas elegido otras antes de vender.",
    "Las pérdidas se restan primero de tus ganancias y luego, hasta $3,000 al año, de tus otros ingresos. Lo que sobra cuenta en años posteriores. A finales de 2026 todavía se podía vender con pérdida y volver a comprar la moneda enseguida, pero el Congreso preparaba una ley contra eso.",
    "Cuentan como ingreso el día en que las recibes, por lo que valen ese día. Eso es también lo que te costaron cuando las vendas más adelante.",
    "Cada venta va en el formulario 8949 y los totales en el Schedule D, normalmente a más tardar el 15 de abril. El formulario 1040 también pregunta a todos si tuvieron algo que ver con activos digitales. Las plataformas ahora envían el formulario 1099-DA, así que compara tus números con él."
  ),
  "crypto-taxes-in-the-united-kingdom": guide(
    "¿Cómo se pagan impuestos por criptomonedas en el Reino Unido?",
    "Pagas cuando vendes, cambias, gastas o regalas monedas que subieron. Las primeras £3,000 de ganancias del año están libres.",
    "Vender monedas por libras, cambiar una moneda por otra, pagar con monedas y regalarlas a alguien que no sea tu cónyuge o pareja de hecho registrada. Comprar, guardar y mover monedas entre tus propias billeteras no cuentan.",
    "En el año fiscal 2026/27, las primeras £3,000 de todas tus ganancias juntas están libres de impuestos. Por encima pagas un 18%, o un 24% por la parte que supera el tramo básico del impuesto sobre la renta.",
    "Las monedas que vendes se emparejan con las que compraste el mismo día, luego con las que compraste en los 30 días siguientes, y luego con todas las demás a su costo promedio.",
    "Las pérdidas se restan de tus ganancias del mismo año, y lo que sobra, de las de años posteriores. Tienes que comunicar la pérdida a HMRC, y tienes hasta cuatro años después del final del año fiscal para hacerlo.",
    "Normalmente cuentan como ingreso el día en que las recibes, por lo que valen en libras. Cuando las vendas, solo lo que hayan ganado desde entonces paga como ganancia.",
    "El año fiscal termina el 5 de abril. Se declara por internet a más tardar el 31 de enero siguiente, con una declaración Self Assessment. Hace falta cuando debes impuestos. Si ya presentas una, también hace falta cuando vendiste por más de £50,000 en total."
  ),
  "crypto-taxes-in-canada": guide(
    "¿Cómo se pagan impuestos por criptomonedas en Canadá?",
    "Pagas cuando vendes, cambias, gastas o regalas monedas que subieron. La mitad de la ganancia se suma a tus ingresos.",
    "Vender monedas por dólares, cambiar una moneda por otra, pagar con monedas y regalarlas. Comprar, guardar y mover monedas entre tus propias billeteras no cuentan.",
    "La mitad de tu ganancia se suma a tus ingresos y paga lo mismo que ellos. Si operas tanto que la oficina de impuestos lo ve como un negocio, cuenta toda.",
    "Cada moneda cuenta con el costo promedio de todas las que tenías, estuvieran donde estuvieran. Comprar más cambia ese promedio, y vender no.",
    "La mitad de una pérdida se resta de tus ganancias, pero no de tu sueldo. Puedes usarla en los tres años anteriores o en cualquier año posterior. Una pérdida no cuenta enseguida si compras la misma moneda en los 30 días antes o después de la venta y todavía la tienes.",
    "Normalmente cuentan como ingreso el día en que las recibes, por lo que valen ese día. Eso es también lo que te costaron cuando las vendas más adelante.",
    "Las ganancias van en el Schedule 3 de tu declaración, normalmente a más tardar el 30 de abril. Si tienes bienes en el extranjero que costaron más de $100,000 en total, puede que también necesites el formulario T1135. Las monedas en una plataforma extranjera pueden contar para eso."
  ),
  "crypto-taxes-in-germany": guide(
    "¿Cómo se pagan impuestos por criptomonedas en Alemania?",
    "Las monedas que tuviste más de un año están libres de impuestos. Si vendes antes, pagas como por tu sueldo a partir de 1.000 € de ganancia al año.",
    "Vender monedas por euros, cambiar una moneda por otra y pagar con monedas, pero solo dentro del año después de comprarlas. Después, vender está libre de impuestos, por grande que sea la ganancia.",
    "Las ganancias de monedas que tuviste un año o menos pagan según tu propio impuesto sobre la renta. Si todas tus ventas privadas de un año dejaron menos de 1.000 €, no debes nada. A partir de 1.000 €, pagas por todo.",
    "Las monedas que compraste primero cuentan como vendidas primero, en cada billetera o plataforma por separado. También se permite el costo promedio, si lo mantienes para esa billetera.",
    "Una pérdida en monedas que tuviste un año o menos solo se resta de ganancias de otras ventas privadas, de este año o de otro. Después de más de un año, una pérdida no cuenta.",
    "Cuentan como ingreso por lo que valen el día en que las recibes. Si todo junto suma menos de 256 € en un año, está libre de impuestos. Esas monedas tienen luego su propio año antes de que puedas venderlas sin pagar.",
    "Las ganancias y recompensas van en el formulario llamado Anlage SO, normalmente a más tardar el 31 de julio del año siguiente. El Ministerio de Finanzas propuso cobrar por las monedas compradas a partir de 2027 sin importar cuánto tiempo las tengas. A finales de diciembre de 2026 eso no era ley, así que compruébalo antes de confiar en el plazo de un año."
  ),
  "crypto-taxes-in-australia": guide(
    "¿Cómo se pagan impuestos por criptomonedas en Australia?",
    "Pagas cuando vendes, cambias, gastas o regalas monedas que subieron. Después de 12 meses, normalmente solo cuenta la mitad de la ganancia.",
    "Vender monedas por dólares, cambiar una moneda por otra, pagar con monedas y regalarlas. Comprar, guardar y mover monedas entre tus propias billeteras no cuentan.",
    "Tu ganancia se suma a tus ingresos y paga lo mismo que ellos. En las monedas que tuviste al menos 12 meses, solo cuenta la mitad. Desde el 1 de julio de 2027, ese descuento da paso a uno que sigue la inflación, con un impuesto de al menos un 30% sobre esas ganancias.",
    "Es lo que recibiste menos lo que te costaron esas monedas, comisiones incluidas. Si tus registros muestran qué monedas vendiste, puedes elegirlas. Si no, lo habitual es contar las que compraste primero.",
    "Las pérdidas se restan de tus ganancias antes de tomar la mitad, y lo que sobra cuenta en cualquier año posterior. No se restan de tu sueldo. La oficina de impuestos puede rechazar una pérdida si pronto vuelves a comprar la misma moneda solo por los impuestos.",
    "Cuentan como ingreso el día en que las recibes, por lo que valen ese día. Eso es también lo que te costaron cuando las vendas más adelante.",
    "El año fiscal termina el 30 de junio, y la declaración normalmente se presenta a más tardar el 31 de octubre. La oficina de impuestos recibe datos de las plataformas, así que muchas veces ya sabe de tus ventas."
  ),
  "crypto-taxes-in-spain": guide(
    "¿Cómo se pagan impuestos por criptomonedas en España?",
    "Pagas entre un 19% y un 30% cuando vendes, cambias o gastas monedas que subieron. No importa cuánto tiempo las tuviste.",
    "Vender monedas por euros, cambiar una moneda por otra y pagar con monedas. Comprar, guardar y mover monedas entre tus propias billeteras no cuentan.",
    "Lo que ganas en un año va a la base del ahorro. Paga un 19% hasta 6.000 €, un 21% hasta 50.000 €, un 23% hasta 200.000 € y hasta un 30% por encima.",
    "Las monedas que compraste primero cuentan como vendidas primero. Para eso, todas tus billeteras y plataformas cuentan juntas.",
    "Las pérdidas se restan primero de las ganancias del mismo año y luego de hasta una cuarta parte de tus intereses, dividendos y staking. Lo que sobra cuenta en los cuatro años siguientes. Si pronto vuelves a comprar la misma moneda, puede que la pérdida tenga que esperar.",
    "El staking cuenta como renta del ahorro en el año en que llega. Las monedas que recibiste gratis de otra forma normalmente pagan junto con tu sueldo.",
    "Las ganancias van en la declaración de la renta, el modelo 100, de abril a junio. Si tus monedas en plataformas extranjeras valían más de 50.000 € al final del año, puede que tengas que declararlas en el modelo 721 a más tardar el 31 de marzo."
  ),
  "crypto-taxes-in-france": guide(
    "¿Cómo se pagan impuestos por criptomonedas en Francia?",
    "Pagas cuando conviertes monedas en dinero o pagas con ellas. Cambiar una moneda por otra no paga impuestos.",
    "Vender monedas por euros u otro dinero, y pagar con monedas. Cambiar una moneda por otra no paga impuestos, tampoco cuando la otra es una moneda de dólar como USDC.",
    "Las ganancias pagan un 31,4% desde 2026, o como tus otros ingresos si así lo eliges. Cuando todas tus ventas de un año suman 305 € o menos, no debes nada.",
    "Francia ve todas tus monedas como una sola. Digamos que tus monedas te costaron 4.000 € en total y valen 10.000 €. Si vendes 1.000 €, es una décima parte, así que te costó 400 € y tu ganancia es de 600 €. Lo que te costaron esas monedas en concreto no importa.",
    "Una pérdida solo se resta de ganancias en monedas del mismo año. Lo que sobra se pierde.",
    "Las recompensas normalmente cuentan como ingreso cuando llegan. Las reglas no están claras para todos los tipos, así que pregunta a tu oficina de impuestos.",
    "Cada venta va en el formulario 2086 y el resultado en el 2042 C, con la declaración anual en primavera. Las cuentas en plataformas extranjeras van en el formulario 3916-bis, incluso en un año en el que no vendiste nada."
  ),
  "crypto-taxes-in-portugal": guide(
    "¿Cómo se pagan impuestos por criptomonedas en Portugal?",
    "Las monedas que tuviste 365 días o más normalmente están libres de impuestos. Si vendes antes, la ganancia paga un 28%.",
    "Vender monedas por euros, y pagar con monedas, dentro de los 365 días después de comprarlas. Cambiar una moneda por otra no paga impuestos en ese momento.",
    "La ganancia del año paga un 28%, o como tus otros ingresos si así lo eliges. Después de 365 días está libre de impuestos, salvo que la plataforma o el comprador esté en un país sin acuerdo fiscal con Portugal.",
    "Las monedas que compraste primero cuentan como vendidas primero, en cada billetera o plataforma por separado. Tras un cambio, la moneda nueva se queda con lo que te costó la anterior. Para ir sobre seguro, cuenta sus 365 días desde el cambio.",
    "Las pérdidas en monedas que tuviste menos de 365 días se restan de ganancias del mismo año. Lo que sobra solo cuenta en los cinco años siguientes si eliges pagar como por tus otros ingresos.",
    "El staking que se paga en monedas normalmente solo paga impuestos cuando vendes esas monedas.",
    "Las ventas van en la declaración anual, el Modelo 3, de abril a junio. Las de menos de 365 días van en el Anexo G, o en el Anexo J si la plataforma está en el extranjero. Las posteriores van en el Anexo G1, aunque no pagues por ellas."
  ),
  "crypto-taxes-in-brazil": guide(
    "¿Cómo se pagan impuestos por criptomonedas en Brasil?",
    "En un mes en el que vendes por R$35.000 o menos, las ganancias están libres. Por encima pagas un 15% o más, a más tardar al final del mes siguiente.",
    "Vender monedas por reales, cambiar una moneda por otra y pagar con monedas. Comprar, guardar y mover monedas entre tus propias billeteras no cuentan.",
    "Suma todo lo que vendiste en un mes, no solo lo que ganaste. Hasta R$35.000 no debes nada. Por encima, todas las ganancias de ese mes pagan un 15%, y hasta un 22,5% cuando pasan de R$5 millones. En una plataforma extranjera es un 15% una vez al año, sin los R$35.000.",
    "Cada moneda cuenta con el costo promedio de todas las que tenías, en reales. Comprar más cambia ese promedio, y vender no.",
    "En una plataforma de Brasil o en tu propia billetera, una pérdida no se resta de tus ganancias. En una plataforma extranjera sí.",
    "Todavía no hay una regla clara para todos los tipos. Anota lo que valían en reales el día en que las recibiste y pregunta a tu contador.",
    "El impuesto se paga a más tardar el último día hábil del mes siguiente, con un DARF de código 1897. Antes de finales de abril de 2026 era el 4600. En la declaración anual, incluye cada tipo de moneda que te costó R$5.000 o más. Si mueves más de R$35.000 en un mes sin una plataforma brasileña, también tienes que enviar el formulario DeCripto."
  ),
};
