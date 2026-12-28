<script>
  import { AMOUNT_RAISED, CORE_GOAL, STRETCH_GOAL, activeGoal, progressPct } from "#lib/fundraiser.js";
  import { resolve } from "$app/paths";
  import DonationRequest from "./DonationRequest.svelte";
  import PhotoRow from "#lib/components/PhotoRow.svelte";
  import EvolutionCarousel from "#lib/components/rexan/EvolutionCarousel.svelte";
  import SideTowersDiagram from "#lib/components/rexan/SideTowersDiagram.svelte";
  import rexanSticker from "#lib/assets/rexan-sound/rexan-sticker.png?w=210;420&enhanced";
  import logoLion from "#lib/assets/logo/lion.svg";
  import heroRexanDusk from "#lib/assets/rexan-sound/hero-rexan-dusk.jpg?w=400;800;1200;1600&enhanced";
  import sunrise2025 from "#lib/assets/rexan-sound/2025-sunrise.jpg?w=400;800;1179&enhanced";
  import afterMounts2026 from "#lib/assets/rexan-sound/2026-after-mounts.jpg?w=400;800;1179&enhanced";
  import crewOnRexan from "#lib/assets/rexan-sound/crew-on-rexan.jpg?w=400;800;1200&enhanced";
  import rexanNight from "#lib/assets/Photos/rexan-night.jpg?w=400;800;1200;1600&enhanced";
  import rexanDancer from "#lib/assets/Photos/rexan-dancer.jpg?w=400;800;1200;1600&enhanced";
  import rexanNightWide from "#lib/assets/Photos/rexan-night-wide.jpg?w=400;800;1200;1600&enhanced";
  import behringer2017 from "#lib/assets/rexan-sound/2017-behringer.jpg?w=400;800;1200;1600&enhanced";
  import lanternSunset from "#lib/assets/Photos/lantern-sunset.jpg?w=400;800;1200;1600&enhanced";
  import buildSide2017 from "#lib/assets/Photos/2017-build-side.jpg?w=400;800;1200;1600&enhanced";
  import devoDecks from "#lib/assets/Photos/devo-decks.jpg?w=400;800;1200;1600&enhanced";
  import rexanReflection from "#lib/assets/Photos/rexan-reflection.jpg?w=400;800;1200;1600&enhanced";
  import patternSunrise from "#lib/assets/wax-fabric/sunrise.jpeg?w=600&format=avif&quality=50";
  import patternSunflower from "#lib/assets/wax-fabric/sunflower.webp?w=600&format=avif&quality=50";
  import patternChickens from "#lib/assets/wax-fabric/chickens.webp?w=600&format=avif&quality=50";
  import patternLeaves from "#lib/assets/wax-fabric/leaves.jpeg?w=600&format=avif&quality=50";
  import patternEyes from "#lib/assets/wax-fabric/eyes.webp?w=600&format=avif&quality=50";
  import patternHandshake from "#lib/assets/wax-fabric/handshake.jpg?w=600&format=avif&quality=50";
  import patternFans from "#lib/assets/wax-fabric/fans.jpg?w=600&format=avif&quality=50";
  import patternFeathers from "#lib/assets/wax-fabric/feathers.webp?w=600&format=avif&quality=50";
  import patternRedstrokes from "#lib/assets/wax-fabric/redstrokes.jpg?w=600&format=avif&quality=50";
  import patternMic from "#lib/assets/wax-fabric/mic.jpg?w=600&format=avif&quality=50";
  import patternLeopard from "#lib/assets/wax-fabric/leopard-pattern.avif?w=600&format=avif&quality=50";

  // Hero gallery: each photo sits on its own wax fabric at its own slight tilt,
  // like a stack of prints. The dusk photo stays first.
  const heroPhotos = [
    { image: heroRexanDusk, fabric: patternSunflower, tilt: -1, alt: "Rexan at dusk on the playa, headlight eyes glowing blue, speakers and lanterns on the top deck" },
    { image: crewOnRexan, fabric: patternChickens, tilt: 1, alt: "The crew piled onto Rexan’s decks under a blue sky, cheering and waving" },
    { image: devoDecks, fabric: patternLeopard, tilt: -1, alt: "A DJ in round sunglasses spinning at Rexan’s decks under the shade canopy, the open playa and mountains beyond" },
    { image: rexanNight, fabric: patternLeaves, tilt: -1.5, alt: "Rexan at night, zebra-striped panels and blue headlight eyes glowing, lanterns on the top deck" },
    { image: rexanDancer, fabric: patternEyes, tilt: 0.75, alt: "A dancer silhouetted on Rexan’s top rail against a red sunset" },
    { image: lanternSunset, fabric: patternRedstrokes, tilt: -0.75, alt: "One of Rexan’s cut-metal lanterns against a pink and orange sunset over camp" },
    { image: rexanReflection, fabric: patternHandshake, tilt: 1.25, alt: "Rexan’s zebra-striped body reflected in a mirrored art piece on the playa" },
    { image: behringer2017, fabric: patternFans, tilt: -1.25, alt: "Rexan in 2017 under cloudy skies, riders and a toy lion on its deck" },
    { image: buildSide2017, fabric: patternMic, tilt: 0.75, alt: "Rexan mid-build in 2017: the van cut open, frame going up, wax-print panels on the side and power tools on the ground" },
    { image: rexanNightWide, fabric: patternFeathers, tilt: 1, alt: "Rexan glowing far out on the dark playa at night, the city’s lights on the horizon" },
  ];
  let heroIndex = $state(0);
  // Keep the outgoing print mounted for its fade.
  let previousHero = $state(0);

  // The current dot fills over 5s and the photo changes when it's full, until
  // someone taps the photo, an arrow or a dot; then they're in charge. The fill
  // only runs without reduced motion, so neither does the auto-advance.
  let heroAutoplay = $state(true);

  // "next" when moving one photo forward (the top print fades off the pile),
  // "jump" otherwise (the chosen photo fades in on top).
  let heroDir = $state("next");

  function moveHero(i) {
    const n = heroPhotos.length;
    const target = (i + n) % n;
    heroDir = target === (heroIndex + 1) % n ? "next" : "jump";
    previousHero = heroIndex;
    heroIndex = target;
  }

  function showHero(i) {
    heroAutoplay = false;
    moveHero(i);
  }

  /** @type {HTMLDialogElement} */
  let donationDialog;
  let requesting = $state(false);
  let requestStatus = $state("idle");

  function dismissRequest() {
    // Keep the in-flight form mounted so reopening shows its eventual result.
    if (donationDialog.open || requestStatus === "sending") return;
    requesting = false;
    requestStatus = "idle";
  }

  // Only add confirmed gifts. Use "Anonymous" unless the donor agrees to
  // public attribution. Never include private messages in this public file.
  /** @type {Array<{ name: string; amount: number; date: string; note?: string }>} */
  const supporters = [];

  const formatDollars = (n) => `$${n.toLocaleString("en-US")}`;

  // Phones: between the rail's Donate and Share buttons (scrolled away above)
  // and the matching pair at the end of the story, a bar with the same
  // buttons slides up from the bottom edge, as on GoFundMe.
  let stickyShown = $state(false);

  $effect(() => {
    const [railGroup, footerGroup] = document.querySelectorAll(".campaign-layout .action-group");
    const update = () => {
      stickyShown =
        railGroup.getBoundingClientRect().bottom < 0 &&
        footerGroup.getBoundingClientRect().top > window.innerHeight;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  });

  /** @type {HTMLDialogElement} */
  let shareDialog;
  /** @type {HTMLInputElement} */
  let shareInput;
  let copied = $state(false);
  let copyTimer;

  async function sharePage() {
    const shareData = {
      title: "Help Rexan Roar! — 2027 Sound System Upgrade | Sundowners",
      url: window.location.href,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      copied = true;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copied = false;
      }, 2400);
    } catch {
      shareInput.value = shareData.url;
      shareDialog.showModal();
      shareInput.focus();
      shareInput.select();
    }
  }

  function initialsOf(name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }

  // Public fundraising targets only — never publish QSC unit prices or line-item costs.
  const tiers = [
    {
      name: "Core upgrade",
      icon: "array",
      fabric: patternMic,
      tint: "oklch(0.71 0.12 62)",
      amount: formatDollars(CORE_GOAL),
      summary: "Concert-grade speakers, deeper bass, and playa-grade mounts and power.",
    },
    {
      name: "Stretch goal",
      icon: "sub",
      fabric: patternFans,
      tint: "oklch(0.42 0.14 25)",
      amount: formatDollars(STRETCH_GOAL),
      summary: "Adds a second dual-18″ sub.",
    },
  ];

  // Non-QSC items and community shares so smaller contributions feel concrete,
  // each leading with what the gift protects.
  const contributionExamples = [
    { amount: "$50", covers: "Keeps dust out of the speakers: intake filters and contact cleaner for the connectors" },
    { amount: "$150", covers: "Keeps the music playing in wind and dust: weatherproof speaker cables and spares" },
    { amount: "$300", covers: "A share of the backup generator that keeps the music going when the batteries run low" },
    { amount: "$1,000", covers: "Keeps every speaker steady all week: welded mounts, shock-absorbing platforms, and heavy-duty hardware" },
  ];

  // Plain-language benefits up front; the gear behind each one as a short list.
  const workBreakdown = [
    {
      icon: "sound",
      title: "Sound that reaches the whole dance floor",
      body: "Clear music from the front of the crowd to the back, and deeper bass you can feel. The new speakers have no fans, so fine playa dust can’t choke them in the middle of a set.",
      specs: [
        "4× QSC LA112 line array speakers, 2 per side, convection-cooled",
        "1× QSC LS218 dual-18″ subwoofer (a second one at the stretch goal)",
      ],
    },
    {
      icon: "mount",
      title: "Speakers that stay put",
      body: "Rexan bounces across miles of rutted lakebed with 30 people dancing on deck. In 2026 that cracked our old mounts. New welded mounts hold every speaker steady all week.",
      specs: ["Welded hang points and side brackets", "Shock-isolated platforms", "Grade-8 / M20 hardware"],
    },
    {
      icon: "sun",
      title: "Music from sundown to sunrise",
      body: "A bigger system needs more power through 10-hour nights. A new inverter keeps the power steady (ours drifted in 2026), and a quiet backup generator takes over if the batteries run low.",
      specs: ["6 kW pure-sine battery inverter", "Honda EU3200i backup generator"],
    },
    {
      icon: "wind",
      title: "Built for dust storms",
      body: "Sealed cables, dust filters, and spare parts keep the rig playing when the wind picks up.",
      specs: [
        "Weatherproof powerCON and XLR cable runs",
        "DeoxIT contact treatment for connectors",
        "Intake mesh filters for the sub fans",
        "Spare hardware",
      ],
    },
  ];

  const beforeAfter = [
    {
      image: sunrise2025,
      alt: "Rexan at sunrise in 2025 with speakers on the top bar and subs on the passenger side",
      caption: "Sunrise, 2025: the trash-fence dance floor we’re building this rig for.",
    },
    {
      image: afterMounts2026,
      alt: "Rexan in 2026 with the K12.2s stacked in pairs on each side after the pole mounts cracked",
      caption: "2026, after the lakebed cracked the old pole mounts: why we’re rebuilding the rigging from the frame up.",
    },
  ];

  const faqs = [
    {
      question: "Is my donation tax-deductible or eligible for employer matching?",
      answer:
        "Right now donations go directly to the Sundowners LLC camp account (not a 501(c)(3)). We’re looking into fiscal sponsorship for tax-deductible gifts and corporate matching—email us if your employer matches and you want a heads-up when that’s set up.",
    },
    {
      question: `What happens if we raise under ${formatDollars(CORE_GOAL)}, or over ${formatDollars(STRETCH_GOAL)}?`,
      answer:
        `Under ${formatDollars(CORE_GOAL)}, we prioritize the line array, mounting, and inverter first and cover any remaining gap from camp funds. Above ${formatDollars(CORE_GOAL)} goes toward the second LS218 sub (${formatDollars(STRETCH_GOAL)} stretch), and anything beyond that goes to Rexan’s 2027 build and maintenance.`,
    },
    {
      question: "Who manages the funds?",
      answer:
        "Donations go directly to the Sundowners LLC camp account managed by camp leadership and are spent on Rexan’s sound system, mounting fabrication, cabling, and power upgrades. We’ll share build photos and sound-check updates from Reno.",
    },
  ];
