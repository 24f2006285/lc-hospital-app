# Backend

Flask, SQLAlchemy 2.x, PostgreSQL and Redis.

```bash
cp .env.example .env   # fill in the values
./start.sh
```

Celery, in separate terminals:

```bash
uv run celery -A app.celery worker --loglevel=info
uv run celery -A app.celery beat --loglevel=info
```

After changing a model:

```bash
uv run flask --app app db migrate -m "what changed"
uv run flask --app app db upgrade
```

Read each new migration before applying it. Alembic does not add PostgreSQL extensions.
