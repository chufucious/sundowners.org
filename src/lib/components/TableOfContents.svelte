<script>
  import activeFabric from "#lib/assets/wax-fabric/leaves.jpeg?w=200&format=webp";

  // "On this page" links with the section being read marked on the rule.
  // `sections` are { id, title } for headings rendered with those ids.
  let { sections } = $props();
  const labelId = $props.id();

  let nav;
  let current = $state(); // set on mount from the scroll position

  // The current section is the last heading scrolled past the top third, or the
  // last section once the page has reached the bottom (for tall screens).
  function updateCurrent() {
    if (!nav.offsetParent || !sections.length) return; // hidden (phones): nothing to update
    const atBottom =
      document.documentElement.scrollHeight > innerHeight &&
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    if (atBottom) {
      current = sections.at(-1).id;
      return;
    }
    const line = innerHeight / 3;
    let passed = sections[0].id;
    for (const { id } of sections) {
      const heading = document.getElementById(id);
      if (heading && heading.getBoundingClientRect().top <= line) passed = id;
    }
    current = passed;
  }

  $effect(updateCurrent);
</script>

<svelte:window onscroll={updateCurrent} onresize={updateCurrent} />

<nav bind:this={nav} aria-labelledby={labelId}>
  <p id={labelId} class="eyebrow mb-4">On this page</p>
  <ul class="border-l border-orange-950/15 space-y-1">
    {#each sections as { id, title } (id)}
      <li>
        <a
          href="#{id}"
          aria-current={current === id ? "location" : undefined}
          class={[
            "relative -ml-px block py-1.5 pl-5 font-sans text-sm leading-snug transition-colors active:opacity-75 focus-visible:outline-offset-2",
            current === id
              ? "text-cyan-800" // matches the blue leaves fabric
              : "text-orange-800 hover:text-orange-950",
          ]}
        >
          {#if current === id}
            <span
              aria-hidden="true"
              class="absolute inset-y-0 left-0 w-2 bg-repeat bg-center bg-size-[64px]"
              style:background-image="url({activeFabric})"
            ></span>
          {/if}
          {title}
        </a>
      </li>
    {/each}
  </ul>
</nav>
