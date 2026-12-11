// @ts-ignore - imagetools types not available in server context
import img from "#lib/assets/rexan-sound/hero-rexan-dusk.jpg?w=1200&h=630&fit=cover&format=jpg&as=src";

export const load = () => {
  const imageUrl = Array.isArray(img) ? img[0] : img;
  return {
    title: "Help Rexan Roar! — 2027 Sound System Upgrade | Sundowners",
    description:
      "2027 marks ten years of Sundowners and Rexan on the playa. Help fund our 10th-anniversary QSC line array sound system upgrade.",
    ogType: "website",
    ogImage: new URL(imageUrl, "https://sundowners.org").href,
    ogImageAlt:
      "Rexan at dusk on the playa, headlight eyes glowing blue, speakers and lanterns on the top deck",
    smallHeader: true,
  };
};
