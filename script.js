const API_KEY = 'HDEV-6424e066-5519-4322-a837-71ebe6465911';
const player = "loud";
const tag = "brr";
const region = "latam";

// Datos iniciales para que no se quede en "Conectando"
let lastRank = "INMORTAL";
let lastRR = "---";
let lastTop = "1239";

async function updateOverlay() {
    const container = document.getElementById('overlay-container');
    const textElement = document.getElementById('full-text');
    const topElement = document.getElementById('top-rank');
    const iconElement = document.getElementById('rank-icon');

    try {
        const cacheBuster = Date.now();
        const mmrRes = await fetch(`https://api.henrikdev.xyz/valorant/v1/mmr/${region}/${player}/${tag}?cache=${cacheBuster}`, {
            headers: { 'Authorization': API_KEY }
        });
        
        const mmr = await mmrRes.json();

        if (mmr.status === 200 && mmr.data) {
            const d = mmr.data;
            let rankName = d.currenttierpatched.toUpperCase();
            let rr = d.ranking_in_tier;
            
            if (rankName.includes("RADIANT")) {
                container.classList.add('radiant-mode');
                rankName = "RADIANTE";
            } else {
                container.classList.remove('radiant-mode');
                rankName = rankName.replace("IMMORTAL", "INMORTAL");
            }

            // Actualizamos el texto
            const finalText = `${rankName} ${rr} RR`;
            textElement.innerText = finalText;
            textElement.setAttribute('data-text', finalText);
            
            if (d.images && d.images.large) {
                iconElement.src = d.images.large;
                iconElement.style.display = 'block';
            }

            // Intentar sacar el TOP del leaderboard
            const lbRes = await fetch(`https://api.henrikdev.xyz/valorant/v1/leaderboard/${region}?name=${player}&tag=${tag}&cache=${cacheBuster}`, {
                headers: { 'Authorization': API_KEY }
            });
            const lb = await lbRes.json();

            if (lb.status === 200 && lb.data && lb.data.length > 0) {
                topElement.innerText = `TOP #${lb.data[0].leaderboardRank}`;
            } else if (d.leaderboard_rank) {
                topElement.innerText = `TOP #${d.leaderboard_rank}`;
            } else {
                topElement.innerText = `TOP #${lastTop}`;
            }
        }
    } catch (e) {
        console.log("Esperando respuesta de API...");
        // Si falla la red, mantenemos lo que hay
        if(textElement.innerText === "CONECTANDO...") {
            textElement.innerText = `INMORTAL ${lastRR} RR`;
            textElement.setAttribute('data-text', `INMORTAL ${lastRR} RR`);
            topElement.innerText = `TOP #${lastTop}`;
        }
    }
}

// Ejecutar
updateOverlay();
// Cada 20 segundos para no bloquear la Key
setInterval(updateOverlay, 20000);