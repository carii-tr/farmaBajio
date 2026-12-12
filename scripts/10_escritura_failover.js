// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Comprobar que el servidor sea primario
const estado = db.hello();

if (!estado.isWritablePrimary) {
    throw new Error("El servidor no es primario");
}

print("=== ESCRITURA DESPUES DEL FAILOVER ===");
print("Servidor primario: " + estado.me);

// Insertar una receta en el nuevo primario
printjson(db.recetas.insertOne({
    _id: "REC-FAILOVER-001",
    id_paciente: "PAC004",
    id_medico: "MED004",
    fecha: new Date(),
    id_sucursal: "SUC001",
    medicamentos: [
        {
            id_medicamento: "FAR004",
            dosis: "Dosis de prueba failover"
        }
    ]
}));

// Verificar la insercion
print("=== RECETA REGISTRADA ===");

printjson(db.recetas.findOne({
    _id: "REC-FAILOVER-001"
}));

// Verificar cantidad total
print("Total de recetas: " + db.recetas.countDocuments());
