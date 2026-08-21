// Corpus de educación financiera que alimenta el índice Vectorize.
//
// Cada entrada es un fragmento autocontenido: la búsqueda semántica devuelve
// fragmentos sueltos, así que cada uno debe entenderse sin sus vecinos.
// Los temas siguen a los del quiz en D1 y los amplían.

export interface KnowledgeChunk {
  topic: string;
  lang: 'es' | 'en' | 'ca';
  text: string;
}

const ES: Array<[string, string]> = [
  ['iban', 'El IBAN (Número de Cuenta Bancaria Internacional) es un código estandarizado que identifica de forma única una cuenta bancaria concreta a nivel internacional. En España tiene 24 caracteres: dos letras de país, dos dígitos de control y los 20 dígitos del número de cuenta nacional. Sirve para que las transferencias lleguen sin ambigüedad al destino correcto.'],
  ['banco', 'La función principal de un banco es la intermediación financiera: capta dinero de quienes ahorran y lo presta a quienes necesitan financiación, cobrando por el préstamo más de lo que paga por el depósito. Esa diferencia se llama margen de intermediación. Además custodia el dinero y gestiona los pagos.'],
  ['ahorro', 'Ahorrar es apartar parte de los ingresos en vez de gastarlos, para poder usarlos en el futuro. El ahorro es lo que separa a alguien de tener que endeudarse ante un imprevisto. La regla práctica más citada es pagarse a uno mismo primero: apartar el ahorro al cobrar, no con lo que sobre a fin de mes.'],
  ['interes_compuesto', 'El interés compuesto es el interés que se calcula no solo sobre el capital inicial, sino también sobre los intereses ya acumulados. Es "interés sobre interés", y hace que el crecimiento sea exponencial en lugar de lineal. Cuanto más largo es el plazo, más desproporcionada es la diferencia frente al interés simple.'],
  ['inflacion', 'La inflación es la subida generalizada y sostenida de los precios de bienes y servicios. Su efecto práctico es que el dinero pierde poder adquisitivo: con la misma cantidad se compra menos que antes. Por eso un ahorro que rinde menos que la inflación pierde valor real aunque su saldo nominal suba.'],
  ['diversificacion', 'Diversificar es repartir la inversión entre activos distintos para que el mal comportamiento de uno no arruine el conjunto. Funciona porque los activos no se mueven todos a la vez ni en la misma dirección. Reduce el riesgo específico de un valor concreto, pero no elimina el riesgo del mercado en su conjunto.'],
  ['deposito_plazo', 'Un depósito a plazo inmoviliza el dinero durante un periodo pactado a cambio de un interés conocido de antemano. Una cuenta corriente, en cambio, permite disponer del dinero en cualquier momento pero apenas remunera. La diferencia esencial es que en el depósito se renuncia a la liquidez a cambio de rentabilidad.'],
  ['cuenta_corriente', 'La cuenta corriente es el producto bancario para el día a día: domiciliar recibos, cobrar la nómina y pagar con tarjeta. Prioriza la disponibilidad inmediata del dinero sobre la rentabilidad, por lo que su interés suele ser cero o casi cero.'],
  ['presupuesto', 'Un presupuesto personal es el plan de a dónde va el dinero cada mes: ingresos por un lado, gastos fijos y variables por otro. Su valor no está en la precisión contable sino en hacer visible el gasto que pasa desapercibido. Sin presupuesto, el ahorro depende de la suerte.'],
  ['fondo_emergencia', 'El fondo de emergencia es dinero líquido reservado para imprevistos: una avería, una baja laboral, un despido. La referencia habitual es entre tres y seis meses de gastos. Su función no es rendir, sino evitar tener que vender inversiones o endeudarse en el peor momento.'],
  ['deuda', 'No toda la deuda es igual. La deuda que financia un activo que conserva o aumenta su valor, o que aumenta los ingresos futuros, es defendible. La deuda de consumo a tipos altos para gastos que se agotan al usarlos es la que destruye patrimonio. El tipo de interés y el destino del dinero son lo que marca la diferencia.'],
  ['tae_tin', 'El TIN es el tipo de interés nominal, el porcentaje puro del préstamo. La TAE incorpora además las comisiones, los gastos y la frecuencia de los pagos, por lo que refleja el coste real. Comparar dos productos por el TIN es engañoso: la comparación válida es por la TAE.'],
  ['acciones', 'Una acción es una participación en la propiedad de una empresa. Quien la posee tiene derecho a una parte de los beneficios, normalmente vía dividendos, y a la revalorización si la empresa vale más. A cambio asume que el precio puede caer y que no hay rentabilidad garantizada.'],
  ['fondos_indexados', 'Un fondo indexado replica un índice de mercado en lugar de intentar batirlo seleccionando valores. Al no requerir gestión activa, sus comisiones son mucho menores, y las comisiones son uno de los pocos factores de la rentabilidad futura que se conocen de antemano.'],
  ['riesgo_rentabilidad', 'Rentabilidad y riesgo van juntos: no existe un activo que ofrezca alta rentabilidad esperada con riesgo bajo. Cuando algo parece prometerlo, o el riesgo está escondido o es un fraude. La pregunta útil ante cualquier producto no es cuánto puedo ganar, sino cuánto puedo perder.'],
  ['liquidez', 'La liquidez es la facilidad para convertir un activo en dinero sin perder valor en el intento. El efectivo es lo más líquido; un inmueble, de lo menos líquido. Un activo puede ser muy valioso y aun así dejarte sin poder pagar una factura mañana.']
];

