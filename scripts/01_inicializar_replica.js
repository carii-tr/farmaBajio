// Inicializar el replica set
printjson(rs.initiate({
    _id: "rsFarma",
    members: [
        { _id: 0, host: "mongo1:27017" },
        { _id: 1, host: "mongo2:27017" },
        { _id: 2, host: "mongo3:27017" }
    ]
}));

// Verificar los estados de los servidores
printjson(rs.status().members.map(m => ({
    servidor: m.name,
    estado: m.stateStr,
    salud: m.health
})));