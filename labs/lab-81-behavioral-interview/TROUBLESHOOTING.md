# Lab 55 – Troubleshooting (Kubernetes Basics)

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Pod stuck in `ImagePullBackOff` | Wrong image name/tag or registry auth | Verify image exists and configure imagePullSecrets if needed. |
