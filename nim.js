// Definición del estado inicial del juego de Nim [1, 3] según la guía (Fila 1: 1 ficha, Fila 2: 3 fichas). // Línea 1
const INITIAL_STATE = [1, 3]; // Define la constante con el arreglo que representa las fichas iniciales. // Línea 2
 // Línea 3
// Variables globales para el manejo del árbol y el simulador de pasos. // Línea 4
let treeRoot = null; // Variable para almacenar el nodo raíz del árbol de búsqueda. // Línea 5
let steps = []; // Arreglo para guardar la secuencia de pasos de la simulación. // Línea 6
let currentStepIndex = -1; // Índice entero para controlar en qué paso de la animación nos encontramos. // Línea 7
 // Línea 8
// Referencias a los elementos del DOM (interfaz de usuario). // Línea 9
const btnGenerate = document.getElementById('btn-generate'); // Obtiene el botón para generar el árbol por su ID. // Línea 10
const btnNext = document.getElementById('btn-next'); // Obtiene el botón para avanzar al siguiente paso por su ID. // Línea 11
const btnPlay = document.getElementById('btn-play'); // Obtiene el botón de reproducción automática por su ID. // Línea 12
const btnReset = document.getElementById('btn-reset'); // Obtiene el botón para reiniciar el simulador por su ID. // Línea 13
const statusText = document.getElementById('status-text'); // Obtiene el elemento de texto de estado por su ID. // Línea 14
const treeRootContainer = document.getElementById('tree-root'); // Obtiene el contenedor visual del árbol por su ID. // Línea 15
const alphaValEl = document.getElementById('alpha-val'); // Obtiene el elemento que muestra el valor de Alfa. // Línea 16
const betaValEl = document.getElementById('beta-val'); // Obtiene el elemento que muestra el valor de Beta. // Línea 17
const logicExplanation = document.getElementById('logic-explanation'); // Obtiene el panel de explicación lógica por su ID. // Línea 18
const playText = document.getElementById('play-text'); // Obtiene el elemento de texto dentro del botón de reproducción. // Línea 19
const speedRange = document.getElementById('speed-range'); // Obtiene el control deslizante de velocidad por su ID. // Línea 20
const speedVal = document.getElementById('speed-val'); // Obtiene el elemento que muestra el valor numérico de velocidad. // Línea 21
 // Línea 22
// Variables para el control de la reproducción automática. // Línea 23
let playInterval = null; // Variable para almacenar el ID del intervalo de tiempo de la reproducción. // Línea 24
let speed = 500; // Define la velocidad inicial de la animación en milisegundos. // Línea 25
 // Línea 26
// Función principal de inicialización para resetear el estado del simulador. // Línea 27
function init() { // Inicio de la función init. // Línea 28
    treeRootContainer.innerHTML = ''; // Borra todo el contenido HTML del contenedor del árbol. // Línea 29
    statusText.textContent = 'Haz clic en "Generar Árbol" para iniciar el análisis Minimax.'; // Establece el texto de bienvenida. // Línea 30
    logicExplanation.textContent = 'Aquí aparecerá la justificación lógica de cada movimiento.'; // Establece la explicación por defecto. // Línea 31
    btnNext.disabled = true; // Deshabilita el botón "Siguiente" al inicio. // Línea 32
    btnPlay.disabled = true; // Deshabilita el botón "Auto" al inicio. // Línea 33
    steps = []; // Limpia el arreglo de pasos registrados. // Línea 34
    currentStepIndex = -1; // Reinicia el contador de pasos a su valor inicial. // Línea 35
    treeRoot = null; // Elimina el árbol generado anteriormente de la memoria. // Línea 36
    alphaValEl.textContent = '-∞'; // Restablece visualmente el valor de Alfa a menos infinito. // Línea 37
    betaValEl.textContent = '∞'; // Restablece visualmente el valor de Beta a infinito. // Línea 38
    stopAutoPlay(); // Llama a la función para detener cualquier animación automática activa. // Línea 39
} // Fin de la función init. // Línea 40
 // Línea 41
