<script>
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import rexanDusk from "#lib/assets/rexan-sound/hero-rexan-dusk.jpg?w=200;400&enhanced";

  // Floating link to /donate: a photo sticker of Rexan with a Donate tag.
  // Hidden on /donate itself, and on the camp-tips guide, where it would sit
  // over long runs of list text on phones.
  const donatePath = resolve("/donate");
  const hiddenOn = [donatePath, resolve("/jagged-balls-of-rolling-chaos")];
  const visible = $derived(!hiddenOn.includes(page.url.pathname));
</script>

{#if visible}
  <a href={donatePath} aria-label="Help Rexan Get Louder: donate to the 2027 sound upgrade" class="donate-fab">
    <enhanced:img src={rexanDusk} alt="" sizes="96px" class="donate-fab__sticker" />
    <span class="donate-fab__tag">Help Rexan Get Louder</span>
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
       sticker and its tag together. */
    --shade: oklch(0 0 none / 0.14);
    filter: drop-shadow(0 1px 1px var(--shade)) drop-shadow(0 2px 2px var(--shade)) drop-shadow(0 4px 4px var(--shade));
  }

  /* A square crop around Rexan, with a sticker's thick white border. */
  .donate-fab__sticker {
    inline-size: 6rem;
    aspect-ratio: 1;
    object-fit: cover;
    object-position: 52% 56%;
    border: 4px solid white;
    border-radius: 1rem;
  }

  /* The tag overlaps the sticker's bottom edge, like a label stuck on top. */
  .donate-fab__tag {
    margin-block-start: -0.9rem;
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
    /* Two short lines, about as wide as the photo. */
    max-inline-size: 7.5rem;
    text-align: center;
    text-wrap: balance;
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
