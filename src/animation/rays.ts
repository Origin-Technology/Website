import { smoothStep, integratedDrift } from "./math.ts";
import {
  createHeroRays,
  measureHero,
  rayFamilies,
  rayPoint,
  type HeroLayout,
  type HeroRay,
  type RayKind,
} from "./heroGeometry.ts";

interface PaintedRay {
  definition: HeroRay;
  path: Path2D;
  stroke: string | CanvasGradient;
}

export function startRays(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  kind: RayKind,
  dark: boolean,
): () => void {
  const resolvedContext = canvas.getContext("2d", { alpha: true });
  const layerCanvas = document.createElement("canvas");
  const resolvedLayer = layerCanvas.getContext("2d");
  if (!resolvedContext || !resolvedLayer) return () => {};
  const context = resolvedContext;
  const layerContext = resolvedLayer;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isHero = kind === "hero";
  const framesPerSecond = isHero ? 60 : 30;
  const speed = isHero ? 21 : 10.5;
  let layout: HeroLayout;
  let paintedRays: PaintedRay[] = [];
  let pixelRatio = 1;
  let animation = 0;
  let visible = true;
  let previousFrame = 0;
  let elapsedMs = 0;
  let dashOffset = 0;
  let canvasDocumentTop = 0;

  function buildRay(definition: HeroRay): PaintedRay {
    const family = rayFamilies[definition.familyIndex];
    const color = isHero ? family.color : dark ? "255, 255, 255" : "0, 0, 0";
    const path = new Path2D();
    for (let step = 0; step <= 72; step++) {
      const distance =
        definition.from + ((layout.end - definition.from) * step) / 72;
      const [x, y] = rayPoint(definition, layout, distance);
      if (step === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    let stroke: string | CanvasGradient = `rgb(${color})`;
    if (definition.start > 0) {
      const startX = layout.tipX - definition.start * layout.span;
      const endX =
        layout.tipX - (definition.start + definition.fade) * layout.span;
      const gradient = layerContext.createLinearGradient(startX, 0, endX, 0);
      gradient.addColorStop(0, `rgba(${color}, 0)`);
      gradient.addColorStop(1, `rgba(${color}, 1)`);
      stroke = gradient;
    }
    return { definition, path, stroke };
  }

  function fadeUnderHeader(): void {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const start =
      (header?.getBoundingClientRect().bottom ?? 0) -
      canvasDocumentTop +
      window.scrollY;
    const end = start + 96;
    if (start <= 0 && end <= 0) return;
    const gradient = context.createLinearGradient(0, start, 0, end);
    for (let step = 0; step <= 8; step++) {
      gradient.addColorStop(
        step / 8,
        `rgba(0,0,0,${1 - smoothStep(0, 8, step)})`,
      );
    }
    context.save();
    context.globalCompositeOperation = "destination-out";
    context.fillStyle = gradient;
    context.fillRect(0, 0, layout.width, end);
    context.restore();
  }

  function paint(): void {
    if (!layout) return;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, layout.width, layout.height);
    const orderedFamilies = isHero ? [1, 0] : [0, 1];
    for (const familyIndex of orderedFamilies) {
      const family = rayFamilies[familyIndex];
      layerContext.setTransform(1, 0, 0, 1, 0, 0);
      layerContext.clearRect(0, 0, layerCanvas.width, layerCanvas.height);
      layerContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      layerContext.lineCap = "butt";
      layerContext.lineWidth = family.lineWidth;
      for (const ray of paintedRays) {
        if (ray.definition.familyIndex !== familyIndex) continue;
        layerContext.setLineDash([
          family.dashLength,
          ray.definition.period - family.dashLength,
        ]);
        layerContext.lineDashOffset =
          dashOffset * family.flow + ray.definition.phase;
        layerContext.strokeStyle = ray.stroke;
        layerContext.stroke(ray.path);
      }
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = isHero ? family.opacity : 1;
      context.drawImage(layerCanvas, 0, 0);
      context.restore();
    }
    const reveal =
      isHero && !reducedMotion ? smoothStep(0, 1200, elapsedMs) : 1;
    if (reveal < 1) {
      const gradient = context.createLinearGradient(
        layout.width * (1 - 1.3 * reveal),
        0,
        layout.width,
        0,
      );
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(0.35, "black");
      context.globalCompositeOperation = "destination-in";
      context.fillStyle = gradient;
      context.fillRect(0, 0, layout.width, layout.height);
      context.globalCompositeOperation = "source-over";
    }
    if (isHero) fadeUnderHeader();
  }

  function resize(): void {
    const canvasBox = canvas.getBoundingClientRect();
    const hostBox = host.getBoundingClientRect();
    canvasDocumentTop = canvasBox.top + window.scrollY;
    canvas.style.setProperty(
      "--band",
      `${Math.round(hostBox.bottom - canvasBox.top)}px`,
    );
    layout = measureHero(canvasBox, hostBox);
    pixelRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = layerCanvas.width = layout.width * pixelRatio;
    canvas.height = layerCanvas.height = layout.height * pixelRatio;
    paintedRays = createHeroRays(layout, kind).map(buildRay);
    paint();
  }

  function tick(now: number): void {
    animation = 0;
    if (!visible || document.hidden || reducedMotion) return;
    if (!previousFrame || now - previousFrame >= 1000 / framesPerSecond - 2) {
      const delta = previousFrame
        ? Math.min(now - previousFrame, 2500 / framesPerSecond)
        : 0;
      dashOffset -=
        speed *
        integratedDrift(
          elapsedMs,
          elapsedMs + delta,
          isHero ? 10 : 1,
          isHero ? 6000 : 0,
        );
      elapsedMs += delta;
      previousFrame = now;
      paint();
    }
    animation = requestAnimationFrame(tick);
  }
  function resume(): void {
    if (animation || !visible || document.hidden || reducedMotion) return;
    previousFrame = 0;
    animation = requestAnimationFrame(tick);
  }
  function onScroll(): void {
    if (!animation) paint();
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  resizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("scroll", onScroll, { passive: true });
  resize();
  resume();
  return () => {
    cancelAnimationFrame(animation);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener("visibilitychange", resume);
    window.removeEventListener("scroll", onScroll);
  };
}
