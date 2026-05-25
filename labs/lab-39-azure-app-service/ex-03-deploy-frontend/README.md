# Exercise 39.03: Deploy Frontend

##  Goal
Build the Angular application and deploy it to Azure.

##  Instructions

### 1. Build Angular App
Navigate to the ClientApp (or frontend) folder.
`ash
npm install
npm run build -- --configuration production
`
This creates a dist/ folder.

### 2. Zip the Dist Folder
**Windows (PowerShell):**
`powershell
Compress-Archive -Path ./dist/client-app/* -DestinationPath web.zip -Force
`

### 3. Deploy via Zip Deploy
`ash
az webapp deployment source config-zip \
  --resource-group rg-eshop-dev \
  --name app-eshop-web-dev-YOURNAME \
  --src web.zip
`

### 4. Configure Startup Command (Important for SPA)
For Node.js runtime, we need to serve the static files.
Or, simpler: Use **PM2** to serve the static files.
`ash
az webapp config set \
  --resource-group rg-eshop-dev \
  --name app-eshop-web-dev-YOURNAME \
  --startup-file "pm2 serve /home/site/wwwroot --no-daemon --spa"
`

##  Verification
Visit https://app-eshop-web-dev-YOURNAME.azurewebsites.net.
You should see the Angular app.
