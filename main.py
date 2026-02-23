from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from manager import manager

app = FastAPI()

# Монтируем папку static. Теперь файлы доступны по адресу /static/...
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
async def get_index():
    # Отдаем файл напрямую
    return FileResponse("static/index.html")


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)

    try:
        while True:
            data = await websocket.receive_json()

            if data.get("type") == "chat":
                broadcast_data = {
                    "user": data.get("username"),
                    "message": data.get("text"),
                }
                await manager.broadcast(broadcast_data)


    except WebSocketDisconnect:
        manager.disconnect(websocket)
        print("Клиент закрыл соединение")
    except Exception as e:
        print(f"Ошибка: {e}")