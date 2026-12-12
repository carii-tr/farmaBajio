// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Comprobar que el servidor sea primario
if (!db.hello().isWritablePrimary) {
    throw new Error("La insercion debe realizarse en el primario");
}

print("=== INSERCION DE RECETAS EN EL PRIMARIO ===");

// Insertar tres recetas de prueba
printjson(db.recetas.insertMany([
    {
        _id: "REC-REPLICA-001",
        id_paciente: "PAC001",
        id_medico: "MED001",
        fecha: new Date(),
        id_sucursal: "SUC001",
        medicamentos: [
            {
                id_medicamento: "FAR001",
                dosis: "Dosis de prueba"
            }
        ]
    },
    {
        _id: "REC-REPLICA-002",
        id_paciente: "PAC002",
        id_medico: "MED002",
        fecha: new Date(),
        id_sucursal: "SUC002",
        medicamentos: [
            {
                id_medicamento: "FAR002",
                dosis: "Dosis de prueba"
            }
        ]
    },
    {
        _id: "REC-REPLICA-003",
        id_paciente: "PAC003",
        id_medico: "MED003",
        fecha: new Date(),
        id_sucursal: "SUC003",
        medicamentos: [
            {
                id_medicamento: "FAR003",
                dosis: "Dosis de prueba"
            }
        ]
    }
]));

// Verificar las recetas insertadas
print("=== RECETAS INSERTADAS ===");

printjson(db.recetas.find({
    _id: /^REC-REPLICA-/
}).toArray());

// Verificar cantidad total
print("Total de recetas: " + db.recetas.countDocuments());
