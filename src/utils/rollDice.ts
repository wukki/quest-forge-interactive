export function rollDices  (count: number): number  {
    let total = 0;
    for (let i = 0; i < count; i++) {
        total += rollDice();
    }
    return total;
}

function rollDice() {
    return Math.floor(Math.random() * 6) + 1;
}