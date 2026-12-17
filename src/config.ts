// Everything a real deployment needs that only Ahmed can decide.
// Anything left null renders on the page as a marked slot instead of an invented fact.

export const SITE = {
  name: 'Pixel.',
  tagline: 'صفحة واحدة، في ٢٤ ساعة.',
  description:
    'بيكسل بتعمل صفحة واحدة لشغلك: عربي من اليمين، سريعة على الموبايل، وتسليم في ٢٤ ساعة.',

  // TODO: the offer has to name a price before this page goes public. Left empty on purpose.
  priceEGP: null as number | null,

  // TODO: the number customers send «صفحة» to. Left empty on purpose.
  whatsappE164: null as string | null,

  // From the offer he set: hosting and edits, monthly.
  careFromEGP: 400,
  careToEGP: 600,
};

export const waLink = (number: string, text: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
