# 🏛️ Citizen Portal

Citizen Portal is a cloud-native, 3-tier microservices CRUD application designed to demonstrate DevOps and Kubernetes containerization workflows. The project focuses on ease of deployment, standard microservices interaction, and automated CI/CD practices.

---

## 🧱 System Architecture

The application is structured into three decoupled tiers:

1. **Frontend Service (React + Vite)**: A premium-styled glassmorphism user interface designed with pure CSS. The UI contains a home dashboard with analytics counters, a registry data table with real-time searches, and a validator-backed registration form. It uses Nginx to serve assets and proxies `/api/*` traffic to the backend.
2. **Backend Service (Node.js + Express)**: A REST API microservice utilizing Express.js and Mongoose to perform CRUD operations on citizen records. It includes an API health monitor (`/api/health`) used by Kubernetes liveness and readiness probes.
3. **Database (MongoDB)**: The official MongoDB Docker image configured with storage persistence for local runs.

---

## 📁 Project Structure

```text
citizen-portal/
 ├── .github/workflows/
 │    └── ci-cd.yml                # CI/CD pipeline definition
 ├── backend/
 │    ├── models/
 │    │    └── citizen.js          # Mongoose model & schema
 │    ├── routes/
 │    │    └── citizenRoutes.js    # REST endpoints (CRUD)
 │    ├── tests/
 │    │    └── citizen.test.js     # Mocked Jest integration tests
 │    ├── Dockerfile               # Node-alpine build script
 │    ├── package.json
 │    └── server.js                # Express Server entrypoint
 ├── frontend/
 │    ├── src/
 │    │    ├── App.jsx             # React application logic
 │    │    ├── index.css           # Premium Custom styling
 │    │    └── main.jsx
 │    ├── Dockerfile               # Multi-stage Docker build
 │    ├── index.html
 │    ├── nginx.conf               # Nginx reverse-proxy routes
 │    ├── package.json
 │    └── vite.config.js
 ├── k8s/
 │    ├── backend-deployment.yaml  # Backend K8s deployment + Service
 │    ├── frontend-deployment.yaml # Frontend K8s deployment + Service
 │    └── mongodb-deployment.yaml  # MongoDB deployment + Service
 ├── docker-compose.yml            # Local orchestration file
 └── README.md                     # Documentation
```

---

## ⚙️ Prerequisites

To run this application locally, ensure you have:
- [Docker & Docker Compose](https://www.docker.com/products/docker-desktop/) installed.
- [Node.js v18+](https://nodejs.org/) installed (for running outside of Docker).
- [Minikube](https://minikube.sigs.k8s.io/docs/start/) or a Kubernetes cluster (for testing K8s manifests).

---

## 🚀 Local Development (Docker Compose)

The easiest way to boot up the entire stack is with Docker Compose. Run the following command from the root of the project:

```bash
docker compose up --build
```

- **Frontend client** will be accessible at: `http://localhost` (or `http://localhost:80`)
- **Backend API** will be accessible at: `http://localhost:5000`
- **MongoDB** will bind to: `http://localhost:27017`

---

## 🛠️ Running Locally (Without Docker)

If you prefer to run services individually for faster code compilation:

### 1. MongoDB Database
Run a local instance of MongoDB on port `27017`.

### 2. Backend Service
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm start
   ```
   *The server starts on `http://localhost:5000`.*

### 3. Frontend Service
1. Open another terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run Vite dev server:
   ```bash
   npm run dev
   ```
   *The UI starts on `http://localhost:3000`.*

---

## 🧪 Testing

The backend service is equipped with an automated Jest/Supertest suite that mocks database interactions to enable quick, independent verification:

To run tests:
```bash
cd backend
npm install
npm test
```

---

## ☸️ Kubernetes Deployment

You can deploy the complete system to a local Kubernetes environment like Minikube.

1. **Start Minikube**:
   ```bash
   minikube start
   ```
2. **Apply Kubernetes Manifests**:
   Apply all manifests inside the `k8s/` folder:
   ```bash
   kubectl apply -f k8s/
   ```
3. **Verify the Deployment**:
   ```bash
   kubectl get pods,svc
   ```
4. **Access the App**:
   Get the URL for the frontend NodePort Service (`frontend` is mapped to NodePort `30080`):
   ```bash
   minikube service frontend --url
   ```
   *Open the printed URL in your browser.*

---

## 🔄 CI/CD Pipeline (GitHub Actions)

The repository contains a pre-configured CI/CD workflow under `.github/workflows/ci-cd.yml` which triggers on any push to the `main` branch.

### Pipeline Steps:
1. **Linting and Testing**: Checks out the code, installs Node.js dependencies, and runs backend Jest test suites.
2. **Compilation**: Installs frontend packages and executes a Vite production build to prevent deployment of code with compiler warnings.
3. **Docker Build & Push**: Builds both the frontend and backend Docker images and pushes them to Docker Hub.

### Required Repository Secrets:
To allow the workflow to push to your Docker Hub repository, configure the following secrets under **Repository Settings -> Secrets and variables -> Actions**:
- `DOCKER_USERNAME`: Your Docker Hub username.
- `DOCKER_PASSWORD`: Your Docker Hub Personal Access Token (PAT) or password.
