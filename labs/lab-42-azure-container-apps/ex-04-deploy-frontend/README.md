# Exercise 42.04: Deploy Frontend

## 🎯 Goal
Deploy the Angular Frontend and configure it to talk to the API.

## 📋 Instructions

### 1. Get API URL
Retrieve the FQDN of the API we just deployed.
```bash
API_URL=$(az containerapp show --name catalog-api --resource-group rg-eshop-aca --query properties.configuration.ingress.fqdn -o tsv)
echo "API URL: https://$API_URL"
```

### 2. Deploy Frontend
**Important:** Our Angular app (in this lab) is built with Nginx serving static files. It expects to proxy requests to the API.
However, Nginx configuration is baked into the image. To change the proxy target dynamically, we would need to use `envsubst` in the Docker entrypoint (advanced topic).

For this lab, we will assume the Nginx config proxies to `http://localhost:8080` (which won't work here as API is remote) OR we can simply deploy it and access the API directly if CORS allows.

*Alternative:* If we built the Angular app to use `environment.prod.ts` with the API URL, we would need to rebuild the image with the new URL.

**Simplification for Lab:**
We will deploy the frontend. It might not connect to the API successfully unless we rebuild the image with the correct API URL or use a reverse proxy sidecar.

Let's deploy it first.
```bash
az containerapp create \
  --name webapp \
  --resource-group rg-eshop-aca \
  --environment env-eshop \
  --image $ACR_SERVER/eshop-web:v1 \
  --registry-server $ACR_SERVER \
  --registry-username $ACR_NAME \
  --registry-password $ACR_PASSWORD \
  --target-port 80 \
  --ingress external
```

### 3. Verify
Open the FQDN of the webapp. It should load the UI.
If the API call fails, it's expected because the frontend is trying to call `localhost` or a hardcoded URL.

**Fixing the Connection (Concept):**
In a real scenario, you would:
1.  Inject the API URL as an environment variable.
2.  Use a startup script in the Nginx container to replace the URL in the JS files or Nginx config.
3.  Or use Dapr to abstract the service invocation.
