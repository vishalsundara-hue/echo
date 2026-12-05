param location string = resourceGroup().location
param environmentName string = 'staging'
param appName string = 'project-echo'
@secure()
param postgresAdminPassword string

var suffix = uniqueString(resourceGroup().id, environmentName)

resource keyVault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: 'kv-echo-${suffix}'
  location: location
  properties: {
    sku: { family: 'A', name: 'standard' }
    tenantId: subscription().tenantId
    enableRbacAuthorization: true
  }
}

resource storageAccount 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'stecho${suffix}'
  location: location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: {
    allowBlobPublicAccess: false
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
  }
}

resource serviceBus 'Microsoft.ServiceBus/namespaces@2022-10-01-preview' = {
  name: 'sb-echo-${suffix}'
  location: location
  sku: { name: 'Standard', tier: 'Standard' }
}

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: 'ai-echo-${environmentName}'
  location: location
  kind: 'web'
  properties: { Application_Type: 'web' }
}

resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2023-06-01-preview' = {
  name: 'pg-${appName}-${suffix}'
  location: location
  sku: { name: 'Standard_B2ms', tier: 'Burstable' }
  properties: {
    version: '16'
    administratorLogin: 'echoadmin'
    administratorLoginPassword: postgresAdminPassword
    storage: { storageSizeGB: 64 }
    backup: { backupRetentionDays: 14, geoRedundantBackup: 'Disabled' }
  }
}

resource containerEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: 'cae-echo-${environmentName}'
  location: location
  properties: {}
}
