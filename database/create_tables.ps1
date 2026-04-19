$endpoint = "http://127.0.0.1:8000"
$region = "us-east-1"
$env:AWS_PAGER = ""

# items table
aws dynamodb create-table `
    --table-name Items `
    --attribute-definitions `
        AttributeName=item_id,AttributeType=S `
        AttributeName=category,AttributeType=S `
    --key-schema `
        AttributeName=item_id,KeyType=HASH `
    --global-secondary-indexes `
        'IndexName=category-index,KeySchema=[{AttributeName=category,KeyType=HASH}],Projection={ProjectionType=ALL}' `
    --billing-mode PAY_PER_REQUEST `
    --endpoint-url $endpoint `
    --region $region | Out-Null

# transactions table (item_id + timestamp as composite key)
aws dynamodb create-table `
    --table-name Transactions `
    --attribute-definitions `
        AttributeName=item_id,AttributeType=S `
        AttributeName=timestamp,AttributeType=S `
    --key-schema `
        AttributeName=item_id,KeyType=HASH `
        AttributeName=timestamp,KeyType=RANGE `
    --billing-mode PAY_PER_REQUEST `
    --endpoint-url $endpoint `
    --region $region | Out-Null

Write-Host "tables created:"
aws dynamodb list-tables --endpoint-url $endpoint --region $region