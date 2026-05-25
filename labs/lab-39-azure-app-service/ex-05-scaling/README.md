# Exercise 39.05: Scaling

##  Goal
Configure Auto-Scaling rules to handle traffic spikes.

##  Instructions

### 1. Scale Up (Vertical)
Move from B1 (Basic) to S1 (Standard) to enable auto-scale.
`ash
az appservice plan update \
  --name plan-eshop-dev \
  --resource-group rg-eshop-dev \
  --sku S1
`

### 2. Scale Out (Horizontal) - Manual
Increase instance count to 2.
`ash
az appservice plan update \
  --name plan-eshop-dev \
  --resource-group rg-eshop-dev \
  --number-of-workers 2
`

### 3. Configure Auto-Scale (Rule-Based)
*Note: This is complex via CLI, easier in Portal. Here is the concept.*
Rule: "If CPU > 70% for 10 minutes, add 1 instance."

`ash
az monitor autoscale create \
  --resource-group rg-eshop-dev \
  --resource plan-eshop-dev \
  --name autoscale-eshop \
  --min-count 1 \
  --max-count 3 \
  --count 1

az monitor autoscale rule create \
  --resource-group rg-eshop-dev \
  --autoscale-name autoscale-eshop \
  --condition "Percentage CPU > 70 avg 10m" \
  --scale out 1
`

##  Verification
Run a load test (e.g., using Apache JMeter or Azure Load Testing) and watch the instance count increase.
