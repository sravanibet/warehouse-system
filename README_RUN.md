# Running the project

## 1. DynamoDB Local

Download from https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocal.DownloadingAndRunning.html, extract to `E:\dynamodbLocal`

```powershell
cd E:\dynamodbLocal
java -jar DynamoDBLocal.jar -sharedDb -port 8000
```

Runs on `http://127.0.0.1:8000`

## 2. Set up tables

```powershell
cd E:\warehouseProject\database
.\create_tables.ps1
```

If you need to start fresh run `.\reset_tables.ps1` instead (drops + recreates).

## 3. Install backend deps

```powershell
cd E:\warehouseProject\backend
pip install -r requirements.txt
```

## 4. Import sample data

```powershell
python import_to_dynamodb.py
```

## 5. Run backend

```powershell
python app.py
```

API runs on `http://localhost:5000`

## 6. Run frontend

```powershell
cd E:\warehouseProject\frontend
npm install
npm start
```

Opens on `http://localhost:3000`, talks to the backend on port 5000.