// Clase para representar un nodo en el árbol de búsqueda Minimax. // Línea 42
class Node { // Declaración de la clase Node. // Línea 43
    constructor(state, player, depth, parent = null) { // Constructor que recibe estado, jugador, profundidad y padre. // Línea 44
        this.state = [...state]; // Almacena una copia del estado del tablero (arreglo de fichas). // Línea 45
        this.player = player; // Guarda si el turno en este nodo es de 'MAX' o 'MIN'. // Línea 46
        this.depth = depth; // Guarda el nivel de profundidad del nodo en el árbol. // Línea 47
        this.parent = parent; // Guarda la referencia al nodo padre. // Línea 48
        this.children = []; // Inicializa una lista vacía para guardar los nodos hijos. // Línea 49
        this.value = null; // Inicializa el valor Minimax del nodo como nulo. // Línea 50
        this.alpha = -Infinity; // Inicializa el valor Alfa del nodo como menos infinito. // Línea 51
        this.beta = Infinity; // Inicializa el valor Beta del nodo como infinito. // Línea 52
        this.isPruned = false; // Indica por defecto que el nodo no ha sido podado. // Línea 53
        this.isTerminal = this.checkTerminal(); // Llama a checkTerminal para saber si el juego termina aquí. // Línea 54
        this.id = Math.random().toString(36).substr(2, 9); // Genera una cadena aleatoria única para identificar el nodo. // Línea 55
    } // Fin del constructor. // Línea 56
 // Línea 57
    // Método para verificar si el estado es terminal (todas las filas están vacías). // Línea 58
    checkTerminal() { // Inicio del método checkTerminal. // Línea 59
        return this.state[0] === 0 && this.state[1] === 0; // Retorna verdadero si ambas filas tienen cero fichas. // Línea 60
    } // Fin del método checkTerminal. // Línea 61
 // Línea 62
    // Método para generar todos los movimientos posibles (hijos) desde el estado actual. // Línea 63
    generateChildren() { // Inicio del método generateChildren. // Línea 64
        if (this.isTerminal) return; // Si el estado es final, no genera más movimientos y sale. // Línea 65
        const nextPlayer = this.player === 'MAX' ? 'MIN' : 'MAX'; // Determina quién juega en el siguiente nivel. // Línea 66
         // Línea 67
        // Itera sobre cada fila del juego (en este caso, 2 filas). // Línea 68
        for (let fila = 0; fila < this.state.length; fila++) { // Bucle para recorrer las filas del tablero. // Línea 69
            const objetosEnFila = this.state[fila]; // Obtiene la cantidad de fichas disponibles en la fila actual. // Línea 70
            // Genera movimientos quitando desde 1 hasta todas las fichas disponibles en la fila. // Línea 71
            for (let quitar = 1; quitar <= objetosEnFila; quitar++) { // Bucle para cada cantidad posible de fichas a quitar. // Línea 72
                const newState = [...this.state]; // Crea una copia del estado actual para modificarlo. // Línea 73
                newState[fila] -= quitar; // Resta la cantidad de fichas elegida de la fila correspondiente. // Línea 74
                // Agrega el nuevo estado como un nodo hijo al árbol. // Línea 75
                this.children.push(new Node(newState, nextPlayer, this.depth + 1, this)); // Crea el nuevo nodo hijo. // Línea 76
            } // Fin del bucle de quitar fichas. // Línea 77
        } // Fin del bucle de filas. // Línea 78
    } // Fin del método generateChildren. // Línea 79
} // Fin de la clase Node. // Línea 80
 // Línea 81
