<script>
  import LoopVideo from "#lib/components/LoopVideo.svelte";

  let { src, poster, label, caption, width, height, grow = false, ratio, class: extraClass = "" } = $props();

  const flexRatio = $derived(ratio ?? (grow && width && height ? width / height : undefined));
</script>

<figure class="md:min-w-0 {extraClass}" style:flex={flexRatio ? `${flexRatio} 1 0` : undefined}>
  <LoopVideo {src} {poster} {label} {width} {height} videoClass="w-full h-auto" />
  <figcaption class="mt-3 font-mono text-xs leading-relaxed text-orange-800">{caption}</figcaption>
</figure>
