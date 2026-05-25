# Chapter 41: Azure Networking

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 3 (Deployment Infrastructure)  
**Labs:** Lab 41

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** virtual networks with subnets and route tables
2. **Configure** network security groups and firewalls
3. **Implement** Azure Bastion for secure administrative access
4. **Setup** VPN and ExpressRoute for hybrid connectivity
5. **Troubleshoot** network connectivity issues
6. **Optimize** network performance and security

---

## Azure Networking Architecture

```mermaid
graph TB
    A["On-Premises<br/>Network"] -->|ExpressRoute| B["Azure Region"]
    
    B --> C["Virtual Network<br/>10.0.0.0/16"]
    
    C --> C1["Subnet: Frontend<br/>10.0.1.0/24"]
    C --> C2["Subnet: Backend<br/>10.0.2.0/24"]
    C --> C3["Subnet: Database<br/>10.0.3.0/24"]
    C --> C4["Gateway Subnet<br/>10.0.0.0/27"]
    
    C1 --> NSG1["NSG: Allow 443"]
    C2 --> NSG2["NSG: Allow 5000 from Frontend"]
    C3 --> NSG3["NSG: Allow 1433 from Backend"]
    
    D["Internet"] -->|Public IP| C1
    
    style A fill:#2496ED
    style B fill:#FFA500
    style C fill:#28A745
```

---

## Virtual Networks (VNets)

Isolated network in Azure:

```bash
# Create virtual network
az network vnet create \
  --resource-group mygroup \
  --name myvnet \
  --address-prefix 10.0.0.0/16 \
  --subnet-name frontend \
  --subnet-prefix 10.0.1.0/24

# Add additional subnets
az network vnet subnet create \
  --resource-group mygroup \
  --vnet-name myvnet \
  --name backend \
  --address-prefix 10.0.2.0/24

az network vnet subnet create \
  --resource-group mygroup \
  --vnet-name myvnet \
  --name database \
  --address-prefix 10.0.3.0/24
```

### Subnets

Divide VNet into smaller networks:

```
VNet: 10.0.0.0/16 (65,536 IPs)
  └─ Subnet Frontend: 10.0.1.0/24 (256 IPs)
  └─ Subnet Backend: 10.0.2.0/24 (256 IPs)
  └─ Subnet Database: 10.0.3.0/24 (256 IPs)
```

---

## Network Security Groups (NSGs)

Firewall for subnets and network interfaces:

```bash
# Create NSG
az network nsg create \
  --resource-group mygroup \
  --name frontend-nsg

# Allow HTTPS from internet
az network nsg rule create \
  --resource-group mygroup \
  --nsg-name frontend-nsg \
  --name AllowHTTPS \
  --priority 100 \
  --source-address-prefixes Internet \
  --destination-port-ranges 443 \
  --access Allow \
  --protocol Tcp

# Allow port 5000 from frontend to backend
az network nsg rule create \
  --resource-group mygroup \
  --nsg-name backend-nsg \
  --name AllowBackendFromFrontend \
  --priority 100 \
  --source-address-prefixes 10.0.1.0/24 \
  --destination-port-ranges 5000 \
  --access Allow \
  --protocol Tcp

# Deny all other traffic (default)
```

### Rule Priority

Lower number = higher priority (processed first):
- 100: Allow HTTPS
- 101: Allow SSH for admins
- 500: Deny all (default)

---

## Azure Bastion

Secure administrative access without public IPs:

```bash
# Create Bastion host
az network bastion create \
  --resource-group mygroup \
  --name mybastion \
  --vnet-name myvnet \
  --public-ip-name bastion-ip

# Connect to VM via Bastion (no SSH key needed)
az network bastion rdp \
  --name mybastion \
  --resource-group mygroup \
  --target-resource-id /subscriptions/.../myvm
```

### Without Bastion (Insecure)

```
User → Internet → Public IP:22 → VM (SSH exposed)
Risk: SSH brute force attacks
```

### With Bastion (Secure)

```
User → Azure Portal → Bastion (private) → VM
No public IPs, secure, auditable
```

---

## VPN Gateway

Connect on-premises networks to Azure:

```bash
# Create public IP
az network public-ip create \
  --resource-group mygroup \
  --name vpn-ip

# Create VPN gateway
az network vnet-gateway create \
  --resource-group mygroup \
  --name myvpn \
  --vnet myvnet \
  --gateway-type Vpn \
  --vpn-type RouteBased \
  --sku VpnGw1 \
  --public-ip-address vpn-ip

# Create local network gateway (on-premises)
az network local-gateway create \
  --resource-group mygroup \
  --name onprem \
  --gateway-ip-address 203.0.113.12 \
  --address-prefix 192.168.0.0/16

# Create VPN connection
az network vpn-connection create \
  --resource-group mygroup \
  --name onprem-vpn \
  --vnet-gateway1 myvpn \
  --local-gateway2 onprem \
  --shared-key "SharedSecret123"
```

---

## ExpressRoute

Dedicated private connection to Azure:

