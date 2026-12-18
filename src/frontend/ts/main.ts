
const TIPO_LUZ: number = 0;
const TIPO_PERSIANA: number = 1;

class Main implements EventListenerObject,ResponseListener{
    public persona: Persona;
    public fw: FrameWork;
    constructor() {

        this.persona = new Persona("Matias", "Ramos", 321321);
        this.fw = new FrameWork();
        this.buscarDevices();
    }




    handleEvent(object: Event): void {

       
        let elementoClick: HTMLInputElement = <HTMLInputElement>object.target;
      
        if (elementoClick.id.startsWith("cb_")) {
            console.log(elementoClick.type);
            console.log("Se hizo click sobre un switch");
            //let disp: Device = new Device();
            console.log(elementoClick.id.substring(3));

            console.log("Consulta id" ,elementoClick.getAttribute("miAttr"));
            console.log(elementoClick.checked);

            let disp: Device = new Device();
            disp.id = parseInt(elementoClick.id.substring(3));
            disp.state = elementoClick.checked;

            this.cambiarEstado(disp);
        }else{
        
            this.buscarDevices();
        }


      /*
            
        let iNombre: HTMLInputElement = document.getElementById("iNombre"); 
        this.persona.modificarNombre(iNombre.value);

        let parrafo: HTMLElement = document.getElementById("parrafo"); 
        console.log(parrafo.innerHTML)
        alert("se hizo click " + this.persona.getNombre()); 
        parrafo.innerHTML = "se hizo click " + this.persona.getNombre();
        
        
         
        
        div.hidden = true;
    
        
*/
     
    }

        handlerResponse(status: number, resultado: string): void {

        const lista: HTMLElement | null = document.getElementById('dFormulario');

        if (!lista) {
            return;
        }

        if (status !== 200) {

            let mensaje: string = 'No se pudieron consultar los dispositivos.';

            try {
                const error: { mensaje?: string } = JSON.parse(resultado);

                if (typeof error.mensaje === 'string') {
                    mensaje = error.mensaje;
                }

            } catch {
                // Una falla de red puede dejar la respuesta vacía.
            }

            lista.textContent = mensaje;
            return;
        }

        const dispositivos: Device[] = JSON.parse(resultado);

        lista.textContent = '';

        if (dispositivos.length === 0) {
            lista.textContent = 'No hay dispositivos registrados.';
            return;
        }

        for (const dispositivo of dispositivos) {

            const item: HTMLLIElement = document.createElement('li');
            item.className = 'collection-item avatar';

            const icono: HTMLElement = document.createElement('i');
            icono.className = 'material-icons circle teal';

            icono.textContent = dispositivo.type === TIPO_LUZ ? 'lightbulb_outline' :
                dispositivo.type === TIPO_PERSIANA ? 'view_day' : 'devices';

            const nombre: HTMLSpanElement = document.createElement('span');
            nombre.className = 'titulo';
            nombre.textContent = dispositivo.name;

            const descripcion: HTMLParagraphElement = document.createElement('p');
            descripcion.textContent = dispositivo.description;

            const estado: HTMLSpanElement = document.createElement('span');
            estado.textContent = 'Estado: ' + dispositivo.state;

            item.append(icono, nombre, descripcion, estado);
            lista.appendChild(item);
        }
    }
    
    
    private cambiarEstado(disp:Device): void{
        //this.fw.ejecutarRequest("POST", "http://localhost:8000/cambiarEstado",this,disp)
         let consulta: XMLHttpRequest = new XMLHttpRequest();
        
        consulta.onreadystatechange = () => {
            if (consulta.readyState == 4) {
                if (consulta.status == 200) {
                    M.toast({ html: 'Actualizo correctamente' , classes: 'rounded correcto'})
                } else {
                    M.toast({ html: '<span class="titulo">Error al cambiar el estado<span>', classes: 'titulo' })
                }
            }
        };
        consulta.open('POST', '/cambiarEstado', true);
        consulta.setRequestHeader("Content-Type", "application/json");
        
        consulta.send(JSON.stringify(disp));

    }


    private buscarDevices(): void {
    this.fw.ejecutarRequest('GET', '/devices', this);
    }
}


declare const M: {
    toast(options: { html: string, classes: string }): void;
    Modal: {
        init(element: HTMLElement, options?: object): void;
    };
};


window.addEventListener("load", () => {
    let miClase: Main = new Main();

    let btnGuardar: HTMLButtonElement = <HTMLButtonElement>document.getElementById('btnGuardar');

    btnGuardar.addEventListener("click", miClase);
  
    let personasJson = [{"nombre": 'matias', 'edad': 38 },{'edad':23,'nombre':'Ramos'}];
    

    let personaStr = JSON.stringify(personasJson);


    let modal: HTMLElement | null = document.getElementById('modal1');

    if (modal !== null) {
        M.Modal.init(modal);
    }

    
});


 
