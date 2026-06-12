// --- ESTADO INICIAL DEL JUGADOR ---
let estadoJugador = {
    ubicacion: "rio_cristo",   // ID del nodo actual
    inventario: [],            // objetos encontrados
    eventosGlobales: {
        encontroCapoeira: false,
        ayudoEnSamba: false,
        cartasDoDestino: false
    }
};

// --- DEFINICIÓN DEL MAPA DE AVENTURA (Nodos y decisiones) ---
const lugares = {
    rio_cristo: {
        titulo: "🌄 Cristo Redentor - Río de Janeiro",
        descripcion: "Estás frente al Cristo, con los brazos abiertos. Una guía te susurra: 'Ve al Sambódromo o baja a Copacabana, pero el tiempo corre'. Miras tu reloj: son las 14h.",
        recompensaOpcional: null,
        opciones: [
            { texto: "🎭 Ir al Sambódromo (preparativos para carnaval)", siguiente: "sambodromo", requiere: null },
            { texto: "🏖️ Bajar a la playa de Copacabana (buscar transporte)", siguiente: "copacabana", requiere: null }
        ]
    },
    sambodromo: {
        titulo: "🎉 Sambódromo - Pasión y Ritmo",
        descripcion: "Baterías ensayan. Una bailarina te ofrece participar. Si aceptas, ganas 'Pluma de Ouro', una recompensa que abre caminos.",
        recompensaOpcional: "Pluma de Ouro",
        opciones: [
            { texto: "💃 Aceptar y bailar samba (ganas respeto en la comunidad)", siguiente: "lapa_arcos", requiere: null, otorgaRecompensa: "Pluma de Ouro" },
            { texto: "🚶 Seguir de largo hacia los Arcos da Lapa", siguiente: "lapa_arcos", requiere: null }
        ]
    },
    copacabana: {
        titulo: "🏖️ Copacabana - Mosaico y mar",
        descripcion: "Vendedores ambulantes, fútbol en la arena. Ves un viejo jugando cartas. Te ofrece el 'Misterio de la Selva' si ganas.",
        recompensaOpcional: "Carta de Fortune",
        opciones: [
            { texto: "🃏 Jugar al truco con el viejo (arriesgas)", siguiente: "floresta_tijuca", requiere: null, otorgaRecompensa: "Carta de Fortune" },
            { texto: "🚌 Tomar un bus hacia la Floresta da Tijuca", siguiente: "floresta_tijuca", requiere: null }
        ]
    },
    floresta_tijuca: {
        titulo: "🌿 Floresta da Tijuca - Selva urbana",
        descripcion: "Cascadas y sonidos de animales. Un senderista perdido te pide ayuda. Puedes guiarlo y él te dará un mapa secreto al aeropuerto.",
        recompensaOpcional: "Mapa do Aeroporto",
        opciones: [
            { texto: "🧭 Ayudar al senderista (ganas mapa directo)", siguiente: "aeropuerto_final_bueno", requiere: null, final: "BuenFinal" },
            { texto: "🍃 Ignorar y seguir hacia las ruinas de la selva", siguiente: "ruinas", requiere: null }
        ]
    },
    lapa_arcos: {
        titulo: "🎸 Arcos da Lapa - Bohemia carioca",
        descripcion: "Músicos callejeros, dueño de un bar te ofrece ir a Salvador si tocas el pandeiro.",
        recompensaOpcional: "Pandeiro Mágico",
        opciones: [
            { texto: "🥁 Tocar y recibir pasaje a Salvador", siguiente: "salvador_pelourinho", requiere: null, otorgaRecompensa: "Pandeiro Mágico" },
            { texto: "🚶‍♂️ Caminar al Estadio Maracaná", siguiente: "maracana", requiere: null }
        ]
    },
    maracana: {
        titulo: "⚽ Estadio Maracaná - Templo del fútbol",
        descripcion: "Un exjugador te reta a un penalty. Si ganas, te lleva al aeropuerto directo, pero si fallas, te envía al Amazonas.",
        recompensaOpcional: null,
        opciones: [
            { texto: "⚡ Patear el penalty (suerte)", siguiente: "aeropuerto_final_bueno", requiere: null, aleatorio: true, exito: "aeropuerto_final_bueno", fracaso: "amazonas_perdido" }
        ]
    },
    amazonas_perdido: {
        titulo: "🐍 Amazonas Perdido - Sin retorno fácil",
        descripcion: "Caíste en una comunidad indígena que te retiene. Si no tienes un objeto cultural, terminas aquí.",
        recompensaOpcional: null,
        opciones: [],
        esFinal: true,
        finalTipo: "final_mal_amazonas"
    },
    ruinas: {
        titulo: "🏛️ Ruinas abandonadas - Ocultas",
        descripcion: "Encuentras un libro sobre leyendas. Un fantasma te ofrece cambiar tu destino por un 'Amuleto de la Suerte' pero te atrasa.",
        recompensaOpcional: "Amuleto da Sorte",
        opciones: [
            { texto: "🔮 Aceptar el amuleto (pierdes medio día)", siguiente: "salvador_pelourinho", requiere: null, otorgaRecompensa: "Amuleto da Sorte" },
            { texto: "🏃‍♂️ Huir hacia Salvador rápido", siguiente: "salvador_pelourinho", requiere: null }
        ]
    },
    salvador_pelourinho: {
        titulo: "🎨 Pelourinho - Salvador, Bahía",
        descripcion: "Calles coloridas, capoeira en cada esquila. Un maestro te ofrece enseñarte a cambio de una recompensa. Si tienes 'Pluma de Ouro' o 'Amuleto' puedes llegar al aeropuerto más rápido.",
        recompensaOpcional: null,
        opciones: [
            { texto: "🤸 Aprender capoeira (necesitas tener alguna recompensa)", siguiente: "aeropuerto_final_neutro", requiere: ["Pluma de Ouro", "Amuleto da Sorte", "Carta de Fortune"] },
            { texto: "🍲 Comer acarajé y descansar (pierdes tiempo)", siguiente: "aeropuerto_final_tarde", requiere: null }
        ]
    },
    aeropuerto_final_bueno: {
        titulo: "✈️ Aeropuerto Internacional - ¡Victoria!",
        descripcion: "Llegas justo a tiempo. Abrazas a tus amigos. Brasil te dio lo mejor. Final feliz.",
        esFinal: true,
        finalTipo: "final_glorioso"
    },
    aeropuerto_final_neutro: {
        titulo: "🛫 Aeropuerto - Sin contratiempos",
        descripcion: "Llegaste al aeropuerto, pero perdiste algo de la magia. Final neutral.",
        esFinal: true,
        finalTipo: "final_normal"
    },
    aeropuerto_final_tarde: {
        titulo: "⏰ Aeropuerto - Tarde, vuelo perdido",
        descripcion: "Llegas después del cierre de puertas. Te quedas en Brasil una semana más… pero conoces gente increíble. Final agridulce.",
        esFinal: true,
        finalTipo: "final_tarde"
    }
};

