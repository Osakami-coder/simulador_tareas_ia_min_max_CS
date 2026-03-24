// Definición de las variables del problema: los nombres de las personas a quienes se les asignarán tareas (según guía). // Línea 1
const VARIABLES = ["Ana", "Luis", "Carlos"]; // Define un arreglo con los nombres de los empleados disponibles. // Línea 2
// Definición del dominio: el conjunto de tareas posibles (T1, T2, T3) que pueden ser asignadas. // Línea 3
const DOMAIN = ["T1", "T2", "T3"]; // Define un arreglo con los códigos de las tareas a repartir. // Línea 4
 // Línea 5
// Arreglo que contiene las funciones de restricción para validar las asignaciones parciales o totales. // Línea 6
const CONSTRAINTS = [ // Inicia la definición de la lista de restricciones. // Línea 7
  (assignment) => { // Función flecha que recibe la asignación actual para validarla. // Línea 8
    // Restricciones exactas de la guía: // Línea 9
    // Ana solo tiene permiso para realizar las tareas T1 o T2. // Línea 10
    if (assignment.Ana && !["T1", "T2"].includes(assignment.Ana)) return false; // Retorna falso si Ana tiene una tarea no permitida. // Línea 11
    // Luis solo tiene permiso para realizar las tareas T1 o T3. // Línea 12
    if (assignment.Luis && !["T1", "T3"].includes(assignment.Luis)) return false; // Retorna falso si Luis tiene una tarea no permitida. // Línea 13
    // Carlos solo tiene permiso para realizar las tareas T2 o T3. // Línea 14
    if (assignment.Carlos && !["T2", "T3"].includes(assignment.Carlos)) return false; // Retorna falso si Carlos tiene una tarea no permitida. // Línea 15
 // Línea 16
    // Obtiene todos los valores (tareas) asignados actualmente en este paso. // Línea 17
    const values = Object.values(assignment); // Extrae solo los nombres de las tareas del objeto de asignación. // Línea 18
    // Crea un conjunto (Set) para detectar si hay tareas duplicadas (cada tarea debe ser única por persona). // Línea 19
    const uniqueValues = new Set(values); // Convierte la lista de tareas en un conjunto de valores únicos. // Línea 20
    // Si hay menos valores únicos que asignaciones totales, significa que alguien repitió tarea. // Línea 21
    if (values.length !== uniqueValues.size) return false; // Retorna falso si hay duplicados detectados. // Línea 22
 // Línea 23
    // Si todas las condiciones anteriores se cumplen, la asignación actual es válida. // Línea 24
    return true; // Retorna verdadero indicando que la asignación es correcta hasta ahora. // Línea 25
  } // Fin de la función de validación. // Línea 26
]; // Fin del arreglo de restricciones. // Línea 27
 // Línea 28
// Objeto de estado global que mantiene el progreso del simulador y los datos del algoritmo CSP. // Línea 29
let state = { // Declaración del objeto state. // Línea 30
  assignment: {}, // Inicializa el objeto de asignaciones como vacío. // Línea 31
  domains: { // Define los dominios iniciales permitidos para cada persona. // Línea 32
    Ana: ["T1", "T2"], // Ana empieza con T1 y T2 como opciones. // Línea 33
    Luis: ["T1", "T3"], // Luis empieza con T1 y T3 como opciones. // Línea 34
    Carlos: ["T2", "T3"] // Carlos empieza con T2 y T3 como opciones. // Línea 35
  }, // Fin de la definición de dominios iniciales. // Línea 36
  unassigned: [...VARIABLES], // Crea una copia de la lista de variables para rastrear las no asignadas. // Línea 37
  steps: [], // Inicializa una lista vacía para guardar los pasos del algoritmo. // Línea 38
  currentStepIndex: -1, // Inicializa el índice del paso actual en -1 (ninguno). // Línea 39
  solutions: [], // Inicializa una lista vacía para guardar las soluciones encontradas. // Línea 40
  isFinished: false // Establece que el algoritmo no ha terminado todavía. // Línea 41
}; // Fin del objeto state. // Línea 42
 // Línea 43
