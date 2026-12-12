// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Identificar el estado del servidor
const estado = db.hello();

print("=== VERIFICACION DE RESINCRONIZACION ===");

print("Servidor: " + estado.me);
print("Primario: " + estado.isWritablePrimary);
print("Secundario: " + estado.secondary);

// Verificar que el servidor sea secundario
if (!estado.secondary) {
    throw new Error("El servidor no se encuentra como secundario");
}

// Habilitar lecturas en el secundario
db.getMongo().setReadPref("secondary");

// Consultar la receta registrada durante el failover
const receta = db.recetas.findOne({
    _id: "REC-FAILOVER-001"
});

print("=== RECETA REPLICADA ===");
printjson(receta);

// Verificar cantidad total
const total = db.recetas.countDocuments();

print("Total de recetas: " + total);

// Comprobar la resincronizacion
if (receta !== null && total === 10005) {
    print("RESINCRONIZACION EXITOSA");
} else {
    throw new Error("No se pudo comprobar la resincronizacion esperada");
}
