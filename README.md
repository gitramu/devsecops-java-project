# Employee Management System – End-to-End DevSecOps Project

[![Java](https://img.shields.io/badge/Java-17-orange)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3-brightgreen)](https://spring.io/projects/spring-boot)
[![Docker](https://img.shields.io/badge/Docker-Containerized-blue)](https://www.docker.com/)
[![Jenkins](https://img.shields.io/badge/CI%2FCD-Jenkins-red)](https://www.jenkins.io/)
[![DevSecOps](https://img.shields.io/badge/DevSecOps-Security%20Integrated-success)]()

## 1. Project Overview

The Employee Management System is a full-stack web application developed and deployed using DevSecOps practices.

The application allows users to manage employee records through a web interface. The Spring Boot backend provides REST APIs, while MySQL provides persistent data storage.

The project demonstrates the integration of application development, containerization, automated CI/CD, security scanning, and cloud deployment using AWS EC2.

The primary objective is to integrate security throughout the Software Development Life Cycle (SDLC), rather than treating security as a final deployment step.

**Live Application:** [Employee Management System](http://54.166.208.171:8082)

## 2. Project Objectives

- Develop a full-stack Employee Management application.
- Implement REST APIs using Java and Spring Boot.
- Integrate MySQL for persistent database storage.
- Containerize application services using Docker.
- Automate build and deployment using Jenkins.
- Integrate Static Application Security Testing (SAST).
- Perform container vulnerability scanning.
- Scan infrastructure configuration and Dockerfiles.
- Perform web application security testing.
- Deploy the application on AWS EC2.

## 3. Technology Stack

| Category | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript, Bootstrap |
| Backend | Java 17, Spring Boot 3 |
| Database | MySQL 8.4 |
| ORM | Spring Data JPA / Hibernate |
| Build Tool | Maven |
| Version Control | Git and GitHub |
| CI/CD | Jenkins |
| Containerization | Docker and Docker Compose |
| Reverse Proxy | Nginx |
| Cloud Platform | AWS EC2 |
| Secret Scanning | Gitleaks |
| Static Analysis | Semgrep |
| Code Quality | SonarQube |
| Infrastructure Scanning | Checkov |
| Container Vulnerability Scanning | Trivy |
| Web Application Security Testing | OWASP ZAP |

## 4. Application Features

The application supports employee CRUD operations.

- View all employees.
- Add new employees.
- Edit existing employee details.
- Delete employee records.
- Retrieve employee details by ID through the REST API.
- Store employee information in MySQL.
- Display employee records through a web interface.

## 5. System Architecture

The application uses a three-tier architecture with Nginx acting as the frontend web server and API reverse proxy.

### Architecture Diagram

```mermaid
flowchart TD
    A["User / Web Browser"]
    B["AWS EC2"]
    C["Nginx Frontend :8082"]
    D["Spring Boot REST API :8081"]
    E[("MySQL Database :3306")]
    F["Docker Compose"]

    A --> B
    B --> C
    C -->|"API requests"| D
    D --> E
    F -.-> C
    F -.-> D
    F -.-> E
```

### Application Request Flow

1. Users access the application through a web browser.
2. Nginx serves the frontend HTML, CSS, and JavaScript.
3. Frontend JavaScript sends API requests to `/api/employees`.
4. Nginx forwards API requests to the Spring Boot backend.
5. Spring Boot processes requests through controller, service, and repository layers.
6. Spring Data JPA communicates with MySQL.
7. Employee information is returned to the frontend.

### Docker Services

| Service | Technology | Port |
|---|---|---|
| Frontend | Nginx | 8082 (public host port) |
| Backend | Spring Boot | 8081 (internal) |
| Database | MySQL | 3306 (internal) |

The backend and database are not directly exposed through public host ports.

## 6. DevSecOps CI/CD Pipeline

Jenkins automates application checkout, build, testing, security analysis, Docker image creation, deployment, and web application security testing.

### Jenkins Pipeline Stages

| Stage | Tool | Purpose |
|---|---|---|
| 1. Checkout | Git | Retrieve source code from GitHub |
| 2. Infrastructure Security Scan | Checkov | Scan Dockerfile and supported configuration |
| 3. Build and Unit Tests | Maven | Compile Java code and execute tests |
| 4. Frontend Tests | Jest | Execute JavaScript tests and generate coverage |
| 5. Static Security Scan | Semgrep | Identify potential security issues |
| 6. Code Quality Analysis | SonarQube | Analyze code quality and coverage |
| 7. Quality Gate | SonarQube | Evaluate quality gate status |
| 8. Docker Image Build | Docker | Build backend container image |
| 9. Container Vulnerability Scan | Trivy | Scan the backend image |
| 10. Deployment | Docker Compose | Deploy application containers |
| 11. Web Security Scan | OWASP ZAP | Perform passive baseline security testing |

Gitleaks is also integrated as a Git pre-commit secret-scanning check.

### Pipeline Workflow

```mermaid
flowchart TD
    A["GitHub Repository"]
    B["Jenkins Checkout"]
    C["Checkov Scan"]
    D["Maven Build and Tests"]
    E["Jest Frontend Tests"]
    F["Semgrep Scan"]
    G["SonarQube Analysis"]
    H["Quality Gate"]
    I["Docker Image Build"]
    J["Trivy Scan"]
    K["Docker Deployment"]
    L["OWASP ZAP Baseline Scan"]

    A --> B --> C --> D --> E --> F
    F --> G --> H --> I --> J --> K --> L
```

Security scanning stages are integrated into the Jenkins pipeline to identify potential issues before and after deployment.

**Important:** Trivy and OWASP ZAP are configured as report-generating scans. A successful pipeline does not mean every possible vulnerability has been eliminated.

## 7. Security Tools and Their Purpose

### Gitleaks – Secret Detection

- Integrated as a Git pre-commit security scan.
- Checks staged changes for accidentally committed secrets.
- Helps prevent commits when the configured scan detects leaks.

### Semgrep – Static Application Security Testing

- Scans Java and JavaScript source code.
- Uses configured security rules.
- Generates a JSON report.
- Integrated into Jenkins.

### SonarQube – Code Quality Analysis

- Performs static code analysis.
- Reports code quality issues.
- Imports Java and JavaScript coverage reports.
- Integrates with Jenkins.
- Uses a Quality Gate to evaluate analysis results.

### Checkov – Infrastructure Security Scanning

- Scans the Dockerfile and supported infrastructure configuration.
- Identifies potential configuration security issues.
- Generates reports for review.

**Scope note:** The generic YAML scan did not discover Docker Compose resources. Therefore, this project does not claim that the Compose file has passed a dedicated Checkov Docker Compose security scan.

### Trivy – Container Vulnerability Scanning

- Scans the backend Docker image.
- Identifies operating system package vulnerabilities.
- Generates vulnerability reports.
- Helps identify outdated and vulnerable packages.

### OWASP ZAP – Web Application Security Testing

- Performs a baseline passive security scan.
- Scans the deployed application.
- Checks HTTP security headers and common web security issues.
- Generates HTML and JSON reports.

The current pipeline uses a passive baseline scan, not an active penetration test.

## 8. Latest Jenkins Pipeline Results

The latest recorded pipeline completed successfully on commit `c8a9730`.

| Tool / Stage | Latest Recorded Result |
|---|---|
| Jenkins Pipeline | SUCCESS |
| Gitleaks | Pre-commit scan passed for the latest commit |
| Maven Tests | 19 tests, 0 failures, 0 errors |
| Jest Frontend Tests | 22 tests passed |
| Jest Statement Coverage | 97.87% |
| Jest Branch Coverage | 96.15% |
| Jest Function Coverage | 81.81% |
| Jest Line Coverage | 100% |
| Semgrep | 128 rules, 0 findings |
| SonarQube | Analysis successful; Quality Gate: OK |
| Checkov Dockerfile Scan | 44 passed, 0 failed |
| Trivy | Backend image scan completed in report-only mode |
| OWASP ZAP | 65 PASS, 3 WARN, 0 FAIL |
| Deployment | Successful |
| Application Health Checks | Passed |

### OWASP ZAP Observations

The latest baseline scan reported three warnings:

- Storable and Cacheable Content.
- Modern Web Application.
- COEP Header Missing or Invalid.

These warnings should be reviewed as part of future security improvements.

**Note:** Trivy completed its scan in report-only mode. The pipeline output does not establish that the image has zero vulnerabilities.

## 9. Repository Structure

```text
devsecops-java-project/
│
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
│
├── src/
│   ├── main/
│   │   ├── java/com/devsecops/
│   │   │   ├── EmployeeManagementApplication.java
│   │   │   ├── controller/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   └── service/
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│       └── java/
│
├── nginx/
│   └── default.conf
│
├── Dockerfile
├── docker-compose-app.yml
├── Jenkinsfile
├── pom.xml
├── sonar-project.properties
├── .gitignore
├── .gitleaks.toml
└── README.md
```

## 10. REST API Endpoints

Base path: `/api/employees`

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employees` | Retrieve all employees |
| GET | `/api/employees/{id}` | Retrieve employee by ID |
| POST | `/api/employees` | Add a new employee |
| PUT | `/api/employees/{id}` | Update employee information |
| DELETE | `/api/employees/{id}` | Delete an employee |

## 11. Deployment on AWS EC2

The application is deployed on an Ubuntu EC2 instance using Docker Compose.

### Prerequisites

- AWS EC2 Ubuntu instance.
- Docker Engine.
- Docker Compose.
- Git.
- Java 17 and Maven for local builds.
- Jenkins and configured security scanning tools for CI/CD.

### Step 1: Clone the Repository

```bash
git clone https://github.com/gitramu/devsecops-java-project.git

cd devsecops-java-project
```

### Step 2: Configure Environment Variables

Create a `.env` file in the project root:

```properties
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
MYSQL_ROOT_PASSWORD=your_mysql_root_password
```

Never commit `.env` to GitHub. Use strong credentials and keep secrets outside source control.

### Step 3: Build and Start Docker Services

```bash
docker compose \
  --env-file .env \
  -p employee-stack \
  -f docker-compose-app.yml \
  up -d --build
```

### Step 4: Verify Containers

```bash
docker ps
```

### Step 5: Verify the Application

```bash
curl -I http://localhost:8082/
```

Verify the employee API:

```bash
curl http://localhost:8082/api/employees
```

### Step 6: Access the Application

The currently deployed application is available at:

**http://54.166.208.171:8082**

For a different EC2 instance, replace the public IP with that instance's public IP address.

### Network Security

Configure AWS Security Group rules carefully:

- Allow public access only to the application port when public access is required.
- Restrict SSH to trusted IP addresses.
- Keep Jenkins and SonarQube restricted to trusted IP addresses.
- Do not expose the MySQL or Spring Boot backend ports publicly.

## 12. Security Practices Implemented

- Gitleaks pre-commit secret scanning.
- Environment-based database credentials.
- `.env` excluded from source control.
- Dedicated non-root application user in the backend container.
- Docker image operating system package updates during image build.
- Nginx reverse proxy for frontend and API communication.
- Content Security Policy (CSP).
- X-Frame-Options.
- X-Content-Type-Options.
- Referrer-Policy.
- Permissions-Policy.
- Cache-Control: no-store for employee API responses.
- Internal-only backend and database container ports.
- Docker health checks.
- Automated security scanning in Jenkins.

## 13. Project Status

### Completed

- [x] Spring Boot REST API.
- [x] Employee CRUD operations.
- [x] MySQL integration.
- [x] Frontend integration.
- [x] Docker containerization.
- [x] Docker Compose deployment.
- [x] AWS EC2 deployment.
- [x] Jenkins CI/CD pipeline.
- [x] Gitleaks pre-commit scanning.
- [x] Semgrep integration.
- [x] SonarQube integration and Quality Gate.
- [x] Checkov integration.
- [x] Trivy integration.
- [x] OWASP ZAP baseline scanning.
- [x] Nginx security headers.
- [x] Employee Add, Edit, View, and Delete functionality.
- [x] Successful application deployment and health checks.

### Future Improvements

- [ ] Configure HTTPS using a domain and TLS certificate.
- [ ] Implement automated database backup and restore testing.
- [ ] Review and improve remaining OWASP ZAP findings.
- [ ] Generate and publish a Software Bill of Materials (SBOM).
- [ ] Add dependency vulnerability scanning.
- [ ] Implement application authentication and role-based authorization.
- [ ] Explore Kubernetes deployment.
- [ ] Add monitoring and centralized logging.

## 14. Screenshots and Evidence

Add screenshots to a `screenshots/` directory and link them here.

Suggested screenshots:

1. Employee Management application.
2. Jenkins successful pipeline.
3. SonarQube Quality Gate.
4. Semgrep scan results.
5. Trivy vulnerability report.
6. Checkov scan results.
7. OWASP ZAP security report.
8. Docker containers running on EC2.

Example:

```markdown
![Employee Management Application](screenshots/employee-dashboard.png)

![Jenkins Pipeline](screenshots/jenkins-pipeline.png)

![SonarQube Quality Gate](screenshots/sonarqube-quality-gate.png)
```

## 15. Author and Repository

**GitHub Repository:**

https://github.com/gitramu/devsecops-java-project

**Project:** Employee Management System – End-to-End DevSecOps Implementation

**Live Application:**

http://54.166.208.171:8082

---

*This project is developed for practical learning and demonstration of DevSecOps principles, CI/CD automation, application security, Docker containerization, and AWS deployment.*
