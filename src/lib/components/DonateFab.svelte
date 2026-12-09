<script>
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import patternSunflower from "#lib/assets/wax-fabric/sunflower.webp?w=600&format=avif&quality=50";

  // Placeholder FAB linking to /donate. Hidden on /donate itself, and on the
  // camp-tips guide, where it would sit over long runs of list text on phones.
  const donatePath = resolve("/donate");
  const hiddenOn = [donatePath, resolve("/jagged-balls-of-rolling-chaos")];
  const visible = $derived(!hiddenOn.includes(page.url.pathname));
</script>

{#if visible}
  <a
    href={donatePath}
    aria-label="Donate to the Rexan 2027 sound upgrade"
    class="donate-fab fabric-shadow"
    style:--fab-pattern="url({patternSunflower})"
  >
    <span class="donate-fab__inner">
      <span class="donate-fab__label">Donate</span>
    </span>
  </a>
{/if}

<style>
  /* Placeholder floating action button framed in the site's sunflower fabric. */
  .donate-fab {
    --fab-bg: oklch(0.266 0.079 36.26);
    --fab-fg: oklch(0.98 0.016 73.68);
    --fab-accent: oklch(0.75 0.183 55.93);
    --fab-pad: 0.25rem;
    --fab-inner-radius: 999px;
    /* The sunflower fabric's key colour, for fabric-shadow. */
    --tint: #a07517;

    position: fixed;
    inset-block-end: calc(clamp(1rem, 2.5vw, 1.75rem) + var(--safe-area-bottom));
    inset-inline-start: calc(clamp(1rem, 2.5vw, 1.75rem) + var(--safe-area-left));
    z-index: 30;

    display: inline-flex;
    padding: var(--fab-pad);
    border-radius: calc(var(--fab-inner-radius) + var(--fab-pad));
    background-image: var(--fab-pattern);
    background-size: 180px;
    background-repeat: repeat;
    color: var(--fab-fg);
    text-decoration: none;
  }

  .donate-fab__inner {
    display: inline-flex;
    align-items: center;
    min-block-size: 2.75rem;
    padding-block: 0.65rem;
    padding-inline: 1.05rem;
    border-radius: var(--fab-inner-radius);
    background-color: var(--fab-bg);
    font-family: var(--font-mono);
    font-size: clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    transition: background-color 160ms var(--ease-out);
  }

  .donate-fab__label {
    text-box: trim-both cap alphabetic;
  }

  .donate-fab:focus-visible {
    outline: 2px solid var(--fab-accent);
    outline-offset: 4px;
  }

  .donate-fab:active {
    scale: 0.96;
  }

  @media (hover: hover) and (pointer: fine) {
    .donate-fab:hover .donate-fab__inner {
      background-color: color-mix(in oklch, var(--fab-bg) 86%, var(--fab-accent));
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .donate-fab {
      transition: scale 140ms var(--ease-out);
    }
  }
</style>
