# Lab 56 – Troubleshooting (Kubernetes Networking)

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Service not reachable from outside cluster | Missing or misconfigured Ingress/LoadBalancer service | Create proper Ingress/Service of type LoadBalancer and check firewall rules. |
