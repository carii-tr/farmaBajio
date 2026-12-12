// Seleccionar la base de datos
db = db.getSiblingDB("farmabajio");

// Registrar las tres sucursales
db.sucursales.insertMany([
    {
        _id: "SUC001",
        nombre: "Aguascalientes"
    },
    {
        _id: "SUC002",
        nombre: "Zacatecas"
    },
    {
        _id: "SUC003",
        nombre: "Jalisco"
    }
]);

// Generar 1000 pacientes
let pacientes = [];

for (let i = 1; i <= 1000; i++) {
    pacientes.push({
        _id: "PAC" + String(i).padStart(3, "0"),
        nombre: "Paciente " + i,
        telefono: String(4490000000 + i)
    });
}

db.pacientes.insertMany(pacientes);

// Generar 20 medicos
let medicos = [];

for (let i = 1; i <= 20; i++) {
    medicos.push({
        _id: "MED" + String(i).padStart(3, "0"),
        nombre: "Medico " + i,
        cedula: "CEDULA-PRUEBA-" + i
    });
}

db.medicos.insertMany(medicos);

// Generar 50 medicamentos
let medicamentos = [];

for (let i = 1; i <= 50; i++) {
    medicamentos.push({
        _id: "FAR" + String(i).padStart(3, "0"),
        nombre: "Medicamento " + i,
        presentacion: "Presentacion de prueba"
    });
}

db.medicamentos.insertMany(medicamentos);

// Verificar las cantidades almacenadas
print("=== CATALOGOS GENERADOS ===");
print("Pacientes: " + db.pacientes.countDocuments());
print("Medicos: " + db.medicos.countDocuments());
print("Medicamentos: " + db.medicamentos.countDocuments());
print("Sucursales: " + db.sucursales.countDocuments());