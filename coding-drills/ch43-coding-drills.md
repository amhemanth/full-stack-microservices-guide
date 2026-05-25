# Chapter 43: Aks - Coding Drills

## 🏋️ Drill 1: AKS

**Task:** Write a Kubernetes Pod manifest for an Nginx container.



**Solution:**


```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  containers:
  - name: nginx
    image: nginx:latest
```


## 🏋️ Drill 2: Service Types

**Task:** What is the difference between ClusterIP and LoadBalancer?



**Solution:**


- **ClusterIP:** Internal IP, only accessible within the cluster.
- **LoadBalancer:** Exposes the service externally using a cloud provider's load balancer.

