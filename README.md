# Employee Management System – DevSecOps Project

## Project Overview

The Employee Management System is a full-stack web application that allows users to manage employee records through a web interface.

This project is being developed as a practical DevSecOps learning project on AWS EC2, with a focus on application development, security scanning, containerization, and CI/CD automation.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript, Bootstrap |
| Backend | Java 17, Spring Boot 3 |
| Database | MySQL 8 |
| Build Tool | Maven |
| Version Control | Git |
| Source Repository | GitHub |
| Cloud Platform | AWS EC2 |
| CI/CD | Jenkins |
| Secret Scanning | Gitleaks |

## Application Architecture

1. The user interacts with the frontend through a web browser.
2. The frontend sends HTTP requests to the Spring Boot REST API.
3. The backend processes requests using the service and repository layers.
4. Spring Data JPA communicates with the MySQL database.
5. Employee records are stored persistently in MySQL.

## Project Structure

```text
devsecops-project/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── src/
│   └── main/
│       ├── java/com/devsecops/
│       │   ├── EmployeeManagementApplication.java
│       │   ├── controller/
│       │   ├── model/
│       │   ├── repository/
│       │   └── service/
│       └── resources/
│           └── application.properties
├── .gitignore
├── .gitleaks.toml
├── pom.xml
└── README.md
```

## Application Features

- View all employees.
- View an employee by ID.
- Add a new employee.
- Update employee details.
- Delete employee records.
- Store employee data in MySQL.
- Access the application through a web browser.

## REST API Endpoints

Base URL: `/api/employees`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employees` | Retrieve all employees |
| GET | `/api/employees/{id}` | Retrieve employee by ID |
| POST | `/api/employees` | Add an employee |
| PUT | `/api/employees/{id}` | Update an employee |
| DELETE | `/api/employees/{id}` | Delete an employee |

## Local Development Setup

### Prerequisites

- Java 17
- Maven
- MySQL 8
- Git

### 1. Clone the repository

```bash
git clone git@github.com:gitramu/devsecops-java-project.git
cd devsecops-java-project
```

### 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE employee_db;
```

Create a dedicated MySQL user and grant access to the database.

### 3. Configure environment variables

Create a `.env` file in the project root:

```properties
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
```

Do not commit this file to GitHub.

### 4. Build the application

```bash
mvn clean package
```

### 5. Start the backend

Load the environment variables:

```bash
set -a
source .env
set +a
```

Start Spring Boot:

```bash
java -jar target/employee-management-1.0.0.jar
```

Backend runs on port `8081`.

### 6. Start the frontend

In another terminal:

```bash
cd frontend
python3 -m http.server 5500 --bind 0.0.0.0
```

Open the frontend using your configured EC2 public address and port `5500`.

## DevSecOps Roadmap

The following integrations are planned as the project progresses:

- Gitleaks – Secret detection.
- SonarQube – Code quality analysis.
- Semgrep – Static application security testing.
- Snyk – Dependency vulnerability scanning.
- Docker – Application containerization.
- Trivy – Container and filesystem vulnerability scanning.
- Checkov – Infrastructure-as-Code security scanning.
- SBOM – Software Bill of Materials generation.
- Jenkins – Automated CI/CD pipeline.
- Kubernetes – Container orchestration.
- Burp Suite – Web application security testing.

## Security Practices

- Keep database credentials in environment variables.
- Exclude `.env` and generated build files from Git.
- Use Gitleaks to detect accidentally committed secrets.
- Restrict AWS Security Group inbound access.
- Do not expose the MySQL port publicly.

## Project Status

**Completed:**
- Spring Boot REST API.
- Employee CRUD operations.
- MySQL database integration.
- Frontend integration.
- GitHub source control.
- Gitleaks pre-commit scanning.

**In Progress:**
- Backend security improvements.
- DevSecOps tool integrations.
- Jenkins CI/CD automation.

## Repository

GitHub: https://github.com/gitramu/devsecops-java-project
