# Exercise 39.02: Deploy API

##  Goal
Publish the .NET Catalog API to the Azure Web App.

##  Instructions

### 1. Publish Locally
Navigate to the Catalog.API folder.
`ash
dotnet publish -c Release -o ./publish
`

### 2. Zip the Publish Folder
**Windows (PowerShell):**
`powershell
Compress-Archive -Path ./publish/* -DestinationPath api.zip -Force
`
**Mac/Linux:**
`ash
cd publish && zip -r ../api.zip . && cd ..
`

### 3. Deploy via Zip Deploy
`ash
az webapp deployment source config-zip \
  --resource-group rg-eshop-dev \
  --name app-eshop-api-dev-YOURNAME \
  --src api.zip
`

### 4. Verify
Visit https://app-eshop-api-dev-YOURNAME.azurewebsites.net/weatherforecast (or your health endpoint).
You should see JSON output.
