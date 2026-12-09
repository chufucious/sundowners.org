<script>
  // One card per year Rexan went out. Cropped from rexan-evolution-2026.png
  // so each year can be read at phone width instead of as one tiny strip.
  import evolution2017 from "#lib/assets/rexan-sound/evolution-2017.png?w=280;542&enhanced";
  import evolution2018 from "#lib/assets/rexan-sound/evolution-2018.png?w=280;542&enhanced";
  import evolution2019 from "#lib/assets/rexan-sound/evolution-2019.png?w=280;542&enhanced";
  import evolution2022 from "#lib/assets/rexan-sound/evolution-2022.png?w=280;542&enhanced";
  import evolution2023 from "#lib/assets/rexan-sound/evolution-2023.png?w=280;542&enhanced";
  import evolution2025 from "#lib/assets/rexan-sound/evolution-2025.png?w=280;542&enhanced";
  import evolution2026 from "#lib/assets/rexan-sound/evolution-2026.png?w=280;542&enhanced";

  import { resolve } from "$app/paths";
  import { themeOf } from "#lib/expeditions.js";

  // A wax-fabric frame per year, like the homepage's framed photos.
  import sunflower from "#lib/assets/wax-fabric/sunflower.webp?w=600&format=avif&quality=50";
  import fans from "#lib/assets/wax-fabric/fans.jpg?w=600&format=avif&quality=50";
  import spirograph from "#lib/assets/wax-fabric/spirograph.png?w=600&format=avif&quality=50";
  import mic from "#lib/assets/wax-fabric/mic.jpg?w=600&format=avif&quality=50";
  import eyes from "#lib/assets/wax-fabric/eyes.webp?w=600&format=avif&quality=50";
  import feathers from "#lib/assets/wax-fabric/feathers.webp?w=600&format=avif&quality=50";
  import redstrokes from "#lib/assets/wax-fabric/redstrokes.jpg?w=600&format=avif&quality=50";
  import sunrise from "#lib/assets/wax-fabric/sunrise.jpeg?w=600&format=avif&quality=50";

  let { mode = "carousel" } = $props();
  const isCarousel = $derived(mode === "carousel");

  // Each chapter follows the post's account of that year. `tint` is
  // the fabric's key colour: washed pale behind the drawing, a 1px edge that
  // keeps the card's shape where a fabric's light strokes meet the page, and
  // the label's shadow.
  // Chassis centers use the same tire-baseline measurement on each 542px crop.
  // Grid labels follow these centers without cropping or moving the artwork.
  const years = [
    { year: 2017, chassisCenter: 268.5, image: evolution2017, fabric: sunflower, tint: "#a07517", story: "A simple sound system gave our safari a soundtrack." },
    { year: 2018, chassisCenter: 279.0, image: evolution2018, fabric: fans, tint: "#8c2425", story: "Our sound system brought wildlife calls and music to the riders." },
    { year: 2019, chassisCenter: 264.5, image: evolution2019, fabric: spirograph, tint: "#1b5965", story: "Our first DJ setup turned the safari into a dance floor." },
    { year: 2022, chassisCenter: 265.75, image: evolution2022, fabric: mic, tint: "#d9914b", story: "Switching to QSC brought dance-club sound to Rexan." },
    { year: 2023, chassisCenter: 265.0, image: evolution2023, fabric: eyes, tint: "#7e1132", story: "More speakers and a second sub brought the full rig together." },
    { year: 2025, chassisCenter: 265.0, image: evolution2025, fabric: feathers, tint: "#535939", story: "Repurposing the monitors helped us adapt Rexan's sound system." },
    { year: 2026, chassisCenter: 280.0, image: evolution2026, fabric: redstrokes, tint: "#b23b39", story: "By 2026 all four K12.2s were working again, and that's the rig we run today." },
  ];

  // The carousel ends on the rig we're raising money for: the 2026 drawing
  // faded on a blueprint wash, with the 2027 additions drawn in dashed lines
  // (see SideTowersDiagram: LA112s hung under the top pairs, an LS218 on a
  // side bracket). Its fabric matches the donation card on /donate.
  // The home page's 7-column grid shows only the years that happened.
  const nextYear = {
    year: 2027,
    image: evolution2026,
    fabric: sunrise,
    tint: "#5b2d72",
    story: "The line array and subs we’re building with your help.",
    blueprint: true,
    // 2027's Burning Man theme; the expeditions list starts it once we've been.
    theme: "Spellbound",
  };
  const cards = $derived(isCarousel ? [...years, nextYear] : years);

  let track;
  let atStart = $state(true);
  let atEnd = $state(false);

  // Card i is snapped when the track has scrolled by its distance from card 0.
  function snapLeft(i) {
    return track.children[i].offsetLeft - track.children[0].offsetLeft;
  }

  // Always scroll to an exact card position: Safari doesn't re-snap after a
  // smooth programmatic scroll, so it would stop wherever the scroll ended.
  // The trailing spacer lets the last card reach the same reading edge.
  function scrollToCard(i) {
    const end = track.scrollWidth - track.clientWidth;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: Math.min(snapLeft(i), end), behavior: reduce ? "instant" : "smooth" });
  }

  // The card lined up with the text edge.
  function leftmostCard() {
    let nearest = 0;
    for (let i = 1; i < cards.length; i++) {
      if (Math.abs(snapLeft(i) - track.scrollLeft) < Math.abs(snapLeft(nearest) - track.scrollLeft)) nearest = i;
    }
    return nearest;
  }

  function scrollByCard(direction) {
    scrollToCard(Math.min(cards.length - 1, Math.max(0, leftmostCard() + direction)));
  }

  function updatePosition() {
    if (!isCarousel || !track) return;
    atStart = track.scrollLeft <= 1;
    atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  $effect(updatePosition);
</script>

<!-- Resizing changes how many cards fit, which can move the ends without a scroll. -->
<svelte:window onresize={updatePosition} />

{#snippet pageButton(direction, disabled)}
  <button
    type="button"
    onclick={() => scrollByCard(direction)}
    {disabled}
    aria-label={direction < 0 ? "Previous years" : "Next years"}
    class="hit-area relative size-9 rounded-full bg-orange-950/10 hover:bg-orange-950/20 enabled:active:bg-orange-950/30 disabled:opacity-40 disabled:hover:bg-orange-950/10 text-orange-950 grid place-items-center cursor-pointer disabled:cursor-default focus-visible:outline-offset-2"
  >
    <svg viewBox="0 0 16 16" class="size-4" aria-hidden="true">
      <path
        d={direction < 0 ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"}
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
{/snippet}

<!-- Keyboard users need to focus the horizontal scroll region. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  role="region"
  aria-roledescription={isCarousel ? "carousel" : undefined}
  aria-label="Rexan, year by year"
  tabindex={isCarousel ? undefined : 0}
  class={isCarousel ? undefined : "overflow-x-auto overscroll-x-contain no-scrollbar"}
>
  <!-- Align the first and last cards with the reading column while scrolling
       across the full page. Real end spacers also work in Safari. -->
  <ul
    bind:this={track}
    onscroll={isCarousel ? updatePosition : undefined}
    style={isCarousel ? "--edge: max(0.5rem, calc((100% - var(--reading-width, 65ch)) / 2 - 1rem))" : undefined}
    class={isCarousel
      ? "flex gap-4 overflow-x-auto overscroll-x-contain no-scrollbar snap-x snap-mandatory scroll-pl-[calc(var(--edge)+1rem)] pb-2 [--card-width:14rem] md:[--card-width:16rem] before:w-(--edge) before:shrink-0 after:w-[max(0px,calc(100%-var(--edge)-2rem-var(--card-width)))] after:shrink-0"
      : "mx-auto min-w-200 max-w-400 px-6 grid grid-cols-7 gap-x-4 pb-2"}
  >
    <!-- Each card: the drawing on a pale wash of its year's fabric, then the
         fabric itself with a cream label on it, like the label on a length
         of wax print (a gold double rule, that year's Burning Man theme). -->
    {#each cards as { year, image, fabric, tint, story, chassisCenter, blueprint, theme }, i (year)}
      <li
        class={isCarousel ? "pattern-frame ring-1 ring-inset ring-(--tint) p-2 flex flex-col snap-start shrink-0 w-(--card-width)" : "min-w-0 text-center"}
        style:background-image={isCarousel ? `url(${fabric})` : undefined}
        style:--tint={isCarousel ? tint : undefined}
        aria-label="{i + 1} of {cards.length}: {year}"
      >
        <div class={isCarousel ? ["px-5 pt-5", blueprint ? "blueprint" : "wash"] : undefined}>
          <div class="relative">
            <enhanced:img
              src={image}
              sizes={isCarousel ? "(min-width: 768px) 200px, 168px" : "(min-width: 1600px) 208px, (min-width: 816px) calc((100vw - 160px) / 7), 94px"}
              alt={blueprint
                ? "Blueprint of Rexan for 2027: the 2026 rig faded, with line arrays in place of the top speakers and a new subwoofer, drawn in dashed lines"
                : `Line drawing of Rexan from the front in ${year}`}
              loading="lazy"
              class="w-full h-auto"
            />
            {#if blueprint}
              <!-- Screening light blue over the black-on-white drawing turns its
                   lines light blue and leaves the white white. -->
              <div class="blueprint__rig absolute inset-0 mix-blend-screen"></div>
              <!-- Drawn in the 542×870 space of the 2026 drawing. -->
              <svg viewBox="0 0 542 870" class="blueprint__plan absolute inset-0 size-full" aria-hidden="true">
                <!-- The K12.2 pairs on the top bar come off; the line arrays hang in their place. -->
                <g fill="white">
                  <rect x="80" y="320" width="108" height="88" />
                  <rect x="375" y="320" width="108" height="88" />
                </g>
                <g fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3.5" stroke-dasharray="7 4" stroke-linejoin="round">
                  <!-- LA112 line array: six boxes a side, curving in -->
                  <path d="M84 322 H186 L184 349 H85 Z" />
                  <path d="M86 353 H184 L181 380 H88 Z" />
                  <path d="M88 384 H181 L177 411 H91 Z" />
                  <path d="M92 415 H176 L171 442 H96 Z" />
                  <path d="M96 446 H169 L163 473 H101 Z" />
                  <path d="M100 477 H161 L154 504 H106 Z" />
                  <path d="M377 322 H479 L478 349 H379 Z" />
                  <path d="M379 353 H477 L475 380 H382 Z" />
                  <path d="M382 384 H475 L472 411 H386 Z" />
                  <path d="M387 415 H471 L467 442 H392 Z" />
                  <path d="M394 446 H467 L462 473 H400 Z" />
                  <path d="M402 477 H463 L457 504 H409 Z" />
                  <!-- LS218 dual-18″ sub on the side bracket -->
                  <rect x="436" y="664" width="88" height="112" rx="4" />
                  <circle cx="480" cy="693" r="20" />
                  <circle cx="480" cy="747" r="20" />
                </g>
              </svg>
            {/if}
          </div>
        </div>
        {#if isCarousel}
        <!-- The label stretches to fill the fabric below the drawing, so every
             card's label is the height of the longest chapter. -->
        <div class="flex-1 flex justify-center pt-6 pb-7">
          <div class="fabric-shadow w-[82%] flex bg-orange-50 p-1">
            <div class="flex-1 border border-gold outline outline-gold/40 -outline-offset-4 px-3 pt-2.5 pb-3">
              <p class="font-mono text-[10px] leading-snug uppercase tracking-[0.14em] text-gold-dark">
                {theme ?? themeOf(year)}
              </p>
              <p class="mt-1 font-garamond text-3xl text-orange-950">{year}</p>
              <p class="mt-2 font-serif text-sm text-orange-950 leading-relaxed">{story}</p>
              {#if blueprint}
                <a
                  href="{resolve('/donate')}#give"
                  class="mt-2 inline-block font-mono text-xs text-orange-800 underline underline-offset-2 hover:text-orange-700 active:text-orange-900"
                  >Donate</a
                >
              {/if}
            </div>
          </div>
        </div>
        {:else}
          <p class="relative mt-3 h-9 font-garamond text-3xl text-orange-950">
            <span class="absolute -translate-x-1/2" style:left={`${chassisCenter / 542 * 100}%`}>{year}</span>
          </p>
        {/if}
      </li>
    {/each}
  </ul>

  {#if isCarousel}
  <div class="px-6 mt-4">
    <div class="mx-auto max-w-(--reading-width,65ch) flex items-center justify-end gap-3">
      {@render pageButton(-1, atStart)}
      {@render pageButton(1, atEnd)}
    </div>
  </div>
  {/if}
</div>

<style>
  /* Blueprint on white: today's rig faded to light blue, the new parts
     dashed in a deep blueprint blue. */
  .blueprint {
    --blueprint-ink: oklch(0.38 0.1 255);
    background-color: white;
  }

  .blueprint__rig {
    background-color: oklch(0.8 0.06 250);
  }

  .blueprint__plan {
    color: var(--blueprint-ink);
  }

  .wash {
    background-color: color-mix(in oklab, var(--tint) 16%, var(--color-orange-50));
  }
</style>
