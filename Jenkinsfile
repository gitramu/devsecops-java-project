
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

    }
}
