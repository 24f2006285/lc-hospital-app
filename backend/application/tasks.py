from flask_mail import Message

from .extensions import celery, mail


@celery.task(name="send_email", bind=True, max_retries=3, default_retry_delay=3)
def send_email(self, recipient: str, subject: str, body: str) -> None:
    try:
        mail.send(Message(subject=subject, recipients=[recipient], body=body))
    except Exception as error:
        raise self.retry(exc=error)