// Implementación del Algoritmo Minimax con Poda Alfa-Beta y registro de pasos explicativos. // Línea 82
function minimax(node, alpha, beta, isMaximizing) { // Función recursiva minimax con parámetros de poda. // Línea 83
    node.alpha = alpha; // Asigna el valor Alfa actual al nodo. // Línea 84
    node.beta = beta; // Asigna el valor Beta actual al nodo. // Línea 85
 // Línea 86
    // Registro del paso: Visita de un nuevo nodo en el árbol. // Línea 87
    steps.push({ // Agrega un objeto de paso al arreglo de steps. // Línea 88
        type: 'visit', // Define el tipo de paso como visita. // Línea 89
        node: node, // Guarda la referencia al nodo visitado. // Línea 90
        alpha: alpha, // Guarda el valor Alfa en ese momento. // Línea 91
        beta: beta, // Guarda el valor Beta en ese momento. // Línea 92
        message: `Visitando estado [${node.state}].`, // Crea el mensaje descriptivo del estado. // Línea 93
        logic: node.player === 'MAX'  // Inicia la lógica de explicación según el jugador. // Línea 94
            ? `MAX analiza el estado [${node.state}]. Su objetivo es elegir el movimiento que le asegure llegar a un estado +1 (Victoria).` // Mensaje si es MAX. // Línea 95
            : `MIN analiza el estado [${node.state}]. Su objetivo es elegir el movimiento que limite a MAX a un valor -1 (Derrota para MAX).` // Mensaje si es MIN. // Línea 96
    }); // Fin del registro de paso. // Línea 97
 // Línea 98
    // Caso base: Si el nodo es terminal (fin del juego). // Línea 99
    if (node.isTerminal) { // Comprueba si el juego ha terminado. // Línea 100
        // En Nim normal, quien toma la última ficha gana. // Línea 101
        // Si es el turno de MIN al llegar a [0,0], significa que MAX tomó la última ficha. // Línea 102
        node.value = (node.player === 'MIN') ? 1 : -1; // Asigna +1 si gana MAX, -1 si gana MIN. // Línea 103
        steps.push({ // Registra el paso terminal en la secuencia. // Línea 104
            type: 'terminal', // Define el tipo de paso como terminal. // Línea 105
            node: node, // Guarda la referencia al nodo final. // Línea 106
            value: node.value, // Guarda el valor de victoria/derrota. // Línea 107
            message: `¡Estado terminal alcanzado! [${node.state}].`, // Crea el mensaje de fin de juego. // Línea 108
            logic: node.value === 1  // Explica quién ganó según el valor. // Línea 109
                ? `MAX tomó la última ficha. El valor asignado es +1 (MAX gana).` // Mensaje si gana MAX. // Línea 110
                : `MIN tomó la última ficha. El valor asignado es -1 (MIN gana).` // Mensaje si gana MIN. // Línea 111
        }); // Fin del registro de paso terminal. // Línea 112
        return node.value; // Retorna el valor terminal a la llamada recursiva anterior. // Línea 113
    } // Fin del caso base terminal. // Línea 114
 // Línea 115
    node.generateChildren(); // Genera los posibles movimientos sucesores del nodo actual. // Línea 116
 // Línea 117
    if (isMaximizing) { // Lógica para el jugador MAX (Maximizar el valor). // Línea 118
        let maxEval = -Infinity; // Inicializa la mejor evaluación encontrada como infinito negativo. // Línea 119
        for (let child of node.children) { // Recorre cada uno de los nodos hijos generados. // Línea 120
            const evaluation = minimax(child, alpha, beta, false); // Llamada recursiva para el turno del oponente (MIN). // Línea 121
            maxEval = Math.max(maxEval, evaluation); // Actualiza maxEval con el valor más grande entre el actual y el nuevo. // Línea 122
            alpha = Math.max(alpha, evaluation); // Actualiza el valor Alfa (mejor opción garantizada para MAX). // Línea 123
            node.value = maxEval; // Actualiza el valor provisional del nodo con el mejor encontrado hasta ahora. // Línea 124
            node.alpha = alpha; // Actualiza el valor Alfa del nodo para su visualización. // Línea 125
 // Línea 126
            // Condición de Poda Alfa-Beta: Si Alfa supera o iguala a Beta. // Línea 127
            if (beta <= alpha) { // Comprueba si se puede podar la rama actual. // Línea 128
                steps.push({ // Registra el evento de poda en la secuencia de pasos. // Línea 129
                    type: 'pruning', // Define el tipo de paso como poda. // Línea 130
                    node: child, // Indica en qué nodo hijo ocurrió la interrupción. // Línea 131
                    alpha: alpha, // Guarda el valor Alfa que causó la poda. // Línea 132
                    beta: beta, // Guarda el valor Beta en ese momento. // Línea 133
                    message: `Poda detectada en [${node.state}].`, // Crea el mensaje de poda detectada. // Línea 134
                    logic: `PODA ALFA: Como α (${alpha}) ≥ β (${beta}), MAX ya tiene una opción mejor en otra rama. MIN (en el nivel superior) nunca permitirá que el juego llegue aquí, por lo que se descartan los movimientos restantes de este nodo.` // Explica la razón matemática de la poda. // Línea 135
                }); // Fin del registro de poda. // Línea 136
                const index = node.children.indexOf(child); // Obtiene la posición del hijo donde se activó la poda. // Línea 137
                // Marca todos los hermanos restantes como podados. // Línea 138
                for (let i = index + 1; i < node.children.length; i++) { // Bucle para los hijos restantes sin explorar. // Línea 139
                    node.children[i].isPruned = true; // Marca el hijo como podado para la visualización. // Línea 140
                } // Fin del bucle de marcado. // Línea 141
                break; // Rompe el bucle de exploración de hijos (poda real). // Línea 142
            } // Fin de la condición de poda. // Línea 143
        } // Fin del bucle de hijos para MAX. // Línea 144
        // Registro del paso: Retroceso con el valor óptimo para MAX. // Línea 145
        steps.push({ // Agrega el paso de retroceso al historial. // Línea 146
            type: 'backtrack', // Define el tipo como retroceso. // Línea 147
            node: node, // Indica el nodo que está recibiendo el valor. // Línea 148
            value: maxEval, // El valor final elegido para este nodo. // Línea 149
            message: `MAX elige valor ${maxEval} para [${node.state}].`, // Mensaje de la elección de MAX. // Línea 150
            logic: `MAX compara sus opciones y decide que el mejor valor garantizado desde [${node.state}] es ${maxEval}.` // Explicación de la decisión. // Línea 151
        }); // Fin del registro de retroceso. // Línea 152
        return maxEval; // Devuelve el mejor valor encontrado para MAX. // Línea 153
    } else { // Lógica para el jugador MIN (Minimizar el valor). // Línea 154
        let minEval = Infinity; // Inicializa la mejor evaluación encontrada como infinito positivo. // Línea 155
        for (let child of node.children) { // Recorre cada uno de los nodos hijos generados. // Línea 156
            const evaluation = minimax(child, alpha, beta, true); // Llamada recursiva para el turno del oponente (MAX). // Línea 157
            minEval = Math.min(minEval, evaluation); // Actualiza minEval con el valor más pequeño encontrado. // Línea 158
            beta = Math.min(beta, evaluation); // Actualiza el valor Beta (mejor opción garantizada para MIN). // Línea 159
            node.value = minEval; // Actualiza el valor provisional del nodo. // Línea 160
            node.beta = beta; // Actualiza el valor Beta del nodo para su visualización. // Línea 161
 // Línea 162
            // Condición de Poda Alfa-Beta: Si Beta es menor o igual a Alfa. // Línea 163
            if (beta <= alpha) { // Comprueba si se puede podar la rama actual. // Línea 164
                steps.push({ // Registra el evento de poda en el historial. // Línea 165
                    type: 'pruning', // Define el tipo como poda. // Línea 166
                    node: child, // Nodo donde se detuvo la búsqueda. // Línea 167
                    alpha: alpha, // Valor Alfa en el momento de la poda. // Línea 168
                    beta: beta, // Valor Beta que causó la poda. // Línea 169
                    message: `Poda detectada en [${node.state}].`, // Mensaje de poda detectada. // Línea 170
                    logic: `PODA BETA: Como β (${beta}) ≤ α (${alpha}), MIN ya encontró una forma de reducir el valor a ${beta}. MAX (en el nivel superior) no elegirá este camino porque ya tiene asegurado un valor de α (${alpha}) en otro lado. Se descartan los hijos restantes.` // Explicación lógica de la poda Beta. // Línea 171
                }); // Fin del registro de poda. // Línea 172
                const index = node.children.indexOf(child); // Busca la posición del hijo actual. // Línea 173
                // Marca todos los hermanos restantes como podados. // Línea 174
                for (let i = index + 1; i < node.children.length; i++) { // Bucle para marcar hijos no explorados. // Línea 175
                    node.children[i].isPruned = true; // Indica visualmente que fue podado. // Línea 176
                } // Fin del bucle de marcado. // Línea 177
                break; // Rompe el bucle de exploración de hijos (poda real). // Línea 178
            } // Fin de la condición de poda. // Línea 179
        } // Fin del bucle de hijos para MIN. // Línea 180
        // Registro del paso: Retroceso con el valor óptimo para MIN. // Línea 181
        steps.push({ // Agrega el paso al historial. // Línea 182
            type: 'backtrack', // Define el tipo como retroceso. // Línea 183
            node: node, // Nodo que recibe el valor. // Línea 184
            value: minEval, // El valor mínimo elegido. // Línea 185
            message: `MIN elige valor ${minEval} para [${node.state}].`, // Mensaje de la elección de MIN. // Línea 186
            logic: `MIN elige el valor mínimo (${minEval}) entre sus sucesores para perjudicar a MAX y asegurar su propia ventaja.` // Explicación de la decisión de MIN. // Línea 187
        }); // Fin del registro de retroceso. // Línea 188
        return minEval; // Devuelve el mejor valor encontrado para MIN. // Línea 189
    } // Fin de la lógica de MIN. // Línea 190
} // Fin de la función minimax. // Línea 191
 // Línea 192
