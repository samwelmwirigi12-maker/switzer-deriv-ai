
"use strict";

// SWITZER DERIV AI
// Live market data only — no real trades.

const DERIV_APP_ID = "PASTE_YOUR_APP_ID_HERE";

const symbols = {
  "Volatility 100 Index": "R_100",
  "Volatility 75 Index": "R_75",
  "Volatility 50 Index": "R_50",
  "Volatility 25 Index": "R_25",
  "Volatility 10 Index": "R_10"
};

let socket = null;

function connectDeriv() {
  if (!DERIV_APP_ID || DERIV_APP_ID.includes("PASTE")) {
    document.getElementById("connection").textContent =
      "App ID required";
    return;
  }

  if (socket) socket.close();

  const url =
    `wss://ws.derivws.com/websockets/v3?app_id=${encodeURIComponent(DERIV_APP_ID)}`;

  socket = new WebSocket(url);

  socket.onopen = () => {
    document.getElementById("connection").textContent =
      "Connected";
    subscribeMarket();
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.error) {
      document.getElementById("connection").textContent =
        "API error";
      return;
    }

    if (data.tick) {
      const quote = Number(data.tick.quote);
      const pip = Number(data.tick.pip_size || 2);
      const price = quote.toFixed(pip);
      const digits = price.replace(/\D/g, "");
      const lastDigit = digits.slice(-1);

      document.getElementById("digit").textContent =
        lastDigit;

      document.getElementById("connection").textContent =
        "Live market data";
    }
  };

  socket.onerror = () => {
    document.getElementById("connection").textContent =
      "Connection error";
  };

  socket.onclose = () => {
    document.getElementById("connection").textContent =
      "Disconnected";
  };
}

function subscribeMarket() {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;

  const selected =
    document.getElementById("marketSelect").value;

  const symbol = symbols[selected];

  if (!symbol) return;

  socket.send(JSON.stringify({
    forget_all: "ticks"
  }));

  socket.send(JSON.stringify({
    ticks: symbol,
    subscribe: 1
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  const market = document.getElementById("marketSelect");

  if (market) {
    market.addEventListener("change", subscribeMarket);
  }

  connectDeriv();
});
