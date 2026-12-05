import os
from functools import lru_cache
from pymongo import MongoClient

@lru_cache(maxsize=1)
def get_db():
    client = MongoClient(os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017"), serverSelectionTimeoutMS=3000)
    client.admin.command("ping")
    return client[os.getenv("MONGO_DB", "casablanca_documentos")]