// Referencias a los elementos del DOM (interfaz de usuario). // Línea 44
const btnNext = document.getElementById('btn-next'); // Obtiene el botón "Siguiente" por su ID. // Línea 45
const btnPlay = document.getElementById('btn-play'); // Obtiene el botón "Auto" por su ID. // Línea 46
const btnReset = document.getElementById('btn-reset'); // Obtiene el botón "Reiniciar" por su ID. // Línea 47
const speedRange = document.getElementById('speed-range'); // Obtiene el slider de velocidad por su ID. // Línea 48
const speedVal = document.getElementById('speed-val'); // Obtiene el texto que muestra la velocidad por su ID. // Línea 49
const progressBar = document.getElementById('progress-bar'); // Obtiene el elemento de la barra de progreso por su ID. // Línea 50
const stepCounter = document.getElementById('step-counter'); // Obtiene el texto del contador de pasos por su ID. // Línea 51
const statusText = document.getElementById('status-text'); // Obtiene el texto de estado principal por su ID. // Línea 52
const logicExplanation = document.getElementById('logic-explanation'); // Obtiene el panel de explicación lógica por su ID. // Línea 53
const variablesContainer = document.getElementById('variables-container'); // Obtiene el contenedor de tarjetas de personas. // Línea 54
const logContainer = document.getElementById('log-container'); // Obtiene el contenedor del log tipo terminal. // Línea 55
const solutionsContainer = document.getElementById('solutions-container'); // Obtiene el contenedor de soluciones finales. // Línea 56
const playText = document.getElementById('play-text'); // Obtiene el texto dentro del botón de reproducción. // Línea 57
 // Línea 58
// Variables para el control de la reproducción automática. // Línea 59
let playInterval = null; // Variable para guardar la referencia al temporizador del auto-play. // Línea 60
let speed = 500; // Define la velocidad de reproducción inicial en 500ms. // Línea 61
 // Línea 62
// Función de inicialización que prepara el estado y ejecuta el algoritmo por primera vez. // Línea 63
function init() { // Inicio de la función init. // Línea 64
  state = { // Reinicia completamente el objeto state. // Línea 65
    assignment: {}, // Vacía las asignaciones. // Línea 66
    domains: { // Restaura los dominios originales de la guía. // Línea 67
      Ana: ["T1", "T2"], // Restaura opciones de Ana. // Línea 68
      Luis: ["T1", "T3"], // Restaura opciones de Luis. // Línea 69
      Carlos: ["T2", "T3"] // Restaura opciones de Carlos. // Línea 70
    }, // Fin de restauración de dominios. // Línea 71
    unassigned: [...VARIABLES], // Restaura la lista de personas pendientes de asignación. // Línea 72
    steps: [], // Limpia el historial de pasos anterior. // Línea 73
    currentStepIndex: -1, // Reinicia el contador de pasos. // Línea 74
    solutions: [], // Limpia las soluciones encontradas anteriormente. // Línea 75
    isFinished: false // Indica que el proceso vuelve a empezar. // Línea 76
  }; // Fin del reinicio de state. // Línea 77
   // Línea 78
  // Llama a la función recursiva de Backtracking para pre-generar todos los pasos del simulador. // Línea 79
  generateBacktrackingSteps({}, state.domains, [...VARIABLES]); // Ejecuta el algoritmo de búsqueda. // Línea 80
   // Línea 81
  updateControls(); // Llama a la función para habilitar/deshabilitar botones según el estado. // Línea 82
  render(); // Llama a la función para dibujar la interfaz gráfica inicial. // Línea 83
  logicExplanation.textContent = 'Aquí aparecerá la explicación detallada de la propagación de restricciones.'; // Texto inicial. // Línea 84
  log("Simulador listo. Presiona 'Siguiente' o 'Auto'.", 'system'); // Escribe el mensaje de bienvenida en el log. // Línea 85
} // Fin de la función init. // Línea 86
 // Línea 87
