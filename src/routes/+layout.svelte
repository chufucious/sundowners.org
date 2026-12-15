<script>
  import "../app.css";
  import { page } from "$app/state";
  import SiteHeader from "#lib/components/SiteHeader.svelte";
  import DonateFab from "#lib/components/DonateFab.svelte";
  import logoLion from "#lib/assets/logo/lion.svg";
  import { averageColor, bannerEdges, edgeGradient } from "#lib/header-colors.js";
  import { SITE_URL, SOCIAL_ORIGIN, socialUrl } from "#lib/site.js";

  let { children } = $props();

  const headerEdge = $derived(page.data.headerImage?.edge ?? {
    mobile: bannerEdges.mobile,
    desktop: page.data.smallHeader ? bannerEdges.smallDesktop : bannerEdges.desktop,
  });
  // Phone and desktop crop the photo differently, so each gets its own tint.
  const headerTint = $derived({
    mobile: averageColor(headerEdge.mobile),
    desktop: averageColor(headerEdge.desktop),
  });
  const headerStyle = $derived(`
    html { --header-tint: ${headerTint.mobile}; --header-edge: ${edgeGradient(headerEdge.mobile)}; }
    @media (min-width: 48rem) { html { --header-tint: ${headerTint.desktop}; --header-edge: ${edgeGradient(headerEdge.desktop)}; } }
  `);

  const DEFAULT_TITLE = "Sundowners | Burning Man Camp & Rexan Art Car";
  const DEFAULT_DESCRIPTION =
    "Sundowners is a Burning Man camp centered on creating liminal spaces to celebrate the multicultural art, music, dance, and hospitality that African traditions and speakeasies bring to the world.";
  const DEFAULT_IMAGE = socialUrl("/og-image.jpg");
  const DEFAULT_IMAGE_ALT = "Sundowners walking in Black Rock City";

  // Pages override any of these via their load(); the layout owns the single
  // canonical set of tags so a page's values can't end up as ignored duplicates.
  const meta = $derived.by(() => {
    const image = page.data.ogImage ?? DEFAULT_IMAGE;
    return {
      title: page.error
        ? `${page.status === 404 ? "Page not found" : "Something went wrong"} | Sundowners`
        : (page.data.title ?? DEFAULT_TITLE),
      description: page.data.description ?? DEFAULT_DESCRIPTION,
      image,
      imageType: page.data.ogImageType ?? (image.endsWith(".png") ? "image/png" : "image/jpeg"),
      imageAlt: page.data.ogImageAlt ?? DEFAULT_IMAGE_ALT,
      type: page.data.ogType ?? "website",
      // Prerendered paths have no query or trailing slash. Canonical always
      // stays on SITE_URL; og:url follows SOCIAL_ORIGIN on deploy previews so
      // social debuggers scrape the preview rather than production.
      canonical: SITE_URL + page.url.pathname,
      url: SOCIAL_ORIGIN + page.url.pathname,
    };
  });
</script>

<svelte:head>
  <!-- Browsers use the first theme-color whose media matches. Safari 26
       ignores theme-color and tints from the page background instead. -->
  <meta name="theme-color" media="(min-width: 48rem)" content={headerTint.desktop} />
  <meta name="theme-color" content={headerTint.mobile} />
  <!-- Render the tint on direct loads and update it with client navigation. -->
  <svelte:element this={"style"}>{headerStyle}</svelte:element>
  <title>{meta.title}</title>
  <meta name="description" content={meta.description} />
  {#if !page.error}
    <link rel="canonical" href={meta.canonical} />
  {/if}
  <!-- Open Graph -->
  <meta property="og:title" content={meta.title} />
  <meta property="og:description" content={meta.description} />
  <meta property="og:type" content={meta.type} />
  <meta property="og:url" content={meta.url} />
  <meta property="og:image" content={meta.image} />
  <meta property="og:image:type" content={meta.imageType} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={meta.imageAlt} />
  <meta property="og:site_name" content="Sundowners" />
  <meta property="og:locale" content="en_US" />
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={meta.title} />
  <meta name="twitter:description" content={meta.description} />
  <meta name="twitter:image" content={meta.image} />
  <meta name="twitter:image:alt" content={meta.imageAlt} />
</svelte:head>

<a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:top-[calc(1rem+var(--safe-area-top))] focus:left-[calc(1rem+var(--safe-area-left))] focus:z-50 focus:bg-orange-500 focus:text-orange-950 focus:px-4 focus:py-2">
  Skip to main content
</a>

<div class="page-shell grid grid-cols-12 gap-4 font-mono text-pretty pb-32 bg-orange-100">
  <SiteHeader hero={page.data.headerImage} smallHeader={page.data.smallHeader} />
  <main id="main-content" class="col-span-12 grid grid-cols-12 gap-4">
    {@render children()}
  </main>
  <footer class="col-span-12">
    <img
      src={logoLion}
      width="79"
      height="71"
      class="mx-auto mb-8 md:mb-12 mt-section w-24"
      alt="sundowners lion logo"
      loading="lazy"
    />
    <p
      class="px-8 md:px-0 max-w-prose mx-auto text-xl md:text-2xl font-garamond text-orange-950 mb-4 text-center"
    >
      Collaborate with us if you would like to participate as a musician, DJ,
      dancer, artist, or in any creative capacity.
    </p>
    <div
      class="max-w-prose mx-auto px-8 md:px-0 text-sm text-center leading-relaxed text-orange-900 space-y-[1lh]"
    >
      <p>
        At Black Rock City and year-round, our goal is to spread the Sundowners'
        vision through our flavor of African diaspora events, creative projects,
        and community involvement.
      </p>
      <p>We would love to hear from you.</p>
      <p class="flex flex-wrap items-center justify-center gap-4">
        <a
          href="mailto:sundownersbrc@gmail.com"
          class="inline-flex h-11 items-center justify-center gap-2 border border-transparent bg-orange-500 hover:bg-orange-400 active:bg-orange-600 text-orange-950 px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700"
          aria-label="Email Sundowners camp"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 6 9 7 9-7" />
          </svg>
          Email
        </a>
        <a
          href="https://www.instagram.com/sundownerssafari/"
          class="inline-flex h-11 items-center justify-center gap-2 border border-transparent bg-orange-500 hover:bg-orange-400 active:bg-orange-600 text-orange-950 px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700"
          aria-label="Follow Sundowners on Instagram"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
          Instagram
        </a>
        <a
          href="https://www.facebook.com/sundownersbrc"
          class="inline-flex h-11 items-center justify-center gap-2 border border-transparent bg-orange-500 hover:bg-orange-400 active:bg-orange-600 text-orange-950 px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-700"
          aria-label="Follow Sundowners on Facebook"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M14 21v-8h3l.5-4H14V7c0-1 .5-2 2-2h2V1.5a23 23 0 0 0-3-.2C12 1.3 10 3.2 10 6.6V9H7v4h3v8" />
          </svg>
          Facebook
        </a>
      </p>
    </div>
  </footer>
</div>

<DonateFab />
