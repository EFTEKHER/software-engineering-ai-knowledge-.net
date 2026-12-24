# Links: from a push to a running service

A tiny link shortener and everything around it: tests, image, Kubernetes, alerts, pipeline. Explained step by step: https://dotnet-mastery.vercel.app/#learn/devops

```bash
cd app && npm test && npm start
docker build --build-arg VERSION=1.0.0 -t links:1.0.0 app
kubectl create namespace links && kubectl apply -k k8s/live
node load.js http://localhost:30080 20        # run it while you roll out a new version
```

Local Kubernetes: Docker Desktop, k3s, kind (`kind load docker-image links:1.0.0`) or minikube. The workflow is an example; in your own repository it belongs into the top folder.
