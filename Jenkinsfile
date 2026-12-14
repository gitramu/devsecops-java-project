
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

        stage('Deploy to Docker') {
            steps {
                sh '''
                    set -eu

                    DEPLOY_DIR="/var/lib/jenkins/deploy/employee-app"
                    ENV_FILE="/home/devsec/devsecops-project/.env"

                    echo "Copying application files to deployment directory..."

                    rsync -a --delete \
                        --exclude='.git/' \
                        --exclude='.env' \
                        --exclude='.env.*' \
                        --exclude='target/' \
                        --exclude='semgrep-venv/' \
                        "$WORKSPACE/" "$DEPLOY_DIR/"

                    echo "Copying built JAR..."

                    mkdir -p "$DEPLOY_DIR/target"

                    test -f "$WORKSPACE/target/employee-management-1.0.0.jar"

                    cp "$WORKSPACE/target/employee-management-1.0.0.jar" \
                       "$DEPLOY_DIR/target/employee-management-1.0.0.jar"

                    echo "Validating Docker Compose configuration..."

                    docker compose \
                        -p employee-stack \
                        --env-file "$ENV_FILE" \
                        -f "$DEPLOY_DIR/docker-compose-app.yml" \
                        config -q

                    echo "Building and deploying backend and frontend..."

                    docker compose \
                        -p employee-stack \
                        --env-file "$ENV_FILE" \
                        -f "$DEPLOY_DIR/docker-compose-app.yml" \
                        up -d --build --no-deps backend frontend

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
