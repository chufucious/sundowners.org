<script>
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import rexanSticker from "#lib/assets/rexan-sound/rexan-sticker.png?w=420;639&enhanced";

  // Floating link to /donate: a die-cut sticker of Rexan that says
  // "Help Rexan Get Louder" (the lettering is part of the image).
  // Hidden on /donate itself, and on the camp-tips guide, where it would sit
  // over long runs of list text on phones.
  const donatePath = resolve("/donate");
  const hiddenOn = [donatePath, resolve("/jagged-balls-of-rolling-chaos")];
  const visible = $derived(!hiddenOn.includes(page.url.pathname));
</script>

{#if visible}
  <a href={donatePath} aria-label="Help Rexan Get Louder: donate to the 2027 sound upgrade" class="donate-fab">
    <enhanced:img src={rexanSticker} alt="" sizes="208px" class="donate-fab__sticker" />
  </a>
{/if}

<style>
  .donate-fab {
    position: fixed;
    inset-block-end: calc(clamp(1rem, 2.5vw, 1.75rem) + var(--safe-area-bottom));
    inset-inline-end: calc(clamp(1rem, 2.5vw, 1.75rem) + var(--safe-area-right));
    z-index: 30;

    display: block;
    rotate: 4deg;
    text-decoration: none;
    /* fabric-shadow's three soft layers, as drop-shadows so they follow the
       sticker's die-cut edge. */
    --shade: oklch(0 0 none / 0.14);
    filter: drop-shadow(0 1px 1px var(--shade)) drop-shadow(0 2px 2px var(--shade)) drop-shadow(0 4px 4px var(--shade));
  }

  /* Rexan and the lettering, with a white die-cut edge (baked into the image). */
  .donate-fab__sticker {
    inline-size: 13rem;
    block-size: auto;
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
  }

  @media (prefers-reduced-motion: no-preference) {
    .donate-fab {
      transition:
        scale 140ms var(--ease-out),
        rotate 200ms var(--ease-out);
    }
  }
</style>
