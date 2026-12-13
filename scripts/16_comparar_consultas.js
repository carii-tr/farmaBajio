db = db.getSiblingDB("farmabajio");

// Comprobar conexion mediante mongos
if (db.hello().msg !== "isdbgrid") {
    throw new Error("El script debe ejecutarse mediante mongos");
}

// Funcion para resumir las estadisticas
function obtenerEstadisticas(consulta) {

    const plan = consulta.queryPlanner.winningPlan;

    return {
        estrategia: plan.stage,
        shardsConsultados: plan.shards.map(
            s => s.shardName
        ),
        cantidadShards: plan.shards.length,
        documentosEncontrados:
            consulta.executionStats.nReturned,
        documentosExaminados:
            consulta.executionStats.totalDocsExamined,
        tiempoMs:
            consulta.executionStats.executionTimeMillis
    };
}

// Consulta por folio
print("=== CONSULTA POR FOLIO ===");

printjson(db.ventas.findOne({
    folio: "VTA-00001"
}));

const consultaFolio = db.ventas.find({
    folio: "VTA-00001"
}).explain("executionStats");

const resultadoFolio =
    obtenerEstadisticas(consultaFolio);

printjson(resultadoFolio);

// Consulta por sucursal
print("=== CONSULTA POR SUCURSAL ===");

print("Ventas de Aguascalientes: " +
    db.ventas.countDocuments({
        sucursal: "Aguascalientes"
    })
);

printjson(db.ventas.find({
    sucursal: "Aguascalientes"
}).limit(3).toArray());

const consultaSucursal = db.ventas.find({
    sucursal: "Aguascalientes"
}).explain("executionStats");

const resultadoSucursal =
    obtenerEstadisticas(consultaSucursal);

printjson(resultadoSucursal);

// Comparar resultados
print("=== COMPARACION DE CONSULTAS ===");

printjson({
    porFolio: resultadoFolio,
    porSucursal: resultadoSucursal
});

// Validar cantidad de shards consultados
if (
    resultadoFolio.cantidadShards !== 1 ||
    resultadoFolio.documentosEncontrados !== 1 ||
    resultadoSucursal.cantidadShards !== 2
) {
    throw new Error("Las consultas no presentan el comportamiento esperado");
}

print("COMPARACION EXITOSA");