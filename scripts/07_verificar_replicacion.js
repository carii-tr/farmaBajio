// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Identificar el servidor y su estado
const estado = db.hello();

print("=== INFORMACION DEL SERVIDOR ===");
print("Servidor: " + estado.me);
print("Primario: " + estado.isWritablePrimary);
print("Secundario: " + estado.secondary);

// Habilitar las lecturas si es secundario
if (estado.secondary) {
    db.getMongo().setReadPref("secondary");
}

// Consultar las recetas utilizadas para la prueba
print("=== RECETAS DE REPLICACION ===");

printjson(db.recetas.find({
    _id: /^REC-REPLICA-/
}).toArray());

// Verificar cantidades
print("Recetas de prueba: " +
    db.recetas.countDocuments({
        _id: /^REC-REPLICA-/
    })
);

print("Total de recetas: " +
    db.recetas.countDocuments()
);