```
Benefits:
- Private connection (not internet)
- Consistent bandwidth
- Lower latency
- Higher security (no internet exposure)
- Supports QoS

Providers: AT&T, Verizon, NTT, etc
```

---

## Network Interfaces & Public IPs

```bash
# Create public IP
az network public-ip create \
  --resource-group mygroup \
  --name myvm-ip

# Create network interface
az network nic create \
  --resource-group mygroup \
  --name myvm-nic \
  --vnet-name myvnet \
  --subnet frontend \
  --public-ip-address myvm-ip \
  --network-security-group frontend-nsg
```

---

## Load Balancer

Distribute traffic across VMs:

```bash
# Create public IP
az network public-ip create \
  --resource-group mygroup \
  --name lb-ip

# Create load balancer
az network lb create \
  --resource-group mygroup \
  --name mylb \
  --sku Standard \
  --public-ip-address lb-ip \
  --frontend-ip-name lb-frontend \
  --backend-pool-name lb-backend

# Create health probe
az network lb probe create \
  --resource-group mygroup \
  --lb-name mylb \
  --name http-probe \
  --protocol http \
  --port 80 \
  --path /health

# Create load balancing rule
az network lb rule create \
  --resource-group mygroup \
  --lb-name mylb \
  --name http-rule \
  --protocol tcp \
  --frontend-port 80 \
  --backend-port 80 \
  --frontend-ip-name lb-frontend \
  --backend-pool-name lb-backend \
  --probe-name http-probe
```

---

## Application Gateway

Layer 7 (Application) load balancing:

```bash
# Create public IP
az network public-ip create \
  --resource-group mygroup \
  --name appgw-ip

# Create Application Gateway
az network application-gateway create \
  --resource-group mygroup \
  --name myappgw \
  --location eastus \
  --vnet-name myvnet \
  --subnet appgw-subnet \
  --public-ip-address appgw-ip \
  --http-settings-cookie-based-affinity Enabled \
  --frontend-port 443 \
  --http-settings-port 80 \
  --sku Standard_v2 \
  --cert-file appgw.pfx \
  --cert-password MyPassword123
```

### URL-Based Routing

```
/api → Backend API servers
/images → Image storage
/static → CDN
```

---

## Network Troubleshooting

```bash
# Test connectivity between resources
az network watcher ip-flow verify \
  --resource-group mygroup \
  --vm myvm \
  --direction Inbound \
  --protocol TCP \
  --local-port 5000 \
  --remote-ip 10.0.1.10 \
  --remote-port 50000

# View effective security rules
az network nic list-effective-nsg-rules \
  --resource-group mygroup \
  --name myvm-nic

# Trace network path
az network watcher show-topology \
  --resource-group mygroup \
  --vnet-name myvnet

# Capture network packets (troubleshoot)
az network watcher packet-capture create \
  --resource-group mygroup \
  --vm myvm \
  --name mycapture
```

---

## Interview Q&A

**Q: What's the difference between NSG and Azure Firewall?**

A: NSG is per-subnet/NIC (stateful filtering). Azure Firewall is central, application-layer rules, intrusion detection.

**Q: When would you use ExpressRoute vs VPN?**

A: VPN for small/temporary connections. ExpressRoute for high-bandwidth, consistent, mission-critical connections.

**Q: How does Bastion improve security?**

A: No public IPs on VMs, reduces SSH/RDP attack surface, auditable, supports Azure AD authentication.

**Q: What's network segmentation?**

A: Dividing network into subnets, different NSGs per subnet. Frontend can't directly access database, only through backend.

---

## Common Pitfalls

### ❌ Single Subnet

```
Problem: All resources in one subnet
Lateral movement if one compromised
No network isolation
```

**✅ Fix:** Multiple subnets per tier

```
Frontend subnet (10.0.1.0/24)
Backend subnet (10.0.2.0/24)
Database subnet (10.0.3.0/24)
NSG prevents direct Frontend→Database
```

### ❌ Wide Open NSG

```bash
# BAD: Allow from anywhere
az network nsg rule create \
  --source-address-prefixes "*" \
  --destination-port-ranges "*" \
  --access Allow
```

**✅ Fix:** Restrict to needed sources/ports

```bash
# GOOD: Allow only HTTPS
az network nsg rule create \
  --source-address-prefixes Internet \
  --destination-port-ranges 443 \
  --protocol Tcp \
  --access Allow
```

---

## Key Takeaways

- Virtual Networks provide isolated networks in Azure
- Subnets logically divide VNets (frontend, backend, database)
- Network Security Groups enforce firewall rules per subnet
- Azure Bastion provides secure administrative access without public IPs
- VPN Gateway connects on-premises networks to Azure
- ExpressRoute provides dedicated, private connectivity
- Load Balancer (Layer 4) and Application Gateway (Layer 7) distribute traffic
- Network Watcher diagnoses connectivity issues
- Network segmentation prevents lateral movement in compromises

---

**Ready for Chapter 42: Identity & Access Management!**
