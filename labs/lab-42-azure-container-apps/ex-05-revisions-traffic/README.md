# Exercise 42.05: Revisions & Traffic

## 🎯 Goal
Deploy a new revision of the API and split traffic between the old and new versions.

## 📋 Instructions

### 1. Enable Multiple Revisions
By default, ACA might be in "Single" revision mode. Let's ensure we can have multiple.
```bash
az containerapp revision set-mode \
  --name catalog-api \
  --resource-group rg-eshop-aca \
  --mode multiple
```

### 2. Deploy New Revision
We will deploy the same image but with a different environment variable to simulate a change (or just trigger a new revision).
```bash
az containerapp update \
  --name catalog-api \
  --resource-group rg-eshop-aca \
  --set-env-vars "VERSION=v2"
```
This creates a new revision.

### 3. List Revisions
```bash
az containerapp revision list \
  --name catalog-api \
  --resource-group rg-eshop-aca \
  --output table
```
Note the revision names (e.g., `catalog-api--abc123`).

### 4. Split Traffic
Route 80% of traffic to the new revision and 20% to the old one.
```bash
# Replace REVISION_LATEST and REVISION_OLD with actual names
az containerapp ingress traffic set \
  --name catalog-api \
  --resource-group rg-eshop-aca \
  --revision-weight <REVISION_LATEST>=80 <REVISION_OLD>=20
```

### 5. Verify
Refresh the API endpoint multiple times. You might not see a visible difference unless the app outputs the version, but the traffic is being split.