const EN: Array<[string, string]> = [
  ['iban', 'The IBAN (International Bank Account Number) is a standardised code that uniquely identifies a specific bank account internationally. In Spain it has 24 characters: a two-letter country code, two check digits and the 20 digits of the national account number. It ensures transfers reach the right destination without ambiguity.'],
  ['banco', 'The main function of a bank is financial intermediation: it takes money from savers and lends it to borrowers, charging more for the loan than it pays on the deposit. That gap is the interest margin. It also safeguards money and runs the payment system.'],
  ['ahorro', 'Saving means setting aside part of your income instead of spending it, so you can use it later. Savings are what stand between a person and having to borrow when something unexpected happens. The most repeated rule of thumb is to pay yourself first: set the saving aside on payday, not with whatever is left at month end.'],
  ['interes_compuesto', 'Compound interest is interest calculated not only on the original capital but also on the interest already accumulated. It is interest on interest, which makes growth exponential rather than linear. The longer the time horizon, the more dramatic the gap against simple interest.'],
  ['inflacion', 'Inflation is the general, sustained rise in the prices of goods and services. Its practical effect is that money loses purchasing power: the same amount buys less than before. That is why savings earning less than inflation lose real value even though the nominal balance goes up.'],
  ['diversificacion', 'Diversifying means spreading investment across different assets so that one performing badly does not sink the whole. It works because assets do not all move together or in the same direction. It reduces the specific risk of an individual holding, but does not remove overall market risk.'],
  ['deposito_plazo', 'A time deposit locks money away for an agreed period in exchange for a known interest rate. A current account, by contrast, lets you access the money at any time but pays almost nothing. The essential difference is that a deposit trades liquidity for return.'],
  ['cuenta_corriente', 'A current account is the banking product for everyday life: direct debits, receiving a salary and card payments. It prioritises immediate availability of money over return, so its interest rate is usually zero or close to it.'],
  ['presupuesto', 'A personal budget is the plan for where money goes each month: income on one side, fixed and variable expenses on the other. Its value lies not in accounting precision but in making invisible spending visible. Without a budget, saving is left to chance.'],
  ['fondo_emergencia', 'An emergency fund is liquid money set aside for the unexpected: a breakdown, sick leave, redundancy. The usual benchmark is three to six months of expenses. Its job is not to earn a return but to stop you from selling investments or borrowing at the worst possible moment.'],
  ['deuda', 'Not all debt is the same. Debt that finances an asset which holds or grows in value, or that raises future income, is defensible. High-rate consumer debt for things consumed on use is what destroys wealth. The interest rate and what the money buys are what make the difference.'],
  ['tae_tin', 'The nominal rate is the raw percentage of the loan. The APR additionally includes fees, charges and payment frequency, so it reflects the true cost. Comparing two products by their nominal rate is misleading: the valid comparison is by APR.'],
  ['acciones', 'A share is a stake in the ownership of a company. Its holder is entitled to a portion of profits, normally through dividends, and to any increase in value if the company is worth more. In exchange they accept that the price can fall and that no return is guaranteed.'],
  ['fondos_indexados', 'An index fund replicates a market index instead of trying to beat it by picking stocks. Because it needs no active management, its fees are far lower, and fees are one of the few determinants of future return that are known in advance.'],
  ['riesgo_rentabilidad', 'Return and risk travel together: no asset offers a high expected return at low risk. When something appears to promise exactly that, either the risk is hidden or it is a fraud. The useful question about any product is not how much can I make, but how much can I lose.'],
  ['liquidez', 'Liquidity is how easily an asset can be turned into cash without losing value in the process. Cash is the most liquid thing there is; property among the least. An asset can be very valuable and still leave you unable to pay a bill tomorrow.']
];