// Agrega un mensaje al contenedor de log con un estilo visual según su tipo. // Línea 88
function log(msg, type = 'normal') { // Inicio de la función log con parámetros de mensaje y tipo. // Línea 89
  const div = document.createElement('div'); // Crea un nuevo elemento div para el mensaje. // Línea 90
  const colors = { // Mapa de colores CSS según la categoría del mensaje. // Línea 91
    'system': 'text-gray-400', // Color gris para mensajes del sistema. // Línea 92
    'try': 'text-orange-300', // Color naranja claro para intentos de asignación. // Línea 93
    'invalid': 'text-red-500', // Color rojo para errores de restricción. // Línea 94
    'propagation': 'text-orange-500', // Color naranja fuerte para propagación exitosa. // Línea 95
    'backtrack': 'text-gray-500', // Color gris oscuro para retrocesos. // Línea 96
    'solution': 'text-orange-500 font-bold' // Color naranja negrita para soluciones. // Línea 97
  }; // Fin del mapa de colores. // Línea 98
  div.className = colors[type] || 'text-green-400'; // Aplica la clase de color o verde por defecto. // Línea 99
  div.textContent = `> ${msg}`; // Agrega el símbolo ">" al inicio del mensaje de consola. // Línea 100
  logContainer.appendChild(div); // Inserta el mensaje en el contenedor del log. // Línea 101
  logContainer.scrollTop = logContainer.scrollHeight; // Desplaza el scroll automáticamente al final. // Línea 102
} // Fin de la función log. // Línea 103
 // Línea 104
