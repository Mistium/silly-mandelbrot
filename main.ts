function calculate(cx: number, cy: number) {
  let zx = 0
  let zy = 0
  let i = 0
  const maxI = 50
  while (i < maxI && (zx * zx) + (zy * zy) <= 4) {
    const zx2 = zx * zx;
    const zy2 = zy * zy;
    const xtemp = zx2 - zy2 + cx;
    zy = 2 * zx * zy + cy;
    zx = xtemp;
    i++;
  }
  if (i === maxI) {
    return [0, 0, 0]
  } else {
    const shade = i % 255
    return [shade, shade * 2 % 255, shade * 5 % 255]
  }
}

function render(z: number, ox: number, oy: number) {
  const canvas = document.querySelector("#gl-canvas") as HTMLCanvasElement;
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const ctx = canvas.getContext("2d")!;
  const canvasData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  const data = canvasData.data;

  for (let i = 0; i < canvasWidth; i++) {
    for (let j = 0; j < canvasHeight; j++) {
      const cx = (i - ox) / z;
      const cy = (j - oy) / z;
      const pixel = calculate(cx, cy);
      const index = (i + j * canvasWidth) * 4;
      data[index]     = pixel[0];
      data[index + 1] = pixel[1];
      data[index + 2] = pixel[2];
      data[index + 3] = 255;
    }
  }
  ctx.putImageData(canvasData, 0, 0);
}

function main() {
  const canvas = document.querySelector("#gl-canvas") as HTMLCanvasElement;
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  let z = 400;
  let ox = canvasWidth / 2 + 300;
  let oy = canvasHeight / 2;

  const keys: Record<string, boolean> = {};

  window.addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener("keyup",   (e) => { keys[e.key.toLowerCase()] = false; });

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const zoomFactor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
    const zNew = z * zoomFactor;

    ox = mouseX - ((mouseX - ox) / z) * zNew;
    oy = mouseY - ((mouseY - oy) / z) * zNew;
    z = zNew;
  }, { passive: false });

  const loop = () => {
    const panSpeed = 5;
    if (keys["a"]) ox += panSpeed;
    if (keys["d"]) ox -= panSpeed;
    if (keys["w"]) oy += panSpeed;
    if (keys["s"]) oy -= panSpeed;

    render(z, ox, oy);
    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
}

main();