const CA: Array<[string, string]> = [
  ['iban', "L'IBAN (Número de Compte Bancari Internacional) és un codi estandarditzat que identifica de manera única un compte bancari concret a escala internacional. A Espanya té 24 caràcters: dues lletres de país, dos dígits de control i els 20 dígits del número de compte nacional. Serveix perquè les transferències arribin sense ambigüitat al destí correcte."],
  ['banco', "La funció principal d'un banc és la intermediació financera: capta diners de qui estalvia i els presta a qui necessita finançament, cobrant pel préstec més del que paga pel dipòsit. Aquesta diferència és el marge d'intermediació. A més custodia els diners i gestiona els pagaments."],
  ['ahorro', "Estalviar és apartar part dels ingressos en lloc de gastar-los, per poder fer-los servir en el futur. L'estalvi és el que separa algú d'haver-se d'endeutar davant d'un imprevist. La regla pràctica més citada és pagar-se un mateix primer: apartar l'estalvi en cobrar, no amb el que sobri a final de mes."],
  ['interes_compuesto', "L'interès compost és l'interès que es calcula no només sobre el capital inicial, sinó també sobre els interessos ja acumulats. És interès sobre interès, i fa que el creixement sigui exponencial en lloc de lineal. Com més llarg és el termini, més desproporcionada és la diferència respecte a l'interès simple."],
  ['inflacion', "La inflació és la pujada generalitzada i sostinguda dels preus de béns i serveis. El seu efecte pràctic és que els diners perden poder adquisitiu: amb la mateixa quantitat es compra menys que abans. Per això un estalvi que rendeix menys que la inflació perd valor real encara que el saldo nominal pugi."],
  ['diversificacion', "Diversificar és repartir la inversió entre actius diferents perquè el mal comportament d'un no arruïni el conjunt. Funciona perquè els actius no es mouen tots alhora ni en la mateixa direcció. Redueix el risc específic d'un valor concret, però no elimina el risc del mercat en conjunt."],
  ['deposito_plazo', "Un dipòsit a termini immobilitza els diners durant un període pactat a canvi d'un interès conegut per endavant. Un compte corrent, en canvi, permet disposar dels diners en qualsevol moment però amb prou feines remunera. La diferència essencial és que en el dipòsit es renuncia a la liquiditat a canvi de rendibilitat."],
  ['cuenta_corriente', "El compte corrent és el producte bancari per al dia a dia: domiciliar rebuts, cobrar la nòmina i pagar amb targeta. Prioritza la disponibilitat immediata dels diners per sobre de la rendibilitat, de manera que el seu interès sol ser zero o gairebé zero."],
  ['presupuesto', "Un pressupost personal és el pla d'on van els diners cada mes: ingressos d'una banda, despeses fixes i variables de l'altra. El seu valor no és la precisió comptable sinó fer visible la despesa que passa desapercebuda. Sense pressupost, l'estalvi depèn de la sort."],
  ['fondo_emergencia', "El fons d'emergència són diners líquids reservats per a imprevistos: una avaria, una baixa laboral, un acomiadament. La referència habitual és entre tres i sis mesos de despeses. La seva funció no és rendir, sinó evitar haver de vendre inversions o endeutar-se en el pitjor moment."],
  ['deuda', "No tot el deute és igual. El deute que finança un actiu que conserva o augmenta el seu valor, o que augmenta els ingressos futurs, és defensable. El deute de consum a tipus alts per a despeses que s'esgoten en fer-les servir és el que destrueix patrimoni. El tipus d'interès i el destí dels diners marquen la diferència."],
  ['tae_tin', "El TIN és el tipus d'interès nominal, el percentatge pur del préstec. La TAE hi incorpora a més les comissions, les despeses i la freqüència dels pagaments, de manera que reflecteix el cost real. Comparar dos productes pel TIN és enganyós: la comparació vàlida és per la TAE."],
  ['acciones', "Una acció és una participació en la propietat d'una empresa. Qui la té posseeix dret a una part dels beneficis, normalment via dividends, i a la revaloració si l'empresa val més. A canvi assumeix que el preu pot caure i que no hi ha rendibilitat garantida."],
  ['fondos_indexados', "Un fons indexat replica un índex de mercat en lloc d'intentar batre'l seleccionant valors. En no requerir gestió activa, les seves comissions són molt menors, i les comissions són un dels pocs factors de la rendibilitat futura que es coneixen per endavant."],
  ['riesgo_rentabilidad', "Rendibilitat i risc van junts: no existeix cap actiu que ofereixi alta rendibilitat esperada amb risc baix. Quan una cosa sembla prometre-ho, o el risc està amagat o és un frau. La pregunta útil davant de qualsevol producte no és quant puc guanyar, sinó quant puc perdre."],
  ['liquidez', "La liquiditat és la facilitat per convertir un actiu en diners sense perdre valor en l'intent. L'efectiu és el més líquid; un immoble, dels menys líquids. Un actiu pot ser molt valuós i tot i així deixar-te sense poder pagar una factura demà."]
];

function build(entries: Array<[string, string]>, lang: 'es' | 'en' | 'ca'): KnowledgeChunk[] {
  return entries.map(([topic, text]) => ({ topic, lang, text }));
}

export const KNOWLEDGE_CHUNKS: KnowledgeChunk[] = [
  ...build(ES, 'es'),
  ...build(EN, 'en'),
  ...build(CA, 'ca')
];
