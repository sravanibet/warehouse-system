$endpoint = "http://127.0.0.1:8000"
$region = "us-east-1"
$env:AWS_PAGER = ""

# nuke everything
aws dynamodb delete-table --table-name Items --endpoint-url $endpoint --region $region 2>$null | Out-Null
aws dynamodb delete-table --table-name Transactions --endpoint-url $endpoint --region $region 2>$null | Out-Null

Start-Sleep -Seconds 3

aws dynamodb list-tables --endpoint-url $endpoint --region $region | Out-Null

# recreate
& "$PSScriptRoot\create_tables.ps1"