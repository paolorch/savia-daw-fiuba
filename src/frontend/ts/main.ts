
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

    handlerResponse(status: number, resutl: string): void {
        
        if (status == 200) {
                    
                    let ul: HTMLElement | null = document.getElementById('dFormulario');
                    if (ul === null) {
                        return;
                    }
                    //console.log(consulta.responseText);
                    ul.textContent = '';
                    let devices:Array<Device> = JSON.parse(resutl);
                    
                    for (let s of devices) {
                        let item: string = '';
                        
                        item += `<li class="collection-item avatar">`
                            
                        if (s.type === TIPO_LUZ) {
                            item += `<img src="./static/images/lightbulb.png" alt="" class="circle">`;
                        } else {
                            item += `<img src="./static/images/window.png" alt="" class="circle">`;
                        }
                        item += `
                            <span class="titulo">${s.name}</span>
                                 <p>${s.description}
                                 </p>
                        
                           <a href="#!" class="secondary-content">`;
                           
                        if (s.state == true) {
                            item+= `<div class="switch">
                                        <label>
                                        Off
                                        <input id="cb_${s.id}" miAttr="${s.id}" type="checkbox" checked>
                                        <span class="lever"></span>
                                        On
                                        </label>
                                    </div>`
                        } else {
                             item+= `<div class="switch">
                                        <label>
                                        Off
                                        <input id="cb_${s.id}" miAttr="${s.id}"  type="checkbox">
                                        <span class="lever"></span>
                                        On
                                        </label>
                                    </div>`
                        }
                                  
                           
                         item+=  ` </a>
                        </li>`;

                        
                        ul.innerHTML += item;
      
                    
  
                    }
                    
                    for (let s of devices) {
                        let cbSwitch: HTMLInputElement = <HTMLInputElement>document.getElementById('cb_' + s.id);
                            cbSwitch.addEventListener("click", this);
                    }
                } else {
                    console.log("Algo salio mal " + status);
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


 
