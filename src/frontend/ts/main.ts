import { FrameWork } from "./frameWork.js";
import { Device, Ambiente, Tipo } from "./device.js";
import { crear, Tarjeta } from "./tarjeta.js";
declare const M: {
    toast(opciones: {
        html: HTMLElement;
        classes?: string;
        displayLength: number;
        inDuration: number;
        outDuration: number;
    }): void;
};

// Mostrar el valor que confirma la API en la escala del dispositivo.
function mensajeEstado(equipo: Device): string {
    return equipo.name + " · " + valorEstado(equipo);
}

function valorEstado(equipo: Device): string {
    const tipo = tipos.find(t => t.id === equipo.type);
    if (!tipo) return String(equipo.state);
    if (tipo.control === "switch") {
        const luz = tipo.icon === "light";
        const estado = equipo.state === 1
            ? (luz ? "Encendida" : "Encendido")
            : (luz ? "Apagada" : "Apagado");
        return estado;
    }
    const amplitud = tipo.max_value - tipo.min_value;
    const pasos = Math.round(equipo.state * amplitud / tipo.step_value);
    const valor = tipo.min_value + pasos * tipo.step_value;
    return valor + (tipo.unit ? " " + tipo.unit : " de " + tipo.max_value);
}

function confirmarCambio(metodo: string, equipo: Device): void {
    const texto = document.createElement("span");
    texto.setAttribute("role", "status");
    if (metodo === "PATCH") texto.textContent = mensajeEstado(equipo);
    else if (metodo === "DELETE") texto.textContent = "Dispositivo eliminado";
    else texto.textContent = equipo.name + (metodo === "POST" ? " · Registrado" : " · Actualizado");

    // Cada respuesta inicia una animación y un tiempo de lectura independientes.
    M.toast({ html: texto, displayLength: 3000, inDuration: 220, outDuration: 160 });
}

const elemento = (id: string) => document.getElementById(id)!;
const campo = (id: string) => elemento(id) as HTMLInputElement;
const modal = document.querySelector("dialog") as HTMLDialogElement;
const fw = new FrameWork();
let equipos: Device[] = [];
let tipos: Tipo[] = [];
let ambientes: Ambiente[] = [];
let ambiente: number | null = null;
let soloFavoritos = false;
let favoritos = new Set<number>();
let borrador: Device;
// Una sesión de edición conserva el valor elegido para cada tipo.
let estados = new Map<number, number>();
let pendiente: Device | null = null;
let ocupado = false;
try {
    favoritos = new Set<number>(JSON.parse(localStorage.getItem("savia.favoritos") || "[]"));
}
catch {
    favoritos.clear();
}

// Conservar el estado HTTP y los mensajes por campo al capturar un fallo.
class ErrorSolicitud extends Error {
    constructor(mensaje: string, public status = 0, public campos?: Record<string, string>) {
        super(mensaje);
    }
}

function obtenerError(causa: unknown): ErrorSolicitud {
    if (causa instanceof ErrorSolicitud) return causa;
    if (causa instanceof Error) return new ErrorSolicitud(causa.message);
    return new ErrorSolicitud("No se pudo completar la solicitud.");
}

// Adaptar la respuesta de FrameWork para esperar las consultas y manejar fallos.
function solicitar(metodo: string, ruta: string, datos?: object): Promise<any> {
    return new Promise((resolve, reject) => {
        fw.ejecutarRequest(metodo, ruta, {
            handlerResponse(status, result) {
                if (status === 0) {
                    return reject(new Error("No se pudo conectar con Savia. Comprueba la conexión."));
                }
                let respuesta;
                try {
                    respuesta = JSON.parse(result);
                }
                catch {
                    return reject(new Error("No se recibi\u00F3 una respuesta v\u00E1lida. Comprueba la conexi\u00F3n."));
                }
                if (status === 200 || status === 201)
                    resolve(respuesta);
                else
                    reject(new ErrorSolicitud(respuesta.mensaje || "No se pudo completar la solicitud.",
                        status, respuesta.campos));
            }
        }, datos);
    });
}
let disponible = false;

