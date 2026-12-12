// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Contador de pruebas aprobadas
let aprobadas = 0;

// Funcion para comprobar el rechazo de recetas
function probarRecetaInvalida(receta) {
    try {
        db.recetas.insertOne(receta);
        print("FALLO: se acepto una receta incompleta");
    } catch (error) {
        if (error.code === 121) {
            print("CORRECTO: receta rechazada");
            print(error.message);

            if (error.errInfo) {
                printjson(error.errInfo);
            }

            aprobadas++;
        } else {
            throw error;
        }
    }
}

// PRUEBA 1: Receta sin paciente
print("=== PRUEBA 1: SIN PACIENTE ===");

probarRecetaInvalida({
    _id: "PRUEBA_INVALIDA_01",
    id_medico: "MED001",
    fecha: new Date(),
    id_sucursal: "SUC001",
    medicamentos: [
        {
            id_medicamento: "FAR001",
            dosis: "Dosis de prueba"
        }
    ]
});

// PRUEBA 2: Receta sin medicamentos
print("=== PRUEBA 2: SIN MEDICAMENTOS ===");

probarRecetaInvalida({
    _id: "PRUEBA_INVALIDA_02",
    id_paciente: "PAC001",
    id_medico: "MED001",
    fecha: new Date(),
    id_sucursal: "SUC001"
});

// PRUEBA 3: Arreglo de medicamentos vacio
print("=== PRUEBA 3: MEDICAMENTOS VACIOS ===");

probarRecetaInvalida({
    _id: "PRUEBA_INVALIDA_03",
    id_paciente: "PAC001",
    id_medico: "MED001",
    fecha: new Date(),
    id_sucursal: "SUC001",
    medicamentos: []
});

// PRUEBA 4: Receta valida
print("=== PRUEBA 4: RECETA VALIDA ===");

let resultado = db.recetas.insertOne({
    _id: "REC001",
    id_paciente: "PAC001",
    id_medico: "MED001",
    fecha: new Date(),
    id_sucursal: "SUC001",
    medicamentos: [
        {
            id_medicamento: "FAR001",
            dosis: "Dosis de prueba A"
        },
        {
            id_medicamento: "FAR002",
            dosis: "Dosis de prueba B"
        }
    ]
});

printjson(resultado);

if (resultado.acknowledged) {
    print("CORRECTO: receta valida insertada");
    aprobadas++;
}

// Verificar los registros almacenados
print("=== RECETAS ALMACENADAS ===");

printjson(db.recetas.find().toArray());

print("Total de recetas: " + db.recetas.countDocuments());

print("Pruebas aprobadas: " + aprobadas + "/4");

if (aprobadas !== 4) {
    throw new Error("No se aprobaron todas las pruebas");
}