# Interesting Questions – Chapter 45: Azure Networking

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
