// Validar el texto de la ruta antes de aceptar su valor numérico.
function idValido(texto) {
    const id = Number(texto);
    return /^[0-9]+$/.test(texto) && Number.isSafeInteger(id) && id > 0;
}

// Comprobar que el estado corresponda a la escala del dispositivo.
function estadoValido(estado, tipo) {

    if (!Number.isFinite(estado) || estado < 0 || estado > 1) {
        return false;
    }

    if (tipo.control === 'switch') {
        return estado === 0 || estado === 1;
    }

    const amplitud = tipo.max_value - tipo.min_value;
    const paso = tipo.step_value;

    if (tipo.control !== 'range' || !Number.isFinite(amplitud) ||
        !Number.isFinite(paso) || amplitud <= 0 || paso <= 0) {
        return false;
    }

    // Se compara el paso más cercano con la precisión de Devices.state.
    const posicion = Math.round(estado * amplitud / paso);
    const esperado = Number((posicion * paso / amplitud).toFixed(4));

    return estado === esperado;
}

// Comprobar la versión utilizada para las modificaciones simultáneas.
function versionValida(version) {
    return Number.isSafeInteger(version) && version > 0;
}

// Validar los datos comunes al registro y edición de dispositivos.
function validarDispositivo(datos, esEdicion) {

    const errores = {};

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return { cuerpo: 'Se requiere un objeto JSON.' };
    }

    if (typeof datos.name !== 'string' || !datos.name.trim() ||
        datos.name.length > 64) {
        errores.name = 'El nombre debe contener entre 1 y 64 caracteres.';
    }

    if (typeof datos.description !== 'string' || !datos.description.trim() ||
        datos.description.length > 128) {
        errores.description = 'La descripción debe contener entre 1 y 128 caracteres.';
    }

    if (!Number.isSafeInteger(datos.type) || datos.type < 0) {
        errores.type = 'El tipo debe ser un entero mayor o igual a cero.';
    }

    if (!Number.isFinite(datos.state) || datos.state < 0 || datos.state > 1) {
        errores.state = 'El estado debe ser un número entre 0 y 1.';
    }

    if (datos.room_id !== undefined && datos.room_id !== null &&
        (!Number.isSafeInteger(datos.room_id) || datos.room_id <= 0)) {
        errores.room_id = 'El ambiente debe tener un identificador entero positivo.';
    }

    if (esEdicion && !versionValida(datos.version)) {
        errores.version = 'La versión debe ser un entero positivo.';
    }

    return errores;
}

module.exports = {
    idValido,
    estadoValido,
    versionValida,
    validarDispositivo
};