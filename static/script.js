const btcPrice = document.getElementById('btcPrice');
const subBtn = document.getElementById('subBtn');
const messageInput = document.getElementById('messageInput');
const usernameInput = document.getElementById('usernameInput');
const sendBtn = document.getElementById('sendBtn');
const messagesList = document.getElementById('messages');

const socket = new WebSocket("ws://localhost:8000/ws");

// 1. Инициализация при подключении
socket.onopen = () => {
    console.log("Connected");
    // Сразу представляемся серверу (можно взять имя из инпута или дефолтное)
    const initData = {
        type: "init",
        username: "User_" + Math.floor(Math.random() * 1000)
    };
    socket.send(JSON.stringify(initData));
};

// 2. Обработка входящих данных (теперь это ВСЕГДА JSON)
socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "price_update") {
        // Если пришло обновление цены — обновляем цифру на экране
        btcPrice.innerText = data.value;
        btcPrice.style.color = "gold";
    }
    else if (data.type === "chat") {
        // Если сообщение чата — добавляем в список
        const li = document.createElement('li');
        li.textContent = `${data.user}: ${data.message}`;
        messagesList.appendChild(li);
    }
    else if (data.type === "system") {
        // Системные уведомления
        const li = document.createElement('li');
        li.style.fontStyle = "italic";
        li.style.color = "gray";
        li.textContent = data.message;
        messagesList.appendChild(li);
    }
};

// 3. Отправка подписки
subBtn.onclick = () => {
    socket.send(JSON.stringify({
        type: "subscribe",
        symbol: "BTC"
    }));
    subBtn.disabled = true;
    subBtn.innerText = "Подписан";
};

// 4. Отправка сообщения в чат
sendBtn.onclick = () => {
    if (messageInput.value) {
        socket.send(JSON.stringify({
            type: "chat",
            username: usernameInput.value || "Anonymous",
            text: messageInput.value
        }));
        messageInput.value = '';
    }
};