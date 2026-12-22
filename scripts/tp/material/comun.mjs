// Material del módulo común a las 35 especialidades técnico-profesionales (4° medio).
// En cada ejercicio la primera alternativa es la correcta; el orden final lo define mezclarAlternativas().
export default {
  especialidad: null,
  modulos: [
    {
      modulo: 'Emprendimiento y empleabilidad',
      slug: 'tp-emprendimiento-empleabilidad',
      resumen:
        'Al egresar puedes trabajar para una empresa o crear tu propio negocio. Este módulo prepara para buscar empleo, presentarse a una entrevista, conocer tus derechos laborales y dar los primeros pasos para emprender.',
      claves: [
        'Currículum vitae: datos de contacto, formación, experiencia, habilidades y referencias; breve, ordenado y sin errores.',
        'Entrevista laboral: informarse de la empresa, llegar a la hora, responder con ejemplos concretos y hacer preguntas.',
        'Derechos laborales: contrato escrito, remuneración, cotizaciones previsionales, jornada limitada, descansos y seguro de accidentes.',
        'Emprender: detectar una necesidad, diseñar una solución y validarla con clientes reales.',
        'Modelo Canvas: describe un negocio en nueve bloques (clientes, propuesta de valor, canales, relación, ingresos, recursos, actividades, socios y costos).',
        'Para formalizar un negocio: crear la empresa (por ejemplo una EIRL o una SpA en "Tu Empresa en un Día") e iniciar actividades en el SII.',
        'Habilidades valoradas: responsabilidad, trabajo en equipo, comunicación, puntualidad y disposición a aprender.',
      ],
      consejo: 'Adapta tu currículum a cada postulación: destaca primero lo que el aviso pide.',
      ejercicios: [
        ['¿Qué debe incluir un buen currículum?', ['Datos de contacto, formación, experiencia y habilidades', 'Solo una foto', 'La contraseña de tu correo', 'Tus opiniones políticas'], 'Debe ser breve, claro y sin errores.'],
        ['¿Qué conviene hacer antes de una entrevista de trabajo?', ['Informarse sobre la empresa y el cargo', 'Llegar tarde para parecer ocupado', 'No llevar documentos', 'Improvisar todas las respuestas'], 'Muestra interés y preparación.'],
        ['¿Qué describe la propuesta de valor en el modelo Canvas?', ['Por qué los clientes elegirían tu producto o servicio', 'La dirección de la empresa', 'El sueldo de los trabajadores', 'El color del logo'], 'Es el beneficio que resuelve una necesidad del cliente.'],
        ['¿Qué trámite se realiza en el SII para comenzar a vender formalmente?', ['La iniciación de actividades', 'El finiquito', 'La licencia de conducir', 'La matrícula escolar'], 'Permite emitir boletas y facturas.'],
        ['¿Cuál es un derecho laboral básico?', ['Tener un contrato de trabajo escrito', 'Trabajar sin descansos', 'No recibir cotizaciones', 'Trabajar sin seguro de accidentes'], 'El empleador debe escriturar el contrato.'],
        ['¿Qué significa validar una idea de negocio?', ['Comprobar con clientes reales que la necesitan y están dispuestos a pagar', 'Registrar el nombre en una red social', 'Pedir un préstamo de inmediato', 'Copiar a la competencia'], 'Reduce el riesgo antes de invertir.'],
      ],
    },
  ],
}
