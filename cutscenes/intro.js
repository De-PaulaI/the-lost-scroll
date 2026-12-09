const intro = {
    active: false,
    currentScene: 0,

    

scenes: [
    {
        background: "assets/cutscenes/vila.png",
        speaker: "NARRADOR",
        text: "Em um mundo onde antigas forças ainda habitam as sombras, existia uma pequena vila distante dos grandes reinos..."
    },
    {
        background: "assets/cutscenes/vila.png",
        speaker: "NARRADOR",
        text: "Naquela vila vivia um garoto chamado Enzo. Uma criança curiosa, cheia de sonhos e que amava sua família acima de tudo."
    },
    {
        background: "assets/cutscenes/vila.png",
        speaker: "MÃE",
        text: "Enzo! Já está ficando tarde. Venha jantar!"
    },
    {
        background: "assets/cutscenes/vila.png",
        speaker: "ENZO",
        text: "Só mais um pouquinho, mãe! Estou quase terminando!"
    },
    {
        background: "assets/cutscenes/vila.png",
        speaker: "PAI",
        text: "Deixe o garoto terminar, querida. Ele tem a mesma curiosidade que eu tinha quando era pequeno."
    },
    {
        background: "assets/cutscenes/vila.png",
        speaker: "MÃE",
        text: "Vocês dois são iguais. Agora venham, antes que a comida esfrie."
    },
    {
        background: "assets/cutscenes/vila.png",
        speaker: "NARRADOR",
        text: "Aquela era apenas mais uma noite comum. Uma noite que Enzo jamais imaginaria ser a última ao lado de seus pais."
    },
    {
        background: "assets/cutscenes/ordem.png",
        speaker: "NARRADOR",
        text: "Horas depois, o silêncio da vila foi interrompido. Figuras desconhecidas chegaram à casa da família."
    },
    {
       background: "assets/cutscenes/tragedia.png",
        speaker: "NARRADOR",
        text: "Enzo presenciou o assassinato de seus pais. Naquela noite, sua infância chegou ao fim."
    },
    {
        background: "assets/cutscenes/desaparecimento.png",
        speaker: "NARRADOR",
        text: "O garoto que um dia sorria e fazia perguntas nunca mais foi visto."
    },
    {
        background: "assets/cutscenes/void_reveal.png",
        speaker: "NARRADOR",
        text: "Anos depois, restava apenas um nome: Void. O Vazio."
    }
]
};

const ending = {
    active: false,
    currentScene: 0,

    scenes: [
        {
            background: "assets/cutscenes/guardiao_derrotado.png",
            speaker: "NARRADOR",
            text: "O Guardião caiu. Mas aquilo era apenas o começo..."
        },
        {
            background: "assets/cutscenes/floresta_corrompida.png",
            speaker: "NARRADOR",
            text: "O destino do reino ainda estava envolto em trevas."
        },
    ]
};

function startIntro() {
    intro.active = true;
    intro.currentScene = 0;

    const hud = document.getElementById("player-hud");
    if (hud) hud.style.display = "none";

    introMusic.currentTime = 0;

    introMusic.play().catch(() => {
        console.log("Aguardando autorização para reproduzir áudio.");
    });

    const cutscene = document.getElementById("cutscene");

    cutscene.style.display = "block";
    cutscene.style.opacity = "1";

    showScene();
}

function startEnding() {
    ending.active = true;
    ending.currentScene = 0;

    const cutscene = document.getElementById("cutscene");
    cutscene.style.display = "block";
    cutscene.style.opacity = "1";

    endingMusic.currentTime = 0;
    endingMusic.play().catch(() => {
        console.log("Não foi possível iniciar a música final.");
    });

    showEndingScene();
}

function showEndingScene() {
    if (!ending.active) return;

    const scene = ending.scenes[ending.currentScene];

    document.getElementById("cutscene-speaker").textContent =
        scene.speaker;

    document.getElementById("cutscene-background").style.backgroundImage =
        scene.background ? `url("${scene.background}")` : "none";

    document.getElementById("cutscene-text").textContent = scene.text;
}

let typingInterval = null;
let isTyping = false;
let isTransitioning = false;
const introMusic = new Audio("assets/audio/intro.mp3");

introMusic.loop = true;
introMusic.volume = 0.25;

// Música da batalha contra o Guardião
const bossMusic = new Audio("assets/audio/boss_battle.mp3");

bossMusic.loop = true;
bossMusic.volume = 0.35;

// Música da cutscene final
const endingMusic = new Audio("assets/audio/ending.mp3");

endingMusic.loop = true;
endingMusic.volume = 0.25;

function showScene() {
    const scene = intro.scenes[intro.currentScene];
    
    document.getElementById("cutscene-speaker").textContent =
        scene.speaker;

    document.getElementById("cutscene-background").style.backgroundImage =
        scene.background ? `url("${scene.background}")` : "none";

    const textElement = document.getElementById("cutscene-text");

    textElement.textContent = "";
    isTyping = true;

    let letter = 0;

    clearInterval(typingInterval);

    typingInterval = setInterval(() => {
        textElement.textContent += scene.text[letter];
        letter++;

        if (letter >= scene.text.length) {
            clearInterval(typingInterval);
            isTyping = false;
        }
    }, 35);
}

function nextScene() {
    if (!intro.active) return;
    if (ending.active) return;
    if (isTransitioning) return;
    if (introMusic.paused) {
    introMusic.play().catch(() => {
        console.log("Não foi possível iniciar a música.");
    });
}

    // Se o texto ainda estiver sendo escrito
    if (isTyping) {
        clearInterval(typingInterval);

        const scene = intro.scenes[intro.currentScene];

        document.getElementById("cutscene-text").textContent =
            scene.text;

        isTyping = false;
        return;
    }

    const cutscene = document.getElementById("cutscene");

    cutscene.classList.add("fade-out");
    isTransitioning = true;

    setTimeout(() => {
        intro.currentScene++;

        if (intro.currentScene >= intro.scenes.length) {
    intro.active = false;

    introMusic.pause();
    introMusic.currentTime = 0;

    const reveal = document.getElementById("void-reveal");

    document.getElementById("cutscene-dialogue").style.display = "none";
    document.getElementById("cutscene-background").style.display = "none";

    cutscene.classList.remove("fade-out");

    reveal.style.display = "flex";

    setTimeout(() => {
        reveal.style.opacity = "0";

        setTimeout(() => {
            cutscene.style.display = "none";
            reveal.style.display = "none";
            reveal.style.opacity = "1";
            document.getElementById("player-hud").style.display = "flex";

            document.getElementById("cutscene-dialogue").style.display = "block";
            document.getElementById("cutscene-background").style.display = "block";
        }, 1000);

    }, 3000);

    return;
}
       showScene();

cutscene.classList.remove("fade-out");
cutscene.classList.add("fade-in");

isTransitioning = false;

        setTimeout(() => {
            cutscene.classList.remove("fade-in");
        }, 600);

    }, 600);
}

document.getElementById("cutscene-next").addEventListener("click", () => {
    if (ending.active) {
        ending.currentScene++;

        if (ending.currentScene >= ending.scenes.length) {
            ending.active = false;

            endingMusic.pause();
            endingMusic.currentTime = 0;

            document.getElementById("cutscene").style.display = "none";
            document.getElementById("ending-screen").style.display = "flex";
            return;
        }

        showEndingScene();
        return;
    }

    nextScene();
});