import os

# Database connection settings for AssetFlow.
# These default values can be overridden with environment variables.
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'port': int(os.getenv('DB_PORT', '3306')),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', 'yourpassword'),
    'database': os.getenv('DB_NAME', 'assetflow'),
}

# Flask secret key for session management.
SECRET_KEY = os.getenv('SECRET_KEY', 'assetflow-hackathon')
