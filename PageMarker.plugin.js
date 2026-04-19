/**
 * @name Page Marker
 * @author Hexadecahedron
 * @description theres this chrome extension that i really like that lets you draw over chrome tabs except i wanted to do that on discord so i just made it on discord too. add me if you want, im bored.
 * @version 1.1.0
 */

module.exports = class PageMarker {
  start() {
    this.history = [];
    this.isDrawingEnabled = false;

    this.createCanvas();
    this.createToggleButton();
    this.createControls();

    this.handleResize = this.handleResize.bind(this);
    this.handleKeydown = this.handleKeydown.bind(this);

    window.addEventListener("resize", this.handleResize);
    window.addEventListener("keydown", this.handleKeydown);
  }

  stop() {
    document.getElementById("pm-overlay")?.remove();
    document.getElementById("pm-toggle")?.remove();
    document.getElementById("pm-controls")?.remove();

    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("keydown", this.handleKeydown);
  }

  /* ================= CANVAS ================= */

  createCanvas() {
    const canvas = document.createElement("canvas");
    canvas.id = "pm-overlay";

    Object.assign(canvas.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      zIndex: "9999",
      pointerEvents: "none",
      cursor: "crosshair"
    });

    this.resizeCanvas(canvas);
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ff0000";

    let drawing = false;

    const start = (e) => {
      if (!this.isDrawingEnabled) return;
      drawing = true;

      this.history.push(canvas.toDataURL());

      ctx.beginPath();
      ctx.moveTo(e.clientX, e.clientY);
    };

    const draw = (e) => {
      if (!drawing || !this.isDrawingEnabled) return;
      ctx.lineTo(e.clientX, e.clientY);
      ctx.stroke();
    };

    const stop = () => {
      drawing = false;
    };

    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", draw);
    window.addEventListener("mouseup", stop);

    this.canvas = canvas;
    this.ctx = ctx;
  }

  resizeCanvas(canvas) {
    const temp = document.createElement("canvas");
    const tctx = temp.getContext("2d");

    temp.width = canvas.width;
    temp.height = canvas.height;
    tctx.drawImage(canvas, 0, 0);

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(temp, 0, 0);
  }

  handleResize() {
    if (this.canvas) this.resizeCanvas(this.canvas);
  }

  /* ================= TOGGLE BUTTON ================= */

  createToggleButton() {
    const btn = document.createElement("button");
    btn.id = "pm-toggle";
    btn.innerText = "🖊";

    Object.assign(btn.style, {
      position: "fixed",
      top: "39px",
      right: "1px",
      zIndex: "10000",
      fontSize: "20px",
      padding: "6px 10px",
      borderRadius: "6px",
      border: "none",
      background: "#5865F2",
      color: "#fff",
      cursor: "pointer",
      transition: "background 0.15s ease"
    
    });

   
    btn.addEventListener("mouseenter", () => {
      if (!this.isDrawingEnabled) btn.style.background = "#3e48b3";
    })
    btn.addEventListener("mouseleave", () => {
      if (!this.isDrawingEnabled) btn.style.background = "#5865F2";
    });

    btn.onclick = () => {
      this.isDrawingEnabled = !this.isDrawingEnabled;

      this.canvas.style.pointerEvents = this.isDrawingEnabled ? "auto" : "none";
      this.controls.style.display = this.isDrawingEnabled ? "flex" : "none";

      // Active color
      btn.style.background = this.isDrawingEnabled ? "#43B581" : "#5865F2";
    };

    document.body.appendChild(btn);
  }

  /* ================= CONTROLS ================= */

  createControls() {
    const panel = document.createElement("div");
    panel.id = "pm-controls";

    Object.assign(panel.style, {
      position: "fixed",
      bottom: "20px",
      right: "20px",
      zIndex: "10000",
      background: "#1e1f22",
      padding: "10px",
      borderRadius: "10px",
      display: "none",
      gap: "8px",
      alignItems: "center",
      boxShadow: "0 4px 10px rgba(0,0,0,0.4)"
    });

    // Color
    const color = document.createElement("input");
    color.type = "color";
    color.value = "#ff0000";
    color.oninput = (e) => {
      this.ctx.strokeStyle = e.target.value;
    };

    // Size
    const size = document.createElement("input");
    size.type = "range";
    size.min = 1;
    size.max = 30;
    size.value = 5;
    size.oninput = (e) => {
      this.ctx.lineWidth = e.target.value;
    };

    // Undo
    const undo = document.createElement("button");
    undo.innerText = "Undo";
    undo.onclick = () => this.undo();

    // Clear
    const clear = document.createElement("button");
    clear.innerText = "Clear";
    clear.onclick = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.history = [];
    };

    [undo, clear].forEach(btn => {
      Object.assign(btn.style, {
        padding: "4px 8px",
        borderRadius: "5px",
        border: "none",
        cursor: "pointer",
        background: "#5865F2",
        color: "#fff"
      });
    });

    panel.append(color, size, undo, clear);
    document.body.appendChild(panel);

    this.controls = panel;
  }

  /* ================= UNDO ================= */

  undo() {
    if (!this.history.length) return;

    const img = new Image();
    img.src = this.history.pop();
    img.onload = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(img, 0, 0);
    };
  }

  /* ================= KEYBINDS ================= */

  handleKeydown(e) {
    // Ctrl + Z
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      this.undo();
    }
  }
};