// Finales adicionales (accesibles por decisiones ocultas o ramas)
lugares.final_mal_amazonas = {
    titulo: "🌴 Atrapado en la selva",
    descripcion: "Nunca sales del Amazonas. Te conviertes en leyenda local, pero nunca llegas al aeropuerto. Final trágico.",
    esFinal: true,
    finalTipo: "final_malo"
};

lugares.final_samba_exclusivo = {
    titulo: "💃 Rey del Carnaval",
    descripcion: "Decidiste quedarte en el Sambódromo y te coronan Rey del Carnaval. El aeropuerto ya no importa. Final alternativo (quinto final).",
    esFinal: true,
    finalTipo: "final_carnaval"
};

// --- Función para aplicar recompensas y validar ---
function aplicarRecompensa(idLugar, opcionElegida) {
    if (opcionElegida.otorgaRecompensa) {
        if (!estadoJugador.inventario.includes(opcionElegida.otorgaRecompensa)) {
            estadoJugador.inventario.push(opcionElegida.otorgaRecompensa);
        }
    }
    // Eventos especiales
    if (idLugar === "sambodromo" && opcionElegida.texto.includes("Aceptar")) {
        estadoJugador.eventosGlobales.encontroCapoeira = true;
    }
    if (idLugar === "copacabana" && opcionElegida.texto.includes("Jugar")) {
        estadoJugador.eventosGlobales.cartasDoDestino = true;
    }
}

// --- Lógica de aleatorio para Maracaná ---
function manejarAleatorio(opcion) {
    if (opcion.aleatorio) {
        let exito = Math.random() < 0.5; // 50% probabilidad
        return exito ? opcion.exito : opcion.fracaso;
    }
    return null;
}

// --- Renderizar el juego en el DOM ---
let gameContainer = null;

