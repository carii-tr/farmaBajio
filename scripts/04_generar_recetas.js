// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Funcion para generar identificadores aleatorios
function generarId(prefijo, maximo) {
    let numero = Math.floor(Math.random() * maximo) + 1;
    return prefijo + String(numero).padStart(3, "0");
}

// Arreglo para almacenar las recetas
let recetas = [];

// Generar 10,000 recetas
for (let i = 1; i <= 10000; i++) {

    let medicamentos = [];
    let cantidad = Math.floor(Math.random() * 3) + 1;
    let utilizados = new Set();

    // Generar entre 1 y 3 medicamentos diferentes
    while (medicamentos.length < cantidad) {

        let id = generarId("FAR", 50);

        if (!utilizados.has(id)) {
            utilizados.add(id);

            medicamentos.push({
                id_medicamento: id,
                dosis: "Dosis de prueba"
            });
        }
    }

    recetas.push({
        _id: "REC-PRUEBA-" + String(i).padStart(5, "0"),
        id_paciente: generarId("PAC", 1000),
        id_medico: generarId("MED", 20),
        fecha: new Date(
            Date.now() - Math.floor(Math.random() * 365) * 86400000
        ),
        id_sucursal: generarId("SUC", 3),
        medicamentos: medicamentos
    });
}

// Insertar las recetas
let resultado = db.recetas.insertMany(recetas);

// Mostrar resultados
print("=== GENERACION DE RECETAS ===");
print("Recetas generadas: " + recetas.length);
print("Insercion confirmada: " + resultado.acknowledged);
print("Recetas insertadas: " + Object.keys(resultado.insertedIds).length);
print("Total de recetas almacenadas: " + db.recetas.countDocuments());

// Mostrar un ejemplo
print("=== EJEMPLO DE RECETA GENERADA ===");
printjson(db.recetas.findOne({
    _id: "REC-PRUEBA-00001"
}));
