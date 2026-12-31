import uvicorn

from threading import Thread, Event
from contextlib import asynccontextmanager

from api import app
from mqtt_receiver import run_receiver


@asynccontextmanager
async def lifespan(app):

    stop_event = Event()

    mqtt_thread = Thread(
        target=run_receiver,
        args=(stop_event,),
        daemon=True
    )

    mqtt_thread.start()

    print("SAR-Trust Backend Started")

    try:
        yield

    finally:

        stop_event.set()
        mqtt_thread.join(timeout=5)

        print("SAR-Trust Backend Stopped")


app.router.lifespan_context = lifespan


if __name__ == "__main__":

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000
    )