async function cargar() {
    disponible = false;
    campo("add").disabled = true;
    elemento("loading").hidden = false;
    elemento("filters").hidden = true;
    elemento("cards").textContent = "";
    elemento("rooms").textContent = "";
    elemento("retry").hidden = true;
    elemento("note").textContent = "Consultando la vivienda.";
    try {
        tipos = await solicitar("GET", "/types");
        ambientes = await solicitar("GET", "/rooms");
        equipos = await solicitar("GET", "/devices");
        const sala = elemento("room") as HTMLSelectElement;
        const tipo = elemento("type") as HTMLSelectElement;
        sala.options.length = tipo.options.length = 0;
        sala.add(new Option("Sin ambiente", ""));
        ambientes.forEach(r => sala.add(new Option(r.name, String(r.id))));
        tipos.forEach(t => tipo.add(new Option(t.name, String(t.id))));
        const filtro = elemento("filterType") as HTMLSelectElement;
        const anterior = filtro.value;
        filtro.options.length = 0;
        filtro.add(new Option("Todos los tipos", ""));
        tipos.forEach(t => filtro.add(new Option(t.name, String(t.id))));
        if (tipos.some(t => String(t.id) === anterior)) filtro.value = anterior;
        if (!ambientes.some(r => r.id === ambiente)) ambiente = null;
        disponible = true;
        elemento("filters").hidden = false;
        dibujar();
        campo("add").disabled = false;
        elemento("note").textContent = "";
    }
    catch (causa) {
        const error = obtenerError(causa);
        elemento("retry").hidden = false;
        elemento("note").textContent = error.message;
    }
    finally {
        elemento("loading").hidden = true;
    }
}
// Cada escritura usa la versión que recibió el navegador.
async function guardar(metodo: string, ruta: string, datos?: object) {
    if (ocupado)
        return;
    let confirmado: number | undefined;
    ocupado = true;
    elemento("cards").setAttribute("aria-busy", "true");
    document.querySelectorAll<HTMLInputElement>("#cards input").forEach(control => control.disabled = true);
    campo("save").disabled = campo("remove").disabled = campo("cancel").disabled = true;
    elemento("error").textContent = elemento("note").textContent = "";
    try {
        const resultado = await solicitar(metodo, ruta, datos);
        if (metodo === "POST")
            equipos.push(resultado);
        else if (metodo === "DELETE")
            equipos = equipos.filter(d => d.id !== resultado.id);
        else
            equipos = equipos.map(d => d.id === resultado.id ? resultado : d);
        if (modal.open)
            modal.close();
        if (metodo === "POST" || metodo === "PUT")
            restablecer();
        if (metodo === "PATCH")
            confirmado = resultado.id;

        confirmarCambio(metodo, resultado);
    }
    catch (causa) {
        const error = obtenerError(causa);
        document.querySelectorAll("#toast-container .toast").forEach(nodo => nodo.setAttribute("hidden", ""));
        if (modal.open && error.status === 400 && error.campos) {
            mostrarErrores(error.campos);
            elemento("error").textContent = error.message;
        }
        else if (error.status === 409 || error.status === 404 || !error.status || error.status >= 500) {
            // Una respuesta perdida no permite saber si se realizó la escritura.
            // Guardar una copia y consultar el servidor sin repetir el envío.
            if (metodo === "POST" || metodo === "PUT") {
                pendiente = { ...borrador };
                elemento("draft").hidden = false;
            }
            if (modal.open)
                modal.close();
            if (error.status === 409) {
                const aviso = document.createElement("span");
                aviso.setAttribute("role", "alert");
                aviso.textContent = error.message;
                M.toast({ html: aviso, classes: "conflicto", displayLength: 5000, inDuration: 220, outDuration: 160 });
            }
            await cargar();
            // Si también falla la consulta, cargar ya muestra el error y Reintentar.
            if (disponible) {
                elemento("note").textContent = error.status ? error.message :
                    "No se pudo confirmar el cambio. Revisa el estado actualizado.";
            }
        }
        else
            elemento(modal.open ? "error" : "note").textContent = error.message;
    }
    finally {
        ocupado = false;
        elemento("cards").setAttribute("aria-busy", "false");
        campo("save").disabled = campo("remove").disabled = campo("cancel").disabled = false;
        dibujar(confirmado);
    }
}
function normalizar(texto: string): string {
    return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Confirmar el registro antes de modificar el corazón en el navegador.
const cambiosFavoritos = new Set<number>();
async function cambiarFavorito(id: number) {
    if (ocupado || cambiosFavoritos.has(id)) return;
    cambiosFavoritos.add(id);
    const marcado = !favoritos.has(id);
    elemento("note").textContent = "";
    try {
        await solicitar("POST", "/devices/" + id + "/favorite", { favorite: marcado });
        if (marcado) favoritos.add(id);
        else favoritos.delete(id);
        try {
            localStorage.setItem("savia.favoritos", JSON.stringify(Array.from(favoritos)));
        } catch {
            elemento("note").textContent = "Favoritos disponibles solo en esta pestaña.";
        }
    } catch (causa) {
        const error = obtenerError(causa);
        elemento("note").textContent = error.message;
    } finally {
        cambiosFavoritos.delete(id);
        dibujar();
    }
}

// Mantener la selección al alternar entre pestañas del mismo navegador.
window.addEventListener("storage", evento => {
    if (evento.key !== "savia.favoritos") return;
    try {
        favoritos = new Set<number>(JSON.parse(evento.newValue || "[]"));
        dibujar();
    } catch {
        elemento("note").textContent = "No se pudieron sincronizar los favoritos.";
    }
});

function dibujar(confirmado?: number) {
    if (!disponible) return;
    const busqueda = normalizar(campo("search").value);
    const tipoElegido = campo("filterType").value;
    elemento("clear").hidden = !busqueda && !tipoElegido && ambiente === null && !soloFavoritos;
    elemento("summary").textContent = equipos.length + " dispositivos \u00B7 " + ambientes.length + " ambientes";
    elemento("fav").classList.toggle("active", soloFavoritos);
    elemento("rooms").textContent = "";
    for (const r of [{ id: null, name: "Todos" }, ...ambientes]) {
        const boton = crear(elemento("rooms"), "button", r.name);
        boton.classList.toggle("active", ambiente === r.id);
        boton.onclick = () => { ambiente = r.id; dibujar(); };
    }
    const panel = elemento("cards");
    panel.className = "row";
    panel.textContent = "";
    for (const d of equipos) {
        const sala = ambientes.find(r => r.id === d.room_id)?.name || "Sin ambiente";
        if (ambiente !== null && d.room_id !== ambiente || soloFavoritos && !favoritos.has(d.id!))
            continue;
        if (tipoElegido !== "" && d.type !== Number(tipoElegido)) continue;
        if (!normalizar(d.name + " " + d.description + " " + sala).includes(busqueda))
            continue;
        const tipo = tipos.find(t => t.id === d.type);
        if (!tipo)
            continue;
        const columna = crear(panel, "div");
        columna.className = "col s12 m6 l4 xl3";
        const tarjeta = crear(columna, "article");
        if (confirmado === d.id) {
            tarjeta.classList.add("confirmada");
        }
        const fila = crear(tarjeta, "div");
        fila.className = "top";
        const icono = crear(fila, "img");
        icono.src = "static/savia/img/iconos/" + tipo.icon + ".svg";
        icono.alt = "";
        const info = crear(fila, "div");
        crear(info, "h3", d.name);
        crear(info, "span", sala);
        const favorito = crear(fila, "button", favoritos.has(d.id!) ? "\u2665" : "\u2661");
        favorito.setAttribute("aria-label", "Favorito " + d.name);
        favorito.setAttribute("aria-pressed", String(favoritos.has(d.id!)));
        favorito.disabled = cambiosFavoritos.has(d.id!);
        favorito.onclick = () => cambiarFavorito(d.id!);
        const editar = crear(fila, "button");
        crear(editar, "img").src = "static/savia/img/iconos/edit.svg";
        editar.setAttribute("aria-label", "Editar " + d.name);
        editar.onclick = () => abrir({ ...d });
        const copia = { ...d };
        const control = Tarjeta.para(copia, tipo).mostrar(tarjeta);
        control.disabled = ocupado;
        control.onchange = () => {
            if (ocupado) {
                dibujar();
                return;
            }
            if (copia.state !== d.state)
                guardar("PATCH", "/devices/" + d.id + "/state", { state: copia.state, version: d.version });
        };
    }
    elemento("count").textContent = panel.children.length + " de " + equipos.length;
    if (!equipos.length)
        crear(panel, "p", "No hay dispositivos cargados. Pulsa + para agregar el primero.");
    else if (!panel.children.length)
        crear(panel, "p", "No hay coincidencias. Prueba con otros filtros.");
}
// Asociar los nombres de la API con los controles del formulario.
function mostrarErrores(errores: Record<string, string>): void {
    const ids: Record<string, string> = {
        name: "name", description: "desc", room_id: "room", type: "type", state: "setting"
    };
    let primero: HTMLElement | undefined;
    for (const clave of Object.keys(ids)) {
        const id = ids[clave];
        const control = id === "setting" ? elemento(id).querySelector("input")! : elemento(id);
        const detalle = elemento("error-" + id);
        detalle.textContent = errores[clave] || "";
        control.setAttribute("aria-describedby", detalle.id);
        control.setAttribute("aria-invalid", String(!!errores[clave]));
        if (errores[clave] && !primero) primero = control;
    }
    if (primero) primero.focus();
}

function ajustar() {
    const destino = elemento("setting");
    destino.textContent = "";
    Tarjeta.para(borrador, tipos.find(t => t.id === borrador.type)!).mostrar(destino);
}
function abrir(d: Device) {
    if (ocupado)
        return;
    estados.clear();
    borrador = d;
    elemento("title").textContent = d.id ? "Editar dispositivo" : "Agregar dispositivo";
    elemento("remove").hidden = !d.id;
    elemento("error").textContent = "";
    campo("name").value = d.name;
    campo("desc").value = d.description;
    campo("room").value = String(d.room_id ?? "");
    campo("type").value = String(d.type);
    ajustar();
    mostrarErrores({});
    modal.showModal();
    modal.scrollTop = 0;
}
function restablecer() {
    soloFavoritos = false;
    ambiente = null;
    campo("filterType").value = "";
    campo("search").value = "";
}
campo("type").onchange = () => {
    estados.set(borrador.type, borrador.state);
    borrador.type = Number(campo("type").value);
    borrador.state = estados.get(borrador.type) ?? 0;
    ajustar();
};
elemento("resume").onclick = () => {
    if (!pendiente || !disponible || ocupado) return;
    const copia = { ...pendiente };
    if (copia.id) {
        const actual = equipos.find(d => d.id === copia.id);
        if (!actual) {
            elemento("note").textContent = "El dispositivo ya no existe. Descarta el borrador.";
            return;
        }
        if (actual.version !== copia.version) {
            if (!confirm("La versión cambió. Revisa la tarjeta de " + actual.name +
                ". ¿Recuperar tus datos para editar la versión actual?")) return;
            copia.version = actual.version;
        }
    }
    pendiente = null;
    elemento("draft").hidden = true;
    abrir(copia);
};
elemento("discard").onclick = () => {
    pendiente = null;
    elemento("draft").hidden = true;
};
elemento("add").onclick = () => abrir({ ...new Device(), room_id: ambiente });
elemento("cancel").onclick = () => modal.close();
// Alternar las dos vistas sin reconstruir el formulario ni perder el borrador.
const panelBaja = elemento("deletePanel");
function confirmarBaja(mostrar: boolean) {
    modal.querySelector("form")!.hidden = mostrar;
    panelBaja.hidden = !mostrar;
    modal.setAttribute("aria-labelledby", mostrar ? "deleteTitle" : "title");
    if (mostrar) {
        const equipo = equipos.find(d => d.id === borrador.id);
        elemento("deleteName").textContent = equipo ? equipo.name : borrador.name;
        modal.setAttribute("aria-describedby", "deleteQuestion");
        elemento("backToEdit").focus();
    } else {
        modal.removeAttribute("aria-describedby");
        elemento("remove").focus();
    }
}
modal.addEventListener("cancel", e => {
    if (ocupado || !panelBaja.hidden) {
        e.preventDefault();
        if (!ocupado) confirmarBaja(false);
    }
});
elemento("remove").onclick = () => confirmarBaja(true);
elemento("backToEdit").onclick = () => confirmarBaja(false);
elemento("confirmDelete").onclick = () => {
    if (ocupado || panelBaja.hidden || !borrador.id) return;
    confirmarBaja(false);
    guardar("DELETE", "/devices/" + borrador.id + "?version=" + borrador.version);
};
document.querySelector("form")!.onsubmit = e => {
    e.preventDefault();
    borrador.name = campo("name").value.trim();
    borrador.description = campo("desc").value.trim();
    elemento("error").textContent = "";
    const errores: Record<string, string> = {};
    if (!borrador.name) errores.name = "Escribe el nombre del dispositivo.";
    if (!borrador.description) errores.description = "Escribe una descripción.";
    mostrarErrores(errores);
    if (Object.keys(errores).length) return;
    borrador.room_id = Number(campo("room").value) || null;
    const { id, ...datos } = borrador;
    if (id)
        guardar("PUT", "/devices/" + id, datos);
    else
        guardar("POST", "/devices", datos);
};
elemento("home").onclick = () => { restablecer(); dibujar(); };
elemento("fav").onclick = () => { restablecer(); soloFavoritos = true; dibujar(); };
campo("search").oninput = () => dibujar();
campo("filterType").onchange = () => dibujar();
elemento("clear").onclick = () => { restablecer(); dibujar(); };
elemento("retry").onclick = cargar;
cargar();

// El historial se consulta solo al abrirlo o pedir registros anteriores.
interface Movimiento {
    id: number;
    accion: string;
    fecha: number;
    dispositivo: number;
    anterior: Device | null;
    actual: Device | null;
}

const historial = elemento("history") as HTMLDialogElement;
const anteriores = elemento("older");
let limite = 0;
let consultaActual = 0;

function detalleMovimiento(m: Movimiento): string {
    if (m.accion === "Favorito agregado" || m.accion === "Favorito quitado")
        return "Preferencia del navegador";
    const a = m.anterior;
    const b = m.actual;
    const tipo = (d: Device) => tipos.find(t => t.id === d.type)?.name || "Tipo " + d.type;
    const sala = (d: Device) => d.room_id === null ? "Sin ambiente" :
        ambientes.find(r => r.id === d.room_id)?.name || "Ambiente " + d.room_id;
    if (!a || !b) {
        const d = (b || a)!;
        return [tipo(d), sala(d), valorEstado(d), d.description].join(" · ");
    }
    const cambios: string[] = [];
    if (a.name !== b.name) cambios.push("Nombre: " + a.name + " → " + b.name);
    if (a.description !== b.description) cambios.push("Descripción: " + a.description + " → " + b.description);
    if (a.room_id !== b.room_id) cambios.push("Ambiente: " + sala(a) + " → " + sala(b));
    if (a.type !== b.type) cambios.push("Tipo: " + tipo(a) + " → " + tipo(b));
    if (a.state !== b.state || a.type !== b.type) cambios.push(valorEstado(a) + " → " + valorEstado(b));
    return cambios.join("\n") || "Guardado sin cambios de valores";
}

function mostrarMovimiento(m: Movimiento): void {
    const fila = document.createElement("div");
    const fecha = document.createElement("time");
    const titulo = document.createElement("b");
    const detalle = document.createElement("p");
    const instante = new Date(m.fecha);
    // Un instante UTC compartido, mostrado en la zona de quien consulta.
    fecha.dateTime = instante.toISOString();
    fecha.title = Intl.DateTimeFormat().resolvedOptions().timeZone;
    fecha.textContent = instante.toLocaleString("es", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
        hour12: false, timeZoneName: "short"
    });
    titulo.textContent = m.accion + " · " + (m.actual || m.anterior)!.name;
    detalle.textContent = detalleMovimiento(m);
    fila.append(fecha, titulo, detalle);
    elemento("events").appendChild(fila);
    limite = m.id;
}

async function consultarActividad() {
    const turno = ++consultaActual;
    const aviso = elemento("historyStatus");
    anteriores.hidden = true;
    aviso.textContent = "Consultando actividad…";
    try {
        const pagina = await solicitar("GET", "/activity" + (limite ? "?before=" + limite : ""));
        if (turno !== consultaActual) return;
        pagina.registros.forEach(mostrarMovimiento);
        aviso.textContent = limite ? "" : "Todavía no hay movimientos. Los cambios aparecerán aquí.";
        anteriores.textContent = "Ver anteriores";
        anteriores.hidden = !pagina.hayMas;
    } catch {
        if (turno !== consultaActual) return;
        aviso.textContent = "No se pudo cargar la actividad.";
        anteriores.textContent = "Reintentar";
        anteriores.hidden = false;
    }
}

elemento("activity").onclick = () => {
    limite = 0;
    elemento("events").textContent = "";
    historial.showModal();
    historial.scrollTop = 0;
    consultarActividad();
};
anteriores.onclick = consultarActividad;
elemento("closeHistory").onclick = () => historial.close();