// Algoritmo de Backtracking con Forward Checking para resolver el CSP. // Línea 105
function generateBacktrackingSteps(assignment, domains, unassigned) { // Función recursiva principal del algoritmo. // Línea 106
  // Caso Base: Si ya no hay variables por asignar, hemos llegado a una solución. // Línea 107
  if (unassigned.length === 0) { // Comprueba si todas las personas tienen tarea. // Línea 108
    state.steps.push({ // Registra el éxito como un paso de solución. // Línea 109
      type: 'solution', // Tipo de paso: solución. // Línea 110
      assignment: { ...assignment }, // Guarda una copia de la asignación final. // Línea 111
      domains: JSON.parse(JSON.stringify(domains)), // Guarda el estado final de los dominios. // Línea 112
      message: "¡SOLUCIÓN ENCONTRADA!", // Mensaje de éxito. // Línea 113
      logic: "POR QUÉ: Se han asignado todas las personas a tareas únicas sin violar ninguna restricción individual ni global. Esta combinación es válida." // Explicación. // Línea 114
    }); // Fin del registro de paso. // Línea 115
    return; // Sale de la recursión actual. // Línea 116
  } // Fin de la condición de solución. // Línea 117
 // Línea 118
  const variable = unassigned[0]; // Elige la primera persona de la lista de pendientes. // Línea 119
  const remainingVariables = unassigned.slice(1); // Obtiene la lista de personas que siguen después de esta. // Línea 120
 // Línea 121
  // Prueba cada valor posible dentro del dominio de la persona actual. // Línea 122
  for (const value of domains[variable]) { // Bucle que recorre las tareas permitidas para la persona. // Línea 123
    const newAssignment = { ...assignment, [variable]: value }; // Crea una nueva asignación incluyendo la prueba actual. // Línea 124
     // Línea 125
    // Paso: Intento de asignación. // Línea 126
    state.steps.push({ // Registra el intento en la lista de pasos. // Línea 127
      type: 'try', // Tipo de paso: intento. // Línea 128
      variable, // Nombre de la persona involucrada. // Línea 129
      value, // Tarea que se intenta asignar. // Línea 130
      assignment: { ...assignment, [variable]: value }, // Estado provisional de la asignación. // Línea 131
      domains: JSON.parse(JSON.stringify(domains)), // Copia de los dominios en este momento. // Línea 132
      message: `Intentando asignar ${value} a ${variable}.`, // Mensaje del intento. // Línea 133
      logic: `PASO: Probamos asignar ${value} a ${variable} porque es una opción disponible en su dominio inicial.` // Explicación. // Línea 134
    }); // Fin del registro del intento. // Línea 135
 // Línea 136
    // Verifica si la asignación cumple con las restricciones directas (permisos de tarea). // Línea 137
    const isValid = checkConstraints(newAssignment); // Llama a la función de validación de reglas. // Línea 138
 // Línea 139
    if (!isValid) { // Si la asignación viola alguna regla. // Línea 140
      state.steps.push({ // Registra el error en la lista de pasos. // Línea 141
        type: 'invalid', // Tipo de paso: inválido. // Línea 142
        variable, // Nombre de la persona. // Línea 143
        value, // Tarea fallida. // Línea 144
        assignment: { ...assignment }, // Revierte visualmente a la asignación anterior. // Línea 145
        domains: JSON.parse(JSON.stringify(domains)), // Mantiene los dominios iguales. // Línea 146
        message: `Fallo de restricción directa.`, // Mensaje de fallo. // Línea 147
        logic: `POR QUÉ: ${variable} no tiene permitido realizar la tarea ${value} según la tabla de restricciones, o la tarea ya fue tomada por alguien más.` // Explicación del fallo. // Línea 148
      }); // Fin del registro de error. // Línea 149
      continue; // Salta al siguiente valor disponible en el bucle for. // Línea 150
    } // Fin de la validación directa. // Línea 151
 // Línea 152
    // PROPAGACIÓN DE RESTRICCIONES (Forward Checking). // Línea 153
    const newDomains = JSON.parse(JSON.stringify(domains)); // Crea una copia profunda de los dominios actuales. // Línea 154
    newDomains[variable] = [value]; // Fija el valor elegido como la única opción para esta persona. // Línea 155
     // Línea 156
    let propagationSuccess = true; // Inicializa la bandera de éxito de propagación. // Línea 157
    let propagationMsg = `Propagando restricción: ${value} eliminado.`; // Mensaje de propagación. // Línea 158
    let logicMsg = `POR QUÉ: Como ${variable} tomó la tarea ${value}, eliminamos ${value} de las opciones de los demás para evitar duplicados.`; // Explicación. // Línea 159
 // Línea 160
    // Elimina la tarea asignada de los dominios de todas las demás personas. // Línea 161
    for (const otherVar of remainingVariables) { // Recorre las personas que aún no tienen tarea. // Línea 162
      newDomains[otherVar] = newDomains[otherVar].filter(v => v !== value); // Filtra y quita la tarea recién ocupada. // Línea 163
       // Línea 164
      // Si el dominio de alguien queda vacío, esta rama es inviable. // Línea 165
      if (newDomains[otherVar].length === 0) { // Comprueba si alguien se quedó sin opciones. // Línea 166
        propagationSuccess = false; // Marca el fallo de la propagación. // Línea 167
        propagationMsg = `¡Fallo de propagación!`; // Actualiza el mensaje a uno de error. // Línea 168
        logicMsg = `POR QUÉ: Al asignar ${value} a ${variable}, la persona ${otherVar} se quedó sin opciones válidas en su dominio. Debemos retroceder.`; // Explicación del fallo. // Línea 169
        break; // Sale del bucle de propagación anticipadamente. // Línea 170
      } // Fin de la condición de dominio vacío. // Línea 171
    } // Fin del bucle de propagación. // Línea 172
 // Línea 173
    // Paso: Resultado de la propagación. // Línea 174
    state.steps.push({ // Registra el resultado del filtrado en la lista de pasos. // Línea 175
      type: propagationSuccess ? 'propagation' : 'propagation-fail', // Tipo: éxito o fallo de propagación. // Línea 176
      variable, // Persona actual. // Línea 177
      value, // Tarea asignada. // Línea 178
      assignment: { ...newAssignment }, // Estado actual de la asignación. // Línea 179
      domains: newDomains, // Nuevos dominios filtrados. // Línea 180
      message: propagationMsg, // Mensaje dinámico según el éxito. // Línea 181
      logic: logicMsg // Explicación dinámica. // Línea 182
    }); // Fin del registro de propagación. // Línea 183
 // Línea 184
    if (propagationSuccess) { // Si no hubo fallos y todos siguen teniendo opciones. // Línea 185
      generateBacktrackingSteps(newAssignment, newDomains, remainingVariables); // Llama recursivamente para la siguiente persona. // Línea 186
       // Línea 187
      // Paso: Backtrack (Retroceso) después de explorar. // Línea 188
      state.steps.push({ // Registra el retroceso cuando la recursión vuelve. // Línea 189
        type: 'backtrack', // Tipo de paso: retroceso. // Línea 190
        variable, // Persona de la cual se está retrocediendo. // Línea 191
        value, // Tarea que se está deshaciendo. // Línea 192
        assignment: { ...assignment }, // Restaura visualmente la asignación previa. // Línea 193
        domains: JSON.parse(JSON.stringify(domains)), // Restaura visualmente los dominios previos. // Línea 194
        message: `Retrocediendo desde ${variable}.`, // Mensaje de retroceso. // Línea 195
        logic: `PASO: Ya exploramos todas las posibilidades con ${variable} = ${value}. Deshacemos esta asignación para probar la siguiente opción.` // Explicación. // Línea 196
      }); // Fin del registro de retroceso. // Línea 197
    } // Fin de la condición de propagación exitosa. // Línea 198
  } // Fin del bucle for de valores del dominio. // Línea 199
} // Fin de la función generateBacktrackingSteps. // Línea 200
 // Línea 201
