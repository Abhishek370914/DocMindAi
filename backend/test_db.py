import sys
from sqlalchemy import create_engine

postgres_url = "postgresql://postgres:password@localhost:5432/documind"
print(f"Connecting to {postgres_url}...")
try:
    engine = create_engine(postgres_url, connect_args={"connect_timeout": 3})
    conn = engine.connect()
    print("Success!")
    conn.close()
except Exception as e:
    print(f"Connection failed: {e}")
