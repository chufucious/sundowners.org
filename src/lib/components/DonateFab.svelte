<script>
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import patternSunflower from "#lib/assets/wax-fabric/sunflower.webp?w=600&format=avif&quality=50";

  // Placeholder FAB linking to /donate; hidden while already on the donate page.
  const donatePath = resolve("/donate");
  const visible = $derived(page.url.pathname !== donatePath);
</script>

{#if visible}
  <a
    href={donatePath}
    aria-label="Donate to the Rexan 2027 sound upgrade"
    class="donate-fab"
    style:--fab-pattern="url({patternSunflower})"
  >
    <span class="donate-fab__inner">
      <svg
        viewBox="0 0 24 20"
        class="donate-fab__bars"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="1" y="7" width="3.5" height="12" rx="1.75" />
        <rect x="7" y="2" width="3.5" height="17" rx="1.75" />
        <rect x="13" y="5" width="3.5" height="14" rx="1.75" />
        <rect x="19" y="9" width="3.5" height="10" rx="1.75" />
      </svg>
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
    box-shadow:
      0 2px 6px oklch(0.2 0.05 40 / 0.22),
      0 8px 20px oklch(0.2 0.05 40 / 0.18);
  }

  .donate-fab__inner {
    display: inline-flex;
    align-items: center;
    gap: 0.55em;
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

  .donate-fab__bars {
    flex: none;
    block-size: 1.2cap;
    inline-size: auto;
    color: var(--fab-accent);
  }

  .donate-fab:focus-visible {
    outline: 2px solid var(--fab-accent);
    outline-offset: 4px;
  }

  .donate-fab:active {
    scale: 0.96;
  }

  @media (hover: hover) and (pointer: fine) {
    .donate-fab:hover {
      translate: 0 -2px;
      box-shadow:
        0 4px 10px oklch(0.2 0.05 40 / 0.24),
        0 12px 24px oklch(0.2 0.05 40 / 0.2);
    }

    .donate-fab:hover .donate-fab__inner {
      background-color: color-mix(in oklch, var(--fab-bg) 86%, var(--fab-accent));
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .donate-fab {
      transition:
        translate 180ms var(--ease-out),
        scale 140ms var(--ease-out),
        box-shadow 180ms var(--ease-out);
    }
  }
</style>