// Verifica si una asignación cumple con todas las funciones de CONSTRAINTS. // Línea 202
function checkConstraints(assignment) { // Inicio de la función checkConstraints. // Línea 203
  return CONSTRAINTS.every(c => c(assignment)); // Retorna verdadero si todas las reglas de la lista pasan. // Línea 204
} // Fin de la función checkConstraints. // Línea 205
 // Línea 206
// Función que actualiza la interfaz visual del simulador. // Línea 207
function render() { // Inicio de la función render. // Línea 208
  const currentStep = state.steps[state.currentStepIndex] || { // Obtiene el paso actual o un objeto base inicial. // Línea 209
    assignment: {}, // Asignación vacía por defecto. // Línea 210
    domains: state.domains, // Dominios originales por defecto. // Línea 211
    message: "Estado Inicial." // Mensaje por defecto. // Línea 212
  }; // Fin de la obtención del paso actual. // Línea 213
 // Línea 214
  statusText.textContent = currentStep.message; // Muestra el mensaje del paso actual en el encabezado del panel. // Línea 215
   // Línea 216
  // Calcula el porcentaje de la barra de progreso. // Línea 217
  const progress = state.steps.length > 0 ? ((state.currentStepIndex + 1) / state.steps.length) * 100 : 0; // Fórmula de porcentaje. // Línea 218
  progressBar.style.width = `${progress}%`; // Aplica el ancho calculado a la barra naranja. // Línea 219
  stepCounter.textContent = `Paso ${state.currentStepIndex + 1} / ${state.steps.length}`; // Muestra el número de paso actual. // Línea 220
 // Línea 221
  variablesContainer.innerHTML = ''; // Limpia las tarjetas visuales de las personas en el DOM. // Línea 222
  VARIABLES.forEach(v => { // Itera por cada empleado para crear su tarjeta. // Línea 223
    const isAssigned = currentStep.assignment[v]; // Comprueba si el empleado tiene una tarea en este paso. // Línea 224
    const domain = currentStep.domains[v]; // Obtiene la lista de tareas posibles para este empleado ahora. // Línea 225
    const isCurrentVar = currentStep.variable === v; // Comprueba si esta persona es el foco actual del algoritmo. // Línea 226
     // Línea 227
    const card = document.createElement('div'); // Crea un contenedor div para la tarjeta. // Línea 228
    card.className = `p-4 rounded-lg border-2 transition-all duration-300 ${isAssigned ? 'assigned border-orange-500 shadow-sm' : 'bg-gray-800 border-gray-700 text-gray-300'} ${isCurrentVar ? 'ring-2 ring-orange-500 shadow-lg' : ''}`; // Aplica estilos según el estado. // Línea 229
     // Línea 230
    // Genera el HTML interno de la tarjeta con las tareas y sus estados (tachado o disponible). // Línea 231
    card.innerHTML = ` 
      <div class="flex justify-between items-center mb-2"> 
        <h3 class="font-bold text-lg ${isAssigned ? 'text-white' : 'text-orange-400'}">${v}</h3> 
        ${isCurrentVar ? '<span class="text-[10px] bg-orange-900 text-orange-200 px-1 rounded font-bold uppercase">Actual</span>' : ''} 
      </div> 
      <div class="flex flex-wrap gap-2"> 
        ${DOMAIN.map(task => { // Mapea todas las tareas posibles para mostrar sus estados. // Línea 232
          const inDomain = domain.includes(task); // ¿La tarea aún es una opción válida? // Línea 233
          const assignedToMe = currentStep.assignment[v] === task; // ¿Es la tarea que tiene asignada? // Línea 234
          return ` 
            <span class="px-2 py-1 text-xs rounded border transition-all ${assignedToMe ? 'bg-orange-600 text-white font-bold border-orange-700' : inDomain ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-black text-gray-600 border-gray-800 line-through opacity-50'}"> 
              ${task} 
            </span> 
          `; // Retorna el span con estilos de color: naranja si asignada, gris si posible, negro/tachado si imposible. // Línea 235
        }).join('')} 
      </div> 
    `; // Fin de la plantilla de la tarjeta. // Línea 236
    variablesContainer.appendChild(card); // Inserta la tarjeta terminada en el contenedor de la página. // Línea 237
  }); // Fin del recorrido de empleados. // Línea 238
 // Línea 239
  // Si el paso es una solución, la agrega al panel de soluciones. // Línea 240
  if (currentStep.type === 'solution') { // Comprueba si llegamos a un final exitoso. // Línea 241
    const solStr = JSON.stringify(currentStep.assignment); // Convierte la solución a texto para compararla. // Línea 242
    if (!state.solutions.includes(solStr)) { // Si esta solución no se ha mostrado antes visualmente. // Línea 243
      state.solutions.push(solStr); // La agrega a la lista de soluciones registradas. // Línea 244
      const solCard = document.createElement('div'); // Crea un elemento para la tarjeta de solución. // Línea 245
      solCard.className = "p-3 bg-gray-800 border border-orange-500 rounded text-xs font-mono shadow-sm animate-bounce text-white"; // Aplica estilos y animación. // Línea 246
      solCard.innerHTML = `<strong>SOLUCIÓN #${state.solutions.length}</strong><br>` +  // Título de la solución. // Línea 247
        Object.entries(currentStep.assignment).map(([p, t]) => `<span class="text-orange-400">${p}</span>: ${t}`).join('<br>'); // Muestra cada asignación. // Línea 248
      solutionsContainer.appendChild(solCard); // Agrega la tarjeta al panel de resultados. // Línea 249
    } // Fin de la condición de solución nueva. // Línea 250
  } // Fin de la condición de tipo solución. // Línea 251
} // Fin de la función render. // Línea 252
 // Línea 253
