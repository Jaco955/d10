const firebaseConfig = {
  apiKey: "AIzaSyCXqBUkc6w_Og2rUmeBsDhlOKZ2aYq42sc",
  authDomain: "xmastree-2eab5.firebaseapp.com",
  databaseURL: "https://xmastree-2eab5-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "xmastree-2eab5",
  storageBucket: "xmastree-2eab5.firebasestorage.app",
  messagingSenderId: "118884452482",
  appId: "1:118884452482:web:d0dda67174dc2423ed4c9b"
}

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");

const tree = document.getElementById("trii");
const hint = document.getElementById("hint");
const count = document.getElementById("count");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
 
const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");
 
const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;
 
 
function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";
 
    image.addEventListener("click", function () {
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readBox.showModal();
    });
 
    tree.appendChild(image);
 
    giftCount = giftCount + 1;
    count.textContent = "gifts: " + giftCount;
}
 
 
notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
});
 
 
hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});
 
function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}
 
cancelButton.addEventListener("click", stopPlacing);
 
 
tree.addEventListener("click", function (event) {
    if (!placing) return;
 
    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);
 
    stopPlacing();
    writeBox.showModal();
});
 
 
form.addEventListener("submit", function (event) {
    event.preventDefault();
    const picture = form.querySelector("input[name='gift']:checked").value;
 
    notebook.push({
        name: nameInput.value.trim(),
        message: messageInput.value.trim(),
        picture: picture,
        x: tapX,
        y: tapY
    });
 
    messageInput.value = "";
    writeBox.close();
});
 
 
formCancel.addEventListener("click", function () {
    writeBox.close();
});
 
closeButton.addEventListener("click", function () {
    readBox.close();
});



const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 4096;

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        console.log(data);
        draw();
    }

    audioCtx.resume();
};



function getFrequencyRange(minFreq, maxFreq) { //returns avg value
    const sampleRate = audioCtx.sampleRate;
    const fftSize = analyzer.fftSize;

    const minIndex = Math.floor(minFreq * fftSize / sampleRate);
    const maxIndex = Math.ceil(maxFreq * fftSize / sampleRate);

    let sum = 0;
    let count = 0;

    for (let i = minIndex; i <= maxIndex; i++) {
        if (i >= data.length) continue;

        sum += data[i];
        count++;
    }

    return count ? sum / count : 0;
}




function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Extract frequency bands
    const subBass = getFrequencyRange(20, 60);
    const bass = getFrequencyRange(60, 250);
    const mids = getFrequencyRange(250, 2000);
    const highs = getFrequencyRange(2000, 8000);
    const brilliance = getFrequencyRange(8000, 20000);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

   
    ctx.beginPath();
    ctx.arc(centerX, centerY, 20 + subBass * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(20, 6, 63, 0.5)`;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
ctx.lineWidth = 1;
ctx.stroke();
    

ctx.beginPath();
    ctx.arc(centerX, centerY, 20 + bass * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(20, 6, 63, 0.5)`;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
ctx.lineWidth = 1;
ctx.stroke();

    
    const lineCount = 3;
    const sampleCount = 150;
    const signalHeight = 100;
    const lineSpacing = 30;

    for (let line = 0; line < lineCount; line++) {
        const layerOffset = (line - (lineCount - 1) / 2) * lineSpacing;

        ctx.beginPath();
        for (let sample = 0; sample < sampleCount; sample++) {
            const dataIndex = Math.min(
                data.length - 1,
                Math.floor(sample * data.length / sampleCount)
            );
            const waveform = new Uint8Array(analyzer.fftSize);

            analyzer.getByteTimeDomainData(waveform);

            const normalized = (waveform[dataIndex] - 128) / 128;
            const x = sample * canvas.width / (sampleCount - 1);
            const y = centerY + layerOffset + normalized * signalHeight;

            if (sample === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        const hue = 255;
        ctx.strokeStyle = `hsla(${hue}, 70%, 65%, 0.5)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }

    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 10 + mids * 0.3, 0, Math.PI * 2);
    ctx.strokeStyle = "#0b602aa3";
    ctx.lineWidth = 2;
    ctx.stroke();

    
    ctx.fillStyle = "#d1e5ed";

    for (let i = 0; i < 10; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;

        ctx.beginPath();
        ctx.arc(x, y, highs / 50, 0, Math.PI * 2);
        ctx.fill();
    }

    
    ctx.strokeStyle = `rgba(236, 72, 153, ${brilliance / 255})`;
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    requestAnimationFrame(draw);
}
