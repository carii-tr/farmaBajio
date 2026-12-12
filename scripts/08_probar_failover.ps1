# Identificar el primario actual
$primarioAnterior = docker exec farmabajio-mongo2 mongosh --quiet --eval "db.hello().primary"

if ($primarioAnterior -ne "mongo1:27017") {
    throw "El primario actual no es mongo1. Revisar los estados."
}

Write-Host "=== PRUEBA DE FAILOVER ==="
Write-Host "Primario original: $primarioAnterior"
Write-Host "Inicio: $(Get-Date -Format 'HH:mm:ss.fff')"

# Iniciar cronometro
$cronometro = [System.Diagnostics.Stopwatch]::StartNew()

# Apagar el primario
docker stop farmabajio-mongo1

if ($LASTEXITCODE -ne 0) {
    throw "No se pudo detener el contenedor"
}

Write-Host "Servidor mongo1 detenido"

# Buscar el nuevo primario
$nuevoPrimario = ""

do {
    $nuevoPrimario = docker exec farmabajio-mongo2 mongosh --quiet --eval "db.hello().primary || ''"

    if ($nuevoPrimario -and $nuevoPrimario -ne $primarioAnterior) {
        break
    }

    Write-Host "Esperando eleccion del nuevo primario..."
    Start-Sleep -Milliseconds 500

} while ($cronometro.Elapsed.TotalSeconds -lt 60)

$cronometro.Stop()

# Mostrar resultados
if ($nuevoPrimario -and $nuevoPrimario -ne $primarioAnterior) {
    Write-Host "=== RESULTADOS ==="
    Write-Host "Primario anterior: $primarioAnterior"
    Write-Host "Nuevo primario: $nuevoPrimario"
    Write-Host "Tiempo medido: $($cronometro.Elapsed.TotalSeconds.ToString('F3')) segundos"
    Write-Host "Fin: $(Get-Date -Format 'HH:mm:ss.fff')"
    Write-Host "FAILOVER EXITOSO"
} else {
    Write-Host "No se detecto un nuevo primario dentro del plazo."
}

# Consultar los estados finales
docker exec farmabajio-mongo2 mongosh --quiet --eval "printjson(rs.status().members.map(m => ({servidor: m.name, estado: m.stateStr, salud: m.health})))"