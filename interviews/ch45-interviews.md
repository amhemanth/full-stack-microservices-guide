# Interviews – Chapter 45: Azure Networking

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
