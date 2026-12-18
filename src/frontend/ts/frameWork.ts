import { ResponseListener } from "./ResponseListener.js";
export class FrameWork {
    public ejecutarRequest(metodo: string, url: string, listener: ResponseListener, data?: object): void {
        let consulta: XMLHttpRequest = new XMLHttpRequest();
        consulta.onreadystatechange = () => {
            if (consulta.readyState === 4) {
                listener.handlerResponse(consulta.status, consulta.responseText);
            }
        };
        consulta.open(metodo, url, true);
        consulta.timeout = 12000;
        // Enviar el contenido JSON cuando la solicitud incluya datos.
        if (data !== undefined) {
            consulta.setRequestHeader("Content-Type", "application/json");
            consulta.send(JSON.stringify(data));
        }
        else {
            consulta.send();
        }
    }
}