// Función para renderizar visualmente el árbol de forma recursiva en el HTML. // Línea 193
function renderTree(node, container) { // Inicio de la función renderTree. // Línea 194
    const nodeEl = document.createElement('div'); // Crea un elemento div para representar el nodo. // Línea 195
    nodeEl.className = `flex flex-col items-center tree-node ${node.isPruned ? 'pruned' : ''}`; // Asigna clases de CSS para diseño y estado podado. // Línea 196
    nodeEl.id = `node-${node.id}`; // Asigna un ID único al elemento HTML del nodo. // Línea 197
 // Línea 198
    const circle = document.createElement('div'); // Crea el elemento circular visual del nodo. // Línea 199
    const colorClass = node.player === 'MAX' ? 'bg-blue-600' : 'bg-green-600'; // Define azul para MAX y verde para MIN. // Línea 200
    circle.className = `w-12 h-12 rounded-full ${colorClass} flex flex-col items-center justify-center node-circle shadow-lg relative`; // Aplica estilos de Tailwind. // Línea 201
     // Línea 202
    // Define el contenido interno del círculo (Estado y Valor Minimax). // Línea 203
    circle.innerHTML = ` 
        <span class="text-[10px] font-bold text-white">[${node.state}]</span> 
        ${node.value !== null ? `<span class="text-[8px] absolute -bottom-4 text-orange-500 font-bold">${node.value === 1 ? '+1' : '-1'}</span>` : ''} 
        ${node.isPruned ? '<span class="pruning-mark absolute -right-6">❌</span>' : ''} 
    `; // Inserta el texto del estado, el valor final y la marca de poda si existe. // Línea 204
 // Línea 205
    nodeEl.appendChild(circle); // Agrega el círculo al contenedor del nodo. // Línea 206
 // Línea 207
    // Si el nodo tiene hijos no podados, crea sus ramas visuales. // Línea 208
    if (node.children.length > 0) { // Comprueba si el nodo tiene descendientes. // Línea 209
        const childrenContainer = document.createElement('div'); // Crea un contenedor para agrupar a los hijos. // Línea 210
        childrenContainer.className = "flex gap-8 mt-12 relative border-t border-gray-800 pt-8"; // Aplica estilos para posicionar los hijos debajo del padre. // Línea 211
        node.children.forEach(child => { // Recorre cada nodo hijo. // Línea 212
            renderTree(child, childrenContainer); // Llama recursivamente a renderTree para dibujar al hijo. // Línea 213
        }); // Fin del recorrido de hijos. // Línea 214
        nodeEl.appendChild(childrenContainer); // Agrega el grupo de hijos al elemento del nodo padre. // Línea 215
    } // Fin de la condición de hijos. // Línea 216
 // Línea 217
    container.appendChild(nodeEl); // Inserta el nodo completo en el contenedor padre del DOM. // Línea 218
} // Fin de la función renderTree. // Línea 219
 // Línea 220
