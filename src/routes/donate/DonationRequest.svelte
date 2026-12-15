<script>
  import { onMount } from "svelte";

  const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const camp = "sundownersbrc@gmail.com";
  let selection = $state();
  let customAmount = $state();
  const amount = $derived(selection === "custom" ? customAmount : selection);
  let name = $state("");
  let email = $state("");
  let anonymous = $state(false);
  let message = $state("");
  let { status = $bindable("idle") } = $props();
  let token = $state("");
  let challenge = $state();
  let widget;
  let draft = $derived("mailto:" + camp + "?subject=Rexan%202027%20wire%20instructions&body=" +
    encodeURIComponent(`Hi Sundowners!\n\nI’d like to donate $${amount} USD to Rexan’s sound upgrade. Please send wire instructions to ${email}.\n\nThanks,\n${name}${anonymous ? "\n\nPlease keep my donation anonymous on the website." : ""}${message.trim() ? "\n\nMessage for the crew: " + message.trim() : ""}`));

  onMount(() => {
    if (!sitekey) return;
    function failed() {
      token = "";
      if (status !== "sending" && status !== "sent") status = "verification-error";
    }
    function render() {
      if (!window.turnstile?.render) return failed();
      widget = window.turnstile.render(challenge, {
        sitekey, action: "donate", size: "flexible",
        callback: (value) => {
          token = value;
          if (status === "verification-error") status = "idle";
        },
        "expired-callback": () => token = "",
        "error-callback": failed,
      });
    }
    const script = document.createElement("script");
    if (window.turnstile) render();
    else {
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = render;
      script.onerror = failed;
      document.head.append(script);
    }
    return () => {
      script.onload = script.onerror = null;
      script.remove();
      if (widget != null) window.turnstile.remove(widget);
    };
  });

  async function submit(event) {
    event.preventDefault();
    if (!amount || !name.trim() || status === "sending") return;
    if (!sitekey) {
      status = "draft";
      window.location.href = draft;
      return;
    }
    if (!token) return;
    status = "sending";
    try {
      const response = await fetch("/api/donation-request", {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email, amount: Math.round(amount * 100), anonymous, message: message.trim(), token }),
      });
      if (!response.ok || !(await response.json()).ok) throw new Error();
      status = "sent";
    } catch {
      status = "error";
      token = "";
      if (challenge?.isConnected) window.turnstile.reset(widget);
    }
  }
</script>

<h2 id="wire-heading">{status === "sent" ? "Request sent" : "I’d like to donate"}</h2>
{#if status === "sent"}
  <p role="status">Thank you, {name}! The camp will email wire instructions to {email}. No payment has been taken.</p>
{:else}
  <form onsubmit={submit}>
    <fieldset disabled={status === "sending"}>
      <legend>Choose your donation amount (USD)</legend>
      <div class="tiers">
        {#each [50, 150, 300, 1000] as tier (tier)}
          <button type="button" aria-pressed={selection === tier} onclick={() => selection = tier}>${tier.toLocaleString("en-US")}</button>
        {/each}
        <button class="custom" type="button" aria-pressed={selection === "custom"} onclick={() => selection = "custom"}>Custom amount</button>
      </div>
      {#if selection === "custom"}
        <label class="amount">
          <span aria-hidden="true">$</span>
          <input aria-label="Donation amount in dollars" type="number" inputmode="decimal" min="1" max="999999.99" step="0.01" required placeholder="Enter amount" bind:value={customAmount} {@attach (input) => input.focus()} />
        </label>
      {/if}
      <label>Your name<input required autocomplete="name" maxlength="100" pattern=".*\S.*" bind:value={name} /></label>
      <label>Email<input required type="email" autocomplete="email" maxlength="254" pattern=".+@.+[.].+" bind:value={email} /></label>
      <label class="anonymous">
        <input type="checkbox" bind:checked={anonymous} />
        Keep my donation anonymous on the website
      </label>
      <details>
        <summary>Add a message for the crew (optional)</summary>
        <textarea aria-label="Message for the crew" maxlength="300" rows="2" bind:value={message}></textarea>
      </details>
    </fieldset>
    {#if sitekey}<div bind:this={challenge}></div>{/if}
    <button type="submit" disabled={!selection || status === "sending" || (!!sitekey && !token)}>
      {status === "sending" ? "Sending…" : sitekey ? "Request wire instructions" : "Open email draft"}
    </button>
    <p class="note">
      {#if !sitekey}Send the draft in your email app to finish your request.{/if}
      We’ll email you wire instructions. No payment is collected here.
    </p>
    {#if status === "verification-error" || status === "error"}
      <p role="alert">
        {status === "verification-error" ? "Verification failed." : "We couldn’t confirm your request."}
        <a href={amount && name.trim() && email ? draft : "mailto:" + camp}>Email {camp}</a>
        to request wire instructions.
      </p>
    {:else if status === "draft"}
      <p class="note" role="status"><strong>Didn’t see an email draft?</strong><br />
        Email us directly at <a href="mailto:{camp}">{camp}</a> with your name and intended donation amount. We’ll reply with wire instructions.
      </p>
    {/if}
  </form>
  <p class="note">Donations go straight to the Sundowners LLC camp account we manage through <a href="https://mercury.com/" target="_blank" rel="noopener noreferrer">Mercury</a>.</p>
{/if}

<style>
  h2 { font: 600 var(--text-h2)/1.25 var(--font-garamond); }
  p, form { margin-block-start: 0.85rem; overflow-wrap: anywhere; }
  a { text-decoration: underline; }
  form, fieldset, label { display: grid; gap: 0.75rem; min-inline-size: 0; }
  label, legend, button { font: 600 var(--text-small)/1.4 var(--font-mono); }
  legend { margin-block-end: 0.5rem; }
  label { gap: 0.25rem; }
  .tiers { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.35rem; }
  input:not([type="checkbox"]), textarea, button {
    min-inline-size: 0;
    min-block-size: 2.85rem;
    border: 1px solid oklch(0.72 0.09 55);
    border-radius: 0.35rem;
  }
  input:not([type="checkbox"]), textarea { inline-size: 100%; padding-inline: 0.75rem; font: 400 1rem var(--font-mono); background: white; }
  .anonymous { display: flex; align-items: center; gap: 0.65rem; cursor: pointer; }
  .anonymous input { flex: none; inline-size: 1.15rem; block-size: 1.15rem; accent-color: var(--color-orange-950); }
  summary { cursor: pointer; text-decoration: underline; font-size: var(--text-small); }
  textarea { padding-block: 0.5rem; margin-block-start: 0.5rem; resize: vertical; }
  .custom { grid-column: 1 / -1; }
  .amount { position: relative; }
  .amount span { position: absolute; inset-inline-start: 0.8rem; align-self: center; }
  .amount input[type="number"] { padding-inline-start: 2rem; }
  button { cursor: pointer; }
  button[aria-pressed="true"] { color: white; background: var(--color-orange-950); }
  button[type="submit"] { background: var(--color-orange-500); border-color: transparent; }
  button:disabled { opacity: 0.6; cursor: wait; }
  button:active { scale: 0.98; }
  :is(input,button,textarea,summary):focus-visible { outline: 2px solid var(--color-orange-700); outline-offset: 2px; }
  @media (hover: hover) and (pointer: fine) {
    button:enabled:hover { border-color: var(--color-orange-950); }
  }
  .note { font-size: var(--text-fine); }
  form p { margin: 0; }
</style>
