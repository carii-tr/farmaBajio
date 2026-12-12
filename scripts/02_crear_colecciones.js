// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Crear las colecciones independientes
printjson(db.createCollection("pacientes"));
printjson(db.createCollection("medicos"));
printjson(db.createCollection("sucursales"));
printjson(db.createCollection("medicamentos"));

// Crear la coleccion recetas con validaciones
printjson(db.createCollection("recetas", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "id_paciente",
                "id_medico",
                "fecha",
                "id_sucursal",
                "medicamentos"
            ],
            properties: {
                id_paciente: {
                    bsonType: "string",
                    minLength: 1
                },
                id_medico: {
                    bsonType: "string",
                    minLength: 1
                },
                fecha: {
                    bsonType: "date"
                },
                id_sucursal: {
                    bsonType: "string",
                    minLength: 1
                },
                medicamentos: {
                    bsonType: "array",
                    minItems: 1,
                    items: {
                        bsonType: "object",
                        required: [
                            "id_medicamento",
                            "dosis"
                        ],
                        properties: {
                            id_medicamento: {
                                bsonType: "string",
                                minLength: 1
                            },
                            dosis: {
                                bsonType: "string",
                                minLength: 1
                            }
                        }
                    }
                }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
}));

// Verificar las colecciones
print("=== COLECCIONES CREADAS ===");
printjson(db.getCollectionNames());