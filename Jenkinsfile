
pipeline {
    agent any

    tools {
        jdk 'Java17'
        maven 'Maven'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Checkov Infrastructure Security Scan') {
            steps {
                sh '''
                    set +e

                    CHECKOV="/home/devsec/checkov-venv/bin/checkov"

                    mkdir -p checkov-dockerfile-report
                    mkdir -p checkov-compose-report

                    echo "Scanning Dockerfile..."

                    "$CHECKOV" \
                        -f Dockerfile \
                        --framework dockerfile \
                        --output json \
                        --output-file-path checkov-dockerfile-report

                    DOCKERFILE_STATUS=$?

                    if [ -f checkov-dockerfile-report/results_json.json ]; then
                        cp checkov-dockerfile-report/results_json.json \
                           checkov-dockerfile-report.json
                    fi

                    echo "Scanning Docker Compose YAML..."

                    "$CHECKOV" \
                        -f docker-compose-app.yml \
                        --framework yaml \
                        --output json \
                        --output-file-path checkov-compose-report

                    COMPOSE_STATUS=$?

                    if [ -f checkov-compose-report/results_json.json ]; then
                        cp checkov-compose-report/results_json.json \
                           checkov-compose-report.json
                    fi

                    echo "Dockerfile scan exit code: $DOCKERFILE_STATUS"
                    echo "Compose YAML scan exit code: $COMPOSE_STATUS"

                    echo "Checkov scans completed in report-only mode."
                    echo "Note: The generic YAML scan is not a Docker Compose-specific validation."

                    exit 0
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'checkov-*-report.json',
                                     allowEmptyArchive: true
                }
            }
        }

        stage('Build') {
            steps {
                sh 'mvn clean verify'
            }
        }

        stage('Semgrep Security Scan') {
            steps {
                sh '''
                    /home/devsec/devsecops-project/semgrep-venv/bin/semgrep scan \
                    --config p/java \
                    --config p/javascript \
                    --error \
                    --json \
                    --output semgrep-report.json \
                    src/main/java/ frontend/
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'semgrep-report.json',
                                     allowEmptyArchive: true
                }
            }
        }

        stage('SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarQube-Server') {
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Prepare Docker Deployment') {
            steps {
                sh '''
                    set -eu

                    DEPLOY_DIR="/var/lib/jenkins/deploy/employee-app"

                    echo "Copying application files to deployment directory..."

                    rsync -a --delete \
                        --exclude='.git/' \
                        --exclude='.env' \
                        --exclude='.env.*' \
                        --exclude='target/' \
                        --exclude='semgrep-venv/' \
                        --exclude='checkov-*-report/' \
                        --exclude='*-report.json' \
                        "$WORKSPACE/" "$DEPLOY_DIR/"

                    echo "Copying built JAR..."

                    mkdir -p "$DEPLOY_DIR/target"

                    test -f "$WORKSPACE/target/employee-management-1.0.0.jar"

                    cp "$WORKSPACE/target/employee-management-1.0.0.jar" \
                       "$DEPLOY_DIR/target/employee-management-1.0.0.jar"

                    echo "Validating Docker Compose configuration..."

                    docker compose \
                        -p employee-stack \
                        --env-file /home/devsec/devsecops-project/.env \
                        -f "$DEPLOY_DIR/docker-compose-app.yml" \
                        config -q

                    echo "Deployment files prepared successfully."
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    set -eu

                    DEPLOY_DIR="/var/lib/jenkins/deploy/employee-app"
                    ENV_FILE="/home/devsec/devsecops-project/.env"

                    echo "Building backend Docker image..."

                    docker compose \
                        -p employee-stack \
                        --env-file "$ENV_FILE" \
                        -f "$DEPLOY_DIR/docker-compose-app.yml" \
                        build --pull backend

                    echo "Docker image build completed."
                '''
            }
        }

        stage('Trivy Container Vulnerability Scan') {
            steps {
                sh '''
                    set -eu

                    echo "Scanning employee-stack-backend:latest..."

                    trivy image \
                        --scanners vuln \
                        --severity HIGH,CRITICAL \
                        --exit-code 0 \
                        --format json \
                        --output "$WORKSPACE/trivy-report.json" \
                        employee-stack-backend:latest

                    echo "Trivy scan completed in report-only mode."
                    echo "Report saved as trivy-report.json."
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'trivy-report.json',
                                     allowEmptyArchive: true
                }
            }
        }

        stage('Deploy to Docker') {
            steps {
                sh '''
                    set -eu

                    DEPLOY_DIR="/var/lib/jenkins/deploy/employee-app"
                    ENV_FILE="/home/devsec/devsecops-project/.env"

                    echo "Deploying the scanned Docker image..."

                    docker compose \
                        -p employee-stack \
                        --env-file "$ENV_FILE" \
                        -f "$DEPLOY_DIR/docker-compose-app.yml" \
                        up -d --no-deps backend frontend

                    echo "Checking application health..."

                    for attempt in $(seq 1 30); do
                        if curl -fsS http://127.0.0.1:8082/ >/dev/null &&
                           curl -fsS http://127.0.0.1:8082/api/employees >/dev/null; then
                            echo "Application deployment successful!"
                            exit 0
                        fi

                        echo "Waiting for application... attempt $attempt/30"
                        sleep 5
                    done

                    echo "Application health check failed."
                    exit 1
                '''
            }
        }
    }
}
