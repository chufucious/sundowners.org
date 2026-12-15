<script>
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { AMOUNT_RAISED, activeGoal } from "#lib/fundraiser.js";
  import rexanSticker from "#lib/assets/rexan-sound/rexan-sticker.png?w=420;639&enhanced";
  import rexanCar from "#lib/assets/rexan-sound/rexan-sticker-car.png?w=112;224&enhanced";

  // Links to /donate. Desktop: a floating die-cut sticker of Rexan that says
  // "Help Rexan Roar!" (the lettering is part of the image). Phones: a
  // slim bar along the bottom edge, as GoFundMe does, since the sticker would
  // cover half the screen. Hidden on /donate itself (it has its own bar), and
  // on the camp-tips guide, where it would sit over long runs of list text.
  const donatePath = resolve("/donate");
  // Prerendered links can be relative, so compare route IDs instead.
  const visible = $derived(
    page.route.id !== "/donate" && page.route.id !== "/jagged-balls-of-rolling-chaos",
  );
  const formatDollars = (n) => `$${n.toLocaleString("en-US")}`;
</script>

{#if visible}
  <a href={donatePath} aria-label="Help Rexan Roar! Donate to the 2027 sound upgrade" class="donate-fab">
    <enhanced:img src={rexanSticker} alt="" sizes="208px" class="donate-fab__sticker" />
  </a>

  <a href={donatePath} class="donate-bar">
    <enhanced:img src={rexanCar} alt="" sizes="56px" class="donate-bar__sticker" />
    <span class="donate-bar__text">
      <strong>Help Rexan Roar!</strong>
      <span class="tabular-nums">{formatDollars(AMOUNT_RAISED)} raised of {formatDollars(activeGoal)}</span>
    </span>
    <span class="donate-bar__button">Donate</span>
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

  /* Phones: the bar, with the car sticker poking up out of its top edge. */
  .donate-bar {
    display: none;
  }

  @media (width < 40rem) {
    .donate-fab {
      display: none;
    }

    .donate-bar {
      position: fixed;
      inset-inline: 0;
      inset-block-end: 0;
      z-index: 30;

      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-block: 0.6rem calc(0.6rem + var(--safe-area-bottom));
      padding-inline: calc(1rem + var(--safe-area-left)) calc(1rem + var(--safe-area-right));
      border-block-start: 1px solid oklch(0.84 0.05 60);
      background-color: var(--color-orange-50);
      color: var(--color-orange-950);
      text-decoration: none;
      box-shadow: 0 -2px 8px oklch(0 0 none / 0.08);
    }

    /* Leave room at the end of every page so the bar never hides the last
       line or a control. Sized for the two-line title on the smallest phones. */
    :global(body:has(.donate-bar)) {
      padding-block-end: calc(6.5rem + var(--safe-area-bottom));
    }
  }

  /* The site lays out <picture> as display: contents, so its <source> tags
     would each take a flex gap here. */
  .donate-bar :global(source) {
    display: none;
  }

  .donate-bar__sticker {
    flex: none;
    inline-size: 3.5rem;
    block-size: auto;
    margin-block: -2.25rem -0.35rem;
    rotate: -5deg;
    filter: drop-shadow(0 1px 1px oklch(0 0 none / 0.14)) drop-shadow(0 2px 2px oklch(0 0 none / 0.14));
  }

  .donate-bar__text {
    display: grid;
    flex: 1;
    min-inline-size: 0;
    gap: 0.1rem;
  }

  .donate-bar__text strong {
    font-family: var(--font-garamond);
    font-size: 1.15rem;
    font-weight: 600;
    line-height: 1.15;
  }

  .donate-bar__text span {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--color-orange-800);
  }

  .donate-bar__button {
    flex: none;
    padding: 0.85rem 1.25rem;
    background-color: var(--color-orange-500);
    font-family: var(--font-mono);
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1;
    text-box: trim-both cap alphabetic;
  }

  .donate-bar:focus-visible {
    outline: 2px solid var(--color-orange-700);
    outline-offset: -4px;
  }

  .donate-bar:active .donate-bar__button {
    background-color: var(--color-orange-600);
  }
</style>