// Actualiza las respuestas analíticas del taller basándose en los resultados del árbol. // Línea 221
function updateAnswers() { // Inicio de la función updateAnswers. // Línea 222
    const pruningCount = steps.filter(s => s.type === 'pruning').length; // Filtra y cuenta cuántos pasos de tipo 'poda' existen. // Línea 223
     // Línea 224
    // Respuesta 1: Estrategia óptima desde [1,3]. // Línea 225
    document.getElementById('ans-1').textContent = `La mejor jugada para MAX es quitar 2 objetos de la fila 2 para dejar el estado [1, 1]. En este estado, cualquier movimiento de MIN dejará una sola ficha para MAX, asegurando su victoria (+1).`; // Escribe la respuesta 1. // Línea 226
    // Respuesta 2: Utilidad de la Poda Alfa-Beta. // Línea 227
    document.getElementById('ans-2').textContent = `Se aplicó poda alfa-beta ${pruningCount} vez/veces. Fue efectiva al descartar subárboles donde MIN ya había encontrado una opción mejor (o igual de mala para MAX) que la que MAX ya podía asegurar en otra rama, ahorrando cálculos.`; // Escribe la respuesta 2. // Línea 228
    // Respuesta 3: Impacto del cambio de turno. // Línea 229
    document.getElementById('ans-3').textContent = `Sí, el resultado cambiaría. Si MIN empezara en [1, 3], aplicaría la misma estrategia óptima moviendo a [1, 1], forzando a MAX a perder. En este estado de Nim, el primer jugador tiene la estrategia ganadora.`; // Escribe la respuesta 3. // Línea 230
    // Respuesta 4: Escalabilidad del algoritmo. // Línea 231
    document.getElementById('ans-4').textContent = `El rendimiento se vería afectado exponencialmente (O(b^d)). Más fichas aumentan la profundidad (d) y más filas aumentan el factor de ramificación (b), haciendo que el árbol crezca masivamente sin poda.`; // Escribe la respuesta 4. // Línea 232
} // Fin de la función updateAnswers. // Línea 233
 // Línea 234