function actualizarJuego() {
    if (!gameContainer) return;
    const lugarActual = lugares[estadoJugador.ubicacion];
    if (!lugarActual) {
        gameContainer.innerHTML = "<p>Error: ubicación no encontrada</p>";
        return;
    }

    let html = `
        <div class="status-bar">
            <span>📍 ${lugarActual.titulo.substring(0, 30)}</span>
            <span>🎒 ${estadoJugador.inventario.length > 0 ? estadoJugador.inventario.join(", ") : "Sin recompensas"}</span>
        </div>
        <div class="escena">
            <p>${lugarActual.descripcion}</p>
        </div>
    `;

    // Si es final, mostrar cartel y botón de reinicio
    if (lugarActual.esFinal) {
        let mensajeFinal = "";
        switch(lugarActual.finalTipo) {
            case "final_glorioso": mensajeFinal = "🏆 FINAL GLORIOSO: Tomaste el vuelo y celebraste en la playa. ¡Eres un Bichao aventurero!"; break;
            case "final_normal": mensajeFinal = "🛅 FINAL NEUTRO: Llegaste al aeropuerto, pero olvidaste tus recuerdos. Aún así, es un final digno."; break;
            case "final_tarde": mensajeFinal = "🌙 FINAL TARDE: El avión se fue, pero hiciste amigos en la terminal. Nueva vida en Brasil."; break;
            case "final_malo": mensajeFinal = "💀 FINAL MALO: La selva te atrapó para siempre..."; break;
            case "final_carnaval": mensajeFinal = "🎭 FINAL CARNAVALESCO: Te quedaste a bailar para siempre. ¡Fiesta eterna! (Quinto final)"; break;
            default: mensajeFinal = "El juego ha terminado.";
        }
        html += `
            <div class="final-card">
                <h2>✈️ FIN DEL VIAJE ✈️</h2>
                <p>${mensajeFinal}</p>
                <button class="btn-principal" id="reiniciarBtn">🔄 Jugar de nuevo</button>
            </div>
        `;
        gameContainer.innerHTML = html;
        document.getElementById("reiniciarBtn")?.addEventListener("click", () => {
            localStorage.clear();
            window.location.href = "index.html";
        });
        return;
    }

    // Opciones disponibles
    let opcionesHtml = `<div class="opciones">`;
    lugarActual.opciones.forEach((op, idx) => {
        let habilitada = true;
        if (op.requiere) {
            let cumpleRequisito = false;
            if (Array.isArray(op.requiere)) {
                cumpleRequisito = op.requiere.some(req => estadoJugador.inventario.includes(req));
            } else {
                cumpleRequisito = estadoJugador.inventario.includes(op.requiere);
            }
            if (!cumpleRequisito) habilitada = false;
        }
        if (habilitada) {
            opcionesHtml += `<button class="opcion" data-opcion-idx="${idx}">${op.texto}</button>`;
        } else {
            opcionesHtml += `<button class="opcion" disabled style="opacity:0.5;">🔒 ${op.texto} (requiere recompensa)</button>`;
        }
    });
    opcionesHtml += `</div><button class="btn-principal" id="resetMenu" style="background:#555;">🏠 Menú principal</button>`;
    html += opcionesHtml;
    gameContainer.innerHTML = html;

    // Event listeners
    document.querySelectorAll(".opcion[data-opcion-idx]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(btn.dataset.opcionIdx);
            const opcionElegida = lugarActual.opciones[idx];
            aplicarRecompensa(estadoJugador.ubicacion, opcionElegida);
            
            let siguienteLugar = opcionElegida.siguiente;
            const aleatorioResult = manejarAleatorio(opcionElegida);
            if (aleatorioResult) siguienteLugar = aleatorioResult;
            
            // Si la opción lleva directamente a un final alternativo (quinto final)
            if (opcionElegida.final === "BuenFinal" && estadoJugador.inventario.includes("Mapa do Aeroporto")) {
                siguienteLugar = "aeropuerto_final_bueno";
            }
            // Caso especial para final de carnaval (si el jugador ignora aeropuerto por completo)
            if (estadoJugador.ubicacion === "sambodromo" && opcionElegida.texto.includes("Aceptar") && estadoJugador.inventario.includes("Pluma de Ouro") && !estadoJugador.eventosGlobales.encontroCapoeira) {
                if (Math.random() < 0.3) siguienteLugar = "final_samba_exclusivo";
            }
            
            estadoJugador.ubicacion = siguienteLugar;
            actualizarJuego();
        });
    });
    document.getElementById("resetMenu")?.addEventListener("click", () => {
        window.location.href = "index.html";
    });
}

// Inicializar cuando cargue game.html
document.addEventListener("DOMContentLoaded", () => {
    gameContainer = document.getElementById("gameRoot");
    if (gameContainer) actualizarJuego();
});