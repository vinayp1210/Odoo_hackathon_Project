import mysql.connector
from config import DB_CONFIG
from sqlalchemy import create_engine
import urllib.parse


def test_connection():
    # Test with mysql-connector first
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        print("mysql-connector: Connected successfully!")
    except Exception as e:
        print("mysql-connector: Connection failed:", e)
    finally:
        try:
            cursor.close()
        except:
            pass
        try:
            conn.close()
        except:
            pass

    # Test SQLAlchemy engine
    try:
        user = DB_CONFIG.get('user')
        password = urllib.parse.quote_plus(DB_CONFIG.get('password') or '')
        host = DB_CONFIG.get('host')
        port = DB_CONFIG.get('port', 3306)
        dbname = DB_CONFIG.get('database')
        DATABASE_URL = f"mysql+pymysql://{user}:{password}@{host}:{port}/{dbname}"
        engine = create_engine(DATABASE_URL, pool_pre_ping=True)
        with engine.connect() as conn:
            result = conn.execute("SELECT 1")
            print("SQLAlchemy: Connected successfully!", list(result))
    except Exception as e:
        print("SQLAlchemy: Connection failed:", e)


if __name__ == '__main__':
    test_connection()
