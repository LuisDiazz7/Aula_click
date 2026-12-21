// Temario PAES Regular (DEMRE, Admisión 2027) organizado por asignatura de Aula Click.
// `temas` contiene los id de la tabla `temas` que cubren cada contenido (el primero es el enlace);
// un arreglo vacío significa que el contenido aún no tiene material en la plataforma.
// Los temas 60 a 107 se cargan con supabase/migrations/0010_temario_paes_2027.sql.

const FUENTE = 'https://demre.cl/publicaciones/2027/2027-26-03-19-temario-paes-regular-'

const c = (nombre, ...temas) => ({ nombre, temas })

export const TEMARIO_PAES = {
  matemática: {
    pruebas: [
      {
        nombre: 'Competencia Matemática 1 (M1)',
        tipo: 'Obligatoria',
        formato: '65 preguntas · 2 h 20 min',
        fuente: `${FUENTE}m1`,
        ejes: [
          {
            nombre: 'Números',
            contenidos: [
              c('Números enteros: operaciones y orden', 2, 3),
              c('Números racionales: operaciones y comparación', 32),
              c('Porcentaje', 33),
              c('Potencias de base racional', 4, 1),
              c('Raíces enésimas y exponente racional', 60),
            ],
          },
          {
            nombre: 'Álgebra y funciones',
            contenidos: [
              c('Expresiones algebraicas, productos notables y factorización', 37),
              c('Proporcionalidad directa e inversa', 38),
              c('Ecuaciones e inecuaciones de primer grado', 39),
              c('Sistemas de ecuaciones lineales (2×2)', 40),
              c('Función lineal y afín', 5),
              c('Ecuación de segundo grado', 61),
              c('Función cuadrática: gráfico, vértice y ceros', 6),
            ],
          },
          {
            nombre: 'Geometría',
            contenidos: [
              c('Teorema de Pitágoras', 62),
              c('Perímetro y área de triángulos, paralelogramos, trapecios y círculos', 62, 8),
              c('Área y volumen de paralelepípedos, cubos y cilindros', 10),
              c('Puntos y vectores; rotación, traslación y reflexión', 41),
              c('Semejanza, proporcionalidad y modelos a escala', 42),
            ],
          },
          {
            nombre: 'Probabilidad y estadística',
            contenidos: [
              c('Tablas de frecuencia, gráficos y promedio', 63, 13),
              c('Cuartiles, percentiles y diagrama de cajón', 64),
              c('Probabilidad de un evento, regla aditiva y multiplicativa', 43),
            ],
          },
        ],
      },
      {
        nombre: 'Competencia Matemática 2 (M2)',
        tipo: 'Electiva',
        formato: '55 preguntas · 2 h 20 min',
        detalle: 'Incluye todos los contenidos de M1, además de los siguientes, y preguntas de suficiencia de datos.',
        fuente: `${FUENTE}m2`,
        ejes: [
          {
            nombre: 'Números',
            contenidos: [
              c('Operaciones con números reales', 34),
              c('Matemática financiera: créditos, AFP y jubilación', 35),
              c('Logaritmos: relación con potencias y raíces', 36),
            ],
          },
          {
            nombre: 'Álgebra y funciones',
            contenidos: [
              c('Sistemas 2×2: una, infinitas o ninguna solución', 40),
              c('Función exponencial', 7),
              c('Función potencia y función logarítmica', 65),
              c('Funciones seno y coseno', 66),
            ],
          },
          {
            nombre: 'Geometría',
            contenidos: [
              c('Homotecia de figuras planas', 42),
              c('Razones trigonométricas en triángulos rectángulos', 9),
              c('Ángulos, arcos, cuerdas y secantes en la circunferencia', 8),
              c('Superficie y volumen de la esfera', 67),
              c('Rectas en el plano y sus posiciones relativas', 68),
            ],
          },
          {
            nombre: 'Probabilidad y estadística',
            contenidos: [
              c('Medidas de dispersión', 69),
              c('Probabilidad condicional', 44),
              c('Permutación y combinatoria', 45),
              c('Modelo binomial', 12, 11),
              c('Distribución normal', 70),
            ],
          },
        ],
      },
    ],
  },

  lenguaje: {
    pruebas: [
      {
        nombre: 'Competencia Lectora',
        tipo: 'Obligatoria',
        formato: '7 textos, 65 preguntas · 2 h 30 min',
        detalle: 'La prueba mide tareas de lectura, no definiciones. Los textos literarios son narraciones.',
        fuente: `${FUENTE}competencia-lectora`,
        ejes: [
          {
            nombre: 'Localizar',
            contenidos: [
              c('Extraer información explícita', 71),
              c('Reconocer información dicha con sinónimos o paráfrasis', 71),
            ],
          },
          {
            nombre: 'Interpretar',
            contenidos: [
              c('Relacionar partes del texto: causa, consecuencia, problema y solución', 72),
              c('Inferir el significado local y global', 72),
              c('Sintetizar ideas centrales y jerarquizar ideas', 72),
              c('Reconocer la función de ejemplos, citas y figuras retóricas', 75, 72),
            ],
          },
          {
            nombre: 'Evaluar',
            contenidos: [
              c('Determinar la intención comunicativa del emisor', 73),
              c('Juzgar la calidad, pertinencia y suficiencia de la información', 73),
              c('Juzgar la forma: registro, estructura y propósito', 73),
              c('Calificar la posición, actitud o tono del emisor', 73),
              c('Valorar recursos lingüísticos y no lingüísticos', 75),
              c('Relacionar la información con nuevos contextos', 73),
            ],
          },
          {
            nombre: 'Textos no literarios',
            contenidos: [
              c('Textos expositivos: temas, ideas principales y organización', 14),
              c('Tesis y argumentos; hechos y opiniones', 74, 18),
              c('Fallas en la argumentación: generalizaciones, prejuicios y descalificaciones', 74),
              c('Imágenes, tablas, mapas y disposición gráfica', 75),
            ],
          },
          {
            nombre: 'Textos literarios (narraciones)',
            contenidos: [
              c('Personajes: acciones, motivaciones y relaciones', 76),
              c('Tiempo, espacio y orden de los acontecimientos', 76),
              c('Narrador y su perspectiva', 76),
              c('Temas, conflictos, símbolos y tópicos literarios', 17, 76),
            ],
          },
        ],
      },
    ],
  },

  ciencias: {
    pruebas: [
      {
        nombre: 'Ciencias (módulo común + módulo electivo)',
        tipo: 'Electiva',
        formato: '80 preguntas · 2 h 40 min',
        detalle: '54 preguntas son del módulo común (Biología, Física y Química) y 26 del módulo electivo o técnico profesional.',
        fuente: `${FUENTE}ciencias`,
        ejes: [
          {
            nombre: 'Habilidades científicas',
            contenidos: [
              c('Observar y plantear preguntas e hipótesis', 77),
              c('Planificar una investigación: variables y procedimientos', 77),
              c('Procesar y analizar la evidencia', 77),
              c('Evaluar la validez y confiabilidad de una investigación', 77),
              c('Comunicar con tablas, gráficos y modelos', 77),
            ],
          },
          {
            nombre: 'Biología',
            contenidos: [
              c('Organelos y estructuras celulares; tipos de células', 46),
              c('Sistema nervioso: neurona, impulso, sinapsis y arco reflejo', 78),
              c('Drogas y cuidado del sistema nervioso', 78),
              c('Gametos, fecundación, ciclo ovárico y uterino', 79),
              c('Sexualidad humana y sistemas reproductores', 79),
              c('Métodos de control de la natalidad', 80),
              c('Infecciones de transmisión sexual (ITS)', 80),
              c('Ciclo celular y mitosis; relación con el cáncer', 81),
              c('Meiosis y variabilidad genética', 81, 28),
              c('Manipulación genética y sus aplicaciones', 83),
              c('Evidencias de la evolución; Lamarck, Darwin y Wallace', 82),
              c('Selección natural', 82),
              c('Fotosíntesis y respiración celular', 84),
              c('Flujo de energía y ciclos del carbono y oxígeno', 48, 84),
            ],
          },
          {
            nombre: 'Física',
            contenidos: [
              c('Ondas electromagnéticas: elementos y fenómenos', 85, 49),
              c('Espectro electromagnético, colores y tecnologías', 85),
              c('Espejos, lentes y formación de imágenes', 86),
              c('Movimiento rectilíneo uniforme y sus gráficos', 24),
              c('Movimiento uniformemente acelerado y sus gráficos', 87),
              c('Relatividad de Galileo', 87),
              c('Leyes de Newton y diagrama de cuerpo libre', 88, 25),
              c('Fuerza peso, normal, elástica, tensión y roce', 88),
              c('Modelos geocéntrico y heliocéntrico; Galileo y Kepler', 89),
              c('Origen y evolución del universo', 89),
              c('Deriva continental, tectónica de placas, sismos y volcanes', 51),
              c('Ley de Ohm y circuitos en serie, paralelo y mixtos', 50),
              c('Potencia, energía y eficiencia energética', 90),
              c('Instalación eléctrica domiciliaria', 90),
            ],
          },
          {
            nombre: 'Química',
            contenidos: [
              c('Sustancias puras y mezclas; propiedades físicas', 91),
              c('Separación de mezclas', 91),
              c('Modelos atómicos de Dalton, Thomson, Rutherford y Bohr', 52),
              c('Protón, neutrón, electrón, número atómico y másico', 52),
              c('Átomo de carbono: hibridación y tipos de enlace', 94),
              c('Representación de moléculas orgánicas', 94),
              c('Hidrocarburos y nomenclatura', 53),
              c('Grupos funcionales', 94),
              c('Leyes ponderales', 92),
              c('Balance de ecuaciones químicas', 27),
              c('Estequiometría: mol, masa molar y reactivo limitante', 26),
              c('Análisis porcentual, fórmula empírica y molecular', 92),
              c('Soluciones: componentes y propiedades', 54),
              c('Unidades de concentración, dilución y mezclas', 93),
              c('Solubilidad y factores que la afectan', 93),
            ],
          },
        ],
      },
    ],
  },

  historia: {
    pruebas: [
      {
        nombre: 'Historia y Ciencias Sociales',
        tipo: 'Electiva',
        formato: '65 preguntas · 2 h',
        detalle: 'Evalúa pensamiento temporal y espacial, análisis de fuentes de información y pensamiento crítico.',
        fuente: `${FUENTE}historia`,
        ejes: [
          {
            nombre: 'Historia: Mundo, América y Chile',
            contenidos: [
              c('Ideas republicanas y liberales en América y Europa (siglo XIX)', 95),
              c('Surgimiento del Estado-nación y sus impactos', 95),
              c('Formación de la República en Chile', 55),
              c('Inserción de la economía chilena en los mercados internacionales', 96),
              c('Sociedad chilena entre los siglos XIX y XX', 96),
              c('Crisis del Estado liberal: totalitarismos, populismo y Estado de bienestar', 97, 31),
              c('Orden de posguerra, descolonización, ONU y Declaración Universal', 98),
              c('Guerra Fría y sus manifestaciones', 56),
              c('América Latina: revoluciones, reformas y dictaduras', 56),
              c('Fin de la Guerra Fría, neoliberalismo y globalización', 99),
              c('Chile a mediados del siglo XX: pobreza, migración y democratización', 100),
              c('Golpe de Estado de 1973 y sus interpretaciones', 101),
              c('Modelo neoliberal en la Dictadura Militar', 101, 30),
              c('Violaciones a los Derechos Humanos y supresión del Estado de derecho', 101, 58),
              c('Recuperación y transición a la democracia', 101, 29),
            ],
          },
          {
            nombre: 'Formación ciudadana',
            contenidos: [
              c('Democracia: fundamentos, atributos y dimensiones', 57, 59),
              c('Institucionalidad democrática en Chile', 102),
              c('Medios de comunicación y nuevas tecnologías en democracia', 103),
              c('Sistema judicial y acceso a la justicia', 104),
            ],
          },
          {
            nombre: 'Sistema económico',
            contenidos: [
              c('Funcionamiento del mercado y factores que lo alteran', 105),
              c('Relaciones entre el Estado y el mercado', 106),
              c('Modelos de desarrollo e impactos sociales y ambientales', 106),
              c('Derechos laborales e instituciones que los resguardan', 107),
              c('Movimientos sociales y derechos laborales', 107),
              c('Tendencias del mundo del trabajo', 107),
            ],
          },
        ],
      },
    ],
  },

  inglés: {
    nota:
      'La PAES no incluye una prueba de Inglés. Estos contenidos te ayudan con tu desempeño escolar y con la lectura de textos y fuentes en inglés.',
    pruebas: [],
  },
}

export function getTemarioPaes(nombreAsignatura) {
  return TEMARIO_PAES[(nombreAsignatura || '').toLowerCase()] || null
}