// Avanza un paso en la secuencia de la simulación. // Línea 235
function nextStep() { // Inicio de la función nextStep. // Línea 236
    if (currentStepIndex < steps.length - 1) { // Verifica si aún hay pasos pendientes en el arreglo steps. // Línea 237
        currentStepIndex++; // Incrementa el índice para apuntar al siguiente paso. // Línea 238
        const step = steps[currentStepIndex]; // Obtiene el objeto de datos del paso actual. // Línea 239
        statusText.textContent = step.message; // Actualiza el mensaje principal de la interfaz. // Línea 240
        logicExplanation.textContent = step.logic || ''; // Actualiza el panel de explicación lógica detallada. // Línea 241
        alphaValEl.textContent = step.alpha === -Infinity ? '-∞' : step.alpha; // Muestra el valor de Alfa, convirtiendo infinito a símbolo. // Línea 242
        betaValEl.textContent = step.beta === Infinity ? '∞' : step.beta; // Muestra el valor de Beta, convirtiendo infinito a símbolo. // Línea 243
         // Línea 244
        // Efecto visual: Resalta el nodo que se está analizando en este momento. // Línea 245
        document.querySelectorAll('.node-circle').forEach(c => c.classList.remove('active', 'ring-4', 'ring-orange-500')); // Quita el resaltado de todos los nodos. // Línea 246
        const activeNode = document.querySelector(`#node-${step.node.id} > .node-circle`); // Localiza el círculo del nodo activo. // Línea 247
        if (activeNode) { // Si se encontró el elemento. // Línea 248
            activeNode.classList.add('active', 'ring-4', 'ring-orange-500'); // Agrega clases de borde y brillo naranja. // Línea 249
            activeNode.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }); // Desplaza la vista para centrar el nodo. // Línea 250
        } // Fin de la condición de nodo activo. // Línea 251
        return true; // Retorna verdadero indicando que se avanzó con éxito. // Línea 252
    } else { // Si ya no quedan más pasos. // Línea 253
        statusText.textContent = 'Análisis finalizado satisfactoriamente.'; // Informa al usuario que terminó el análisis. // Línea 254
        btnNext.disabled = true; // Deshabilita el botón de siguiente. // Línea 255
        stopAutoPlay(); // Detiene la reproducción automática si estaba activa. // Línea 256
        return false; // Retorna falso indicando que no se pudo avanzar. // Línea 257
    } // Fin de la condición de pasos. // Línea 258
} // Fin de la función nextStep. // Línea 259
 // Línea 260
