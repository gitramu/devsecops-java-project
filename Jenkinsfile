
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

                    echo "Scanning Compose YAML with generic YAML framework..."

                    "$CHECKOV" \
                        -f docker-compose-app.yml \
                        --framework yaml \
                        --output json \
                        --output-file-path checkov-compose-report

                    COMPOSE_STATUS=$?

                    echo "Dockerfile scan exit code: $DOCKERFILE_STATUS"
                    echo "Generic YAML scan exit code: $COMPOSE_STATUS"

                    echo "Checkov reports are available in:"
                    echo "checkov-dockerfile-report/results_json.json"
                    echo "checkov-compose-report/results_json.json"

                    echo "Note: The generic YAML scan is not a Docker Compose-specific validation."
                    echo "Checkov scans completed in report-only mode."

                    exit 0
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'checkov-*-report/results_json.json',
                                     allowEmptyArchive: true
                }
            }
        }

        stage('Build') {
            steps {
                sh 'mvn clean verify'
            }
        }

        stage('JavaScript Unit Tests and Coverage') {
            steps {
                sh '''
                    set -eu

                    echo "Checking Node.js and npm..."

                    node --version
                    npm --version

                    echo "Installing exact JavaScript dependencies..."

                    npm ci

                    echo "Running JavaScript unit tests and generating coverage..."

                    npm test -- --runInBand

                    echo "Checking JavaScript LCOV coverage report..."

                    test -s coverage/lcov.info

                    echo "JavaScript coverage report generated successfully."
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'coverage/lcov.info',
                                     allowEmptyArchive: true
                }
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
                        --exclude='node_modules/' \
                        --exclude='coverage/' \
                        --exclude='.nyc_output/' \
                        --exclude='semgrep-venv/' \
                        --exclude='checkov-*-report*/' \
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

        stage('OWASP ZAP Baseline Security Scan') {
            steps {
                sh '''
                    set -eu

                    REPORT_DIR="/var/lib/jenkins/zap-test"

                    echo "Preparing OWASP ZAP report directory..."

                    mkdir -p "$REPORT_DIR"

                    rm -f "$REPORT_DIR/zap-report.html" \
                          "$REPORT_DIR/zap-report.json"

                    echo "Starting OWASP ZAP passive baseline scan..."

                    set +e

                    docker run --rm \
                        --memory=1g \
                        --cpus=1 \
                        --network host \
                        -v "$REPORT_DIR:/zap/wrk/:rw" \
                        zaproxy/zap-stable \
                        zap-baseline.py \
                        -t http://127.0.0.1:8082 \
                        -m 1 \
                        -I \
                        -r zap-report.html \
                        -J zap-report.json

                    ZAP_STATUS=$?

                    set -e

                    echo "ZAP exit code: $ZAP_STATUS"

                    if [ ! -s "$REPORT_DIR/zap-report.html" ]; then
                        echo "ERROR: ZAP HTML report was not generated."
                        exit 1
                    fi

                    if [ ! -s "$REPORT_DIR/zap-report.json" ]; then
                        echo "ERROR: ZAP JSON report was not generated."
                        exit 1
                    fi

                    echo "Copying ZAP reports into Jenkins workspace..."

                    cp "$REPORT_DIR/zap-report.html" \
                       "$WORKSPACE/zap-report.html"

                    cp "$REPORT_DIR/zap-report.json" \
                       "$WORKSPACE/zap-report.json"

                    echo "ZAP scan reports generated successfully."
                    echo "ZAP findings are report-only and do not fail this stage."
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'zap-report.html,zap-report.json',
                                     allowEmptyArchive: true
                }
            }
        }
    }
}
