// Textos del ensayo de Competencia Lectora: junto con "La mina que tenemos en el cajón"
// (lenguaje.mjs) suman 7 textos y 65 preguntas, igual que la PAES.
// Todos los textos fueron escritos para Aula Click; sus personajes, obras y programas son ficticios.
// En cada pregunta la primera alternativa es la correcta; luego se mezclan.
import lenguaje from '../lenguaje.mjs'

const residuos = lenguaje.find((t) => t.slug === 'textos-escritos')

const nuevas = [
  {
    id: 2, slug: 'lectura-ultima-funcion', titulo: 'La última función', tipo: 'Texto literario: cuento',
    texto: `El cine Alhambra cerraba esa noche y mi padre insistió en que fuéramos los dos, aunque llevábamos semanas hablándonos apenas lo necesario. Él había sido el proyeccionista durante treinta y un años. Yo había prometido, a los doce, que ocuparía su puesto. A los diecinueve estudiaba contabilidad en la capital.

En la sala éramos once. Conté dos veces, por costumbre del oficio que había elegido. La película era una comedia vieja, rayada, con un salto a los cuarenta minutos que mi padre conocía de memoria.

—Ahora —susurró, y la imagen saltó.

Nadie más se dio cuenta. Él sonrió en la oscuridad y, por un segundo, volví a estar en la cabina, sentado sobre un cajón de lata, mientras sus manos enhebraban la cinta como quien peina a un niño.

Cuando se encendieron las luces, los otros nueve aplaudieron sin saber bien a quién. Mi padre no se levantó. Miraba la pantalla blanca con la atención que uno dedica a las cosas que se mueven.

—¿Sabes qué es lo raro? —dijo al fin—. En treinta y un años nunca vi una película desde aquí abajo.

Quise decirle que lo sentía, que la capital, que los números. Pero él ya estaba de pie, abrochándose el abrigo.

—Está bien la contabilidad —dijo—. Alguien tendrá que contar a los que quedamos.

Afuera llovía. Caminamos hasta la casa bajo el mismo paraguas, que era demasiado chico para los dos, y ninguno propuso comprar otro.`,
    ejercicios: [
      ['¿Cuántos años trabajó el padre como proyeccionista?', ['Treinta y uno', 'Diecinueve', 'Cuarenta', 'Doce'], 'Localizar: se indica de forma explícita en el primer párrafo.'],
      ['¿Qué había prometido el narrador cuando era niño?', ['Reemplazar a su padre en el cine', 'Estudiar en la capital', 'Comprar el cine Alhambra', 'Filmar una película'], 'Localizar: prometió, a los doce años, ocupar el puesto de su padre.'],
      ['¿Cómo es la relación entre padre e hijo al comienzo del relato?', ['Distante, con poca comunicación', 'Cercana y de mucha confianza', 'Violenta y sin remedio', 'Indiferente, como de desconocidos'], 'Interpretar: llevaban semanas hablándose "apenas lo necesario".'],
      ['"Conté dos veces, por costumbre del oficio que había elegido". ¿A qué oficio se refiere el narrador?', ['A la contabilidad', 'A la proyección de películas', 'A la venta de entradas', 'A la actuación'], 'Interpretar: estudia contabilidad, por eso tiene la costumbre de contar.'],
      ['¿Por qué el padre puede anunciar el salto de la película antes de que ocurra?', ['Porque la ha proyectado muchas veces', 'Porque él dañó la cinta esa noche', 'Porque alguien se lo avisó desde la cabina', 'Porque lee los subtítulos'], 'Interpretar: conocía de memoria ese salto por su trabajo.'],
      ['¿Qué sugiere la comparación "como quien peina a un niño"?', ['El cuidado y el cariño con que el padre trabajaba', 'La torpeza del padre con la cinta', 'El aburrimiento que le producía su oficio', 'La prisa con que debía trabajar'], 'Interpretar: peinar a un niño evoca delicadeza y afecto.'],
      ['El recuerdo de la cabina que aparece a mitad del relato corresponde a:', ['un regreso momentáneo al pasado', 'un anuncio de hechos futuros', 'un sueño del padre', 'una escena de la película'], 'Interpretar: el narrador vuelve por un segundo a su infancia.'],
      ['¿Qué quiere transmitir el padre al decir "Está bien la contabilidad"?', ['Que acepta la decisión de su hijo', 'Que desea aprender contabilidad', 'Que su hijo le debe dinero', 'Que el cine quebró por malas cuentas'], 'Interpretar: responde con una broma amable a la disculpa que su hijo no logra decir.'],
      ['¿Qué efecto tiene la escena final del paraguas en el sentido del relato?', ['Muestra que la distancia entre ambos se ha reducido', 'Demuestra que la familia es pobre', 'Anticipa una nueva discusión', 'Explica por qué cerró el cine'], 'Evaluar: aceptan caminar juntos e incómodos; el objeto simboliza el acercamiento.'],
      ['¿Cómo influye que el hijo sea quien narra la historia?', ['Permite conocer sus recuerdos y la disculpa que calla', 'Permite conocer todo lo que piensa el padre', 'Hace que el relato sea neutral', 'Impide saber qué siente el narrador'], 'Evaluar: la primera persona da acceso a su interioridad, no a la del padre.'],
    ],
  },
  {
    id: 3, slug: 'lectura-humedales', titulo: 'Esponjas en la ciudad', tipo: 'Texto no literario: artículo expositivo',
    texto: `Durante mucho tiempo, los humedales fueron vistos como terrenos inútiles: zonas de barro y mosquitos que convenía rellenar para construir. Hoy esa imagen está cambiando. Un humedal es una superficie cubierta de agua, de forma permanente o temporal, donde el suelo y la vegetación se han adaptado a la humedad. Pantanos, lagunas, vegas y marismas pertenecen a esta categoría.

Su primera función es regular el agua. Cuando llueve con intensidad, el humedal actúa como una esponja: retiene el exceso y lo libera lentamente. En una ciudad cubierta de cemento, donde el agua no puede infiltrarse, esa capacidad reduce el riesgo de inundaciones. La segunda función es la limpieza. Las raíces de plantas como el junco y la totora atrapan sedimentos y absorben parte de los contaminantes. La tercera es servir de refugio: numerosas aves migratorias se detienen en ellos para descansar y alimentarse antes de seguir su viaje.

A pesar de estos beneficios, los humedales urbanos siguen amenazados por los rellenos, la basura y la construcción. En Chile, la Ley 21.202, publicada en 2020, busca protegerlos y permite que los municipios soliciten su reconocimiento oficial. Sin embargo, la declaración es solo el comienzo: un humedal reconocido en el papel, pero sin fiscalización ni cuidado, puede seguir deteriorándose.

Por eso, varias comunidades han organizado jornadas de limpieza y registros de aves. Estas acciones no reemplazan el trabajo de las autoridades, pero cumplen un papel que ninguna ley puede asegurar por sí sola: lograr que los vecinos miren el humedal como parte de su barrio y no como su patio trasero.`,
    ejercicios: [
      ['Según el texto, ¿qué es un humedal?', ['Una superficie cubierta de agua en forma permanente o temporal', 'Un terreno rellenado para construir', 'Una laguna creada por las ciudades', 'Un depósito de agua potable'], 'Localizar: la definición aparece en el primer párrafo.'],
      ['¿Qué permite la Ley 21.202 a los municipios, según el texto?', ['Pedir el reconocimiento oficial de los humedales', 'Rellenar los humedales pequeños', 'Cobrar entrada a los visitantes', 'Reemplazar a los fiscalizadores'], 'Localizar: se menciona en el tercer párrafo.'],
      ['¿Qué plantas se mencionan como ejemplo de la limpieza del agua?', ['El junco y la totora', 'El sauce y el junco', 'La totora y el espino', 'Los musgos y las algas'], 'Localizar: se nombran en el segundo párrafo.'],
      ['¿Para qué se compara al humedal con una esponja?', ['Para explicar cómo retiene y libera el agua', 'Para describir el color de su suelo', 'Para indicar que se puede trasladar', 'Para criticar su mal estado'], 'Interpretar: la comparación aclara la función de regular el agua.'],
      ['¿Cómo se organiza la información del segundo párrafo?', ['Como una enumeración de funciones', 'Como una secuencia de hechos históricos', 'Como un problema y su solución', 'Como una comparación entre ciudades'], 'Interpretar: lo indican las expresiones "su primera función", "la segunda", "la tercera".'],
      ['¿Qué relación tiene el tercer párrafo con el segundo?', ['Presenta las amenazas que persisten pese a los beneficios', 'Entrega ejemplos de las funciones descritas', 'Resume las mismas ideas con otras palabras', 'Niega que los humedales sean útiles'], 'Interpretar: comienza con "A pesar de estos beneficios".'],
      ['¿Qué significa que un humedal esté reconocido "en el papel"?', ['Que su protección es formal, pero no necesariamente efectiva', 'Que aparece dibujado en un mapa', 'Que fue descrito en un periódico', 'Que se usa para fabricar papel'], 'Interpretar: el texto contrasta el reconocimiento con la falta de fiscalización.'],
      ['¿Cuál es la mejor síntesis del texto?', ['Los humedales urbanos son valiosos y su cuidado requiere leyes, fiscalización y comunidad', 'Las aves migratorias descansan en los humedales de Chile', 'La Ley 21.202 resolvió el deterioro de los humedales', 'Las ciudades deben reemplazar el cemento por lagunas'], 'Interpretar: reúne las funciones, las amenazas y las formas de protección.'],
      ['¿Cuál es la intención principal del emisor?', ['Informar sobre el valor de los humedales y promover su cuidado', 'Enseñar a construir un humedal', 'Denunciar a un municipio determinado', 'Entretener con una historia de aves'], 'Evaluar: explica sus funciones y destaca la necesidad de protegerlos.'],
      ['¿Qué información haría más sólida la afirmación de que los humedales reducen las inundaciones?', ['Datos que comparen inundaciones en zonas con y sin humedal', 'Una fotografía de aves en una laguna', 'La opinión de un vecino sobre el paisaje', 'Una lista de ciudades con lluvia'], 'Evaluar: una comparación con datos es evidencia pertinente y suficiente para esa idea.'],
    ],
  },
  {
    id: 4, slug: 'lectura-instrumentos', titulo: 'Préstamo de instrumentos musicales', tipo: 'Texto no literario: afiche informativo',
    texto: `PRÉSTAMO DE INSTRUMENTOS MUSICALES
Biblioteca Municipal de Valle Hondo

¿Siempre quisiste tocar y no tienes con qué? ¡Llévate un instrumento a tu casa!

¿QUIÉNES PUEDEN PEDIRLO?
• Personas inscritas en la biblioteca, desde los 12 años.
• Los menores de 18 años deben presentar una autorización firmada por un adulto responsable.

INSTRUMENTOS DISPONIBLES
Guitarra: 14 unidades. Préstamo por 30 días.
Ukelele: 10 unidades. Préstamo por 30 días.
Teclado: 4 unidades. Préstamo por 15 días.
Violín: 3 unidades. Préstamo por 15 días.

PASO A PASO
1. Reserva en el mesón o en el sitio web.
2. Espera el correo de confirmación (hasta 3 días hábiles).
3. Retira el instrumento con tu cédula de identidad.
4. Devuélvelo limpio y en su estuche.

IMPORTANTE
* Puedes renovar una vez, por el mismo plazo, si nadie más lo ha reservado.
* Cada día de atraso suspende tu derecho a préstamo por dos días.
* Si el instrumento se daña, avísanos. NO intentes repararlo.

El año pasado, 212 personas usaron este servicio. 6 de cada 10 tocaban un instrumento por primera vez.`,
    ejercicios: [
      ['¿Cuántos días puede tener un teclado una persona que lo renueva?', ['30', '15', '60', '45'], 'Interpretar: son 15 días más una renovación por el mismo plazo.'],
      ['¿Qué debe presentar una persona de 15 años para pedir un instrumento?', ['Una autorización firmada por un adulto responsable', 'Un certificado de estudios musicales', 'Un pago en garantía', 'Una carta de su liceo'], 'Localizar: es la exigencia para los menores de 18 años.'],
      ['¿De qué instrumento hay menos unidades?', ['Violín', 'Teclado', 'Ukelele', 'Guitarra'], 'Localizar: hay 3 violines.'],
      ['Si una persona devuelve una guitarra con 4 días de atraso, ¿por cuánto tiempo no podrá pedir instrumentos?', ['8 días', '4 días', '2 días', '30 días'], 'Interpretar: cada día de atraso suspende el préstamo por dos días.'],
      ['¿En qué caso NO se puede renovar un préstamo?', ['Cuando otra persona ya reservó el instrumento', 'Cuando se trata de una guitarra', 'Cuando se reservó por el sitio web', 'Cuando quien lo pide es mayor de edad'], 'Localizar: la condición es que nadie más lo haya reservado.'],
      ['¿Qué función cumple la pregunta inicial del afiche?', ['Captar la atención de posibles usuarios', 'Solicitar una respuesta por escrito', 'Evaluar los conocimientos del lector', 'Expresar una duda de la biblioteca'], 'Interpretar: apela directamente al deseo del destinatario.'],
      ['¿Para qué se usan números en la sección "Paso a paso"?', ['Para indicar el orden en que se deben realizar las acciones', 'Para mostrar cuántos instrumentos quedan', 'Para ordenar los pasos por dificultad', 'Para señalar los días de espera'], 'Evaluar: la numeración es un recurso gráfico que marca la secuencia.'],
      ['¿Qué efecto busca la palabra "NO" escrita en mayúsculas?', ['Enfatizar una prohibición importante', 'Señalar el nombre de una sección', 'Indicar que es una sigla', 'Expresar enojo con los usuarios'], 'Evaluar: el recurso tipográfico destaca la advertencia.'],
      ['¿Qué propósito cumple el dato "6 de cada 10 tocaban un instrumento por primera vez"?', ['Animar a personas sin experiencia a participar', 'Advertir que faltan instrumentos', 'Demostrar que el servicio es muy antiguo', 'Criticar a quienes no saben música'], 'Evaluar: es un dato pertinente para motivar a principiantes.'],
    ],
  },
  {
    id: 5, slug: 'lectura-aburrirse', titulo: 'El derecho a aburrirse', tipo: 'Texto no literario: columna de opinión',
    texto: `La semana pasada, en la sala de espera de un consultorio, vi a un niño mirar el techo. No tenía pantalla, ni cuaderno, ni nadie que lo entretuviera. A los pocos minutos, sus dedos se habían convertido en dos personajes que discutían sobre el borde de la silla. Su madre, incómoda, le ofreció el teléfono. La discusión terminó de inmediato.

No culpo a esa madre: yo he hecho lo mismo. Hemos llegado a tratar el aburrimiento como si fuera una fiebre que hay que bajar cuanto antes. Llenamos las tardes de talleres y los silencios de videos. Y, sin embargo, deberíamos defender el derecho de los niños a aburrirse.

Aburrirse no es perder el tiempo. Es el momento en que, a falta de estímulos externos, la mente empieza a producir los propios. Quien nunca ha tenido una tarde vacía difícilmente aprende a llenarla. Además, tolerar el tedio es una forma de ejercitar la paciencia, una habilidad que ninguna aplicación enseña, porque todas están diseñadas para que no la necesitemos.

Se me dirá que las pantallas también educan. Por supuesto que sí: hay programas excelentes, y sería absurdo negarlo. El problema no es lo que muestran, sino lo que impiden cuando ocupan hasta el último minuto libre.

No propongo botar los teléfonos ni cancelar los talleres. Propongo algo más modesto y quizás más difícil: dejar, de vez en cuando, una tarde sin plan. Resistir la queja. Esperar. Tal vez, al borde de una silla, dos dedos retomen su discusión.`,
    ejercicios: [
      ['¿Cuál es la tesis de la columna?', ['Se debe defender el derecho de los niños a aburrirse', 'Las pantallas deben prohibirse a los niños', 'Los talleres son una pérdida de tiempo', 'Los consultorios deberían tener juegos'], 'Interpretar: está explícita al final del segundo párrafo.'],
      ['¿Dónde ocurre la escena que relata el emisor?', ['En la sala de espera de un consultorio', 'En una sala de clases', 'En la casa del emisor', 'En un taller de títeres'], 'Localizar: se indica en la primera oración.'],
      ['¿Qué significa que los dedos del niño "se habían convertido en dos personajes"?', ['Que el niño estaba inventando un juego', 'Que el niño veía una película', 'Que el niño tenía fiebre', 'Que el niño discutía con su madre'], 'Interpretar: a falta de entretención, el niño imagina una historia.'],
      ['¿Qué función cumple la anécdota inicial?', ['Ilustrar la idea que se defenderá después', 'Presentar un contraargumento', 'Entregar una estadística', 'Cerrar el razonamiento'], 'Interpretar: muestra la imaginación que surge del aburrimiento.'],
      ['Con la comparación entre el aburrimiento y "una fiebre", el emisor sugiere que las personas:', ['lo ven como un mal que se debe eliminar rápido', 'se enferman cuando se aburren', 'lo consideran un signo de salud', 'prefieren tratarlo con un médico'], 'Interpretar: critica la urgencia por hacerlo desaparecer.'],
      ['¿Cuál de las siguientes ideas es un argumento del emisor?', ['Tolerar el tedio ejercita la paciencia', 'Los teléfonos son demasiado caros', 'Los niños de hoy leen menos', 'Las madres trabajan muchas horas'], 'Interpretar: es una de las razones del tercer párrafo.'],
      ['¿Qué papel cumple la oración "Se me dirá que las pantallas también educan"?', ['Anticipar una objeción para responderla', 'Resumir la tesis del texto', 'Citar a un especialista', 'Cambiar de tema'], 'Interpretar: introduce una postura contraria que luego matiza.'],
      ['¿Cómo es la actitud del emisor frente a la madre de la anécdota?', ['Comprensiva', 'Acusadora', 'Burlona', 'Indiferente'], 'Evaluar: afirma "No culpo a esa madre: yo he hecho lo mismo".'],
      ['¿Qué limitación tiene la argumentación del texto?', ['No presenta estudios que respalden sus afirmaciones', 'No tiene una postura definida', 'No considera opiniones contrarias', 'No ofrece ninguna propuesta'], 'Evaluar: se apoya en una anécdota y en razonamientos, sin datos ni fuentes.'],
      ['¿Qué situación es coherente con la propuesta del emisor?', ['Una familia deja libre la tarde del sábado, sin actividades', 'Un colegio elimina todos los computadores', 'Un padre inscribe a su hija en un taller más', 'Una niña ve programas educativos todo el día'], 'Evaluar: aplica a un nuevo contexto la idea de "una tarde sin plan".'],
    ],
  },
  {
    id: 6, slug: 'lectura-ruta-sal', titulo: 'Ruta de sal: un documental que sabe esperar', tipo: 'Texto no literario: reseña crítica',
    texto: `Hay documentales que explican y documentales que acompañan. Ruta de sal, primer largometraje de la directora Elena Paredes, pertenece a los segundos. Durante noventa minutos sigue a tres salineros de la costa central mientras recogen, secan y transportan la sal con técnicas que aprendieron de sus abuelos. No hay narrador, entrevistas ni cifras. Solo el trabajo, el viento y, muy de vez en cuando, una conversación.

La apuesta es arriesgada y, durante la primera media hora, da excelentes resultados. La cámara se instala a la altura de las palas y consigue que una tarea repetitiva parezca una coreografía. El sonido merece mención aparte: el crujido de la sal bajo las botas dice más sobre el cansancio que cualquier testimonio.

El problema aparece cuando la película confía demasiado en su propio método. En la segunda mitad nos enteramos, por una frase suelta, de que las salinas podrían venderse a una inmobiliaria. ¿Quién las vende? ¿Qué opinan las familias? Paredes decide no preguntar. Lo que antes era respeto por el silencio empieza a parecer una evasión, y el espectador se queda con la impresión de que la historia más urgente ocurre fuera de cuadro.

Aun así, Ruta de sal deja imágenes difíciles de olvidar. La última, un montón de sal que brilla de noche junto a un letrero de "Se vende", logra en diez segundos lo que el guion esquivó durante media hora. Es el debut imperfecto de una directora con una mirada propia. Habrá que seguirle la pista.`,
    ejercicios: [
      ['¿Cuánto dura el documental?', ['Noventa minutos', 'Treinta minutos', 'Diez minutos', 'Sesenta minutos'], 'Localizar: se indica en el primer párrafo.'],
      ['¿Dónde aprendieron su técnica los salineros?', ['De sus abuelos', 'En una escuela de oficios', 'De la directora', 'En una empresa inmobiliaria'], 'Localizar: aparece en el primer párrafo.'],
      ['¿Qué se entiende por un documental que "acompaña"?', ['Uno que observa sin explicar ni intervenir', 'Uno que entrega muchas cifras', 'Uno que se exhibe junto a otra película', 'Uno que entrevista a expertos'], 'Interpretar: no tiene narrador, entrevistas ni cifras.'],
      ['¿Con qué propósito se menciona el crujido de la sal bajo las botas?', ['Para ejemplificar la calidad del sonido', 'Para criticar el ruido excesivo', 'Para explicar cómo se seca la sal', 'Para señalar un error técnico'], 'Interpretar: ilustra por qué el sonido "merece mención aparte".'],
      ['¿Cuál es la principal crítica de la reseña?', ['La película evita profundizar en la venta de las salinas', 'La película muestra demasiadas entrevistas', 'La fotografía es de mala calidad', 'El tema del trabajo carece de interés'], 'Interpretar: se desarrolla en el tercer párrafo.'],
      ['En el texto, la expresión "fuera de cuadro" significa que la historia más urgente:', ['no es mostrada por la película', 'ocurre en un museo', 'fue filmada con otra cámara', 'sucede después del estreno'], 'Interpretar: el conflicto queda sin mostrarse.'],
      ['¿Qué actitud tiene el emisor hacia el documental?', ['Valora sus logros, aunque señala sus debilidades', 'Lo rechaza por completo', 'Lo elogia sin reparos', 'Se mantiene neutral, sin opinar'], 'Evaluar: lo llama "debut imperfecto" y elogia su mirada.'],
      ['¿Cuál de estas expresiones del texto es un hecho y no una opinión?', ['Es el primer largometraje de Elena Paredes', 'La apuesta es arriesgada', 'Deja imágenes difíciles de olvidar', 'La directora tiene una mirada propia'], 'Evaluar: es un dato que se puede comprobar; las demás son valoraciones.'],
      ['¿Qué sugiere la oración final, "Habrá que seguirle la pista"?', ['Que el emisor espera con interés los próximos trabajos de la directora', 'Que la directora ha desaparecido', 'Que el documental es difícil de encontrar', 'Que la directora debe ser investigada'], 'Evaluar: expresa una expectativa favorable.'],
    ],
  },
  {
    id: 7, slug: 'lectura-inventario', titulo: 'Inventario', tipo: 'Texto literario: cuento',
    texto: `Cuando la tía Amanda murió, nos repartimos las tareas. A mis primos les tocó hablar con el banco; a mí, por ser la menor y la que vivía más cerca, vaciar la casa.

Llevé una libreta y anoté con orden. Cocina: ocho platos, siete tazas. Dormitorio: un ropero, dos frazadas, una radio que solo tomaba una emisora. Así pasé la mañana, convencida de que una vida cabía en tres hojas.

En la tarde abrí el mueble del pasillo. Adentro había frascos de vidrio, decenas, cada uno con su etiqueta escrita en la letra apretada de mi tía. Esperaba encontrar botones o semillas. Estaban vacíos.

Leí la primera etiqueta: "Olor a pan, enero de 1987". Leí otra: "Risa de Julián, antes del viaje". Otra más: "Silencio de la casa, un domingo". Julián era mi padre. Yo tenía dos años cuando se fue.

En la familia siempre se dijo que Amanda era rara. Lo decían con cariño, como quien baja el volumen para no ofender. Pensé en llamar a mis primos para contarles y enseguida supe qué dirían. Guardé el teléfono.

Quedaba luz. Busqué entre los frascos hasta que di con uno sin etiqueta, al fondo, limpio, como si lo hubieran dejado listo. Lo tuve un rato en las manos.

Esa noche entregué la libreta. En la tercera hoja, bajo "Pasillo", mis primos leyeron: "un mueble viejo, sin valor". Nadie me preguntó por qué me lo llevé a mi casa ni por qué manejé tan despacio, como si transportara algo que se pudiera derramar.`,
    ejercicios: [
      ['¿Por qué le corresponde a la narradora vaciar la casa?', ['Porque es la menor y vive más cerca', 'Porque es hija de Amanda', 'Porque trabaja en el banco', 'Porque sus primos se negaron a ir'], 'Localizar: lo dice en el primer párrafo.'],
      ['¿Qué encuentra la narradora en el mueble del pasillo?', ['Frascos vacíos con etiquetas', 'Frascos llenos de botones', 'Cartas de su padre', 'Fotografías antiguas'], 'Localizar: los frascos tenían etiquetas y estaban vacíos.'],
      ['¿Quién es Julián?', ['El padre de la narradora', 'Un primo de la narradora', 'El esposo de Amanda', 'Un vecino de la casa'], 'Localizar: "Julián era mi padre".'],
      ['Según las etiquetas, ¿qué quiso conservar Amanda en los frascos?', ['Momentos y sensaciones', 'Alimentos y semillas', 'Objetos de valor', 'Remedios caseros'], 'Interpretar: un olor, una risa y un silencio son recuerdos.'],
      ['¿Qué idea del comienzo queda cuestionada por el hallazgo de los frascos?', ['Que una vida cabe en tres hojas', 'Que la casa queda cerca', 'Que la radio funciona', 'Que los primos hablarían con el banco'], 'Interpretar: los recuerdos muestran que el inventario es insuficiente.'],
      ['¿Por qué la narradora decide no llamar a sus primos?', ['Porque supone que no comprenderían a su tía', 'Porque se quedó sin teléfono', 'Porque estaban de viaje', 'Porque quería vender los frascos'], 'Interpretar: "supe qué dirían", en alusión a que la consideraban rara.'],
      ['¿Qué se infiere de que la narradora anotara "un mueble viejo, sin valor"?', ['Que ocultó su importancia para poder conservarlo', 'Que el mueble estaba roto', 'Que no revisó su contenido', 'Que deseaba botarlo a la basura'], 'Interpretar: se lo lleva y lo transporta con gran cuidado.'],
      ['¿Qué transmite la comparación final, "como si transportara algo que se pudiera derramar"?', ['El valor que la narradora da a los recuerdos', 'El peso excesivo del mueble', 'El miedo a tener un accidente', 'La prisa por llegar a su casa'], 'Evaluar: los frascos están vacíos, pero los cuida como si estuvieran llenos.'],
      ['¿Qué contraste ayuda a construir el sentido del relato?', ['El registro de objetos frente a lo que no se puede contar', 'La vida en el campo frente a la ciudad', 'La riqueza de Amanda frente a la pobreza familiar', 'La juventud de los primos frente a la vejez de la narradora'], 'Evaluar: el título y la libreta se oponen a los recuerdos guardados.'],
    ],
  },
]

export const LECTURAS = [
  {
    id: 1,
    slug: residuos.slug,
    titulo: residuos.lectura.titulo,
    tipo: 'Texto no literario: artículo expositivo',
    texto: residuos.lectura.texto,
    ejercicios: residuos.ejercicios,
  },
  ...nuevas.map((l) => ({
    ...l,
    ejercicios: l.ejercicios.map(([enunciado, alternativas, explicacion]) => [enunciado, alternativas, 'A', explicacion]),
  })),
]