// Inicia la reproducción automática. // Línea 261
function startAutoPlay() { // Inicio de la función startAutoPlay. // Línea 262
    playText.textContent = "Parar"; // Cambia el texto del botón a "Parar". // Línea 263
    btnPlay.classList.replace('bg-gray-800', 'bg-red-600'); // Cambia el color del botón de gris a rojo. // Línea 264
    btnPlay.classList.replace('text-orange-500', 'text-white'); // Cambia el color del texto a blanco. // Línea 265
     // Línea 266
    playInterval = setInterval(() => { // Crea un temporizador que se ejecuta repetidamente. // Línea 267
        if (!nextStep()) { // Intenta avanzar un paso; si falla (porque terminó). // Línea 268
            stopAutoPlay(); // Llama a detener la reproducción. // Línea 269
        } // Fin de la condición de avance. // Línea 270
    }, speed); // Usa la velocidad definida en milisegundos. // Línea 271
} // Fin de la función startAutoPlay. // Línea 272
 // Línea 273
// Detiene la reproducción automática. // Línea 274
function stopAutoPlay() { // Inicio de la función stopAutoPlay. // Línea 275
    if (playInterval) { // Verifica si hay un intervalo activo. // Línea 276
        clearInterval(playInterval); // Cancela el temporizador de JavaScript. // Línea 277
        playInterval = null; // Limpia la variable de intervalo. // Línea 278
    } // Fin de la condición de intervalo. // Línea 279
    if (playText) playText.textContent = "Auto"; // Cambia el texto del botón de vuelta a "Auto". // Línea 280
    if (btnPlay) { // Si el botón existe en el DOM. // Línea 281
        btnPlay.classList.replace('bg-red-600', 'bg-gray-800'); // Restaura el color gris original. // Línea 282
        btnPlay.classList.replace('text-white', 'text-orange-500'); // Restaura el color de texto naranja. // Línea 283
    } // Fin de la condición de botón. // Línea 284
} // Fin de la función stopAutoPlay. // Línea 285
 // Línea 286