// Avanza un paso en la secuencia de la simulación. // Línea 254
function nextStep() { // Inicio de la función nextStep. // Línea 255
  if (state.currentStepIndex < state.steps.length - 1) { // Verifica si aún quedan pasos por mostrar. // Línea 256
    state.currentStepIndex++; // Sube el contador al siguiente índice. // Línea 257
    const step = state.steps[state.currentStepIndex]; // Obtiene los datos del paso que toca mostrar. // Línea 258
    log(step.message, step.type); // Envía el mensaje y el tipo al log de la terminal. // Línea 259
    logicExplanation.textContent = step.logic || ''; // Actualiza el panel inferior con el "por qué". // Línea 260
    render(); // Llama a redibujar toda la interfaz. // Línea 261
    return true; // Indica que se pudo avanzar. // Línea 262
  } else { // Si ya no hay más pasos en el historial. // Línea 263
    log("Búsqueda finalizada.", 'system'); // Escribe el fin en el log. // Línea 264
    stopAutoPlay(); // Apaga la reproducción automática. // Línea 265
    updateControls(); // Actualiza el estado visual de los botones. // Línea 266
    return false; // Indica que se llegó al final. // Línea 267
  } // Fin de la condición de pasos disponibles. // Línea 268
} // Fin de la función nextStep. // Línea 269
 // Línea 270
// Habilita o deshabilita botones según el estado de la simulación. // Línea 271
function updateControls() { // Inicio de la función updateControls. // Línea 272
  const isEnd = state.currentStepIndex >= state.steps.length - 1; // Booleano que indica si estamos al final. // Línea 273
  btnNext.disabled = isEnd; // Apaga el botón Siguiente si ya terminó. // Línea 274
  btnNext.classList.toggle('opacity-50', isEnd); // Cambia la opacidad visual si está deshabilitado. // Línea 275
   // Línea 276
  if (isEnd) { // Si es el final de la búsqueda. // Línea 277
    btnPlay.disabled = true; // Apaga el botón de Auto. // Línea 278
    btnPlay.classList.add('opacity-50', 'cursor-not-allowed'); // Cambia el cursor y opacidad del botón Auto. // Línea 279
  } // Fin de la condición de final. // Línea 280
} // Fin de la función updateControls. // Línea 281
 // Línea 282
// Inicia el ciclo de reproducción automática. // Línea 283
function startAutoPlay() { // Inicio de la función startAutoPlay. // Línea 284
  playText.textContent = "Parar"; // Cambia el texto del botón de "Auto" a "Parar". // Línea 285
  btnPlay.classList.replace('bg-green-600', 'bg-red-600'); // Cambia el fondo verde por rojo. // Línea 286
  btnPlay.classList.replace('hover:bg-green-700', 'hover:bg-red-700'); // Cambia el estilo de hover. // Línea 287
   // Línea 288
  playInterval = setInterval(() => { // Crea un intervalo repetitivo. // Línea 289
    if (!nextStep()) { // Intenta avanzar un paso; si no puede (porque terminó). // Línea 290
      stopAutoPlay(); // Llama a detener el ciclo. // Línea 291
    } // Fin de la condición de avance. // Línea 292
  }, speed); // Ejecuta cada X milisegundos según la variable speed. // Línea 293
} // Fin de la función startAutoPlay. // Línea 294
 // Línea 295
