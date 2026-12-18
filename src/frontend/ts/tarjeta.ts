import { Device, Tipo } from "./device.js";
export function crear<K extends keyof HTMLElementTagNameMap>(padre: HTMLElement, etiqueta: K, texto = "") {
    const nodo = document.createElement(etiqueta);
    nodo.textContent = texto;
    padre.appendChild(nodo);
    return nodo;
}
// El mismo control sirve para el tablero y para el formulario.
export abstract class Tarjeta {
    constructor(protected equipo: Device, protected tipo: Tipo) { }
    abstract mostrar(padre: HTMLElement): HTMLInputElement;
    static para(equipo: Device, tipo: Tipo): Tarjeta {
        return tipo.control === "switch" ? new Interruptor(equipo, tipo) : new Regulador(equipo, tipo);
    }
}
class Interruptor extends Tarjeta {
    mostrar(padre: HTMLElement) {
        const fila = crear(padre, "div");
        fila.className = "state interruptor";
        const estado = crear(fila, "strong");
        const control = crear(fila, "input");
        control.type = "checkbox";
        control.checked = this.equipo.state === 1;
        control.setAttribute("aria-label", this.equipo.name || this.tipo.name);
        const actualizar = () => {
            const luz = this.tipo.icon === "light";
            estado.textContent = control.checked ? (luz ? "Encendida" : "Encendido") : (luz ? "Apagada" : "Apagado");
            fila.classList.toggle("apagado", !control.checked);
            this.equipo.state = Number(control.checked);
        };
        control.oninput = actualizar;
        actualizar();
        return control;
    }
}
class Regulador extends Tarjeta {
    mostrar(padre: HTMLElement) {
        const t = this.tipo;
        const amplitud = t.max_value - t.min_value;
        const fila = crear(padre, "div");
        fila.className = "state";
        const etiquetas: Record<string, string> = {
            curtain: "Apertura",
            lamp: "Intensidad",
            fan: "Velocidad",
            air: "Temperatura",
            freezer: "Temperatura"
        };
        crear(fila, "span", etiquetas[t.icon] || t.name);
        const valor = crear(fila, "strong");
        const control = crear(padre, "input");
        control.className = "browser-default";
        control.type = "range";
        control.min = String(t.min_value);
        control.max = String(t.max_value);
        control.step = String(t.step_value);
        control.setAttribute("aria-label", this.equipo.name || t.name);
        const limites = crear(padre, "div");
        limites.className = "limites";
        limites.setAttribute("aria-hidden", "true");
        const unidad = t.unit ? " " + t.unit : "";
        crear(limites, "span", t.min_value + unidad);
        crear(limites, "span", t.max_value + unidad);

        const pasos = Math.round(this.equipo.state * amplitud / t.step_value);
        control.value = String(t.min_value + pasos * t.step_value);
        const actualizar = () => {
            valor.textContent = control.value + (t.unit ? " " + t.unit : " de " + t.max_value);
            // El relleno avanza desde el mínimo real, incluso si es negativo.
            const fraccion = (Number(control.value) - t.min_value) / amplitud;
            control.style.setProperty("--avance", (fraccion * 100) + "%");
            control.setAttribute("aria-valuetext", valor.textContent);
            this.equipo.state = Number(fraccion.toFixed(4));
        };
        control.oninput = actualizar;
        actualizar();
        return control;
    }
}