// Evento: Click en "Generar Árbol". // Línea 287
btnGenerate.addEventListener('click', () => { // Escucha el evento click del botón generar. // Línea 288
    init(); // Reinicia el simulador a su estado base. // Línea 289
    treeRoot = new Node(INITIAL_STATE, 'MAX', 0); // Crea el nodo inicial con el estado [1, 3] para MAX. // Línea 290
    minimax(treeRoot, -Infinity, Infinity, true); // Ejecuta el algoritmo completo y registra los pasos. // Línea 291
    renderTree(treeRoot, treeRootContainer); // Dibuja la estructura jerárquica en el HTML. // Línea 292
    btnNext.disabled = false; // Habilita el botón de avance manual. // Línea 293
    btnPlay.disabled = false; // Habilita el botón de reproducción automática. // Línea 294
    btnGenerate.disabled = true; // Deshabilita el botón de generar para evitar recrear el árbol por error. // Línea 295
    statusText.textContent = 'Árbol generado con Minimax y Alfa-Beta. Presiona "Siguiente" o "Auto".'; // Informa al usuario. // Línea 296
    updateAnswers(); // Rellena las preguntas teóricas con los datos calculados. // Línea 297
}); // Fin del evento click generar. // Línea 298
 // Línea 299
// Evento: Click en "Siguiente Paso" para animar el proceso. // Línea 300
btnNext.addEventListener('click', () => { // Escucha el evento click del botón siguiente. // Línea 301
    stopAutoPlay(); // Detiene la reproducción automática para dar control manual al usuario. // Línea 302
    nextStep(); // Llama a la función para avanzar un solo paso. // Línea 303
}); // Fin del evento click siguiente. // Línea 304
 // Línea 305
// Evento: Click en "Auto". // Línea 306
btnPlay.addEventListener('click', () => { // Escucha el evento click del botón auto. // Línea 307
    if (playInterval) { // Si ya se está reproduciendo. // Línea 308
        stopAutoPlay(); // Llama a detener la animación. // Línea 309
    } else { // Si está detenido. // Línea 310
        startAutoPlay(); // Llama a iniciar la animación automática. // Línea 311
    } // Fin de la condición de reproducción. // Línea 312
}); // Fin del evento click auto. // Línea 313
 // Línea 314
// Evento: Cambio de velocidad. // Línea 315
speedRange.addEventListener('input', (e) => { // Escucha cuando el usuario mueve el slider de velocidad. // Línea 316
    speed = parseInt(e.target.value); // Lee el nuevo valor numérico del slider. // Línea 317
    speedVal.textContent = speed; // Actualiza el texto de velocidad en pantalla. // Línea 318
    if (playInterval) { // Si la reproducción automática está activa. // Línea 319
        stopAutoPlay(); // La detiene temporalmente. // Línea 320
        startAutoPlay(); // La reinicia con la nueva velocidad de intervalo. // Línea 321
    } // Fin de la condición de intervalo activo. // Línea 322
}); // Fin del evento cambio de velocidad. // Línea 323
 // Línea 324
// Evento: Click en "Reiniciar". // Línea 325
btnReset.addEventListener('click', () => { // Escucha el evento click del botón reiniciar. // Línea 326
    btnGenerate.disabled = false; // Habilita el botón de generar nuevamente. // Línea 327
    init(); // Llama a la función de limpieza e inicialización. // Línea 328
}); // Fin del evento click reiniciar. // Línea 329
 // Línea 330
// Llamada inicial para preparar el simulador al cargar la página. // Línea 331
init(); // Ejecuta init para configurar la interfaz por primera vez. // Línea 332
