$ErrorActionPreference = "Stop"

Set-Location (Join-Path $PSScriptRoot "..")

function Invoke-Docker {
    param([string[]]$Arguments)

    & docker @Arguments

    if ($LASTEXITCODE -ne 0) {
        throw "Error al ejecutar Docker: $Arguments"
    }
}

function Wait-Primary {
    param(
        [string]$Container,
        [string]$Port
    )

    for ($i = 0; $i -lt 60; $i++) {
        $result = docker exec $Container mongosh --quiet --port $Port --eval "db.hello().isWritablePrimary" 2>$null

        if ($LASTEXITCODE -eq 0 -and "$result".Trim() -eq "true") {
            Write-Host "[OK] Primario disponible: $Container"
            return
        }

        Start-Sleep -Seconds 1
    }

    throw "No se encontro un primario en $Container"
}

function Initialize-Replica {
    param(
        [string]$Container,
        [string]$Port,
        [string]$Configuration
    )

    $command = "try { rs.status() } catch (e) { if (e.code === 94) { printjson(rs.initiate($Configuration)) } else { throw e } }"

    Invoke-Docker -Arguments @(
        "exec", $Container, "mongosh",
        "--quiet", "--port", $Port,
        "--eval", $command
    )

    Wait-Primary -Container $Container -Port $Port
}

Write-Host "=== INICIALIZACION DEL CLUSTER SHARDING ==="

# Levantar los servidores
Invoke-Docker -Arguments @(
    "compose", "-p", "farmabajio-sharding",
    "-f", "docker/compose-sharding.yml",
    "up", "-d", "configsvr", "shard1", "shard2"
)

Start-Sleep -Seconds 5

# Inicializar servidor de configuracion
Initialize-Replica `
    -Container "farmabajio-configsvr" `
    -Port "27019" `
    -Configuration "{_id:'rsConfig',configsvr:true,members:[{_id:0,host:'configsvr:27019'}]}"

# Inicializar shard 1
Initialize-Replica `
    -Container "farmabajio-shard1" `
    -Port "27018" `
    -Configuration "{_id:'rsShard1',members:[{_id:0,host:'shard1:27018'}]}"

# Inicializar shard 2
Initialize-Replica `
    -Container "farmabajio-shard2" `
    -Port "27018" `
    -Configuration "{_id:'rsShard2',members:[{_id:0,host:'shard2:27018'}]}"

# Levantar mongos
Invoke-Docker -Arguments @(
    "compose", "-p", "farmabajio-sharding",
    "-f", "docker/compose-sharding.yml",
    "up", "-d", "mongos"
)

# Esperar disponibilidad del enrutador
$disponible = $false

for ($i = 0; $i -lt 60; $i++) {
    $result = docker exec farmabajio-mongos mongosh --quiet --eval "db.hello().msg" 2>$null

    if ($LASTEXITCODE -eq 0 -and "$result".Trim() -eq "isdbgrid") {
        $disponible = $true
        break
    }

    Start-Sleep -Seconds 1
}

if (-not $disponible) {
    throw "Mongos no esta disponible"
}

# Registrar los shards si todavia no existen
$registro = @'
const registrados = db.adminCommand({listShards:1}).shards;

if (!registrados.some(s => s._id === "rsShard1")) {
    printjson(sh.addShard("rsShard1/shard1:27018"));
}

if (!registrados.some(s => s._id === "rsShard2")) {
    printjson(sh.addShard("rsShard2/shard2:27018"));
}

const resultado = db.adminCommand({listShards:1});
printjson(resultado);

if (resultado.shards.length !== 2) {
    throw new Error("No se encontraron los dos shards");
}
'@

# Codificar el comando para evitar problemas de comillas
# al utilizar Windows PowerShell con Docker.
$bytes = [System.Text.Encoding]::UTF8.GetBytes($registro)
$base64 = [Convert]::ToBase64String($bytes)

Invoke-Docker -Arguments @(
    "exec", "farmabajio-mongos",
    "mongosh", "--quiet", "--eval",
    "eval(Buffer.from('$base64','base64').toString('utf8'))"
)

Write-Host "CLUSTER SHARDING CONFIGURADO"