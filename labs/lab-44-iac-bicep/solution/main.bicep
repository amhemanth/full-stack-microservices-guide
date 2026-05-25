param location string = resourceGroup().location
param appNamePrefix string = 'ecommerce-lab'

var appServicePlanName = 'plan-\'
var webAppName = 'app-\-\'

module appService 'modules/appService.bicep' = {
  name: 'appServiceDeployment'
  params: {
    location: location
    appServicePlanName: appServicePlanName
    webAppName: webAppName
  }
}

output siteUrl string = appService.outputs.webAppUrl
