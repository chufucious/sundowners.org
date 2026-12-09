<script>
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { progressPct } from "#lib/fundraiser.js";
  import rexanSticker from "#lib/assets/rexan-sound/rexan-sticker.png?w=420;646&enhanced";

  // Floating link to /donate: a die-cut sticker of Rexan with a Donate tag.
  // Hidden on /donate itself, and on the camp-tips guide, where it would sit
  // over long runs of list text on phones.
  const donatePath = resolve("/donate");
  const hiddenOn = [donatePath, resolve("/jagged-balls-of-rolling-chaos")];
  const visible = $derived(!hiddenOn.includes(page.url.pathname));
</script>

{#if visible}
  <a href={donatePath} aria-label="Help Rexan Get Louder: donate to the 2027 sound upgrade" class="donate-fab">
    <enhanced:img src={rexanSticker} alt="" sizes="208px" class="donate-fab__sticker" />
    <span class="donate-fab__tag">
      Help Rexan Get Louder
      <span class="donate-fab__bar" aria-hidden="true"><span style:inline-size="{progressPct}%"></span></span>
    </span>
  </a>
{/if}

<style>
  .donate-fab {
    position: fixed;
    inset-block-end: calc(clamp(1rem, 2.5vw, 1.75rem) + var(--safe-area-bottom));
    inset-inline-end: calc(clamp(1rem, 2.5vw, 1.75rem) + var(--safe-area-right));
    z-index: 30;

    display: grid;
    justify-items: center;
    rotate: 4deg;
    text-decoration: none;
    /* fabric-shadow's three soft layers, as drop-shadows so they follow the
       sticker's die-cut edge and its tag. */
    --shade: oklch(0 0 none / 0.14);
    filter: drop-shadow(0 1px 1px var(--shade)) drop-shadow(0 2px 2px var(--shade)) drop-shadow(0 4px 4px var(--shade));
  }

  /* Rexan cut out with a white die-cut edge (baked into the image). */
  .donate-fab__sticker {
    inline-size: 13rem;
    block-size: auto;
  }

  /* The tag overlaps the sticker's wheels, like a label stuck on top. */
  .donate-fab__tag {
    margin-block-start: -2.5rem;
    padding: 0.4rem 0.75rem;
    border: 2px solid white;
    border-radius: 0.85rem;
    background-color: var(--color-orange-500);
    color: var(--color-orange-950);
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    line-height: 1.2;
    /* Two short lines, about as wide as the sticker. */
    max-inline-size: 7.5rem;
    text-align: center;
    text-wrap: balance;
  }

  /* A mini goal bar, like the one on /donate: a nub at $0, filling to 100%. */
  .donate-fab__bar {
    display: block;
    margin-block-start: 0.35rem;
    block-size: 0.3rem;
    border-radius: 999px;
    background-color: var(--color-orange-200);
    overflow: clip;
  }

  .donate-fab__bar > span {
    display: block;
    block-size: 100%;
    min-inline-size: 0.3rem;
    border-radius: inherit;
    background-color: var(--color-orange-950);
  }

  .donate-fab:focus-visible {
    outline: 2px solid var(--color-orange-500);
    outline-offset: 4px;
  }

  .donate-fab:active {
    scale: 0.94;
  }

  @media (hover: hover) and (pointer: fine) {
    .donate-fab:hover {
      rotate: 0deg;
    }

    .donate-fab:hover .donate-fab__tag {
      background-color: var(--color-orange-400);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .donate-fab {
      transition:
        scale 140ms var(--ease-out),
        rotate 200ms var(--ease-out);
    }
  }
</style>
