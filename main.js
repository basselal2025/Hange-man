document.querySelector(".control-buttons span").onclick = function () {
  let yourName = prompt("Whats Your Name?"); 
if (yourName == null || yourName == "") {
  document.querySelector(".name span").innerHTML = "Unknown";
} else{
    document.querySelector(".name span").innerHTML = yourName;
}

document.querySelector(".control-buttons").remove();
};

let duration = 1000;
// maximum allowed attempts counter
const maxAttempts = 10;
let remainingAttempts = maxAttempts;

let blocksContainer = document.querySelector(".memory-game-blocks");
let remainingElement = document.querySelector(".remaining span");

let audioCtx;
function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function playTone(frequency, duration = 0.08, type = 'sine', gainValue = 0.15, startTime = 0) {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + startTime);
    gainNode.gain.setValueAtTime(gainValue, ctx.currentTime + startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime + startTime);
    oscillator.stop(ctx.currentTime + startTime + duration + 0.02);
}

function playClickSound() {
    playTone(880, 0.05, 'square', 0.08);
}

function playWinSound() {
    playTone(660, 0.12, 'triangle', 0.16);
    playTone(880, 0.12, 'triangle', 0.16, 0.12);
    playTone(1040, 0.18, 'triangle', 0.16, 0.24);
}

function playLoseSound() {
    playTone(330, 0.18, 'sawtooth', 0.18);
    playTone(220, 0.18, 'sawtooth', 0.16, 0.12);
}

let blocks = Array.from(blocksContainer.children);

let orderRange = [...Array(blocks.length).keys()];
shuffle(orderRange);
blocks.forEach((block, index)=> {
    block.style.order = orderRange[index];

    block.addEventListener("click", function (e) {
        console.log('block clicked:', block.dataset.name, index);
        playClickSound();
        flipBlock(block);
    });
});

function stopClicking() {
    blocksContainer.classList.add("no-clicking");

    setTimeout(() => {
        blocksContainer.classList.remove("no-clicking");
    }, duration);
}

function checkMatchedBlocks(firstBlock, secondBlock) {
    let triesElement = document.querySelector(".tries span");

    if (firstBlock.dataset.name === secondBlock.dataset.name) {
        // mark as matched and keep them visible (keep isflipped so back image stays)
        firstBlock.classList.add("has-match");
        secondBlock.classList.add("has-match");
        firstBlock.classList.add("isflipped");
        secondBlock.classList.add("isflipped");

        // increase remaining attempts on successful match
        remainingAttempts = Math.min(maxAttempts, remainingAttempts + 1);
        if (remainingElement) {
            remainingElement.innerText = remainingAttempts;
            remainingElement.classList.add('increase');
            setTimeout(() => remainingElement.classList.remove('increase'), 400);
        }

        // check for win (all blocks matched)
        let allMatched = blocks.every(b => b.classList.contains('has-match'));
        if (allMatched) {
            setTimeout(() => {
                playWinSound();
                showResult('win', 'لقد أكملت اللعبة بنجاح!');
            }, 500);
        }
    } else {
        // not a match — increment wrong tries and decrement remaining attempts
        triesElement.innerHTML = parseInt(triesElement.innerHTML) + 1;
        remainingAttempts -= 1;
        if (remainingElement) {
            remainingElement.innerText = remainingAttempts;
        }
        // check lose condition
        if (remainingAttempts <= 0) {
            playLoseSound();
            showResult('lose', 'انتهت المحاولات. لقد خسرت!');
            blocksContainer.classList.add('no-clicking');
            return;
        }

        setTimeout(() => {
            firstBlock.classList.remove("isflipped");
            secondBlock.classList.remove("isflipped");
        }, duration);
    }
}

function flipBlock(selectedBlock) {
    // ignore clicks on already matched blocks or while blocked
    if (selectedBlock.classList.contains('has-match') || blocksContainer.classList.contains('no-clicking')) return;

    // flip the block
    selectedBlock.classList.add("isflipped");

    // gather currently flipped (but not matched) blocks
    let flippedBlocks = blocks.filter(b => b.classList.contains('isflipped') && !b.classList.contains('has-match'));

    if (flippedBlocks.length === 2) {
        stopClicking();
        checkMatchedBlocks(flippedBlocks[0], flippedBlocks[1]);
    }
}

function showResult(type, message) {
    const modal = document.getElementById('result-modal');
    const title = document.getElementById('result-title');
    const msg = document.getElementById('result-message');
    const name = document.querySelector('.name span').innerText || 'لاعب';

    if (type === 'win') {
        title.innerText = 'مبروك!';
        msg.innerText = `${name}, ${message}`;
    } else {
        title.innerText = 'خسرت';
        msg.innerText = message;
    }

    modal.classList.remove('hidden');
    // prevent further clicks
    blocksContainer.classList.add('no-clicking');
}

// restart button
const restartBtn = document.getElementById('restart-btn');
if (restartBtn) {
    restartBtn.addEventListener('click', () => {
        location.reload();
    });
}

function shuffle(array) {
    let current = array.length,
        temp,
        random; 

    while (current !== 0) {
        random = Math.floor(Math.random() * current);
        current--;
        temp = array[current];
        array[current] = array[random];
        array[random] = temp;
    }

    return array;
}