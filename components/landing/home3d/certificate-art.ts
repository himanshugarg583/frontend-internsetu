export const CERTIFICATE_SIZE = { width: 1400, height: 990 };
const DOMAIN = "Full Stack Development";

let symbol: Promise<HTMLImageElement | null> | undefined;
const loadSymbol = () =>
  (symbol ??= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = "/brand/symbol.png";
  }));

/** Draws the sample certificate. It follows the look of the issued one, but is always marked as a sample. */
export async function drawCertificate(canvas: HTMLCanvasElement, name: string) {
  const [logo] = await Promise.all([loadSymbol(), document.fonts.ready]);
  const { width: W, height: H } = CERTIFICATE_SIZE;
  const g = canvas.getContext("2d");
  if (!g) return;
  const family = getComputedStyle(document.body).fontFamily;
  const text = (s: string, y: number, size: number, weight: number, color: string | CanvasGradient, spacing = 0, x = W / 2) => {
    g.font = `${weight} ${size}px ${family}`;
    g.letterSpacing = `${spacing}px`;
    g.fillStyle = color;
    // Letter spacing is also added after the last letter; shift by half of it to stay centred.
    g.fillText(s, x + spacing / 2, y);
  };
  const brand = g.createLinearGradient(0, H, W, 0);
  brand.addColorStop(0, "#7645EA");
  brand.addColorStop(0.5, "#4A90EE");
  brand.addColorStop(1, "#26C6EE");

  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillStyle = "#FBFBFF";
  g.fillRect(0, 0, W, H);
  for (const [x, color] of [[60, "118,69,234"], [W - 60, "38,198,238"]] as const) {
    const glow = g.createRadialGradient(x, H, 0, x, H, 460);
    glow.addColorStop(0, `rgba(${color},0.2)`);
    glow.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);
  }
  g.fillStyle = "#0B1020";
  g.fillRect(28, 28, W - 56, 168);
  if (logo) g.drawImage(logo, W / 2 - 262, 60, 104, 104);
  g.textAlign = "left";
  text("Infovance Technology", 128, 42, 700, "#fff", 0, W / 2 - 140);
  g.textAlign = "center";
  g.strokeStyle = brand;
  g.lineWidth = 7;
  g.strokeRect(28, 28, W - 56, H - 56);

  text("CERTIFICATE", 322, 84, 800, "#0B1020", 16);
  text("OF INTERNSHIP COMPLETION", 380, 28, 700, "#7645EA", 9);
  text("This certificate is proudly presented to", 468, 27, 400, "#6B7494");
  const shown = name || "Your Name";
  let size = 82;
  do g.font = `800 ${size}px ${family}`; while (g.measureText(shown).width > W - 300 && (size -= 4) > 26);
  text(shown, 570, size, 800, name ? brand : "#B9BFD9");
  g.fillStyle = "#C9CEEA";
  g.fillRect(W / 2 - 310, 606, 620, 2);
  text("for successfully completing the", 668, 27, 400, "#2A3147");
  text(`${DOMAIN} Internship`, 716, 33, 700, "#0B1020");
  text("Sample preview. Not a valid certificate.", 890, 23, 500, "#6B7494");

  g.save();
  g.translate(W / 2, H / 2 + 60);
  g.rotate(-0.42);
  g.globalAlpha = 0.12;
  text("SAMPLE", 100, 280, 900, "#7645EA", 20, 0);
  g.restore();
}
