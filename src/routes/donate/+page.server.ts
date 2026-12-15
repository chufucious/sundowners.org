import img from "#lib/assets/rexan-sound/donate-og.jpg";
import { socialUrl } from "#lib/site.js";

export const load = () => {
  return {
    title: "Help Rexan Roar! — 2027 Sound System Upgrade | Sundowners",
    description:
      "2027 marks ten years of Sundowners and Rexan on the playa. Help fund our 10th-anniversary QSC line array sound system upgrade.",
    ogType: "website",
    ogImage: socialUrl(img),
    ogImageAlt:
      "Die-cut sticker of the Rexan art car with pink 'Help Rexan Roar!' lettering beside Sundowners' 2027 10th-anniversary sound system fundraiser card",
    smallHeader: true,
  };
};
