from application import celery, create_app  # noqa: F401  (celery -A app.celery)

app = create_app()


if __name__ == "__main__":
    app.run(debug=True)
