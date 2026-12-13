db = db.getSiblingDB("farmabajio");

// Comprobar conexion mediante mongos
if (db.hello().msg !== "isdbgrid") {
    throw new Error("El script debe ejecutarse mediante mongos");
}

// Evitar duplicar los registros
if (db.ventas.countDocuments() !== 0) {
    throw new Error("La coleccion ventas no esta vacia");
}

// Configuracion de datos sinteticos
const sucursales = [
    "Aguascalientes",
    "Zacatecas",
    "Jalisco"
];

const cantidad = 50000;
const tamanoLote = 1000;

let ventas = [];
let insertadas = 0;

print("=== GENERACION DE VENTAS ===");

for (let i = 1; i <= cantidad; i++) {

    const venta = {
        folio: "VTA-" + String(i).padStart(5, "0"),

        sucursal: sucursales[
            Math.floor(Math.random() * sucursales.length)
        ],

        fecha: new Date(
            Date.now() -
            Math.floor(Math.random() * 365) * 86400000
        ),

        cliente: "CLI" + String(
            Math.floor(Math.random() * 1000) + 1
        ).padStart(4, "0"),

        total: Number(
            (Math.random() * 4950 + 50).toFixed(2)
        )
    };

    ventas.push(venta);

    // Insertar por lotes de 1000 documentos
    if (ventas.length === tamanoLote || i === cantidad) {
        const resultado = db.ventas.insertMany(ventas);

        insertadas += Object.keys(
            resultado.insertedIds
        ).length;

        ventas = [];
    }
}

print("Ventas generadas: " + cantidad);
print("Ventas insertadas: " + insertadas);
print("Total almacenado: " + db.ventas.countDocuments());

print("=== EJEMPLO DE VENTA GENERADA ===");

printjson(
    db.ventas.findOne({ folio: "VTA-00001" })
);

if (db.ventas.countDocuments() !== cantidad) {
    throw new Error("La cantidad de ventas no coincide");
}

print("CARGA DE VENTAS EXITOSA");
