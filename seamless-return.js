const photographs = [
  "guillem.jpg",
  "body.jpg",
  "jamie.jpg",
  "abreale1.jpg",
  "light1.jpg",
  "annecy.jpg",
  "paris.jpg",
  "spiral.jpg",
  "abreale2.jpg",
  "soho.jpg",
  "abreale3.jpg",
  "abreale4.jpg",
  "poles.jpg",
  "light2.jpg",
  "abreale6.jpg",
  "amsterdam.jpg",
  "morris.jpg",
  "abreale5.jpg",
  "ice.jpg",
  "abreale7.jpg",
  "nyc.jpg"
];

const stages = [
  [0, 0, 0, 1, 1],
  [1, 0, 0, 1, 1.04],
  [0, 0, 0, 1, 1],
  [1, 0.30, 165, 0.85, 1.02],
  [0, 0, 0, 1, 1],
  [1, 0.38, 95, 0.9, 0.99],
  [0, 0, 0, 1, 1],
  [1, 0.30, 235, 0.75, 1],
  [0, 0, 0, 1, 1],
  [1, 0.25, 0, 0.75, 0.98],
  [0, 0, 0, 1, 1]
];

function filename(img) {
  return decodeURIComponent(
    new URL(img.currentSrc || img.src, location.href)
      .pathname.split("/").pop()
  ).toLowerCase();
}

function nextFrame() {
  return new Promise(resolve =>
    requestAnimationFrame(resolve)
  );
}

export async function finishReturn() {
  const scene = document.getElementById("return-scene");
  const catalogue = document.getElementById("return-catalogue");
  const flight = document.querySelector(".return-flight");

  if (!scene || !catalogue || catalogue.dataset.finished) return;

  const tiles = [...catalogue.querySelectorAll(".return-tile")];
  const emptyTile = tiles.find(tile => !tile.querySelector("img"));
  const flightImage = flight?.querySelector("img");

  if (tiles.length !== 21) return;

  if (emptyTile && flightImage) {
    const img = flightImage.cloneNode(false);

    img.removeAttribute("style");

    Object.assign(img.style, {
      width: "100%",
      height: "100%",
      display: "block",
      objectFit: "cover",
      objectPosition: [
        "body.jpg",
        "abreale1.jpg",
        "abreale3.jpg"
      ].includes(filename(img)) ? "50% 45%" : "50% 50%"
    });

    img.loading = "eager";
    img.decoding = "sync";

    emptyTile.appendChild(img);
  }

  const images = [...catalogue.querySelectorAll("img")];

  if (images.length !== 21) return;

  await Promise.all(images.map(img => img.decode()));

  catalogue.dataset.finished = "true";

  scene.classList.add("active");
  scene.removeAttribute("aria-hidden");

  Object.assign(scene.style, {
    opacity: "1",
    visibility: "visible",
    pointerEvents: "auto",
    transition: "none"
  });

  Object.assign(catalogue.style, {
    opacity: "1",
    visibility: "visible",
    transition: "none"
  });

  tiles.forEach(tile => {
    const img = tile.querySelector("img");
    const page = photographs.indexOf(filename(img)) + 1;

    if (!page) return;

    const link = document.createElement("a");

    link.href = `page2-${page}.html`;
    link.setAttribute("aria-label", filename(img));

    Object.assign(link.style, {
      position: "absolute",
      inset: "0",
      display: "block",
      zIndex: "2",
      cursor: "pointer",
      pointerEvents: "auto"
    });

    tile.appendChild(link);
  });

  await nextFrame();
  await nextFrame();

  if (flight) flight.remove();

  sessionStorage.removeItem("integuments-seamless-arrival");

  history.replaceState(null, "", "page2.html");

  document.title = "INTEGUMENTS";

  const started = performance.now();
  const duration = 2000;

  function animateColors(now) {
    const elapsed = (now - started) / duration;
    const index = Math.floor(elapsed) % (stages.length - 1);

    let t = elapsed - Math.floor(elapsed);
    t = t * t * (3 - 2 * t);

    const values = stages[index].map((value, i) =>
      value + (stages[index + 1][i] - value) * t
    );

    const [g, s, h, sat, b] = values;

    catalogue.style.filter =
      `grayscale(${g}) sepia(${s}) hue-rotate(${h}deg) saturate(${sat}) brightness(${b})`;

    requestAnimationFrame(animateColors);
  }

  requestAnimationFrame(animateColors);
}
