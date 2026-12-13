db = db.getSiblingDB("farmabajio");

// Comprobar conexion mediante mongos
if (db.hello().msg !== "isdbgrid") {
    throw new Error("El script debe ejecutarse mediante mongos");
}

print("=== DISTRIBUCION DE VENTAS ===");

db.ventas.getShardDistribution();

// Obtener cantidad de documentos por shard
const distribucion = db.ventas.aggregate([
    { $collStats: { count: {} } },
    {
        $project: {
            _id: 0,
            shard: 1,
            documentos: "$count"
        }
    },
    { $sort: { shard: 1 } }
]).toArray();

const total = db.ventas.countDocuments();

print("=== RESUMEN DE DISTRIBUCION ===");

for (const shard of distribucion) {
    printjson({
        servidor: shard.shard,
        documentos: shard.documentos,
        porcentaje: total > 0
            ? (shard.documentos / total * 100).toFixed(3) + "%"
            : "0%"
    });
}

const suma = distribucion.reduce(
    (acumulado, shard) => acumulado + Number(shard.documentos),
    0
);

print("Total de ventas: " + total);
print("Total distribuido: " + suma);

// Validar resultados
if (
    total !== 50000 ||
    suma !== total ||
    distribucion.length !== 2 ||
    distribucion.some(s => Number(s.documentos) === 0)
) {
    throw new Error("La distribucion no cumple con lo esperado");
}

print("DISTRIBUCION VERIFICADA CORRECTAMENTE");