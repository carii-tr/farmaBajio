// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Paciente que se consultara
const filtro = {
    id_paciente: "PAC001"
};

// Verificar los indices existentes
print("=== INDICES INICIALES ===");
printjson(db.recetas.getIndexes());

// Comprobar que no exista el indice del paciente
if (db.recetas.getIndexes().some(
    indice => indice.name === "idx_paciente"
)) {
    throw new Error(
        "El indice ya existe. Ejecutar sobre una carga inicial."
    );
}

// Consulta sin indice
print("=== CONSULTA SIN INDICE ===");

const sinIndice = db.recetas.find(filtro)
    .explain("executionStats");

printjson(sinIndice);

// Crear el indice
print("=== CREACION DEL INDICE ===");

printjson(db.recetas.createIndex(
    { id_paciente: 1 },
    { name: "idx_paciente" }
));

// Verificar la creacion del indice
print("=== INDICES DISPONIBLES ===");

printjson(db.recetas.getIndexes());

// Consulta con indice
print("=== CONSULTA CON INDICE ===");

const conIndice = db.recetas.find(filtro)
    .explain("executionStats");

printjson(conIndice);

// Comparacion de resultados
print("=== COMPARACION DE RESULTADOS ===");

printjson({
    sin_indice: {
        estrategia: sinIndice.queryPlanner.winningPlan,
        recetas_encontradas:
            sinIndice.executionStats.nReturned,
        documentos_examinados:
            sinIndice.executionStats.totalDocsExamined,
        claves_examinadas:
            sinIndice.executionStats.totalKeysExamined,
        tiempo_ms:
            sinIndice.executionStats.executionTimeMillis
    },
    con_indice: {
        estrategia: conIndice.queryPlanner.winningPlan,
        recetas_encontradas:
            conIndice.executionStats.nReturned,
        documentos_examinados:
            conIndice.executionStats.totalDocsExamined,
        claves_examinadas:
            conIndice.executionStats.totalKeysExamined,
        tiempo_ms:
            conIndice.executionStats.executionTimeMillis
    }
});

// Calcular la reduccion de documentos examinados
const reduccionDocumentos = (
    1 - (
        conIndice.executionStats.totalDocsExamined /
        sinIndice.executionStats.totalDocsExamined
    )
) * 100;

print(
    "Reduccion de documentos examinados: " +
    reduccionDocumentos.toFixed(2) + "%"
);

// Calcular la reduccion del tiempo
if (sinIndice.executionStats.executionTimeMillis > 0) {

    const reduccionTiempo = (
        1 - (
            conIndice.executionStats.executionTimeMillis /
            sinIndice.executionStats.executionTimeMillis
        )
    ) * 100;

    print(
        "Reduccion del tiempo de ejecucion: " +
        reduccionTiempo.toFixed(2) + "%"
    );
}