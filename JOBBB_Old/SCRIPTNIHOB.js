const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let objects = [];
let images = [];
let sliceTrail = [];
let particles = [];
let gameOver = false;

/* SOUND */
let sliceSound = new Audio("../SOUNDS/FART.mp3");
let bombSound = new Audio("../SOUNDS/BOMBACLAT.mp3");

/* UNLOCK AUDIO */
document.addEventListener("click", () => {
    sliceSound.play().then(() => {
        sliceSound.pause();
        sliceSound.currentTime = 0;
    });
}, { once: true });

/* LOAD IMAGES */
let img1 = new Image(); img1.src = "../CLASSMATES IMAGES/FRANCIS.png";
let img2 = new Image(); img2.src = "../CLASSMATES IMAGES/ARLAN.jpg";
let img3 = new Image(); img3.src = "../CLASSMATES IMAGES/LIONEL.jpg";
let img4 = new Image(); img4.src = "../CLASSMATES IMAGES/fritz.jpg";
let img5 = new Image(); img5.src = "../CLASSMATES IMAGES/KAI.png";
let img6 = new Image(); img6.src = "../CLASSMATES IMAGES/ZANDY.jpg";
let img7 = new Image(); img7.src = "../CLASSMATES IMAGES/NIBO.png";
let img8 = new Image(); img8.src = "../CLASSMATES IMAGES/HILTON.jpg";
let img9 = new Image(); img9.src = "../CLASSMATES IMAGES/JIAN.png";
let img10 = new Image(); img10.src = "../CLASSMATES IMAGES/ZHIAN.png";
let bombImg = new Image(); bombImg.src = "../CLASSMATES IMAGES/bomb.jpg";

images.push(img1,img2,img3,img4,img5,img6,img7,img8,img9,img10);

/* SPAWN OBJECTS */
function spawnObject() {
    if (gameOver) return;

    let isBomb = Math.random() < 0.2;
    let img = isBomb ? bombImg : images[Math.floor(Math.random() * images.length)];

    objects.push({
        x: Math.random() * (canvas.width - 150),
        y: canvas.height,
        width: 150,
        height: 150,
        speed: 3,
        img: img,
        isBomb: isBomb
    });
}
setInterval(spawnObject, 1000);

/* SPLASH EFFECT */
function createSplash(x, y) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            size: Math.random() * 6 + 3,
            life: 30
        });
    }
}

/* EXPLOSION EFFECT */
function createExplosion(x, y) {
    for (let i = 0; i < 30; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            size: Math.random() * 10 + 5,
            life: 40
        });
    }
}

/* GAME OVER SCREEN */
function drawGameOver() {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "red";
    ctx.font = "60px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);

    ctx.font = "25px Arial";
    ctx.fillText("Click to Restart", canvas.width / 2, canvas.height / 2 + 60);
}

/* GAME LOOP */
function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameOver) {
        drawGameOver();
        return;
    }

    /* DRAW OBJECTS */
    for (let i = objects.length - 1; i >= 0; i--) {
        let obj = objects[i];
        obj.y -= obj.speed;

        ctx.shadowColor = "red";
        ctx.shadowBlur = 20;
        ctx.drawImage(obj.img, obj.x, obj.y, obj.width, obj.height);
        ctx.shadowBlur = 0;

        /* GAME OVER CHECK (only non-bombs) */
        if (obj.y < 0) {
            if (!obj.isBomb) {
                gameOver = true;
                break;
            } else {
                objects.splice(i, 1);
            }
        }
    }

    /* DRAW PARTICLES */
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.life <= 0) particles.splice(i, 1);
    }

    /* DRAW SLICE TRAIL */
    ctx.beginPath();
    for (let i = 0; i < sliceTrail.length; i++) {
        let point = sliceTrail[i];
        if (i === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
    }
    ctx.strokeStyle = "red";
    ctx.lineWidth = 5;
    ctx.shadowColor = "red";
    ctx.shadowBlur = 15;
    ctx.stroke();

    requestAnimationFrame(update);
}
update();

/* MOUSE SLICING */
canvas.addEventListener("mousemove", function(e) {
    if (gameOver) return;

    let rect = canvas.getBoundingClientRect();
    let mouseX = e.clientX - rect.left;
    let mouseY = e.clientY - rect.top;

    sliceTrail.push({ x: mouseX, y: mouseY });
    if (sliceTrail.length > 10) sliceTrail.shift();

    for (let i = objects.length - 1; i >= 0; i--) {
        let obj = objects[i];

        if (mouseX > obj.x && mouseX < obj.x + obj.width &&
            mouseY > obj.y && mouseY < obj.y + obj.height) {

            if (obj.isBomb) {
                createExplosion(obj.x + obj.width / 2, obj.y + obj.height / 2);
                bombSound.currentTime = 0;
                bombSound.play();
                gameOver = true;
            } else {
                createSplash(obj.x + obj.width / 2, obj.y + obj.height / 2);
                sliceSound.currentTime = 0;
                sliceSound.play();
            }

            objects.splice(i, 1); // REMOVE object ONLY when sliced
        }
    }
});

/* CLICK TO RESTART */
canvas.addEventListener("click", function() {
    if (gameOver) location.reload();
});