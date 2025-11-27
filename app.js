document.addEventListener('DOMContentLoaded', () => {
    
    // --- 0. ЗАПУСК МАТРИЦЫ (ФОН) ---
    startMatrixEffect();

    // --- НАСТРОЙКИ КРИПТЫ ---
    const UPDATE_CRYPTO_INTERVAL = 3 * 60 * 1000; // 3 минуты
    const UPDATE_ANALYST_INTERVAL = 10 * 60 * 1000; // 10 минут
    
    const grid = document.getElementById('crypto-grid');
    const ticker = document.getElementById('top-ticker');
    const analystOutput = document.getElementById('analyst-output');

    // --- 1. МАТРИЦА (ЭФФЕКТ) ---
    function startMatrixEffect() {
        const canvas = document.getElementById('matrix-bg');
        const ctx = canvas.getContext('2d');

        // Растягиваем на весь экран
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%";
        const fontSize = 14;
        const columns = canvas.width / fontSize; 
        const drops = [];

        for(let x = 0; x < columns; x++) drops[x] = 1;

        function draw() {
            // Полупрозрачный черный фон для эффекта шлейфа
            ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = "#0F0"; // Зеленый текст
            ctx.font = fontSize + "px monospace";

            for(let i = 0; i < drops.length; i++) {
                const text = letters.charAt(Math.floor(Math.random() * letters.length));
                ctx.fillText(text, i * fontSize, drops[i] * fontSize);

                if(drops[i] * fontSize > canvas.height && Math.random() > 0.975)
                    drops[i] = 0;
                
                drops[i]++;
            }
        }
        setInterval(draw, 33); // 30 FPS

        // Ресайз окна
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    // --- 2. ПОЛУЧЕНИЕ КРИПТЫ ---
    async function fetchCryptoData() {
        try {
            const response = await fetch('https://api.coinlore.net/api/tickers/?start=0&limit=9');
            const data = await response.json();
            renderGrid(data.data);
            updateTicker(data.data);
        } catch (error) { console.error('Error:', error); }
    }

    // --- 3. ОТРИСОВКА БЛОКОВ ---
    function renderGrid(coins) {
        grid.innerHTML = '';
        coins.forEach(coin => {
            const change = parseFloat(coin.percent_change_24h);
            const price = parseFloat(coin.price_usd);
            let sentiment = change > 0 ? "BULLISH 🚀" : "BEARISH 🔻";
            let colorClass = change > 0 ? 'green' : 'red';

            const card = document.createElement('div');
            card.className = `card crypto-card ${colorClass}`;
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; color:#aaa;">
                    <span>${coin.symbol}</span><span>#${coin.rank}</span>
                </div>
                <div class="coin-price">$${price.toFixed(2)}</div>
                <div style="font-size:0.8em; margin-bottom:5px;">24h: ${change}%</div>
                <div style="border-top:1px dashed #444; margin-top:5px; padding-top:5px; font-size:0.8em;">
                    AI Signal: <span class="f-val">${sentiment}</span>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // --- 4. БЕГУЩАЯ СТРОКА ---
    function updateTicker(coins) {
        let text = coins.map(c => `${c.symbol}: $${c.price_usd}`).join(' +++ ');
        ticker.innerHTML = `LATEST PRICES: ${text} +++ SYSTEM SECURE +++`;
    }

    // --- 5. АНАЛИТИК ---
    async function runAnalyst() {
        try {
            const rnd = Math.floor(Math.random() * 20);
            const resp = await fetch(`https://api.coinlore.net/api/tickers/?start=${rnd}&limit=1`);
            const data = await resp.json();
            const coin = data.data[0];

            analystOutput.innerHTML = `
                <div class="msg ai">
                    <b>>> AUTO_ANALYSIS_COMPLETE:</b><br>
                    Target: ${coin.name} (${coin.symbol})<br>
                    Price: $${coin.price_usd}<br>
                    Trend: ${parseFloat(coin.percent_change_24h) > 0 ? 'UPWARD' : 'DOWNWARD'}<br>
                    <br>
                    <i>"This asset shows ${Math.floor(Math.random()*100)}% volatility probability. Proceed with caution."</i>
                </div>
            `;
        } catch (e) {}
    }

    // ЗАПУСК
    fetchCryptoData();
    runAnalyst();
    setInterval(fetchCryptoData, UPDATE_CRYPTO_INTERVAL);
    setInterval(runAnalyst, UPDATE_ANALYST_INTERVAL);
});