</script>

<!-- Same round buttons as the Rexan evolution carousel; the gallery wraps around. -->
{#snippet galleryButton(direction)}
  <button
    type="button"
    onclick={() => showHero(heroIndex + direction)}
    aria-label={direction < 0 ? "Previous photo" : "Next photo"}
    class="hit-area relative size-9 rounded-full bg-orange-950/10 can-hover:hover:bg-orange-950/20 active:bg-orange-950/30 text-orange-950 grid place-items-center cursor-pointer focus-visible:outline-offset-2"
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

<!-- Hand-drawn-style line icons for the tiers and benefits, in the boho
     line-art manner: rays, arches, dots, swirls. Decorative; the heading
     carries the meaning. -->
{#snippet lineIcon(name, className)}
  <svg
    viewBox="0 0 48 48"
    class={className}
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {#if name === "sound"}
      <!-- A speaker cone sending out rainbow arches, dots carried to the far side. -->
      <circle cx="10" cy="24" r="3.5" />
      <path d="M17 17a10 10 0 0 1 0 14" />
      <path d="M22 12a17 17 0 0 1 0 24" />
      <path d="M27 7a24 24 0 0 1 0 34" />
      <circle cx="34" cy="16" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="37" cy="24" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="34" cy="32" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="41" cy="20" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="41" cy="28" r="0.9" fill="currentColor" stroke="none" />
    {:else if name === "mount"}
      <!-- A speaker box bolted to its bracket, standing firm on the playa. -->
      <rect x="15" y="6" width="18" height="24" rx="2.5" />
      <circle cx="24" cy="21" r="5" />
      <circle cx="24" cy="11.5" r="1.75" />
      <path d="M12 30h24M15 30v6M33 30v6M12 36h24" />
      <circle cx="18" cy="33" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="30" cy="33" r="0.9" fill="currentColor" stroke="none" />
      <path d="M6 42h4M14 42h8M26 42h8M38 42h4" />
    {:else if name === "sun"}
      <!-- A half sun on the horizon with rays, a crescent moon and stars above. -->
      <path d="M12 36a12 12 0 0 1 24 0" />
      <path d="M24 20v-4M15 24.5l-2.5-2.5M33 24.5l2.5-2.5M10 31H6M42 31h-4" />
      <path d="M4 36h40M10 41h28" />
      <path d="M37 6a5 5 0 1 0 5 7 4 4 0 0 1-5-7z" />
      <circle cx="10" cy="10" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="18" cy="6" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="28" cy="10" r="0.9" fill="currentColor" stroke="none" />
    {:else if name === "array"}
      <!-- A line array: four speakers hung in a gentle curve, sound fanning out. -->
      <path d="M20 2v4" />
      <rect x="12" y="6" width="16" height="7" rx="1.5" />
      <rect x="12.5" y="14.5" width="16" height="7" rx="1.5" transform="rotate(4 20.5 18)" />
      <rect x="13.5" y="23" width="16" height="7" rx="1.5" transform="rotate(9 21.5 26.5)" />
      <rect x="15" y="31.5" width="16" height="7" rx="1.5" transform="rotate(15 23 35)" />
      <path d="M34 12a9 9 0 0 1 2 12" />
      <path d="M39 9a15 15 0 0 1 3 19" />
      <circle cx="38" cy="33" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="42" cy="37" r="0.9" fill="currentColor" stroke="none" />
      <path d="M6 44h6M16 44h10M30 44h6" />
    {:else if name === "sub"}
      <!-- A dual-18 subwoofer with a plus: one more on the stack. -->
      <rect x="4" y="16" width="32" height="24" rx="2.5" />
      <circle cx="13" cy="28" r="6" />
      <circle cx="27" cy="28" r="6" />
      <circle cx="13" cy="28" r="1.75" />
      <circle cx="27" cy="28" r="1.75" />
      <path d="M41 4v10M36 9h10" />
      <circle cx="42" cy="22" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="44" cy="30" r="0.9" fill="currentColor" stroke="none" />
      <path d="M2 44h6M12 44h16M32 44h6" />
    {:else}
      <!-- Wind curling into spirals, with specks of dust. -->
      <path d="M5 18h22a5 5 0 1 0-5-5" />
      <path d="M5 26h30a5.5 5.5 0 1 1-5.5 5.5" />
      <path d="M5 34h14" />
      <circle cx="38" cy="14" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="42" cy="20" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="25" cy="40" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="40" r="0.9" fill="currentColor" stroke="none" />
    {/if}
  </svg>
{/snippet}

{#snippet actionButtons(layout = "stack")}
  <div class={["action-group", layout === "row" && "action-group--row"]}>
    <div class="donate-cta">
      <button type="button" class="btn btn--primary" aria-haspopup="dialog" onclick={() => { requesting = true; donationDialog.showModal(); }}>
        <span>Donate</span>
      </button>
    </div>

    <button type="button" class="btn btn--secondary" onclick={sharePage}>
      <svg
        viewBox="0 0 24 24"
        class="btn__icon"
        fill="none"
        stroke="currentColor"
        stroke-width="1.85"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {#if copied}
          <path d="M20 6 9 17l-5-5" />
        {:else}
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <polyline points="16 6 12 2 8 6" />
          <line x1="12" y1="2" x2="12" y2="15" />
        {/if}
      </svg>
      <span>{copied ? "Link copied" : "Share"}</span>
    </button>
  </div>
{/snippet}

<div class="campaign-shell col-span-12">
  <header class="campaign-header">
    <enhanced:img src={rexanSticker} alt="" class="campaign-sticker" sizes="(min-width: 90rem) 208px, (max-width: 768px) 176px, 128px" />
    <h1 class="campaign-title">
      <span class="campaign-title__big">Help Rexan Roar!</span>
      <span class="campaign-title__sub">Upgrade Rexan’s sound system for our 10th anniversary in 2027</span>
    </h1>
  </header>

  <div class="campaign-layout">
    <!-- Hero photo + organizer attribution (left col on desktop, first on phones) -->
    <div class="campaign-hero">
      <!-- A stack of framed prints: click the photo for the next one, each on its own wax fabric. -->
      <div
        class="hero-gallery"
        role="group"
        aria-roledescription="gallery"
        aria-label="Photos of Rexan"
        data-dir={heroDir}
      >
        {#each heroPhotos as photo, i (photo.alt)}
          {@const depth = (i - heroIndex + heroPhotos.length) % heroPhotos.length}
          {#if depth < 3 || i === previousHero}
            <div
              class={["hero-slide pattern-frame fabric-shadow", i === heroIndex && "is-active"]}
              style:background-image="url({photo.fabric})"
              style:rotate="{photo.tilt}deg"
              data-depth={depth}
              aria-hidden={i !== heroIndex}
            >
              <enhanced:img
                src={photo.image}
                sizes="(max-width: 864px) 94vw, min(60vw, 41rem)"
                alt={photo.alt}
                class="hero-slide__img"
                fetchpriority={i === 0 ? "high" : undefined}
                loading={i === 0 ? undefined : "lazy"}
              />
            </div>
          {/if}
        {/each}
        <!-- Tapping the photo also advances; keyboard and screen readers use the buttons below. -->
        <button
          type="button"
          class="hero-gallery__next"
          tabindex="-1"
          aria-hidden="true"
          onclick={() => showHero(heroIndex + 1)}
        ></button>
      </div>

      <div class="hero-dots" role="group" aria-label="Choose a photo">
        {#each heroPhotos as photo, i (photo.alt)}
          <button
            type="button"
            class="hero-dot"
            aria-label="Photo {i + 1} of {heroPhotos.length}"
            aria-current={i === heroIndex ? "true" : undefined}
            onclick={() => showHero(i)}
          >
            <span class="hero-dot__track">
              {#if i === heroIndex}
                <span
                  class={["hero-dot__fill", heroAutoplay && "is-playing"]}
                  onanimationend={() => moveHero(heroIndex + 1)}
                ></span>
              {/if}
            </span>
          </button>
        {/each}
      </div>

      <div class="organizer-bar">
        <img
          src={logoLion}
          width="79"
          height="71"
          alt=""
          class="organizer-bar__mark"
        />
        <p class="organizer-bar__text">
          Organized by the <strong>Sundowners</strong>
          <a href="mailto:sundownersbrc@gmail.com?subject=Rexan%202027%20fundraiser">Contact organizer</a>
        </p>
        <div class="hero-nav">
          {@render galleryButton(-1)}
          {@render galleryButton(1)}
        </div>
      </div>
    </div>

    <!-- Sticky action rail (right col spanning full story on desktop, right after hero on phones) -->
    <aside id="give" class="campaign-rail" aria-label="Donation summary">
      <!-- A cream panel in a sunflower-fabric frame, like a flyer pinned beside the story. -->
      <div
        class="pattern-frame fabric-shadow rail-frame"
        style:background-image="url({patternSunrise})"
      >
        <div class="rail-card">
          <div class="rail-goal">
            <p class="rail-goal__figure tabular-nums">
              <strong>{formatDollars(AMOUNT_RAISED)} raised</strong>
              of {formatDollars(activeGoal)}
            </p>
            <div
              class="progress-track"
              role="progressbar"
              aria-label="Fundraising progress"
              aria-valuemin={0}
              aria-valuemax={activeGoal}
              aria-valuenow={AMOUNT_RAISED}
              aria-valuetext={`${formatDollars(AMOUNT_RAISED)} of ${formatDollars(activeGoal)} raised`}
            >
              <div class="progress-track__fill" style:inline-size="{progressPct}%"></div>
            </div>
            <p class="rail-goal__sub tabular-nums">
              Stretch goal: {formatDollars(STRETCH_GOAL)} (adds a 2nd sub){#if supporters.length > 0}
                · {supporters.length} {supporters.length === 1 ? "donation" : "donations"}{/if}
            </p>
          </div>

          {@render actionButtons("stack")}

          {#if supporters.length > 0}
            <ul class="supporter-list" aria-label="Recent donations">
              {#each supporters as supporter, index (index)}
                <li class="supporter-row">
                  <span class="supporter-row__avatar" aria-hidden="true">
                    {initialsOf(supporter.name)}
                  </span>
                  <div class="supporter-row__body">
                    <p class="supporter-row__name">{supporter.name}</p>
                    <p class="supporter-row__meta tabular-nums">
                      <strong>{formatDollars(supporter.amount)}</strong> · {supporter.date}
                    </p>
                    {#if supporter.note}
                      <p class="supporter-row__note">{supporter.note}</p>
                    {/if}
                  </div>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      </div>
    </aside>

    <!-- Main story column -->
    <div class="campaign-story">
      <section class="story-section" aria-labelledby="why-2027">
        <h2 id="why-2027">A Decade of Sunrises on the Playa</h2>
        <p>
          2027 marks a decade since we first brought Sundowners and Rexan to Black Rock City—and
          it’s Rexan’s 10th anniversary too. Over that decade, Rexan’s sound system has grown with us
          burn after burn, from two Behringers in the back of a stripped-down van to the QSC rig
          that carries our sunrise sets out at the trash fence
          (<a href={resolve("/rexan-sound-system")}>read the full story</a>).
        </p>
        <div class="story-carousel">
          <EvolutionCarousel />
        </div>
      </section>

      <section class="story-section" aria-labelledby="updates">
        <h2 id="updates">Campaign updates</h2>
        <ol class="updates-timeline" aria-labelledby="updates">
          <li>
            <time datetime="2026-12">December 2026</time>
            <h3>Planning the new rig</h3>
            <p>
              <a href="https://www.qscaudio.com/" target="_blank" rel="noopener noreferrer">QSC</a>
              has brought Sundowners on as a sponsored artist. With their support, we’re planning
              a new line array for Rexan’s 2027 season. We’re raising money for the speakers,
              welded mounts and power upgrades to run them through sunrise.
            </p>
            <p>We’ll post photos from Reno as we build the new rig and test the sound.</p>
          </li>
          <li>
            <time datetime="2026">Burning Man 2026</time>
            <h3>Why we’re replacing the mounts</h3>
            <p>
              The old speaker mounts cracked on the lakebed. We stacked the speakers in pairs
              on the sides to keep the music going. Here’s how the setup changed.
            </p>
            <div class="story-photos">
              <PhotoRow photos={beforeAfter} />
            </div>
          </li>
        </ol>
      </section>

      <section class="story-section" aria-labelledby="goals">
        <h2 id="goals">Goals &amp; tiers</h2>
        <p>
          Frames, rigging, mounting, and power upgrades are built once—so moving from the core goal
          to the stretch goal is just adding a second dual-18″ sub, never rework.
        </p>

        <div class="tier-list">
          {#each tiers as tier (tier.name)}
            <!-- Each tier a small cream card in its own fabric frame, like the rail. -->
            <div
              class="tier-block pattern-frame fabric-shadow"
              style:background-image="url({tier.fabric})"
              style:--tint={tier.tint}
            >
              <div class="tier-block__card">
                {@render lineIcon(tier.icon, "tier-block__icon")}
                <h3 class="tier-block__title">{tier.name}</h3>
                <p class="tier-block__amount tabular-nums">{tier.amount}</p>
                <p class="tier-block__summary">{tier.summary}</p>
              </div>
            </div>
          {/each}
        </div>

        <h3 class="sub-heading">What your contributions cover</h3>
        <p>
          Any amount helps—even a modest gift pays for parts the build depends on.
        </p>
        <dl class="ruled-list">
          {#each contributionExamples as item (item.amount)}
            <div class="ruled-list__row">
              <dt class="ruled-list__key tabular-nums">{item.amount}</dt>
              <dd class="ruled-list__val">{item.covers}</dd>
            </div>
          {/each}
        </dl>
      </section>

      <section class="story-section" aria-labelledby="what-it-covers">
        <h2 id="what-it-covers">What your donation builds</h2>
        {#each workBreakdown as part (part.title)}
          <div class="benefit">
            <h3 class="benefit__title">
              {@render lineIcon(part.icon, "benefit__icon")}
              {part.title}
            </h3>
            <p>{part.body}</p>
            <ul class="spec-list">
              {#each part.specs as spec (spec)}
                <li>{spec}</li>
              {/each}
            </ul>
          </div>
        {/each}

      </section>

      <section class="story-section" aria-labelledby="layout-2027">
        <h2 id="layout-2027">Proposed 2027 layout</h2>
        <p class="story-diagram__lede">For the audio nerds and builders: where each speaker hangs, and where it points.</p>
        <div class="story-diagram">
          <SideTowersDiagram />
        </div>
      </section>

      <section class="story-section" aria-labelledby="faq">
        <h2 id="faq">Questions</h2>
        <div class="faq-list">
          {#each faqs as item (item.question)}
            <details class="faq-item" name="donate-faq">
              <summary class="faq-item__summary">
                <span>{item.question}</span>
                <svg
                  viewBox="0 0 20 20"
                  class="faq-item__plus"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M10 4v12M4 10h12" />
                </svg>
              </summary>
              <div class="faq-item__body">
                <p>{item.answer}</p>
              </div>
            </details>
          {/each}
        </div>
      </section>

      <div class="story-footer">
        <p>
          Ten years of this crew made Sundowners and Rexan what they are, and this is how we build
          for the next decade.
        </p>
        {@render actionButtons("row")}
        <p class="story-footer__links">
          <a href={resolve("/rexan-sound-system")}>Read the full Rexan sound system story</a>
          <a href={resolve("/")}>Back to home</a>
        </p>
      </div>
    </div>
  </div>

  <div class={["donate-sticky", stickyShown && "is-shown"]} inert={!stickyShown}>
    <p class="donate-sticky__line tabular-nums">
      {#if supporters.length > 0}
        <strong>{supporters[0].name}</strong>{supporters.length > 1 ? ` + ${supporters.length - 1} others` : ""} donated
      {:else}
        <strong>{formatDollars(AMOUNT_RAISED)} raised</strong> of {formatDollars(activeGoal)}
      {/if}
    </p>
    {@render actionButtons("row")}
  </div>
  <dialog bind:this={shareDialog} aria-labelledby="share-heading" class="campaign-dialog">
    <form method="dialog">
      <button aria-label="Close" class="btn btn--secondary">×</button>
    </form>
    <h2 id="share-heading">Share the fundraiser</h2>
    <p>We couldn’t copy the link automatically. Copy it below to share it.</p>
    <input bind:this={shareInput} aria-label="Fundraiser link" readonly onclick={() => shareInput.select()} />
  </dialog>

  <dialog bind:this={donationDialog} aria-labelledby="wire-heading" class="campaign-dialog" onclose={dismissRequest}>
    <form method="dialog">
      <button aria-label="Close" class="btn btn--secondary">×</button>
    </form>
    {#if requesting}
      <DonationRequest bind:status={requestStatus} />
    {/if}
  </dialog>
</div>

<style>
  :global(html:has(.campaign-shell)) {
    scrollbar-gutter: stable;
  }

  :global(html:has(.campaign-dialog:modal)) {
    overflow: hidden;
  }

  .campaign-dialog {
    margin: auto;
    inline-size: min(32rem, 92vw);
    max-block-size: 90dvh;
    padding: clamp(1rem, 4vw, 2rem);
    color: var(--color-orange-950);
    background: oklch(0.99 0.01 75);
    line-height: 1.5;
  }

  .campaign-dialog input {
    inline-size: 100%;
    margin-block-start: 1rem;
    padding: 0.75rem;
    border: 1px solid var(--color-orange-700);
    user-select: all;
  }

  .campaign-dialog::backdrop {
    background: oklch(0.15 0.03 50 / 70%);
  }

  .campaign-dialog form {
    float: inline-end;
  }

  .campaign-dialog button {
    inline-size: 2.9rem;
    padding: 0;
    font-size: 1.5rem;
  }

  .campaign-dialog h2 {
    font-size: var(--text-h2);
    font-weight: 700;
  }

  .campaign-dialog > p {
    margin-block-start: 1rem;
  }

  .campaign-shell {
    /* The page's type scale. Apart from the big title, every size on the page
       is one of these five. */
    --text-h2: clamp(1.65rem, 1.4rem + 0.8vw, 2rem);
    --text-h3: 1.35rem;
    --text-body: 1.25rem;
    --text-small: 0.875rem;
    --text-fine: 0.75rem;

    /* Fabric frames: thin on phones, 0.5rem on wide screens. */
    --frame-width: clamp(0.25rem, 1.2vw, 0.5rem);
    /* Matches the site's standard 1.5rem gutter on phones, opening to 2rem on wide screens. */
    --gutter: clamp(var(--spacing-gutter), 1rem + 1.5vw, 2rem);
    container: campaign / inline-size;
    inline-size: 100%;
    max-inline-size: 72rem;
    margin-inline: auto;
    padding-inline: var(--gutter);
    padding-block-start: clamp(2rem, 4vw, 3.25rem);
    color: var(--color-orange-950);
  }

  .campaign-sticker {
    position: absolute;
    inset-block-end: calc(100% + 0.5rem);
    inset-inline-end: 0;
    inline-size: clamp(3.5rem, 14cqi, 8rem);
    block-size: auto;
    rotate: 8deg;
    pointer-events: none;
    filter: drop-shadow(0 3px 3px oklch(0 0 none / 25%));
  }

  /* Phones: a bigger Rexan, centered across the seam between the header photo
     and the page, with about two thirds of it over the photo. The seam sits
     3rem above this header: the page grid's 1rem gap plus the shell's 2rem top
     padding at this width. The header's top padding drops the title below the
     part that hangs over the page (the image is about 1.45 times as tall as
     it is wide). */
  @media (width < 48rem) {
    .campaign-header {
      --sticker-size: clamp(8rem, 40cqi, 11rem);
      padding-block-start: max(0rem, calc(var(--sticker-size) * 0.5 - 2.5rem));
    }

    .campaign-sticker {
      inset-inline-start: 50%;
      inset-inline-end: auto;
      inset-block-start: -3rem;
      inset-block-end: auto;
      translate: -50% -66%;
      inline-size: var(--sticker-size);
      rotate: -6deg;
    }
  }

  /* Use the outer margin when it can fit Rexan beside the full headline. */
  @media (min-width: 90rem) {
    .campaign-sticker {
      inset-inline-end: calc(100% + 10px);
      inset-block-end: auto;
      inset-block-start: 26%;
      rotate: -12deg;
      translate: 0 -50%;
      inline-size: clamp(8rem, 50vw - 38.5rem, 13rem);
    }
  }

  .campaign-header {
    position: relative;
    margin-block-end: clamp(1.5rem, 3vw, 2.25rem);
  }

  .campaign-title {
    display: flex;
    flex-direction: column;
    /* Clears the title's descenders, which hang below its tight line height. */
    gap: clamp(0.8rem, 3.4cqi, 2.25rem);
    margin-block: 0;
    font-family: var(--font-garamond);
    font-weight: 400;
    color: var(--color-orange-950);
  }

  .campaign-title__big {
    /* Sized so the one-line title spans the page's width: in Garamond it's
       about 6.65em wide. */
    font-size: 14.8cqi;
    line-height: 0.9;
    letter-spacing: -0.015em;
    white-space: nowrap;
  }

  .campaign-title__sub {
    font-size: var(--text-h3);
    line-height: 1.25;
    text-wrap: balance;
    color: var(--color-orange-900);
  }

  /* Mobile: Hero -> Rail -> Story. Desktop: Hero + Story on left, sticky Rail on right. */
  .campaign-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(1.75rem, 3.5vw, 3rem);
    align-items: start;
  }

  @container campaign (width >= 54rem) {
    .campaign-layout {
      grid-template-columns: minmax(0, 1.85fr) minmax(19rem, 1fr);
      row-gap: 2.25rem;
    }

    .campaign-hero {
      grid-column: 1;
      grid-row: 1;
    }

    .campaign-story {
      grid-column: 1;
      grid-row: 2;
    }

    .campaign-rail {
      grid-column: 2;
      grid-row: 1 / span 2;
      position: sticky;
      inset-block-start: calc(var(--compact-logo-height) + var(--safe-area-top) + 2rem);
      align-self: start;
    }
  }

  /* All slides share one grid cell, like a pile of prints: the current photo
     on top, the next two peeking out below and to the right, the rest hidden.
     The padding leaves room for the pile. */
  .hero-gallery {
    position: relative;
    display: grid;
    padding-inline-end: 0.8rem;
    padding-block-end: 0.8rem;
  }

  .hero-slide {
    --tint: var(--color-orange-900);
    grid-area: 1 / 1;
    padding: var(--frame-width);
    z-index: 0;
    opacity: 0;
  }

  .hero-slide[data-depth="0"] {
    z-index: 4;
    opacity: 1;
  }

  /* A photo picked out of order lands above the one it replaces. */
  .hero-gallery[data-dir="jump"] .hero-slide[data-depth="0"] {
    z-index: 5;
  }

  .hero-slide[data-depth="1"] {
    z-index: 2;
    opacity: 1;
    translate: 0.4rem 0.4rem;
  }

  .hero-slide[data-depth="2"] {
    z-index: 1;
    opacity: 1;
    translate: 0.8rem 0.8rem;
  }

  .hero-slide__img {
    display: block;
    inline-size: 100%;
    block-size: auto;
    aspect-ratio: 3 / 2;
    object-fit: cover;
  }

  /* The whole photo is the "next" button. */
  .hero-gallery__next {
    position: absolute;
    inset: 0;
    z-index: 6;
    border: 0;
    background: none;
    cursor: pointer;
  }

  .hero-gallery:has(.hero-gallery__next:active) .is-active {
    scale: 0.99;
  }

  /* Anchor target for "Donate" links on the page; clears the fixed logo. */
  #give {
    scroll-margin-block-start: calc(var(--compact-logo-height) + var(--safe-area-top) + 1.5rem);
  }

  /* Page dots; the current one is a short bar that fills while autoplaying. */
  .hero-dots {
    display: flex;
    justify-content: center;
    margin-block-start: 0.25rem;
  }

  .hero-dot {
    position: relative;
    /* Pads the 0.45rem dot to 1.5rem (24px) wide, the WCAG minimum target. */
    padding: 0.6rem 0.525rem;
    border: 0;
    background: none;
    cursor: pointer;
  }

  /* A 44px-tall tap target. It keeps the dot's own width: ten 44px-wide
     targets don't fit on a phone, and wider ones would cover the next dot. */
  .hero-dot::after {
    content: "";
    position: absolute;
    inset-block: min(0px, (100% - 44px) / 2);
    inset-inline: 0;
  }

  .hero-dot:active .hero-dot__track {
    background-color: color-mix(in oklch, var(--color-orange-950) 50%, transparent);
  }

  .hero-dot__track {
    position: relative;
    display: block;
    inline-size: 0.45rem;
    block-size: 0.45rem;
    border-radius: 999px;
    background-color: color-mix(in oklch, var(--color-orange-950) 22%, transparent);
    overflow: clip;
  }

  .hero-dot[aria-current="true"] .hero-dot__track {
    inline-size: 1.75rem;
  }

  /* Fills by scaling from the left, which skips layout on every frame. */
  .hero-dot__fill {
    position: absolute;
    inset: 0;
    background-color: var(--color-orange-800);
    transform-origin: left;
  }

  .hero-dot:focus-visible {
    outline: 2px solid var(--color-orange-700);
    outline-offset: -2px;
    border-radius: 999px;
  }

  @media (hover: hover) and (pointer: fine) {
    .hero-dot:hover .hero-dot__track {
      background-color: color-mix(in oklch, var(--color-orange-950) 40%, transparent);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .hero-dot__track {
      transition: inline-size 220ms var(--ease-out);
    }

    .hero-dot__fill.is-playing {
      animation: hero-dot-fill 5s linear;
    }
  }

  @keyframes hero-dot-fill {
    from {
      scale: 0 1;
    }
  }

  .hero-nav {
    display: flex;
    gap: 0.75rem;
    margin-inline-start: auto;
  }

  @media (prefers-reduced-motion: no-preference) {
    /* Material's "fade through", told as a pile of prints. A photo leaving the
       top fades out fast (150ms, emphasized accelerate) and only drops behind
       once it's gone, so the next print shows through and settles into place
       (350ms, emphasized decelerate). A photo picked out of order fades in on
       top instead. */
    .hero-slide {
      transition:
        opacity 150ms cubic-bezier(0.3, 0, 0.8, 0.15),
        translate 350ms cubic-bezier(0.05, 0.7, 0.1, 1),
        scale 140ms var(--ease-out),
        z-index 0s 150ms;
    }

    .hero-slide[data-depth="0"] {
      transition:
        opacity 350ms cubic-bezier(0.05, 0.7, 0.1, 1),
        translate 350ms cubic-bezier(0.05, 0.7, 0.1, 1),
        scale 140ms var(--ease-out),
        z-index 0s;
    }

    .hero-gallery[data-dir="next"] .hero-slide[data-depth="0"] {
      transition:
        opacity 350ms cubic-bezier(0.05, 0.7, 0.1, 1),
        translate 350ms cubic-bezier(0.05, 0.7, 0.1, 1),
        scale 140ms var(--ease-out),
        z-index 0s 150ms;
    }
  }

  .organizer-bar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding-block: 1rem;
    border-block-end: 1px solid oklch(0.84 0.05 60);
  }

  .organizer-bar__mark {
    flex: none;
    inline-size: 2rem;
    block-size: auto;
  }

  .organizer-bar__text a {
    display: block;
    inline-size: fit-content;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  .organizer-bar__text a:active { color: var(--color-orange-700); }

  .organizer-bar__text {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-small);
    line-height: 1.45;
    color: var(--color-orange-900);
  }

  .organizer-bar__text strong {
    color: var(--color-orange-950);
    font-weight: 600;
  }

  /* Sticky right action rail */
  /* The yellow-and-purple sunburst fabric, echoing the band under the header. */
  .rail-frame {
    --tint: oklch(0.39 0.12 313);
    padding: var(--frame-width);
  }

  .rail-card {
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
    padding-block: 2rem;
    padding-inline: clamp(1.35rem, 5cqi, 1.75rem);
    background-color: var(--color-orange-50);
  }

  .rail-goal {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  /* One line at one size: the amount raised in bold, the goal in a lighter
     weight and color. */
  .rail-goal__figure {
    margin: 0;
    font-family: var(--font-serif);
    font-size: var(--text-h2);
    line-height: 1.25;
    color: var(--color-orange-700);
  }

  .rail-goal__figure strong {
    font-weight: 600;
    color: var(--color-orange-950);
  }

  .rail-goal__sub {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-fine);
    line-height: 1.5;
    color: var(--color-orange-900);
  }

  .progress-track {
    position: relative;
    margin-block: 0.75rem 0.6rem;
    block-size: 0.65rem;
    border-radius: 999px;
    background-color: var(--color-orange-200);
    overflow: clip;
  }

  /* Never narrower than its own height, so at $0 a small orange nub still
     shows where the fill starts. */
  .progress-track__fill {
    block-size: 100%;
    min-inline-size: 0.65rem;
    border-radius: inherit;
    background-color: var(--color-orange-500);
  }

  /* Primary + secondary action buttons (stacked in rail, side-by-side at story end) */
  .action-group {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .action-group--row {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
    gap: 0.75rem;
  }

  /* The phone bar with Donate and Share (see stickyShown). Hidden below the
     bottom edge until it's needed; wide screens have the sticky rail instead. */
  .donate-sticky {
    display: none;
  }

  @container campaign (width < 54rem) {
    .donate-sticky {
      position: fixed;
      inset-inline: 0;
      inset-block-end: 0;
      z-index: 30;
      display: grid;
      gap: 0.6rem;
      padding-block: 0.75rem calc(0.75rem + var(--safe-area-bottom));
      padding-inline: calc(var(--gutter) + var(--safe-area-left)) calc(var(--gutter) + var(--safe-area-right));
      border-block-start: 1px solid oklch(0.84 0.05 60);
      background-color: var(--color-orange-50);
      box-shadow: 0 -2px 8px oklch(0 0 none / 0.08);
      translate: 0 100%;
      visibility: hidden;
    }

    .donate-sticky.is-shown {
      translate: 0 0;
      visibility: visible;
    }

    .donate-sticky .action-group--row {
      grid-template-columns: 1fr 1fr;
    }
  }

  .donate-sticky__line {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-fine);
    color: var(--color-orange-800);
  }

  .donate-sticky__line strong {
    font-weight: 600;
    color: var(--color-orange-950);
  }

  @media (prefers-reduced-motion: no-preference) {
    .donate-sticky {
      transition:
        translate 250ms var(--ease-out),
        visibility 0s 250ms;
    }

    .donate-sticky.is-shown {
      transition:
        translate 250ms var(--ease-out),
        visibility 0s;
    }
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.55em;
    inline-size: 100%;
    min-block-size: 2.9rem;
    padding-block: 0.75rem;
    padding-inline: 1.15rem;
    font-family: var(--font-mono);
    font-size: var(--text-small);
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }

  .btn > span {
    text-box: trim-both cap alphabetic;
  }

  .btn__icon {
    flex: none;
    block-size: 1.2cap;
    inline-size: auto;
  }

  /* The site's orange button, as on the footer's Email and Instagram links. */
  .btn--primary {
    border: 1px solid transparent;
    background-color: var(--color-orange-500);
    color: var(--color-orange-950);
  }

  .btn--primary:active {
    background-color: var(--color-orange-600);
  }

  .btn--secondary {
    border: 1px solid oklch(0.78 0.07 55);
    background-color: transparent;
    color: var(--color-orange-950);
  }

  .btn:focus-visible {
    outline: 2px solid var(--color-orange-700);
    outline-offset: 3px;
  }

  .btn:active {
    scale: 0.98;
  }

  @media (hover: hover) and (pointer: fine) {
    .btn--primary:hover {
      background-color: var(--color-orange-400);
    }

    .btn--secondary:hover {
      background-color: oklch(0.96 0.025 70);
      border-color: oklch(0.6 0.12 48);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .btn {
      transition:
        background-color 160ms var(--ease-out),
        border-color 160ms var(--ease-out),
        scale 140ms var(--ease-out);
    }
  }


  /* Supporter feed inside rail once donations are added */
  .supporter-list {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    border-block-start: 1px solid var(--color-orange-200);
    list-style: none;
  }

  .supporter-row {
    display: flex;
    align-items: start;
    gap: 0.75rem;
    padding-block: 0.8rem;
  }

  .supporter-row + .supporter-row {
    border-block-start: 1px solid oklch(0.92 0.03 65);
  }

  .supporter-row__avatar {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 2.25rem;
    block-size: 2.25rem;
    border-radius: 50%;
    background-color: oklch(0.94 0.04 68);
    font-family: var(--font-mono);
    font-size: var(--text-fine);
    font-weight: 600;
    color: var(--color-orange-950);
  }

  .supporter-row__body {
    min-inline-size: 0;
  }

  .supporter-row__name {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-small);
    font-weight: 600;
    color: var(--color-orange-950);
  }

  .supporter-row__meta {
    margin-block-start: 0.1rem;
    font-family: var(--font-mono);
    font-size: var(--text-fine);
    color: var(--color-orange-800);
  }

  .supporter-row__meta strong {
    color: var(--color-orange-950);
  }

  .supporter-row__note {
    margin-block-start: 0.35rem;
    font-family: var(--font-serif);
    font-size: var(--text-body);
    line-height: 1.4;
    color: var(--color-orange-950);
  }

  /* Left story column typography */
  /* Three steps of space: between paragraphs, around blocks (photos, lists,
     diagrams), and between sections. */
  .campaign-story {
    --space-text: 1.5rem;
    --space-block: clamp(2.25rem, 1.5rem + 2vw, 3rem);
    --space-section: clamp(4.5rem, 3rem + 5vw, 7rem);
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: var(--space-section);
    /* Give the story's opening heading the same breathing room as the sections
       below it, on top of the layout's grid row-gap. */
    padding-block-start: clamp(2.5rem, 1.5rem + 2.5vw, 3.5rem);
    font-family: var(--font-serif);
    font-size: var(--text-body);
    line-height: 1.65;
    color: var(--color-orange-950);
  }

  .story-section > * {
    margin-block: 0;
  }

  .story-section > * + * {
    margin-block-start: var(--space-text);
  }

  /* Blocks get more room on both sides than paragraphs do. */
  .story-section > :is(.story-carousel, .updates-timeline, .story-diagram, .tier-list, .ruled-list, .benefit),
  .story-section > :is(.story-carousel, .tier-list, .benefit) + * {
    margin-block-start: var(--space-block);
  }

  .story-section h2 {
    font-family: var(--font-serif);
    font-size: var(--text-h2);
    font-weight: 600;
    line-height: 1.2;
    color: var(--color-orange-950);
  }

  .story-section a {
    color: var(--color-orange-950);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  @media (hover: hover) and (pointer: fine) {
    .story-section a:hover {
      color: var(--color-orange-700);
    }
  }

  .story-section a:active {
    color: var(--color-orange-800);
  }

  .updates-timeline {
    padding: 0;
    list-style: none;
  }

  .updates-timeline li {
    position: relative;
    padding-inline-start: clamp(1.65rem, 4cqi, 2.75rem);
  }

  .updates-timeline li:not(:last-child) {
    padding-block-end: 2rem;
  }

  .updates-timeline li:not(:last-child)::before {
    content: "";
    position: absolute;
    inset-inline-start: calc(0.5rem - 0.5px);
    inset-block-start: 0.625rem;
    block-size: 100%;
    inline-size: 1px;
    background: var(--color-orange-500);
  }

  .updates-timeline time {
    display: block;
    font: 600 var(--text-small)/1.25rem var(--font-mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-orange-900);
  }

  .updates-timeline time::before {
    content: "";
    position: absolute;
    inset-inline-start: 0.25rem;
    inset-block-start: 0.375rem;
    inline-size: 0.5rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--color-orange-500);
  }

  .updates-timeline h3 {
    margin-block-start: 0.35rem;
    font-size: var(--text-h3);
    font-weight: 600;
    line-height: 1.25;
  }

  .updates-timeline p { margin-block-start: 0.55rem; }
  .updates-timeline .story-photos { margin-block-start: var(--space-block); }

  .story-section > .sub-heading {
    margin-block-start: calc(var(--space-block) + 1rem);
    font-family: var(--font-serif);
    font-size: var(--text-h3);
    font-weight: 600;
    line-height: 1.25;
    color: var(--color-orange-950);
  }

  /* Let the carousel cards line up with the text edge and run to the column's edges. */
  .story-carousel {
    margin-inline: calc(-1 * var(--gutter));
    --reading-width: 100cqi;
  }

  @container campaign (width >= 54rem) {
    .story-carousel {
      margin-inline: calc(-1 * var(--spacing-gutter));
    }
  }

  .story-diagram__lede {
    font-family: var(--font-mono);
    font-size: var(--text-small);
    color: var(--color-orange-800);
  }

  /* Hairline-separated tier breakdown */
  /* The two tiers side by side where they fit, each a framed card. */
  .tier-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: 1.25rem;
  }

  .tier-block {
    padding: var(--frame-width);
  }

  .tier-block__card {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    padding: 1.5rem;
    background-color: var(--color-orange-50);
  }

  .tier-block__card > * {
    margin: 0;
  }

  .tier-block__icon {
    inline-size: 3rem;
    block-size: 3rem;
    margin-block-end: 1rem;
    color: var(--color-orange-700);
  }

  .tier-block__title {
    font-family: var(--font-mono);
    font-size: var(--text-fine);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-orange-800);
  }

  .tier-block__amount {
    margin-block-start: 0.25rem;
    font-family: var(--font-serif);
    font-size: var(--text-h2);
    font-weight: 600;
    line-height: 1.1;
    color: var(--color-orange-950);
  }

  .tier-block__summary {
    margin-block-start: 0.6rem;
    font-size: var(--text-body);
    line-height: 1.45;
    color: var(--color-orange-900);
  }

  /* One benefit: a plain-language heading and paragraph, then the gear as a list. */
  .benefit > * {
    margin-block: 0;
  }

  /* Each benefit is its own small section under a hairline, like the tiers. */
  .benefit {
    padding-block-start: 1.75rem;
    border-block-start: 1px solid oklch(0.84 0.05 60);
  }

  .benefit > * + * {
    margin-block-start: 0.75rem;
  }

  .benefit__title {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    font-family: var(--font-serif);
    font-size: var(--text-h3);
    font-weight: 600;
    line-height: 1.25;
    color: var(--color-orange-950);
  }

  .benefit__icon {
    flex: none;
    inline-size: 2.75rem;
    block-size: 2.75rem;
    color: var(--color-orange-700);
  }

  .spec-list {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin: 0;
    padding-inline-start: 1.2rem;
    font-family: var(--font-mono);
    font-size: var(--text-small);
    line-height: 1.6;
    color: var(--color-orange-950);
    list-style-type: disc;
  }

  .benefit .spec-list {
    margin-block-start: 1.1rem;
  }

  .spec-list li::marker {
    color: oklch(0.666 0.179 58.32);
  }

  /* Ruled key/value list */
  .ruled-list {
    border-block-start: 1px solid oklch(0.84 0.05 60);
  }

  .ruled-list__row {
    display: grid;
    grid-template-columns: minmax(7.5rem, auto) minmax(0, 1fr);
    gap: 0.35rem 1.5rem;
    align-items: baseline;
    padding-block: 1.1rem;
    border-block-end: 1px solid oklch(0.84 0.05 60);
  }

  .ruled-list__key {
    font-family: var(--font-mono);
    font-size: var(--text-small);
    font-weight: 600;
    color: var(--color-orange-950);
  }

  .ruled-list__val {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--text-small);
    line-height: 1.55;
    color: var(--color-orange-900);
  }

  /* Native <details> FAQ accordion */
  .faq-list {
    display: flex;
    flex-direction: column;
    border-block-start: 1px solid oklch(0.84 0.05 60);
  }

  .faq-item {
    border-block-end: 1px solid oklch(0.84 0.05 60);
  }

  .faq-item::details-content {
    block-size: 0;
    overflow: clip;
  }

  .faq-item[open]::details-content {
    block-size: auto;
  }

  .faq-item__summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding-block: 1.35rem;
    font-family: var(--font-garamond);
    font-size: var(--text-h3);
    line-height: 1.3;
    color: var(--color-orange-950);
    cursor: pointer;
    list-style: none;
  }

  .faq-item__summary::-webkit-details-marker {
    display: none;
  }

  .faq-item__summary:focus-visible {
    outline: 2px solid var(--color-orange-700);
    outline-offset: 2px;
  }

  .faq-item__plus {
    flex: none;
    block-size: 1.15cap;
    inline-size: auto;
    color: var(--color-orange-800);
  }

  .faq-item[open] .faq-item__plus {
    rotate: 45deg;
  }

  .faq-item__body {
    padding-block-end: 1.5rem;
    padding-inline-end: 2rem;
  }

  .faq-item__body p {
    margin: 0;
    font-family: var(--font-serif);
    font-size: var(--text-body);
    line-height: 1.55;
    color: var(--color-orange-900);
  }

  @media (hover: hover) and (pointer: fine) {
    .faq-item__summary:hover {
      color: var(--color-orange-700);
    }
  }

  .faq-item__summary:active {
    color: var(--color-orange-800);
  }

  @media (prefers-reduced-motion: no-preference) {
    .faq-item::details-content {
      transition:
        block-size 280ms var(--ease-out),
        content-visibility 280ms allow-discrete;
    }

    .faq-item__plus {
      transition: rotate 220ms var(--ease-out);
    }
  }

  /* Bottom action bar */
  .story-footer {
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
  }

  .story-footer > p {
    margin: 0;
  }

  .story-footer__links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
    font-family: var(--font-mono);
    font-size: var(--text-small);
  }

  .story-footer__links a {
    color: var(--color-orange-950);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  @media (hover: hover) and (pointer: fine) {
    .story-footer__links a:hover {
      color: var(--color-orange-700);
    }
  }

  .story-footer__links a:active {
    color: var(--color-orange-800);
  }

  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }
</style>