// Detiene el ciclo de reproducción automática. // Línea 296
function stopAutoPlay() { // Inicio de la función stopAutoPlay. // Línea 297
  if (playInterval) { // Si existe un intervalo corriendo actualmente. // Línea 298
    clearInterval(playInterval); // Cancela el intervalo de JavaScript. // Línea 299
    playInterval = null; // Limpia la variable de referencia. // Línea 300
  } // Fin de la condición de intervalo activo. // Línea 301
  playText.textContent = "Auto"; // Restaura el texto del botón a "Auto". // Línea 302
  btnPlay.classList.replace('bg-red-600', 'bg-green-600'); // Restaura el color de fondo a verde. // Línea 303
  btnPlay.classList.replace('hover:bg-red-700', 'hover:bg-green-700'); // Restaura el estilo de hover. // Línea 304
} // Fin de la función stopAutoPlay. // Línea 305
 // Línea 306
// Evento: Avanzar manualmente. // Línea 307
btnNext.addEventListener('click', () => { // Escucha el click del botón Siguiente. // Línea 308
  stopAutoPlay(); // Apaga el Auto-play si el usuario decide avanzar a mano. // Línea 309
  nextStep(); // Llama a la función para avanzar un solo paso. // Línea 310
  updateControls(); // Actualiza el estado de los botones. // Línea 311
}); // Fin del evento click siguiente. // Línea 312
 // Línea 313
// Evento: Activar/Desactivar reproducción automática. // Línea 314
btnPlay.addEventListener('click', () => { // Escucha el click del botón Auto/Parar. // Línea 315
  if (playInterval) { // Si ya se está reproduciendo. // Línea 316
    stopAutoPlay(); // Lo detiene. // Línea 317
  } else { // Si está detenido. // Línea 318
    startAutoPlay(); // Lo inicia. // Línea 319
  } // Fin de la condición de reproducción. // Línea 320
}); // Fin del evento click auto. // Línea 321
 // Línea 322
// Evento: Reiniciar simulador. // Línea 323
btnReset.addEventListener('click', () => { // Escucha el click del botón Reiniciar. // Línea 324
  stopAutoPlay(); // Detiene cualquier reproducción activa. // Línea 325
  solutionsContainer.innerHTML = ''; // Borra todas las tarjetas de soluciones de la pantalla. // Línea 326
  logContainer.innerHTML = ''; // Limpia todo el historial de la terminal log. // Línea 327
  btnNext.disabled = false; // Vuelve a habilitar el botón Siguiente. // Línea 328
  btnNext.classList.remove('opacity-50', 'cursor-not-allowed'); // Restaura el estilo visual del botón. // Línea 329
  btnPlay.disabled = false; // Vuelve a habilitar el botón Auto. // Línea 330
  btnPlay.classList.remove('opacity-50', 'cursor-not-allowed'); // Restaura el estilo visual del botón Auto. // Línea 331
  init(); // Llama a la función init para reconstruir el estado inicial. // Línea 332
}); // Fin del evento click reiniciar. // Línea 333
 // Línea 334
// Evento: Cambiar velocidad de la animación. // Línea 335
speedRange.addEventListener('input', (e) => { // Escucha cuando el usuario mueve el slider. // Línea 336
  speed = parseInt(e.target.value); // Obtiene el nuevo valor del slider y lo convierte a entero. // Línea 337
  speedVal.textContent = speed; // Actualiza el número de milisegundos mostrado en la UI. // Línea 338
  if (playInterval) { // Si la reproducción automática está activa. // Línea 339
    stopAutoPlay(); // La detiene momentáneamente. // Línea 340
    startAutoPlay(); // La reinicia inmediatamente con la nueva velocidad de intervalo. // Línea 341
  } // Fin de la condición de intervalo activo. // Línea 342
}); // Fin del evento input de velocidad. // Línea 343
 // Línea 344
// Ejecución inicial al cargar el script. // Línea 345
init(); // Llama a la función init para arrancar el simulador por primera vez. // Línea 346
