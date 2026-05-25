# Chapter 45: Azure Networking Fundamentals

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 44 (IaC with Bicep)
**Labs:** Lab 45

---

## Chapter Overview

By default, many Azure PaaS services (like SQL Database) have public endpoints. To build a secure, enterprise-grade application, we need to isolate our resources within a **Virtual Network (VNet)** and control traffic flow using **Network Security Groups (NSGs)** and **Private Endpoints**.

In this chapter, we will secure our e-commerce infrastructure by placing our database and cache inside a private network.

---

## 🔬 Lab 45: Azure Networking

In this lab, you will secure the network architecture of the e-commerce app.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Create VNet** | Create a Virtual Network with subnets for App, Data, and Gateway. | 15 min |
| **2** | **Private Endpoints** | Disable public access to SQL and Redis and create Private Endpoints. | 25 min |
| **3** | **VNet Integration** | Configure the App Service to integrate with the VNet. | 15 min |
| **4** | **Private DNS Zones** | Set up DNS resolution so the App Service can find the private endpoints. | 20 min |
| **5** | **Verify Access** | Confirm that the app works but the database is not accessible from the internet. | 15 min |

> **[Open Lab 45 Instructions](../../labs/lab-45-azure-networking/README.md)**

---

## 📚 Core Concepts

### 1. Virtual Network (VNet)
A logically isolated section of the Azure cloud dedicated to your subscription.
*   **Subnets:** Segments of a VNet (e.g., `snet-app`, `snet-data`).
*   **Peering:** Connecting two VNets together.

### 2. Private Endpoints
A network interface that connects you privately and securely to a service powered by Azure Private Link. The service is assigned a private IP address from your VNet.
*   **Benefit:** Traffic between your VNet and the service travels the Microsoft backbone network, not the public internet.

### 3. VNet Integration
Allows your App Service (PaaS) to access resources inside your VNet.
*   **Outbound Traffic:** Your app can talk to the SQL Database via its private IP.
*   **Inbound Traffic:** Does *not* mean your app is private (you need Private Endpoints for the App Service itself for that).

### 4. Network Security Groups (NSG)
A firewall that filters network traffic to and from Azure resources in an Azure virtual network.
*   **Rules:** Allow/Deny traffic based on source IP, destination IP, port, and protocol.

---

## ➡️ Next Steps

We have secured the network, but what about identity? How do our services authenticate with each other without hardcoding passwords?

In **Chapter 46: Identity & Access Management**, we will implement Managed Identities.

---

## Key Takeaways
- **VNets** provide isolation.
- **Private Endpoints** secure PaaS services by giving them private IPs.
- **VNet Integration** allows App Service to talk to private resources.
- **Private DNS Zones** are critical for resolving private endpoint names.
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


---

## 🧠 Interesting Questions
[Read Chapter 45 Interesting Questions](../../interesting-questions/ch45-interesting.md)

## 🎤 Interview Prep
[Read Chapter 45 Interview Questions](../../interviews/ch45-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Networking is the backbone of security. Isolating resources in Virtual Networks (VNets) and controlling traffic flow is essential for enterprise applications.

## Questions & Answers

### Q1. What is a Virtual Network (VNet)?
A logically isolated section of the Azure cloud dedicated to your subscription. It mimics a physical network. You define IP address spaces (CIDR) and subnets.

### Q2. What is the difference between a Network Security Group (NSG) and a Firewall?
*   **NSG:** Basic Layer 4 filtering (IP, Port, Protocol). Applied to Subnets or NICs. Free.
*   **Azure Firewall:** Managed, stateful firewall service (Layer 3-7). Supports FQDN filtering, Threat Intelligence, NAT. Costly.

### Q3. What is VNet Peering?
Connecting two VNets so they can communicate as if they were one network. Traffic flows over the Microsoft backbone (private, high bandwidth).

### Q4. Why do we need Private Endpoints for PaaS services?
By default, PaaS services (SQL, Storage) have public endpoints accessible over the internet. Private Endpoints inject a network interface into your VNet, giving the service a private IP. This allows you to disable public access completely, securing the data.

### Interview Preparation

## Questions & Answers

### Q1. Explain the difference between Service Endpoints and Private Endpoints.
**Answer:**
*   **Service Endpoints:** Route traffic from your VNet to the PaaS service over the Azure backbone. The PaaS service still uses its public IP, but you can lock the firewall to only allow your VNet.
*   **Private Endpoints:** Assign a *private IP* from your VNet to the PaaS service. It effectively brings the service *into* your VNet.
*   *Trend:* Private Endpoints are preferred for better security and on-premise connectivity (via VPN/ExpressRoute).

### Q2. How does DNS resolution work with Private Endpoints?
**Answer:**
When you create a Private Endpoint, the public DNS still resolves to the public IP. You must use a **Private DNS Zone** (e.g., privatelink.database.windows.net) linked to your VNet.
1.  App queries sql.database.windows.net.
2.  Azure DNS sees the CNAME to privatelink.
3.  Private DNS Zone resolves privatelink to the private IP (10.0.1.5).

### Q3. What is VNet Integration for App Service?
**Answer:**
It allows an App Service (which is PaaS and shared) to make *outbound* calls into a VNet.
*   **Regional VNet Integration:** Connects to a VNet in the same region. Requires a dedicated subnet.
*   **Use Case:** App Service needs to talk to a SQL DB or VM inside a VNet.

### Q4. What is a Hub-and-Spoke topology?
**Answer:**
A common network architecture.
*   **Hub:** Central VNet hosting shared services (Firewall, VPN Gateway, Bastion, DNS).
*   **Spokes:** VNets hosting workloads (Apps). Peered to the Hub.
*   **Benefit:** Centralized management, security, and cost savings.



## 💻 Coding Drills
[Start Chapter 45 Coding Drills](../../coding-drills/ch45-coding-drills.md)
