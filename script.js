// Символы и их веса (чем выше число, тем реже выпадает)
const symbols = [
    { char: '🍒', weight: 30 },  // Вишня
    { char: '🍋', weight: 25 },  // Лимон
    { char: '🍊', weight: 20 },  // Апельсин
    { char: '🍇', weight: 15 },  // Виноград
    { char: '7', weight: 7 },   // Семёрка
    { char: '⭐', weight: 3 }    // Звезда (джекпот)
];

// Множители выплат (за 3–5 символов)
const paytable = {
    '🍒': [2, 5, 10],
    '🍋': [3, 6, 12],
    '🍊': [4, 8, 16],
    '🍇': [5, 10, 20],
    '7': [10, 25, 50],
    '⭐': [20, 50, 100]
};

// Состояние игры
let balance = 1000;
let bet = 10;

// Получение случайного символа с учётом весов
function getRandomSymbol() {
    const totalWeight = symbols.reduce((sum, s) => sum + s.weight, 0);
    let rand = Math.random() * totalWeight;
    
    for (const symbol of symbols) {
        rand -= symbol.weight;
        if (rand <= 0) return symbol.char;
    }
    return symbols[0].char; // fallback
}

// Генерируем барабан (3 символа)
function generateReel() {
    return Array.from({length: 3}, () => getRandomSymbol());
}

// Проверяем линии выплат
function checkLines(reels) {
    let totalWin = 0;
    const lines = [
        [0, 0, 0, 0, 0], // горизонтальная линия 1
        [1, 1, 1, 1, 1], // горизонтальная линия 2
        [2, 2, 2, 2, 2], // горизонтальная линия 3
    ];

    for (const line of lines) {
        const symbolsOnLine = line.map((row, col) => reels[col][row]);
        const firstSymbol = symbolsOnLine[0];
        
        // Считаем количество одинаковых символов
        const count = symbolsOnLine.filter(s => s === firstSymbol).length;
        
        if (count >= 3) {
            const multiplier = paytable[firstSymbol][count - 3];
            totalWin += bet * multiplier;
        }
    }
    return totalWin;
}

// Анимация выпадения символов
function animateSpin(reels) {
    const reelElements = document.querySelectorAll('.reel');
    
    reelElements.forEach((reelEl, reelIndex) => {
        const symbols = reels[reelIndex];
        reelEl.innerHTML = ''; // Очищаем барабан

        symbols.forEach((symbol, symbolIndex) => {
            const container = document.createElement('div');
            container.className = 'symbol-container';
            container.style.position = 'absolute';
            container.style.width = '100%';
            container.style.height = '40px';
            container.style.top = `${symbolIndex * 40}px`;

            const symbolEl = document.createElement('div');
            symbolEl.className = 'symbol';
            symbolEl.setAttribute('data-symbol', symbol);
            
            // Начальная позиция — выше видимой области
            symbolEl.style.transform = 'translateY(-100%)';
            
            container.appendChild(symbolEl);
            reelEl.appendChild(container);
            
            // Запускаем анимацию с задержкой для каскадного эффекта
            setTimeout(() => {
                symbolEl.style.transition = 'transform 0.5s ease-out';
                symbolEl.style.transform = 'translateY(0)';
            }, symbolIndex * 100);
        });
    });
}

// Обновление интерфейса
function updateUI() {
    document.getElementById('balance').textContent = balance;
    document.getElementById('bet').textContent = bet;
}

// Изменение ставки
function changeBet(delta) {
    const newBet = bet + delta;
    if (newBet >= 1 && newBet <= 100) {
        bet = newBet;
        updateUI();
    }
}

// Имитация вращения барабанов
function simulateSpin(callback) {
    const reelElements = document.querySelectorAll('.reel');
    let frames = 0;
    
    const animate = () => {
        if (frames >= 10) { // 10 кадров имитации
            callback();
            return;
        }
        
        reelElements.forEach(reelEl => {
            // Очищаем и заполняем случайными символами
            reelEl.innerHTML = '';
            for (let i = 0; i < 3; i++) {
                const symbol = getRandomSymbol();
                const symbolEl = document.createElement('div');
                symbolEl.className = 'symbol';
                symbolEl.setAttribute('data-symbol', symbol);
                symbolEl.style.transform = `translateY(${-i * 40}px)`;
                reelEl.appendChild(symbolEl);
            }
        });
        
        frames++;
        requestAnimationFrame(animate);
    };
    
    requestAnimationFrame(animate);
}

// Запуск спина
function spin() {
    if (balance < bet) {
        document.getElementById('result').textContent = 'Недостаточно средств!';
        return;
    }

    // Блокируем кнопку на время анимации
    const spinBtn = document.getElementById('spin-btn');
    spinBtn.disabled = true;

    // Списываем ставку
    balance -= bet;
    updateUI();

    // Генерируем новые барабаны
    const reels = Array.from({length: 5}, () => generateReel());

    // Имитируем вращение перед остановкой
    simulateSpin(() => {
        // Показываем финальный результат с анимацией выпадения
        animateSpin(reels);

        // Проверяем выигрыш после завершения анимации
        setTimeout(() => {
            const win = checkLines(reels);
            
            if (win > 0) {
                balance += win;
                document.getElementById('result').textContent = `Вы выиграли ${win} KR!`;
            } else {
                document.getElementById('result').textContent = 'Попробуйте снова!';
            }
            
            updateUI();
            spinBtn.disabled = false; // разблокируем кнопку
        }, 1500); // ждём 1.5 сек для завершения анимации
    });
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    
    // Привязка событий к кнопкам
    document.getElementById('spin-btn').addEventListener('click', spin);
});
