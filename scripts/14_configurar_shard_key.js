db = db.getSiblingDB("farmabajio");

// Comprobar conexion mediante mongos
if (db.hello().msg !== "isdbgrid") {
    throw new Error("El script debe ejecutarse mediante mongos");
}

print("=== CONFIGURACION DE LA COLECCION VENTAS ===");

// Crear la coleccion si no existe
if (!db.getCollectionNames().includes("ventas")) {
    printjson(db.createCollection("ventas"));
}

// Crear el indice hash
print("Indice creado:");

printjson(db.ventas.createIndex(
    { folio: "hashed" },
    { name: "idx_folio_hashed" }
));

// Verificar los indices
print("=== INDICES DISPONIBLES ===");

printjson(db.ventas.getIndexes());

// Consultar configuracion actual
const configDB = db.getSiblingDB("config");

let configuracion = configDB.collections.findOne({
    _id: "farmabajio.ventas"
});

// Configurar sharding si todavia no existe
if (!configuracion) {
    printjson(sh.shardCollection(
        "farmabajio.ventas",
        { folio: "hashed" }
    ));
}

// Verificar la shard key
configuracion = configDB.collections.findOne({
    _id: "farmabajio.ventas"
});

print("=== SHARD KEY CONFIGURADA ===");

if (
    !configuracion ||
    configuracion.key.folio !== "hashed" ||
    Object.keys(configuracion.key).length !== 1
) {
    throw new Error("La shard key no coincide con la esperada");
}

printjson(configuracion.key);

print("CONFIGURACION EXITOSA");