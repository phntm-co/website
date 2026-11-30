export type Scale = "moments" | "platforms" | "venues";

export type DidRow = {
  heading: string;
  body: string;
};

/* ---------- Rich case-study model ---------- */
// Inline run inside a paragraph. "hl" wraps a highlight span; plain string is regular text.
export type ProseRun = string | { type: "hl"; text: string };

export type ProseParagraph = {
  // "big" renders at the case-study lead size; default is body.
  size?: "big" | "body";
  // Mixed inline runs so a paragraph can include <span class="hl"> highlights.
  runs: ProseRun[];
};

export type CaseStudyBlock = {
  label: string; // e.g. "01, The canvas"
  prose: ProseParagraph[];
};

export type CaseStudyMedia = {
  src: string;
  alt: string;
  caption?: { index: string; text: string }; // for full-bleed
  variant?: "default" | "tall"; // tall = .cs-bleed--tall
  /** Optional CSS object-position (e.g. "center 30%") for the cropped image. */
  position?: string;
};

export type CaseStudySplit = {
  tall: { src: string; alt: string; corner?: string };
  wide: { src: string; alt: string; corner?: string };
};

// Two side-by-side images. Variants control aspect ratio.
// Optional label renders a small `cs-vlabel` eyebrow above the duo.
export type CaseStudyDuo = {
  variant: "h" | "v" | "sq";
  label?: { left: string; right: string };
  left: { src: string; alt: string };
  right: { src: string; alt: string };
};

// Three equal-width images in a row.
export type CaseStudyTrio = {
  items: { src: string; alt: string }[]; // expects 3 entries
};

// A portrait Vimeo reel beside a photo, with an optional small label.
export type CaseStudyVrow = {
  label?: { left: string; right: string };
  film: { videoId: string; hash?: string; title?: string };
  photo: { src: string; alt: string };
};

// A "feature" pair: a tall image (default left, 4:5) + a fill image (right,
// fills the tall column's height). `flip: true` reverses the column order.
export type CaseStudyFeature = {
  flip?: boolean;
  tall: { src: string; alt: string };
  fill: { src: string; alt: string };
};

// A centered poster image, used for Platform case studies (lineup posters, etc.)
// `label` renders an optional `seclabel` above the poster.
export type CaseStudyPoster = {
  label?: { left: string; right: string };
  src: string;
  alt: string;
  href?: string;
};

// A dark CTA band with a heading and one or two CTA buttons.
// Used for Platform case studies to drive to external sites.
export type CaseStudyCtaBand = {
  heading: string;
  /** Optional subtitle paragraph beneath the heading. */
  sub?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
};

// A closing statement on a dark band: small eyebrow, headline, optional sub.
// Uses the about-page `.why` band styling (no burst SVG).
export type CaseStudyStatement = {
  label?: { left: string; right: string };
  heading: string;
  sub?: string;
};

// CTA / link target.
export type CaseStudyLink = { label: string; href: string };

// "When / Where" style label row in the hero (Platforms).
export type CaseStudyWhenItem = { label: string; value: string };

export type CaseStudyFilm = {
  videoId: string;
  hash?: string;
  title?: string;
  /** Optional `cs-vlabel` eyebrow rendered above the film. */
  label?: { left: string; right: string };
};

export type CaseStudyStat = {
  num: string; // e.g. "720K"
  unit?: string; // e.g. "." (red)
  caption: string;
};

// Ordered sections that compose the full case study. Each entry is one of:
// - { kind: "block", ... }       a labeled prose block
// - { kind: "film", ... }        embedded Vimeo film
// - { kind: "bleed", ... }       full-bleed image with optional caption
// - { kind: "split", ... }       tall + wide image pair
// - { kind: "stat", ... }        large numeric statistic
export type CaseStudySection =
  | ({ kind: "block" } & CaseStudyBlock)
  | ({ kind: "film" } & CaseStudyFilm)
  | ({ kind: "bleed" } & CaseStudyMedia)
  | ({ kind: "split" } & CaseStudySplit)
  | ({ kind: "duo" } & CaseStudyDuo)
  | ({ kind: "trio" } & CaseStudyTrio)
  | ({ kind: "vrow" } & CaseStudyVrow)
  | ({ kind: "feature" } & CaseStudyFeature)
  | ({ kind: "poster" } & CaseStudyPoster)
  | ({ kind: "ctaBand" } & CaseStudyCtaBand)
  | ({ kind: "statement" } & CaseStudyStatement)
  | ({ kind: "stat" } & CaseStudyStat);

export type CaseStudyMetaItem = { key: string; value: string };

export type CaseStudy = {
  lede: string;
  /** Optional case-study-specific title (overrides project.name in the H1). */
  title?: string;
  /** Optional override for the right-side eyebrow text (defaults to venue ?? scope). */
  eyebrowRight?: string;
  /** Optional custom meta row. Defaults to Client / Scale / Venue? / Year. */
  meta?: CaseStudyMetaItem[];
  /** Optional CSS aspect-ratio override on the hero media (e.g. "1077/876"). */
  heroAspectRatio?: string;
  /** Optional case-study hero image (defaults to project.heroImage). */
  heroImage?: string;
  /** Optional case-study hero alt text (defaults to project.heroImageAlt). */
  heroImageAlt?: string;
  /** Optional CSS object-position on the hero image (e.g. "center 42%"). */
  heroImagePosition?: string;
  /** Platform-style hero: hero image is shown at natural ratio, no crop. */
  heroFullBleed?: boolean;
  /** Optional "When / Where" label row in the hero (Platforms). */
  when?: CaseStudyWhenItem[];
  /** Optional CTA buttons in the hero (Platforms). */
  cta?: { primary?: CaseStudyLink; secondary?: CaseStudyLink };
  sections: CaseStudySection[];
};

export type Project = {
  slug: string;
  name: string;
  shortName?: string;
  client: string;
  scale: Scale;
  venue?: string;
  year: string;
  yearLabel: string; // e.g. "’24"
  scope: string;
  heroImage?: string;
  heroImageAlt?: string;
  heroImagePosition?: string; // CSS object-position
  outcome?: string;
  did?: DidRow[];
  /** When present, /{scale}/[slug] renders the rich case-study layout */
  caseStudy?: CaseStudy;
};

const DEFAULT_DID: DidRow[] = [
  {
    heading: "Vision & Strategy",
    body: "Found the idea and the strategy that made it worth doing.",
  },
  {
    heading: "Experience Design",
    body: "Translated ambition into a buildable show, content design, spatial and technical architecture.",
  },
  {
    heading: "Technology & Production",
    body: "Production discipline that has delivered since 2018, including real-time and large-format systems.",
  },
  {
    heading: "Live Delivery & Operation",
    body: "Technical direction, system commissioning, and on-site command, run flawlessly, no second take.",
  },
];

// Raw project definitions. Display order is applied below via MOMENTS_ORDER —
// add new entries here in any spot; reorder by editing MOMENTS_ORDER.
const _projectsRaw: Project[] = [
  // ===== MOMENTS =====
  {
    slug: "usmnt-wc26-roster-reveal",
    name: "USMNT WC26 Roster Reveal",
    client: "US Soccer",
    scale: "moments",
    venue: "Pier 17 · New York",
    year: "2026",
    yearLabel: "’26",
    scope: "U.S. Soccer · Broadcast",
    heroImage: "/photos/usmnt-roster-reveal.jpg",
    heroImageAlt: "USMNT WC26 Roster Reveal on the Pier 17 rooftop, New York",
    heroImagePosition: "center 78%",
    outcome:
      "Event production and staging for U.S. Soccer's roster reveal on the Pier 17 rooftop.",
    caseStudy: {
      title: "USMNT World Cup 2026 Roster Reveal",
      lede: "Production and staging for the U.S. men's World Cup roster reveal, broadcast live from New York's Pier 17.",
      eyebrowRight: "Pier 17 · New York",
      meta: [
        {
          key: "Client",
          value: "U.S. Soccer",
        },
        {
          key: "Location",
          value: "Pier 17 rooftop, Manhattan, New York",
        },
        {
          key: "Date",
          value: "May 26, 2026",
        },
        {
          key: "Broadcaster",
          value: "FOX",
        },
        {
          key: "Services",
          value: "Event production · Technical drawings · Staging and scenic · Print production · Site operations · Stage management",
        },
      ],
      // hero image was shot at 1077:876, preserve the framing
      heroAspectRatio: "1077 / 876",
      heroImage: "/photos/usmnt-roster-reveal-2026/hero.jpg",
      heroImageAlt:
        "USMNT Roster Reveal 2026 stage on the Brooklyn waterfront, fans with phones raised",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "U.S. Soccer revealed its 2026 men's World Cup roster on the roof of Pier 17, with fans in front of the stage and the Brooklyn Bridge behind it. We handled event production and site operations for the afternoon, which included a fan program and a live broadcast on FOX.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "1200508901",
          hash: "1503432950",
          title: "USMNT Roster Reveal · film",
        },
        {
          kind: "trio",
          items: [
            {
              src: "/photos/usmnt-roster-reveal-2026/trio-pulisic.jpg",
              alt: "Christian Pulisic reveals his number 10 jersey",
            },
            {
              src: "/photos/usmnt-roster-reveal-2026/trio-reyna.jpg",
              alt: "Gio Reyna reveals his number 7 jersey",
            },
            {
              src: "/photos/usmnt-roster-reveal-2026/trio-dest.jpg",
              alt: "Sergiño Dest reveals his number 2 jersey with the Brooklyn Bridge behind",
            },
          ],
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Working from U.S. Soccer and its agency's creative direction, we developed the technical drawings and built the staging and scenic elements. Players walked out through fabric tunnels onto a white riser. Our work also included camera platforms, host positions, printed graphics, and signs across the roof and entrance areas.",
              ],
            },
            {
              runs: [
                "Before the reveal, fans could make custom T-shirts and try a ball-control game. We coordinated the build, power, crews, and site setup, then managed the stage in communication with FOX and U.S. Soccer throughout the one-hour broadcast.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "1200511941",
          hash: "eca03f9ee5",
          title: "USMNT Roster Reveal · recap",
        },
        {
          kind: "duo",
          variant: "v",
          left: {
            src: "/photos/usmnt-roster-reveal-2026/duo-fans.jpg",
            alt: "Two fans in stars-and-stripes kits and scarves at the reveal",
          },
          right: {
            src: "/photos/usmnt-roster-reveal-2026/duo-scarf.jpg",
            alt: "A Roster Reveal 2026 scarf held up against the city skyline",
          },
        },
      ],
    },
  },
  {
    slug: "fanatics-socials",
    name: "Fanatics Socials",
    client: "Fanatics Live",
    scale: "moments",
    year: "2024",
    yearLabel: "’24",
    scope: "Social · Content",
    heroImage: "/photos/fanatics-live/hero.jpg",
    heroImageAlt: "Fanatics Live, live shopping built for sports fans",
    outcome:
      "Social strategy and daily content for Fanatics Live, built from the sports-card community's livestreams and stories.",
    caseStudy: {
      title: "Fanatics Live Social Campaigns",
      lede: "Daily clips, graphics, and campaigns brought moments from Fanatics Live's sports-card streams to its social channels.",
      eyebrowRight: "Social · Fanatics Live",
      meta: [
        {
          key: "Client",
          value: "Fanatics Live",
        },
        {
          key: "Channels",
          value: "Instagram · X · TikTok",
        },
        {
          key: "Dates",
          value: "August 2023–April 2024",
        },
        {
          key: "Services",
          value: "Social strategy · Content editing · Graphic design · Publishing · Community management · Performance reporting",
        },
      ],
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Fanatics Live is a live-shopping app for sports cards and collectibles. From August 2023 to April 2024, PHNTM worked with its marketing team on social strategy, daily content, posting, and community management across Instagram, X, and TikTok.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/fanatics-live/duo-nba.jpg",
            alt: "Vintage NBA trading cards",
          },
          right: {
            src: "/photos/fanatics-live/duo-nfl.jpg",
            alt: "Vintage NFL and multi-sport trading cards",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Much of the content began on the app. We edited live card-opening streams into short clips, adding captions and graphics for social. Alongside those highlights, we developed product-drop campaigns, profiles of card sellers, and an illustrated guide explaining how the app works. A shared content calendar and weekly reporting kept the work connected to Fanatics Live's priorities.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "1200491973",
          hash: "4e2a836566",
          title: "Fanatics Live · social campaign film",
        },
        {
          kind: "bleed",
          src: "/photos/fanatics-live/bleed-phones.jpg",
          alt: "The Fanatics Live app, live shows, bidding, and breaks across four screens",
          caption: {
            index: "04",
            text: "The product: live shows, bidding, and breaks, in one feed.",
          },
        },
        {
          kind: "duo",
          variant: "v",
          left: {
            src: "/photos/fanatics-live/social-1-of-1.jpg",
            alt: "Social post, a collector pulls two 1-of-1 cards live",
          },
          right: {
            src: "/photos/fanatics-live/social-jordan.jpg",
            alt: "Throwback Thursday social post, 1993 Michael Jordan card",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "During a period that also included paid campaigns, the Instagram account grew from 18,187 followers in the September 8, 2023 weekly report to 26,260 in the November 6 report, an increase of about 44%.",
              ],
            },
          ],
        },
      ],
    },
  },
  {
    slug: "gq-super-bowl-party",
    name: "GQ Super Bowl Party",
    client: "GQ Sports · FARFETCH",
    scale: "moments",
    venue: "NoMad Library · Las Vegas",
    year: "2024",
    yearLabel: "’24",
    scope: "Super Bowl LVIII · Las Vegas",
    heroImage: "/photos/gq-super-bowl.webp",
    heroImageAlt: "GQ Super Bowl Party, DJ set in a library lounge",
    outcome:
      "Scenic design and event production for GQ Sports and FARFETCH's Super Bowl party at the NoMad Library.",
    caseStudy: {
      title: "GQ x FARFETCH Super Bowl Party",
      lede: "A party for GQ Sports and FARFETCH, with a mirrored photo entrance and a carved ice bottle at the bar.",
      eyebrowRight: "NoMad Library · Las Vegas",
      meta: [
        {
          key: "Client",
          value: "GQ Sports",
        },
        {
          key: "Presenting partner",
          value: "FARFETCH",
        },
        {
          key: "Location",
          value: "NoMad Library, Park MGM, Las Vegas",
        },
        {
          key: "Date",
          value: "February 9, 2024",
        },
        {
          key: "Services",
          value: "Scenic design and fabrication coordination · Florals and decor · Lighting and AV · Event production",
        },
        {
          key: "Collaborators",
          value: "Condé Nast / GQ · FARFETCH · 1800 Tequila · Park MGM / NoMad",
        },
      ],
      heroImage: "/photos/gq-super-bowl/hero.jpg",
      heroImageAlt:
        "A guest in black holds a cocktail beside the 1800 ice sculpture in the Nomad Library",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "GQ Sports and FARFETCH hosted their Super Bowl LVIII party at the NoMad Library in Las Vegas on February 9, 2024. PHNTM designed and produced the event's scenic elements, decor, lighting, and AV within the library's existing wood-paneled interior.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/gq-super-bowl/bleed-dj.jpg",
          alt: "The DJ booth in the wood-panelled library, the room moving",
          caption: {
            index: "02",
            text: "The NoMad Library, turned into a GQ room for the night.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "At the entrance, angled mirrors, slate-effect panels, and light strips framed the GQ Sports and FARFETCH logos for guest photos. Inside, tall floral arrangements dressed the room, while a carved 1800 Tequila bottle made of ice anchored a separate bar.",
              ],
            },
            {
              runs: [
                "The library was serving dinner before the party, so the production was staged in an adjoining room and installed before the 11 PM opening. GQ managed the venue relationship, guest list, talent, and photography; PHNTM coordinated the physical production, suppliers, and crew.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "v",
          left: {
            src: "/photos/gq-super-bowl/duo-ice.jpg",
            alt: "A bartender pours over a carved 1800 ice bottle in the library",
          },
          right: {
            src: "/photos/gq-super-bowl/duo-guests.jpg",
            alt: "Two guests in the room, one in a red jersey, one in cream",
          },
        },
        {
          kind: "bleed",
          src: "/photos/gq-super-bowl/bleed-peace.jpg",
          alt: "Two guests throw up peace signs in the crowd",
          caption: {
            index: "05",
            text: "Guests at the GQ x FARFETCH party.",
          },
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/gq-super-bowl/feature-football.jpg",
            alt: "A guest holds a custom flame-pattern NFL football",
          },
          fill: {
            src: "/photos/gq-super-bowl/feature-mac.jpg",
            alt: "Bowls of mac and cheese passed on a tray",
          },
        },
      ],
    },
  },
  {
    slug: "rabbit-r1-launch",
    name: "Rabbit r1 Keynote",
    client: "Rabbit",
    scale: "moments",
    venue: "Los Angeles",
    year: "2024",
    yearLabel: "’24",
    scope: "Product keynote · CES 2024",
    heroImage: "/photos/rabbit-r1.jpg",
    heroImageAlt: "Rabbit r1 device held in hand",
    outcome:
      "A filmed launch keynote for the Rabbit r1, produced in Los Angeles for CES 2024.",
    caseStudy: {
      title: "Rabbit r1 Keynote",
      lede: "A filmed product keynote introducing the Rabbit r1, recorded in Los Angeles for CES 2024.",
      eyebrowRight: "Product keynote · CES 2024",
      meta: [
        {
          key: "Client",
          value: "Rabbit",
        },
        {
          key: "Location",
          value: "Los Angeles, for CES 2024",
        },
        {
          key: "Date",
          value: "January 2024",
        },
        {
          key: "Services",
          value: "Keynote production · LED stage and playback · Multicamera filming · Editing · Presentation consulting",
        },
      ],
      heroImage: "/photos/rabbit-r1/hero.jpg",
      heroImageAlt:
        "Jesse Lyu on stage holding the r1, a giant render and the teenage engineering logo behind him",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Rabbit introduced its r1 handheld AI device with a filmed keynote released for CES 2024. PHNTM produced the presentation in Los Angeles, where CEO Jesse Lyu demonstrated the device in front of an LED wall.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "903551369",
          hash: "e6d2eeabaf",
          title: "Rabbit r1 Keynote, film",
        },
        {
          kind: "bleed",
          src: "/photos/rabbit-r1/bleed-stage-wall.jpg",
          alt: "Jesse Lyu on stage in front of a curved wall of app screens",
          caption: {
            index: "02",
            text: "Built on PHNTM's own LED volume in Los Angeles, the wall as stage and backdrop.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "We handled the stage, screen playback, filming and edit, and advised on the script and presentation. Graphics played behind Jesse as he spoke, so the speaker and background were recorded together. The setup also let him display his laptop on the wall for demonstrations.",
              ],
            },
            {
              runs: [
                "We lit the stage and filmed the keynote in one day on January 3. Multiple cameras and a Steadicam provided different views of the presentation, giving the edit a way to move between the speaker, product and demonstrations.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/rabbit-r1/duo-device.jpg",
            alt: "The orange Rabbit r1 held in hand, its boot animation on the screen",
          },
          right: {
            src: "/photos/rabbit-r1/duo-vision.jpg",
            alt: "The r1's Vision feature shown on the device screen, held in hand",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/rabbit-r1/duo-interface.jpg",
            alt: "The interface segment, an isometric black-and-white motion-graphics world",
          },
          right: {
            src: "/photos/rabbit-r1/duo-teach.jpg",
            alt: "A giant r1 render showing teach mode and generated images",
          },
        },
        {
          kind: "bleed",
          src: "/photos/rabbit-r1/bleed-thank-you.jpg",
          alt: "Jesse Lyu on the volume before a 'thank you, rabbit' end card, camera in foreground",
          caption: {
            index: "07",
            text: "The filmed keynote, released during CES 2024.",
          },
        },
      ],
    },
  },
  {
    slug: "coca-cola-y3000-sphere",
    name: "Coca-Cola Y3000 Sphere",
    client: "Coca-Cola",
    scale: "moments",
    venue: "Sphere · Las Vegas",
    year: "2023",
    yearLabel: "’23",
    scope: "Sphere · Las Vegas",
    heroImage: "/photos/coca-cola-y3000/hero.jpg",
    heroImageAlt:
      "Coca-Cola Y3000 iridescent fluid simulation wrapping the Sphere in Las Vegas",
    outcome:
      "A Sphere film, Jonas Brothers hologram content, and a launch event for Coca-Cola Y3000.",
    caseStudy: {
      title: "Coca-Cola Y3000 Sphere",
      lede: "A film for the Sphere, Jonas Brothers hologram content, and a launch party for Coca-Cola Y3000.",
      eyebrowRight: "Sphere · Las Vegas",
      meta: [
        {
          key: "Client",
          value: "Coca-Cola",
        },
        {
          key: "Location",
          value: "Sphere and Boingo Innovation Center, Las Vegas",
        },
        {
          key: "Date",
          value: "November 2023",
        },
        {
          key: "Services",
          value: "Creative direction · Animation and motion design · Hologram content · Event design and production · Photography and film",
        },
        {
          key: "Collaborators",
          value: "Sphere · PROTO",
        },
      ],
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Coca-Cola launched its Y3000 flavor in Las Vegas with a film across the outside of the Sphere and a party overlooking it. We produced the 90-second film, filmed the Jonas Brothers for a hologram at the event, and designed and ran the launch party.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "886646441",
          hash: "1bde9084cf",
          title: "Coca-Cola Y3000 · Sphere film",
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "The animation imagined Las Vegas in the year 3000, with a Coca-Cola pour filling the Sphere before revealing a future city. We built and previewed the film for the curved screen, using slow movement and continuous transitions so it could be seen from different points around the city.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/coca-cola-y3000/bleed-lava.jpg",
          alt: "The Coca-Cola pour rendered as molten light across the full dome of the Sphere",
          caption: { index: "02", text: "The pour, rendered as molten light across the full dome." },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Inside the venue, guests tasted Y3000, took photos in branded mirrors, and saw recorded, life-size holograms of the Jonas Brothers. The event design carried the film's colors and shapes into the room, with the real Sphere visible through the windows. We also captured the launch from the ground and the air and made recap films and social edits for Coca-Cola and the band.",
              ],
            },
          ],
        },
        {
          kind: "split",
          tall: {
            src: "/photos/coca-cola-y3000/split-tall.jpg",
            alt: "The Sphere towering over the tasting party venue at night",
            corner: "03",
          },
          wide: {
            src: "/photos/coca-cola-y3000/split-wide.jpg",
            alt: "Guests silhouetted against the glowing dome up close",
            corner: "04",
          },
        },
        {
          kind: "bleed",
          src: "/photos/coca-cola-y3000/bleed-crowd.jpg",
          alt: "The crowd lifting phones to capture the Coca-Cola pour on the Sphere",
          caption: { index: "05", text: "The room, phones up, the moment captured and shared in real time." },
        },
      ],
    },
  },
  {
    slug: "bose-stevie-soundbar",
    name: "Bose Smart Ultra Soundbar",
    client: "Bose",
    scale: "moments",
    year: "2023",
    yearLabel: "’23",
    scope: "Product Launch",
    heroImage: "/photos/bose-stevie.jpg",
    heroImageAlt:
      "Bose Smart Ultra Soundbar in a cinematic horror-themed living room set",
    outcome:
      "A launch film and stills for the Bose Smart Ultra Soundbar, shot on an LED stage.",
    caseStudy: {
      title: "Bose Smart Ultra Soundbar",
      lede: "A launch film for the Bose Smart Ultra Soundbar, shot across three living-room sets on an LED stage.",
      eyebrowRight: "Product film · Los Angeles",
      meta: [
        {
          key: "Client",
          value: "Bose",
        },
        {
          key: "Location",
          value: "Los Angeles",
        },
        {
          key: "Date",
          value: "July 2023 shoot; fall 2023 launch",
        },
        {
          key: "Services",
          value: "Film production · LED stage and screen content · Cinematography · Stills",
        },
        {
          key: "Collaborators",
          value: "Director DA “Danny” Yirgou",
        },
      ],
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/bose-stevie/hero.jpg",
      heroImageAlt:
        "A horror-genre living room set bathed in red, family watching a scream on screen",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Bose’s creative team wanted to show how its Smart Ultra Soundbar changes the experience of watching a film. We produced the campaign shoot in Los Angeles, with a living-room set for each of three genres: horror, romance and action.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "871935647",
          hash: "23af773276",
          title: "Bose Smart Ultra Soundbar · hero film",
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Each scene began with the television lighting the room. As the soundbar switched on, color and movement spread across the LED wall behind the set. We created the screen content for each genre, from warm gradients for romance to fast-moving backgrounds for action.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/bose-stevie/bleed-romance.jpg",
          alt: "A romance-genre set in warm sunset light, a couple on a couch surrounded by blossom",
          caption: {
            index: "02",
            text: "Romance, warm light, blossom, a sunset that fills the room.",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/bose-stevie/duo-action-overhead.jpg",
            alt: "Overhead of the action-genre set, deep reds and a glowing orb",
          },
          right: {
            src: "/photos/bose-stevie/duo-action-viewer.jpg",
            alt: "A viewer in Bose headphones watches an action scene in a red-lit room",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Directed by Danny Yirgou, the shoot ran over three days in July 2023 and included still photography. The camera moved from close-ups of the soundbar’s grille to a sweeping orbit around the horror audience. The campaign included a 45-second main film and three 15-second versions.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/bose-stevie/bleed-product.jpg",
          alt: "The Bose Smart Ultra Soundbar in close-up, warm light behind",
          caption: {
            index: "05",
            text: "The Bose Smart Ultra Soundbar, at the center of each scene.",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/bose-stevie/duo-soundbar-horror.jpg",
            alt: "The soundbar in the horror set, a skull beside it, screen glowing",
          },
          right: {
            src: "/photos/bose-stevie/duo-app.jpg",
            alt: "The Bose app in hand, setting up a new product",
          },
        },
      ],
    },
  },
  {
    slug: "reebok-the-other-side",
    name: "Reebok The Other Side",
    client: "Reebok",
    scale: "moments",
    venue: "Shanghai",
    year: "2019",
    yearLabel: "’19",
    scope: "Shanghai Fashion Week",
    heroImage: "/photos/reebok-other-side/cover-runway.jpg",
    heroImageAlt: "A model in white walks the mirrored Reebok runway through fanned beams of light",
    outcome:
      "A runway and performance set for Reebok at Shanghai Fashion Week, built around light and reflection.",
    caseStudy: {
      title: "Reebok: The Other Side",
      lede: "A runway show for Reebok at Shanghai Fashion Week, with mirrored sets, changing light and live performances.",
      eyebrowRight: "Shanghai Fashion Week · Shanghai",
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/reebok-other-side/cover-runway.jpg",
      heroImageAlt: "A model in white walks the mirrored Reebok runway through fanned beams of light",
      meta: [
        {
          key: "Client",
          value: "Reebok",
        },
        {
          key: "Location",
          value: "Shanghai Fashion Week, Shanghai",
        },
        {
          key: "Date",
          value: "March 2019",
        },
        {
          key: "Services",
          value: "Runway and experience design · Technical production · Interactive lighting and programming · Live show production · Event management",
        },
        {
          key: "Collaborators",
          value: "Michael Yu, creative director",
        },
      ],
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Reebok presented The Other Side at Shanghai Fashion Week in March 2019. Working with creative director Michael Yu, we developed the runway production and lighting for a 15-minute show in five acts, followed by performances from Future and William Chan.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "354713789",
          hash: "1aead4adc9",
          title: "Reebok The Other Side · film",
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "A mirrored runway ran between tall reflective structures, with LED flooring below and lighting suspended from archways overhead. Reflections extended the beams across the room, while changing lighting and video gave each act its own look. The set framed the models and collection as they moved down the runway.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/reebok-other-side/bleed-overhead.jpg",
          alt: "Overhead view of the mirrored runway, beams crossing in an X over the crowd",
          caption: {
            index: "02",
            text: "Reflective ceilings doubled the beams, the room mirrored end to end.",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/reebok-other-side/duo-archway.jpg",
            alt: "Models pass through a lit two-way mirror archway",
          },
          right: {
            src: "/photos/reebok-other-side/duo-floor.jpg",
            alt: "Two models reflected on the black mirrored runway floor",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Our work covered the technical plans, lighting programming and on-site production. The same space then became the stage for the closing performances, with Future moving out toward the audience.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/reebok-other-side/duo-future.jpg",
            alt: "Future performs into the crowd in a blue Reebok jacket",
          },
          right: {
            src: "/photos/reebok-other-side/duo-neon.jpg",
            alt: "The Reebok vector logo in blue neon",
          },
        },
        {
          kind: "bleed",
          src: "/photos/reebok-other-side/bleed-wide.jpg",
          alt: "Wide view of the runway, teal beams raking across the full crowd",
          caption: {
            index: "07",
            text: "The runway, set for a show in five acts.",
          },
        },
        {
          kind: "stat",
          num: "5",
          unit: ".",
          caption: "Acts in one 15-minute runway show.",
        },
      ],
    },
  },
  {
    slug: "free-larry-hoover",
    name: "Free Larry Hoover",
    client: "Free Larry Hoover",
    scale: "moments",
    venue: "LA Coliseum",
    year: "2021",
    yearLabel: "’21",
    scope: "Stadium · Live",
    heroImage: "/photos/free-larry-hoover.jpg",
    heroImageAlt:
      "Free Larry Hoover benefit concert, lone figure on a vast stage in fog",
    outcome: "Stage production and a live broadcast for Kanye West and Drake's benefit concert at the Coliseum.",
    caseStudy: {
      title: "Free Larry Hoover Benefit Concert",
      lede: "Stage production and a live broadcast for Kanye West and Drake's benefit concert at the Los Angeles Memorial Coliseum.",
      eyebrowRight: "Los Angeles Memorial Coliseum",
      meta: [
        {
          key: "Client",
          value: "Kanye West",
        },
        {
          key: "Location",
          value: "Los Angeles Memorial Coliseum, Los Angeles",
        },
        {
          key: "Date",
          value: "December 9, 2021",
        },
        {
          key: "Services",
          value: "Technical drawings · Stage build coordination · Lighting and projection coordination · Special effects coordination · Broadcast production",
        },
        {
          key: "Collaborators",
          value: "Sub Global · Springboard Productions · Amazon Music · IMAX",
        },
      ],
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/free-larry-hoover/hero.jpg",
      heroImageAlt:
        "A lone figure stands on the edge of the concrete Mound as smoke fills the Coliseum",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Kanye West and Drake performed at the Los Angeles Memorial Coliseum on December 9, 2021, for a benefit supporting prison and sentencing reform. At the center of the field stood the Mound, a round concrete stage surrounded by shifting light and colored smoke.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "735683584",
          hash: "ceb5f4dc53",
          title: "Free Larry Hoover · recap film",
        },
        {
          kind: "bleed",
          src: "/photos/free-larry-hoover/bleed-aerial.jpg",
          alt: "Aerial of the Coliseum, the LA skyline behind, the full crowd lit by phones",
          caption: {
            index: "02",
            text: "A full stadium, the field turned into one continuous environment.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "PHNTM worked with creative director Niklas Bildstein Zaar and Sub Global to turn the stage concept into drawings and build plans. We coordinated the staging, lighting, projection, and effects teams around a shared plan, including the camera positions needed to film the show.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/free-larry-hoover/duo-mound-overhead.jpg",
            alt: "Overhead of the round Mound, a lone figure in a spotlight through smoke",
          },
          right: {
            src: "/photos/free-larry-hoover/duo-mound-figure.jpg",
            alt: "A figure with arms raised on the Mound, blue and pink smoke, lit platforms above",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/free-larry-hoover/duo-arches.jpg",
            alt: "The Coliseum arches silhouetted, a flare of light bursting through",
          },
          right: {
            src: "/photos/free-larry-hoover/duo-steps.jpg",
            alt: "Figures arranged across the lit peristyle steps, beams cutting through",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Alongside our broadcast partners, we produced the livestream for Prime Video, the Amazon Music app, and Twitch, with the concert also shown live in IMAX theaters. The stage production and camera plan were developed together for the audience in the stadium and the people watching elsewhere.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "735692023",
          hash: "6dc3925ad3",
          title: "Free Larry Hoover · broadcast film",
        },
        {
          kind: "vrow",
          label: {
            left: "On the biggest screens, and the smallest",
            right: "IMAX · Social",
          },
          film: {
            videoId: "890041695",
            hash: "cd36c59f1e",
            title: "Free Larry Hoover · IMAX social clip",
          },
          photo: {
            src: "/photos/free-larry-hoover/vrow-kanye-drake.jpg",
            alt: "Kanye West and Drake perform together on the field under a full moon",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/free-larry-hoover/duo-walk.jpg",
            alt: "Two figures cross the field through a wall of pink and orange smoke",
          },
          right: {
            src: "/photos/free-larry-hoover/duo-solo.jpg",
            alt: "A lone figure, arms outstretched, enveloped in pale blue smoke",
          },
        },
      ],
    },
  },
  {
    slug: "donda-2",
    name: "Donda 2 Listening Party",
    client: "Donda 2",
    scale: "moments",
    venue: "LoanDepot Park · Miami",
    year: "2022",
    yearLabel: "’22",
    scope: "Stadium · Live",
    heroImage: "/photos/donda-2.webp",
    heroImageAlt:
      "DONDA 2 listening event, burning house set reflected in water",
    outcome:
      "A house, a water stage, and a live broadcast for Kanye West's album debut in Miami.",
    caseStudy: {
      title: "Donda 2 Listening Party",
      lede: "A replica of Kanye West's childhood home stood in water and burned as the show opened.",
      eyebrowRight: "LoanDepot Park · Miami",
      meta: [
        {
          key: "Client",
          value: "Kanye West",
        },
        {
          key: "Location",
          value: "LoanDepot Park, Miami",
        },
        {
          key: "Date",
          value: "February 22, 2022",
        },
        {
          key: "Services",
          value: "Technical drawings · Stage and vendor coordination · On-site production · Special effects coordination · Broadcast production",
        },
        {
          key: "Collaborators",
          value: "Sub Global · FKB · Production Plus · FFP · Springboard Productions · IMAX",
        },
      ],
      heroImage: "/photos/donda-2/hero.jpg",
      heroImageAlt:
        "A to-scale replica of a house on fire, standing in a pool, a cross on its roof",
      heroImagePosition: "center 42%",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "For the Donda 2 debut at LoanDepot Park in Miami, Kanye West and Sub Global placed a replica of his childhood home in a shallow pool across the ballpark field. Fire, smoke, and performers moving through the water formed the setting for the show on February 22, 2022.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "743780902",
          hash: "0876cb2196",
          title: "Donda 2 · film",
        },
        {
          kind: "bleed",
          src: "/photos/donda-2/bleed-helmets.jpg",
          alt: "Ranks of helmeted performers face the house across the flooded field",
          caption: {
            index: "02",
            text: "A full crowd, with the house standing in a pool on the field.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "PHNTM coordinated the technical plans and on-site production. FKB engineered and built the pool stage, Production Plus built the house, and FFP delivered the fire effects. We brought those elements into one production plan, with lighting and camera positions designed around the water and the performers.",
              ],
            },
          ],
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/donda-2/feature-house-tall.jpg",
            alt: "The replica house standing on still water under a wall of pink smoke",
          },
          fill: {
            src: "/photos/donda-2/feature-house-fill.jpg",
            alt: "The house on the water, teal and pink smoke, performers wading",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/donda-2/duo-kneel.jpg",
            alt: "Kanye West kneels in the water in black, head bowed",
          },
          right: {
            src: "/photos/donda-2/duo-run.jpg",
            alt: "Kanye West runs from the house through pink smoke under a blood-red moon",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Working with our broadcast partners, we also produced the livestream and live IMAX presentation. Cameras above the field and alongside the pool followed the performance for audiences outside the stadium. The show played in 60 IMAX theaters across 15 cities and streamed worldwide.",
              ],
            },
          ],
        },
        {
          kind: "feature",
          flip: true,
          tall: {
            src: "/photos/donda-2/feature-cloaks-tall.jpg",
            alt: "Cloaked performers fill the ballpark floor under an open sky and stadium light",
          },
          fill: {
            src: "/photos/donda-2/feature-helmets-fill.jpg",
            alt: "Kanye West among a formation of helmeted performers in blue light",
          },
        },
        {
          kind: "bleed",
          src: "/photos/donda-2/bleed-blue-house.jpg",
          alt: "The house in blue light and smoke inside the ballpark",
          caption: {
            index: "09",
            text: "The house, lit blue in the smoke, between acts.",
          },
        },
      ],
    },
  },
  {
    slug: "chase-sapphire-speedway",
    name: "Chase Sapphire Speedway",
    client: "Chase Sapphire",
    scale: "moments",
    venue: "Las Vegas Motor Speedway",
    year: "2023",
    yearLabel: "’23",
    scope: "F1 race week · Las Vegas",
    heroImage: "/photos/chase-sapphire-speedway.jpg",
    heroImageAlt:
      "Chase Sapphire Speedway, Ferrari and supercars under brand lighting",
    outcome:
      "A cardholder event with track experiences, a racing exhibit, and dinner in the speedway's garages.",
    caseStudy: {
      title: "Chase Sapphire Speedway",
      lede: "Two garages at Las Vegas Motor Speedway became a race-week gathering for Chase Sapphire Reserve cardholders.",
      eyebrowRight: "Las Vegas Motor Speedway · Las Vegas",
      heroImage: "/photos/chase-sapphire-speedway/hero.jpg",
      heroImageAlt:
        "Cardholders in helmets watch the track at night under the Sapphire Reserve arch",
      meta: [
        {
          key: "Client",
          value: "Chase Sapphire Reserve",
        },
        {
          key: "Location",
          value: "Las Vegas Motor Speedway, Las Vegas",
        },
        {
          key: "Date",
          value: "November 16, 2023",
        },
        {
          key: "Services",
          value: "Experience and graphic design · Fabrication management · Lighting and AV · Event production · Content capture",
        },
        {
          key: "Collaborators",
          value: "CAA · Las Vegas Motor Speedway · Dream Racing · Chef Eros · Las Lap",
        },
      ],
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "During Formula 1 race week in November 2023, Chase Sapphire Reserve hosted a cardholder event at Las Vegas Motor Speedway. Guests took part in driving experiences on the track, explored a supercar and racing-gear exhibit, and sat down for dinner before a fireworks finale.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "890409159",
          hash: "3519955073",
          title: "Chase Sapphire Speedway · film",
        },
        {
          kind: "duo",
          variant: "v",
          left: {
            src: "/photos/chase-sapphire-speedway/duo-cars.jpg",
            alt: "Supercars on display in the garage beneath the Sapphire Reserve wall",
          },
          right: {
            src: "/photos/chase-sapphire-speedway/duo-suit.jpg",
            alt: "A vintage F1 race suit and helmet shown like a museum piece on blue",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Working with CAA, PHNTM designed the spaces and managed fabrication, lighting, AV, and on-site production. One garage became a lounge and exhibition, with vintage race suits and helmets on display and a station for customizing racing jackets. The second became a dining room, with long tables and brass pendant lights set beneath the garage's steel trusses.",
              ],
            },
            {
              runs: [
                "We also designed the signs, screen graphics, and printed materials that carried Chase Sapphire Reserve through the venue. Dream Racing and the speedway's operators ran the driving experiences, while Chef Eros provided dinner and Las Lap handled cocktails.",
              ],
            },
          ],
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/chase-sapphire-speedway/feature-track.jpg",
            alt: "A Ferrari and instructors on the working track at Las Vegas Motor Speedway",
          },
          fill: {
            src: "/photos/chase-sapphire-speedway/feature-dinner.jpg",
            alt: "The dinner hall under hammered-gold dome lamps, set for service",
          },
        },
        {
          kind: "bleed",
          src: "/photos/chase-sapphire-speedway/bleed-helmet.jpg",
          alt: "A guest is helped into a helmet under the Sapphire Reserve arch before driving",
          caption: {
            index: "06",
            text: "Cardholders inside the weekend, not watching from the stands.",
          },
        },
      ],
    },
  },
  {
    slug: "aku-world",
    name: "Aku World",
    client: "Aku",
    scale: "moments",
    venue: "Wynwood · Miami",
    year: "2021",
    yearLabel: "’21",
    scope: "Wynwood · Miami",
    heroImage: "/photos/aku-world.jpg",
    heroImageAlt:
      "Aku World, immersive projection-mapped helmet installation",
    outcome: "Projection, interactive installations, and live performances inside the world of Micah Johnson's astronaut character.",
    caseStudy: {
      title: "Aku World",
      lede: "Micah Johnson's astronaut character became a place to explore, with projected landscapes and avatars made from guest scans.",
      eyebrowRight: "Wynwood · Miami",
      meta: [
        {
          key: "Client",
          value: "Aku / Micah Johnson",
        },
        {
          key: "Location",
          value: "Wynwood Arts 29, Miami",
        },
        {
          key: "Date",
          value: "December 2–4, 2021",
        },
        {
          key: "Services",
          value: "Technical production · Scenic build management · Projection mapping · Interactive media · Avatar scanning · Motion graphics",
        },
        {
          key: "Collaborators",
          value: "Matte Projects · Imaginex · Rise · PopShap",
        },
      ],
      heroImage: "/photos/aku-world/hero.jpg",
      heroImageAlt:
        "A packed crowd around a stage with a giant astronaut-helmet sculpture, warm light",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "During Art Basel week in 2021, Aku World opened in Wynwood, Miami, for three days of exhibitions, interactive installations, and performances. Visitors moved through a light tunnel and subway-style lobby into rooms built around artist Micah Johnson's young astronaut character, Aku.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "739836360",
          hash: "89758ff26b",
          title: "Aku World · film",
        },
        {
          kind: "bleed",
          src: "/photos/aku-world/bleed-helmet-purple.jpg",
          alt: "A colossal Aku helmet sculpture at the center, projection-mapped landscape walls around it",
          caption: {
            index: "02",
            text: "A colossal Aku helmet at the center, the rooms projection-mapped around it.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Working with Matte Projects, which led the creative and design, PHNTM handled technical production and coordinated the scenic build. A 10-foot Aku helmet stood at the center of the main room, with animation projected onto its surface and the surrounding walls. In another room, guests stepped into a scanning pod to create their own digital avatars.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/aku-world/duo-subway.jpg",
            alt: "An Aku avatar on a vertical screen by the Subway Lobby, pink-lit room",
          },
          right: {
            src: "/photos/aku-world/duo-nft.jpg",
            alt: "Two lit NFT display cases holding a t-shirt and a yellow backpack",
          },
        },
        {
          kind: "bleed",
          src: "/photos/aku-world/bleed-helmet-orange.jpg",
          alt: "The Aku helmet sculpture in an orange projection-mapped room, reflected on the floor",
          caption: {
            index: "05",
            text: "Projection mapping turned each room into another part of his world.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "We integrated the lighting, sound, projection, and interactive systems, then ran the technical production on site. The venue also hosted opening-night performances by Haleek Maul, AJ Mitchell, and Kehlani.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/aku-world/duo-pod.jpg",
            alt: "The white 4D-scanning pod with touch-to-begin kiosks in a purple room",
          },
          right: {
            src: "/photos/aku-world/duo-kiosk.jpg",
            alt: "A kiosk screen reading Ready to Explore with QR codes, a hand reaching in",
          },
        },
        {
          kind: "bleed",
          src: "/photos/aku-world/bleed-screen-wall.jpg",
          alt: "Guests gathered before a towering grid of screens showing the Aku character",
          caption: {
            index: "08",
            text: "A character that only lived on a screen, turned into somewhere you could stand.",
          },
        },
      ],
    },
  },
  {
    slug: "cartier-met-gala",
    name: "Cartier · Met Gala",
    client: "Cartier",
    scale: "moments",
    venue: "The Mark Hotel · NYC",
    year: "2021",
    yearLabel: "’21",
    scope: "The Mark Hotel · NYC",
    heroImage: "/photos/cartier-met-gala.jpg",
    heroImageAlt:
      "Cartier at the Met Gala, portrait in diamonds amid refracted light",
    outcome: "A virtual production set for Cartier’s Met Gala guests at The Mark Hotel.",
    caseStudy: {
      title: "Cartier at the Met Gala",
      lede: "A photo and film set inside The Mark Hotel for Cartier’s 2021 Met Gala guests.",
      eyebrowRight: "The Mark Hotel · New York",
      meta: [
        {
          key: "Client",
          value: "Cartier",
        },
        {
          key: "Location",
          value: "The Mark Hotel, New York",
        },
        {
          key: "Date",
          value: "September 2021",
        },
        {
          key: "Services",
          value: "Virtual production stage design · Technical production · Real-time content · LED and camera-tracking integration",
        },
      ],
      heroImage: "/photos/cartier-met-gala/hero.jpg",
      heroImageAlt:
        "Leon Bridges in a white hat and blue suede, lit by a star of light in the photobooth",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "For the 2021 Met Gala, Cartier invited its guests into a photo and film set at The Mark Hotel in New York. PHNTM built and ran the virtual production stage, surrounding guests with digital scenes drawn from Cartier’s diamonds, city lights and archive.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "735725420",
          hash: "5bb9f43499",
          title: "Cartier at the Met Gala · film",
        },
        {
          kind: "bleed",
          src: "/photos/cartier-met-gala/bleed-troye.jpg",
          alt: "Troye Sivan in a black tank and tennis necklace amid glittering bokeh",
          caption: {
            index: "02",
            text: "Talent stepped through on the way to the gala.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "The installation had to fit inside a hotel room with low ceilings and limited power. We designed an LED backdrop around those constraints and connected it to a tracked camera. As the camera moved, the digital background changed perspective, making the guests appear to stand inside each scene.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "sq",
          left: {
            src: "/photos/cartier-met-gala/duo-billie-pale.jpg",
            alt: "Billie Eilish in a pale gown and diamonds, reclining in shattered light",
          },
          right: {
            src: "/photos/cartier-met-gala/duo-billie-peach.jpg",
            alt: "Billie Eilish in a peach gown, arms crossed, rings and bracelets catching light",
          },
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/cartier-met-gala/feature-troye-tall.jpg",
            alt: "Troye Sivan in a diamond necklace, Cartier at the Met Gala",
          },
          fill: {
            src: "/photos/cartier-met-gala/feature-maisie-fill.jpg",
            alt: "Maisie Williams in black with a diamond necklace, lit by a star of light",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Billie Eilish, FINNEAS, Leon Bridges, Troye Sivan, Maisie Williams and Dan Levy were photographed and filmed in the set during Met Gala weekend. The same room could switch between Cartier’s scenes without changing the physical set.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "v",
          left: {
            src: "/photos/cartier-met-gala/duo-dan-levy.jpg",
            alt: "Dan Levy in a map-print look, Cartier at the Met Gala",
          },
          right: {
            src: "/photos/cartier-met-gala/duo-red-mask.jpg",
            alt: "A guest in a red beaded mask and red suit with a Cartier brooch",
          },
        },
        {
          kind: "duo",
          variant: "h",
          label: { left: "Behind the scenes", right: "The set" },
          left: {
            src: "/photos/cartier-met-gala/duo-bts-room.jpg",
            alt: "The furnished hotel room turned into a virtual-production photobooth",
          },
          right: {
            src: "/photos/cartier-met-gala/duo-bts-kaleidoscope.jpg",
            alt: "A second world inside the room, walls mapped with a diamond kaleidoscope",
          },
        },
      ],
    },
  },
  {
    slug: "yeezy-gap",
    name: "Yeezy Gap",
    client: "Yeezy Gap",
    scale: "moments",
    venue: "Four cities · one night",
    year: "2021",
    yearLabel: "’21",
    scope: "Four cities · one night",
    heroImage: "/photos/yeezy-gap.jpg",
    heroImageAlt:
      "Yeezy Gap, blue jacket projected on the Guggenheim Museum facade",
    outcome: "Mobile projections on US landmarks and a 3D billboard in Tokyo for the Round Jacket launch.",
    caseStudy: {
      title: "Yeezy Gap Round Jacket Launch",
      lede: "The blue Round Jacket appeared on landmark buildings and a Tokyo billboard as part of its launch campaign.",
      eyebrowRight: "Projection and Billboard · 2021",
      meta: [
        {
          key: "Client",
          value: "Yeezy Gap",
        },
        {
          key: "Locations",
          value: "New York · Los Angeles · Miami · Tokyo",
        },
        {
          key: "Dates",
          value: "June 2021 (US projections); 2021 (Tokyo billboard)",
        },
        {
          key: "Services",
          value: "Projection content · Equipment and crew coordination · 3D billboard content · Photo and video capture",
        },
      ],
      heroImage: "/photos/yeezy-gap/hero.jpg",
      heroImageAlt:
        "The Round Jacket projected twice across the Walt Disney Concert Hall at night, with a QR code",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "For Yeezy Gap's 2021 Round Jacket launch, PHNTM produced projection content and coordinated mobile projection crews in US cities. The jacket appeared with the YZY GAP logo and a scannable QR code on buildings including New York's Guggenheim Museum, Walt Disney Concert Hall in Los Angeles, and Miami's Adrienne Arsht Center.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "745755781",
          hash: "c9954ba4f5",
          title: "Yeezy Gap Round Jacket · film",
        },
        {
          kind: "bleed",
          src: "/photos/yeezy-gap/bleed-guggenheim.jpg",
          alt: "The blue Round Jacket and a QR code projected onto the Guggenheim Museum at night",
          caption: {
            index: "02",
            text: "The jacket, thrown onto a landmark, with a QR code to buy it.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "We sourced the projectors, trucks, power, and crew, and adapted the content for the building facades. The mobile setups let teams move between sites, while photographers and filmmakers captured the installations for use online.",
              ],
            },
            {
              runs: [
                "For the campaign's Tokyo billboard, PHNTM created a separate version of the jacket for a curved LED screen in Shinjuku. The animation was designed to look three-dimensional from the street, without glasses.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/yeezy-gap/duo-nyc-building.jpg",
            alt: "The Round Jacket projected on a building wall in New York at night",
          },
          right: {
            src: "/photos/yeezy-gap/duo-nyc-library.jpg",
            alt: "Three jackets projected across the columned facade of the New York Public Library",
          },
        },
        {
          kind: "film",
          videoId: "566313557",
          hash: "2e52f3101f",
          title: "Yeezy Gap Round Jacket · projection film",
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/yeezy-gap/duo-city-night.jpg",
            alt: "The jacket projected on a tower above a busy crossing at night",
          },
          right: {
            src: "/photos/yeezy-gap/duo-city-day.jpg",
            alt: "The same building screen in daylight, crowds at the crossing below",
          },
        },
      ],
    },
  },
  {
    slug: "sunday-service",
    name: "Kanye Sunday Service",
    client: "Kanye West",
    scale: "moments",
    venue: "1360 Conway · Los Angeles",
    year: "2021",
    yearLabel: "’21",
    scope: "1360 Conway · Los Angeles",
    heroImage: "/photos/sunday-service.jpg",
    heroImageAlt:
      "Kanye Sunday Service, choir in a single beam of light",
    outcome: "Space preparation, lighting, and weekly production for Sunday Service in a Los Angeles warehouse.",
    caseStudy: {
      title: "Kanye West Sunday Service",
      lede: "A warehouse became a setting for weekly choir performances, with black walls, close seating, and beams of light.",
      eyebrowRight: "1360 Conway · Los Angeles",
      meta: [
        {
          key: "Client",
          value: "Kanye West",
        },
        {
          key: "Location",
          value: "1360 Conway, Los Angeles",
        },
        {
          key: "Dates",
          value: "November 2021",
        },
        {
          key: "Services",
          value: "Space preparation and scenic coordination · Lighting coordination · Technical production · Site operations",
        },
        {
          key: "Collaborators",
          value: "Clair · Felix Lighting",
        },
      ],
      heroImage: "/photos/sunday-service/hero.jpg",
      heroImageAlt:
        "A conductor with raised hands leads the choir in a single shaft of light in a black room",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "In November 2021, Kanye West's Sunday Service gathered in a warehouse at 1360 Conway in Los Angeles. PHNTM prepared the space and ran the on-site production through a series of weekly services, which were also livestreamed.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "745186827",
          hash: "47bc132330",
          title: "Sunday Service, In Memory of Virgil Abloh",
        },
        {
          kind: "bleed",
          src: "/photos/sunday-service/bleed-warehouse.jpg",
          alt: "Shafts of light cut through a darkened warehouse over a standing congregation",
          caption: {
            index: "02",
            text: "A black room, cut by light, and everyone watching around the world.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "We blacked out the room, built and dressed seating, and coordinated lighting and audio around the choir and congregation. Narrow beams of light cut through haze while much of the room remained in shadow. Pews and bleachers placed the audience around the performers.",
              ],
            },
            {
              runs: [
                "The work continued from one service to the next. PHNTM coordinated crew and suppliers, prepared the site for rehearsals, and managed the weekly setup and load-out. The production included audio from Clair and lighting supplied by Felix Lighting.",
              ],
            },
          ],
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/sunday-service/feature-figure-beam.jpg",
            alt: "A lone figure steps into the beam as the choir stands in shadow",
          },
          fill: {
            src: "/photos/sunday-service/feature-conductor-back.jpg",
            alt: "The conductor seen from behind, arms raised, the choir in DONDA shirts",
          },
        },
        {
          kind: "feature",
          flip: true,
          tall: {
            src: "/photos/sunday-service/feature-beam-crowd.jpg",
            alt: "A single diagonal beam of light over a silhouetted crowd",
          },
          fill: {
            src: "/photos/sunday-service/feature-overhead.jpg",
            alt: "Overhead of the congregation ringed around performers under crossing beams",
          },
        },
        {
          kind: "statement",
          label: { left: "On the screen", right: "The tribute" },
          heading: "In Loving Memory of Virgil Abloh.",
          sub: "The Creative Director of Donda.",
        },
      ],
    },
  },
  {
    slug: "redbull-enigma-185",
    name: "Red Bull Enigma 185",
    client: "Red Bull",
    scale: "moments",
    venue: "Avant Gardner · Brooklyn",
    year: "2021",
    yearLabel: "’21",
    scope: "Avant Gardner · Brooklyn",
    heroImage: "/photos/redbull-enigma-185.jpg",
    heroImageAlt:
      "Red Bull Enigma 185, LED-visor performers in blue light",
    outcome:
      "An AI-themed night for hospitality workers, designed and produced across three lounges at Avant Gardner.",
    caseStudy: {
      title: "Red Bull Enigma 185",
      lede: "An AI-themed party for New York’s hospitality workers, with three lounges of light, video and performance.",
      eyebrowRight: "Avant Gardner · Brooklyn",
      meta: [
        {
          key: "Client",
          value: "Red Bull",
        },
        {
          key: "Location",
          value: "Avant Gardner, Brooklyn, New York",
        },
        {
          key: "Date",
          value: "December 6, 2021",
        },
        {
          key: "Services",
          value: "Concept and narrative · Spatial design · Screen content · Lighting and projection design · Technical production · Event management",
        },
        {
          key: "Collaborators",
          value: "House of Yes",
        },
      ],
      heroImage: "/photos/redbull-enigma-185/hero.jpg",
      heroImageAlt:
        "Three performers in LED-visor headpieces beneath a glowing canopy",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Red Bull’s Red Monday series gives bartenders, servers and nightlife staff a night out of their own. For Enigma 185, we created a party built around a fictional AI host at Avant Gardner in Brooklyn, designing the space and producing the event.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "745113985",
          hash: "a6c2c28e48",
          title: "Red Bull Enigma 185, film",
        },
        {
          kind: "bleed",
          src: "/photos/redbull-enigma-185/bleed-neon.jpg",
          alt: "Suspended neon LED letter panels glowing over the crowd and a food cart",
          caption: {
            index: "02",
            text: "Lighting, screens and an AI-themed host shaped the room.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "The story played out across three lounges: Byte, Cura and Nexus. We made content for the screens throughout the venue, using neon-style signs in Byte, LED globes in Cura and video across Nexus’s walls and columns. A projected entrance hallway led guests into the party, where DJs and performers from House of Yes shared the space with food vendors.",
              ],
            },
            {
              runs: [
                "The event moved from the Jane Hotel to Avant Gardner about a month before opening, so we redesigned it for the larger venue. Our work covered the layout, lighting, video, projection and on-site production for the December 6, 2021 event.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/redbull-enigma-185/duo-binary-wall.jpg",
            alt: "The crowd under a giant LED wall of streaming binary code",
          },
          right: {
            src: "/photos/redbull-enigma-185/duo-marquee.jpg",
            alt: "Guests pass beneath the ENIGMA 185 LED marquee at the entrance",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/redbull-enigma-185/duo-dj.jpg",
            alt: "A DJ in a patterned coat works the Red Monday booth over the floor",
          },
          right: {
            src: "/photos/redbull-enigma-185/duo-dispenser.jpg",
            alt: "A custom Red Bull dispenser glowing on the floor",
          },
        },
      ],
    },
  },
  {
    slug: "dakar-rally-closing-ceremony",
    name: "Dakar Rally Closing Ceremony",
    client: "Dakar · Qiddiya",
    scale: "moments",
    venue: "Tuwaiq Mountain · Saudi Arabia",
    year: "2020",
    yearLabel: "’20",
    scope: "Tuwaiq Mountain · Saudi Arabia",
    heroImage: "/photos/dakar-rally.jpg",
    heroImageAlt:
      "Dakar Rally Closing Ceremony, fireworks over a stage and crowd",
    outcome:
      "Site and stage design, technical direction and show programming for Dakar's desert closing ceremony and concert.",
    caseStudy: {
      title: "Dakar Rally Closing Ceremony",
      lede: "A rally closing ceremony and concert at Qiddiya, with the Tuwaiq cliff as its backdrop.",
      eyebrowRight: "Tuwaiq cliff · Qiddiya",
      meta: [
        {
          key: "Client",
          value: "Qiddiya · Saudi General Sports Authority, for Dakar Rally",
        },
        {
          key: "Location",
          value: "Qiddiya, near Riyadh, Saudi Arabia",
        },
        {
          key: "Date",
          value: "January 17, 2020",
        },
        {
          key: "Services",
          value: "Site and stage design · Creative direction · Technical direction · Lighting, video and effects design · Show programming · Artist production coordination",
        },
        {
          key: "Collaborators",
          value: "Live Nation Middle East · Dakar Rally organisers · mediaPro",
        },
      ],
      heroImage: "/photos/dakar-rally-closing/hero.jpg",
      heroImageAlt:
        "A wall of gold fireworks fills the sky over the lit rock stage and the desert crowd",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "The 2020 Dakar Rally finished at Qiddiya, an open desert site outside Riyadh. PHNTM designed the site and stage and led technical direction and show programming for the closing celebration, working alongside Live Nation and the Dakar team.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/dakar-rally-closing/duo-wiz.jpg",
            alt: "Wiz Khalifa mid-jump on the rock stage, confetti filling the night sky",
          },
          right: {
            src: "/photos/dakar-rally-closing/duo-dj-snake.jpg",
            alt: "DJ Snake's set, lasers raking pink and blue over a packed desert crowd",
          },
        },
        {
          kind: "film",
          videoId: "393980692",
          hash: "68ea3ed55d",
          title: "Dakar Rally Closing Ceremony, event recap",
        },
        {
          kind: "bleed",
          src: "/photos/dakar-rally-closing/bleed-blue-face.jpg",
          alt: "A face projected across the full cliff in blue, fireworks rising above the crowd",
          caption: {
            index: "04",
            text: "The built stage and the rock, read as a single surface.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "We designed a stage with a stone finish and a central cavern opening to echo the surrounding landscape. The site also included the winners' podium, entrance and VIP areas. Projection covered the cliff above the crowd, extending the ceremony into the landscape.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/dakar-rally-closing/duo-mountain-logo.jpg",
            alt: "The Dakar logo projected onto Tuwaiq Mountain at night, a single beam climbing the rock",
          },
          right: {
            src: "/photos/dakar-rally-closing/duo-calibration.jpg",
            alt: "A daytime calibration test, color bars and a wireframe mapped across the cliff",
          },
        },
        {
          kind: "film",
          videoId: "735705176",
          hash: "fb3a5d955e",
          title: "Dakar, projection mapping recap",
          label: {
            left: "The projection, up close",
            right: "Tuwaiq cliff",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Wiz Khalifa and DJ Snake performed after the ceremony, with lighting, video, lasers and effects coordinated through the show's technical plans. Our work covered those plans, artist requirements and on-site delivery, from the first site drawings to the closing fireworks.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/dakar-rally-closing/bleed-podium.jpg",
          alt: "The Dakar finish podium built in open desert, the cliff face of Tuwaiq Mountain rising behind",
          caption: {
            index: "07",
            text: "The finish podium and stage, built into open desert in 31 days.",
          },
        },
      ],
    },
  },
  {
    slug: "electric-forest-festival",
    name: "Electric Forest",
    client: "Electric Forest",
    scale: "moments",
    venue: "Sherwood Forest · Michigan",
    year: "2024",
    yearLabel: "’24",
    scope: "Sherwood Forest · Michigan",
    heroImage: "/photos/electric-forest/hero.jpg",
    heroImageAlt:
      "Ranch Arena under a fan of blue and teal beams, the crowd packed wall to wall",
    outcome: "Stage lighting design, programming and onsite lighting direction for Electric Forest.",
    caseStudy: {
      title: "Electric Forest",
      lede: "Lighting design and show programming for Electric Forest’s stages, adapted to each year’s artists and set designs.",
      eyebrowRight: "Rothbury, Michigan",
      meta: [
        {
          key: "Client",
          value: "Electric Forest",
        },
        {
          key: "Location",
          value: "Double JJ Resort, Rothbury, Michigan",
        },
        {
          key: "Date",
          value: "PHNTM engagements documented 2019–2026; lead designer involved since 2016",
        },
        {
          key: "Services",
          value: "Lighting design · Video layout · Scenic design for Carousel Club · Show programming and technical requirements · Onsite lighting direction",
        },
        {
          key: "Collaborators",
          value: "Electric Forest production team and stage vendors",
        },
      ],
      heroImage: "/photos/electric-forest/hero.jpg",
      heroImageAlt:
        "Ranch Arena under a fan of blue and teal beams, the crowd packed wall to wall",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Electric Forest brings electronic music and jam bands to Rothbury, Michigan. We design stage lighting, prepare the programming and supply lighting directors for the festival. Our lead designer, Michael Smalley, began working on its main stages in 2016, before PHNTM was founded.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "1200912295",
          hash: "514c0c56c8",
          title: "Electric Forest, film",
        },
        {
          kind: "bleed",
          src: "/photos/electric-forest/bleed-ranch-fireworks.jpg",
          alt: "Sparks and pyro raining over the Ranch Arena stage and a vast night crowd",
          caption: {
            index: "02",
            text: "Ranch Arena, the scale end of the festival.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Each design has to work for the headliners and the other artists sharing the stage. We plan around their requirements, the set structures and the video screens. Our work has included Ranch Arena, Sherwood Court and Tripolee, along with Jubilee and Carousel Club in different years. In 2022, we also developed a new scenic design for Carousel Club, from its entrance arch to the lighting overhead.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/electric-forest/duo-sherwood-elephant.jpg",
            alt: "Sherwood Court, an illuminated elephant mapped across the stage in lasers",
          },
          right: {
            src: "/photos/electric-forest/duo-jubilee-umbrellas.jpg",
            alt: "The Jubilee stage under a vast canopy of glowing orange umbrellas",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/electric-forest/duo-ranch-smoke.jpg",
            alt: "Columns of orange CO2 smoke firing over the Ranch Arena crowd",
          },
          right: {
            src: "/photos/electric-forest/duo-sherwood-blue.jpg",
            alt: "Sherwood Court raked by a starburst of blue laser beams",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "We prepare the drawings, technical requirements and lighting files that visiting artists use during the festival. Equipment suppliers install the systems, and our lighting directors work on site to run them. The 2026 engagement covered Ranch Arena, Sherwood Court and Tripolee.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/electric-forest/bleed-ranch-daytime.jpg",
          alt: "The ornate gold Ranch Arena stage in daylight, the forest behind a sea of fans",
          caption: {
            index: "07",
            text: "The forest after dark.",
          },
        },
      ],
    },
  },
  {
    slug: "coca-cola-coachella",
    name: "Coca-Cola CokeChella",
    client: "Coca-Cola",
    scale: "moments",
    venue: "Coachella · Indio, California",
    year: "2023",
    yearLabel: "’23",
    scope: "Coachella · Coca-Cola",
    heroImage: "/photos/coca-cola-coachella/hero.jpg",
    heroImageAlt:
      "The mirrored Coke Studio room, the virtual pop star Yameii in wireframe, a 00:48 countdown on red LED walls",
    outcome:
      "A mirrored LED room for Coca-Cola's virtual concert, designed, built and operated across both Coachella weekends.",
    caseStudy: {
      title: "Coca-Cola CokeChella",
      lede: "A room of curved screens and reflections for Coca-Cola's virtual concert at Coachella.",
      eyebrowRight: "Coachella · Indio",
      meta: [
        {
          key: "Client",
          value: "Coca-Cola",
        },
        {
          key: "Location",
          value: "Coachella, Indio, California",
        },
        {
          key: "Date",
          value: "April 2023",
        },
        {
          key: "Services",
          value: "Spatial and scenic design · LED integration · Fabrication management · Playback and show control · Event production",
        },
        {
          key: "Collaborators",
          value: "Tool, content and AR · Monolith, LED · LA Fabricators, scenic · Goldenvoice",
        },
      ],
      heroImage: "/photos/coca-cola-coachella/hero.jpg",
      heroImageAlt:
        "The mirrored Coke Studio room, the virtual pop star Yameii in wireframe, a 00:48 countdown on red LED walls",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "For Coachella 2023, Coca-Cola invited festivalgoers into Coke Studio, a room where virtual pop star Yameii performed across curved LED walls. PHNTM designed the space, managed the build and ran playback through both festival weekends.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "1098387335",
          hash: "98ae8c3236",
          title: "Coca-Cola CokeChella, film",
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "A mirrored ceiling and reflective floor extended the screens above and below the crowd. We developed the drawings, coordinated the LED and scenic installation, and tested the show content before it reached the festival. Guests watched the performance from inside the ring of screens, then tried Coca-Cola products at the exit.",
              ],
            },
            {
              runs: [
                "Tool created the screen content and augmented-reality experience, which added visuals guests could view on their phones. Our crew coordinated playback with Tool's show cues and kept the room operating across six festival days. During the first weekend, the activation welcomed more than 1,500 visitors a day.",
              ],
            },
          ],
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/coca-cola-coachella/feature-galaxy.jpg",
            alt: "A guest lifts a phone into a galaxy of Coca-Cola towers and floating flowers",
          },
          fill: {
            src: "/photos/coca-cola-coachella/feature-phone-wall.jpg",
            alt: "A guest holds up a phone before the glowing Coke Studio Yameii & Friends wall",
          },
        },
        {
          kind: "bleed",
          src: "/photos/coca-cola-coachella/bleed-sky-room.jpg",
          alt: "The crowd inside the mirrored room beneath a pink-and-blue sky with Yameii overhead",
          caption: {
            index: "04",
            text: "Mirrored ceiling, reflective floor, a 360-degree world around the crowd.",
          },
        },
      ],
    },
  },

  // ===== PLATFORMS =====
  {
    slug: "mode-festival",
    name: "MODE Festival",
    client: "Flickr",
    scale: "platforms",
    venue: "Downtown Minneapolis",
    year: "2026",
    yearLabel: "’26",
    scope: "Photography festival · Flickr",
    heroImage: "/photos/mode-festival/cover-silhouette.jpg",
    heroImageAlt: "A visitor in silhouette inside a blue laser light installation at MODE",
    outcome:
      "Photography, art, and live programming across downtown Minneapolis, created with Flickr.",
    caseStudy: {
      title: "MODE Festival by Flickr",
      lede: "Flickr's photography festival, with installations, exhibitions, classes, and live music across downtown Minneapolis.",
      eyebrowRight: "Minneapolis",
      meta: [
        {
          key: "Partner",
          value: "Flickr",
        },
        {
          key: "Location",
          value: "Downtown Minneapolis",
        },
        {
          key: "Date",
          value: "September 18–20, 2026",
        },
        {
          key: "Services",
          value: "Festival identity · Site and experience design · Installation curation and production · Programming · Partnerships · Festival operations",
        },
        {
          key: "Identity collaborator",
          value: "Physical Education",
        },
      ],
      when: [
        {
          label: "When",
          value: "September 18–20, 2026",
        },
        {
          label: "Where",
          value: "Downtown Minneapolis",
        },
      ],
      cta: {
        primary: {
          label: "Visit modefestival.com",
          href: "https://modefestival.com",
        },
      },
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/mode-festival/cover-silhouette.jpg",
      heroImageAlt: "A visitor in silhouette inside a blue laser light installation at MODE",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "MODE brought photographers together to learn, make images, and explore Minneapolis. Its first edition ran September 18–20, 2026, across six blocks of Nicollet Mall and ten venues. We worked with Flickr on the festival's identity, site design, installations, programming, and production.",
              ],
            },
          ],
        },
        {
          kind: "vrow",
          film: { videoId: "1232543729", hash: "d445d672f1", title: "MODE 2026 \u00b7 Recap 1" },
          photo: { src: "/photos/mode-festival/spheres.jpg", alt: "Visitors walking through an arch of pink mirrored spheres on Nicollet Mall" },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "The streets became places to take photographs. Visitors walked through a mirror maze, looked through a pavilion of lenses, and shared images on a digital Memory Wall. Nearby, three floors of City Center held light and sound installations and photography exhibitions. Classes, workshops, and photo walks ran alongside the art, with music and After Dark events extending the program into the evening.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: { src: "/photos/mode-festival/gallery.jpg", alt: "A visitor pointing at the MODE Photographers Gallery screens" },
          right: { src: "/photos/mode-festival/laser-ring.jpg", alt: "A ring of rainbow laser light cutting through haze in a MODE installation" },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Our work connected the festival's design to the practical demands of running it across a city. We developed the identity with Physical Education, planned the sites and installations, and coordinated venues, permits, partners, and crews. Free outdoor areas let people explore without a pass, while ticketed sessions offered more time with photographers and their work. The festival recorded 12,257 visitors to its free areas over three days.",
              ],
            },
          ],
        },
        {
          kind: "trio",
          items: [
            { src: "/photos/mode-festival/umbrella.jpg", alt: "A model with a clear umbrella among hanging gold and silver reflector discs" },
            { src: "/photos/mode-festival/tubes.jpg", alt: "Diagonal light tubes receding through haze in a MODE light installation" },
            { src: "/photos/mode-festival/speaker.jpg", alt: "A photographer speaking on stage in front of an iceberg image" },
          ],
        },
        {
          kind: "vrow",
          film: { videoId: "1232543630", hash: "88abb46951", title: "MODE 2026 \u00b7 Recap 2" },
          photo: { src: "/photos/mode-festival/mirrors.jpg", alt: "Photographers reflected in a convex mirror at the MODE mirror maze" },
        },
        {
          kind: "poster",
          label: {
            left: "2026 Lineup",
            right: "Sept 18–20 · Minneapolis",
          },
          src: "/photos/mode-festival/poster-lineup.jpg",
          alt: "MODE 2026 lineup, Vince Staples, Tycho, Cory Wong, and dozens of photographers across three days in Minneapolis",
          href: "https://modefestival.com",
        },
              {
          kind: "ctaBand",
          heading: "2027 is going to be bigger than ever.",
          sub: "MODE's first edition in 2026 filled six blocks of Nicollet Mall and ten venues with installations, exhibitions, classes and photo walks, and welcomed 12,257 visitors to its free areas. Big announcements for 2027 are on the way.",
          primary: { label: "Visit modefestival.com", href: "https://modefestival.com" },
        },
      ],
    },
  },
  {
    slug: "renegade",
    name: "Renegade",
    client: "PHNTM",
    scale: "platforms",
    venue: "Los Angeles",
    year: "2025",
    yearLabel: "’25",
    scope: "Live music · Los Angeles",
    heroImage: "/photos/renegade/sunglasses.jpg",
    heroImageAlt: "The Club Renegade sign reflected in a guest's sunglasses",
    heroImagePosition: "center 30%",
    outcome:
      "Event production for Renegade, from a battery-powered skate park show to a night of fights and live music.",
    caseStudy: {
      title: "Renegade",
      lede: "Live music in unexpected places, from a Venice Beach skate park to a Los Angeles motorcycle shop.",
      eyebrowRight: "Live music · Los Angeles",
      meta: [
        {
          key: "Client",
          value: "Renegade",
        },
        {
          key: "Location",
          value: "Venice Beach Skate Park and The Bike Shed, Los Angeles",
        },
        {
          key: "Date",
          value: "2024 · 2025",
        },
        {
          key: "Services",
          value: "Event production · Technical production · Event management · Brand partnerships",
        },
        {
          key: "Collaborators",
          value: "FNT · Harley-Davidson · SOLARPUNKS · Pure Filth Sound",
        },
      ],
      cta: {
        primary: { label: "Follow for events", href: "https://www.instagram.com/renegade.nyc/" },
        secondary: { label: "Visit renegade.website", href: "https://www.renegade.website/" },
      },
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/renegade/sunglasses.jpg",
      heroImageAlt:
        "The Club Renegade sign reflected in a guest's sunglasses",
      heroImagePosition: "center 30%",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Renegade is a music and nightlife series that started in New York. PHNTM has produced events with Renegade in Los Angeles, handling the practical work of putting a show into spaces built for something else.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/renegade/venice-aerial.jpg",
          alt: "Aerial view of the crowd gathered around the bowls at Venice Beach Skate Park at sunset",
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "At Venice Beach Skate Park, Chase & Status played to a crowd gathered around the bowls. We arranged the sound around the park and worked with SOLARPUNKS and Pure Filth Sound on a battery-powered system that ran without diesel generators.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "v",
          left: {
            src: "/photos/renegade/neon-sign.jpg",
            alt: "The Club Renegade neon sign hanging from truss against palm trees at dusk",
          },
          right: {
            src: "/photos/renegade/cover-fred-again.jpg",
            alt: "Fred again.. leaning out of the truck beneath the Club Renegade neon sign",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "For FNT x Renegade at The Bike Shed, we managed production and event operations and worked with Harley-Davidson as presenting partner. A boxing ring sat inside the motorcycle venue for a night of fights, DJs and live performances by Kal Banx and YG. We coordinated the show schedule, technical setup and brand partnerships, including a motorcycle reveal during the event.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/renegade/lasers.jpg",
          alt: "Red lasers fanning out over a costumed crowd beneath a chandelier",
        },
        {
          kind: "trio",
          items: [
            { src: "/photos/renegade/park-stage.jpg", alt: "A Club Renegade DJ set in a park amphitheater, hands raised in the crowd" },
            { src: "/photos/renegade/bridge-crowd.jpg", alt: "A packed daytime Club Renegade crowd beneath a bridge" },
            { src: "/photos/renegade/warehouse.jpg", alt: "A warehouse crowd facing the Club Renegade truck stage" },
          ],
        },
              {
          kind: "ctaBand",
          heading: "2027 is going to be bigger than ever.",
          sub: "So far, Renegade has taken over Venice Beach Skate Park with a battery-powered show and turned The Bike Shed into a night of fights, DJs and live performances. In 2027, expect Renegades popping up all over.",
          primary: { label: "@renegade.nyc", href: "https://www.instagram.com/renegade.nyc/" },
          secondary: { label: "renegade.website", href: "https://www.renegade.website/" },
        },
      ],
    },
  },
  {
    slug: "martin-garrix-world-tour",
    name: "Martin Garrix World Tour",
    client: "Martin Garrix",
    scale: "platforms",
    venue: "Worldwide",
    year: "2026",
    yearLabel: "’26",
    scope: "Touring show",
    heroImage: "/photos/martin-garrix.webp",
    heroImageAlt: "Martin Garrix performing on a towering scaffold stage",
    outcome:
      "Show design and touring production support for Martin Garrix, from festival stages to full arena shows.",
    caseStudy: {
      title: "Martin Garrix World Tour",
      lede: "Show design, programming and tour production support for Martin Garrix across arenas, festivals and residencies.",
      eyebrowRight: "Touring show · Team relationship since 2015",
      meta: [
        {
          key: "Client",
          value: "Martin Garrix",
        },
        {
          key: "Location",
          value: "Worldwide",
        },
        {
          key: "Date",
          value: "2026 · founding team since 2015",
        },
        {
          key: "Services",
          value: "Show design · Lighting and video programming · Video system design · Production planning · Tour coordination",
        },
        {
          key: "Collaborators",
          value: "All of it Now",
        },
      ],
      when: [
        {
          label: "Show",
          value: "Point of View · 2026",
        },
        {
          label: "Team",
          value: "Founding team since 2015",
        },
      ],
      cta: {
        primary: {
          label: "See tour dates",
          href: "https://martingarrix.com/tour/",
        },
      },
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/martin-garrix-world-tour/hero.webp",
      heroImageAlt:
        "Martin Garrix on a towering scaffold stage under a fan of beams",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Our founding team has worked on Martin Garrix’s live show since 2015, before PHNTM was founded. The relationship spans show design, lighting and video programming, and the production planning that takes the show between venues.",
              ],
            },
            {
              runs: [
                "For the 2026 Point of View show, we developed a system that could adapt to a full touring stage or a festival setup. Lighting, video, lasers and live cameras were programmed around a common set of show cues, with different versions for each stage configuration.",
              ],
            },
            {
              runs: [
                "With All of it Now, we designed the video system in layers, from a back wall to Garrix’s plus-shaped screens and a three-dimensional LED grid. The touring work also includes technical requirements for each venue, coordination with local production teams and crew planning.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/martin-garrix-world-tour/bleed-cross.jpg",
          alt: "Martin Garrix framed in a giant black-and-white cross of LED, a full crowd below",
          position: "center 30%",
          caption: {
            index: "02",
            text: "One show system, adapted for arena and festival stages.",
          },
        },
        {
          kind: "duo",
          variant: "v",
          left: {
            src: "/photos/martin-garrix-world-tour/duo-lasers.jpg",
            alt: "Green and violet lasers fan over the crowd in a mirrored star",
          },
          right: {
            src: "/photos/martin-garrix-world-tour/duo-scaffold.jpg",
            alt: "Garrix lit white inside a towering scaffold of light and smoke",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/martin-garrix-world-tour/duo-cyan.jpg",
            alt: "The towering LED scaffold set washed in cyan, Garrix center stage",
          },
          right: {
            src: "/photos/martin-garrix-world-tour/duo-blue-beams.jpg",
            alt: "A vast fan of blue beams over the decks and the crowd",
          },
        },
        {
          kind: "bleed",
          src: "/photos/martin-garrix-world-tour/bleed-laser-ceiling.jpg",
          alt: "A cathedral of blue laser lines crossing over a packed arena floor",
          position: "center 40%",
          caption: {
            index: "07",
            text: "The Point of View show in an arena setting.",
          },
        },
      ],
    },
  },
  {
    slug: "tenderfest",
    name: "TenderFest",
    client: "TenderFest",
    scale: "platforms",
    venue: "Los Angeles · Chicago",
    year: "2026",
    yearLabel: "’26",
    scope: "Food festival",
    heroImage: "/photos/tenderfest/inflatable-chicken.jpg",
    heroImageAlt: "A giant inflatable TenderFest chicken above the entry line at Navy Pier, Chicago",
    outcome: "Festival design and production for TenderFest's 2026 events in Los Angeles and Chicago.",
    caseStudy: {
      title: "TenderFest",
      lede: "A chicken tender festival with chef competitions, sauce tastings, and local restaurants in Los Angeles and Chicago.",
      eyebrowRight: "Los Angeles and Chicago",
      meta: [
        {
          key: "Platform",
          value: "TenderFest",
        },
        {
          key: "Location",
          value: "The Wallis, Beverly Hills · Navy Pier, Chicago",
        },
        {
          key: "Dates",
          value: "September 19 and October 10, 2026",
        },
        {
          key: "Services",
          value: "Brand and website design · Site design · Festival production · Food and vendor operations · Programming and talent · Sponsor experiences · Content and reporting",
        },
        {
          key: "Partners",
          value: "Live Nation in Chicago · Heinz · Bilt · Cash App and Square · EJ Gallo",
        },
      ],
      cta: {
        primary: { label: "Follow @tenderfest", href: "https://www.instagram.com/tenderfest/" },
      },
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/tenderfest/inflatable-chicken.jpg",
      heroImageAlt: "A giant inflatable TenderFest chicken above the entry line at Navy Pier, Chicago",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "TenderFest brings chefs, restaurants, and chicken tender fans together for a day of food and competition. In 2026, we produced its events at The Wallis in Beverly Hills and Navy Pier in Chicago, working with the TenderFest team on the brand, site design, programming, and operations.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/tenderfest/navy-pier-aerial.jpg",
          alt: "TenderFest tents and crowds on Navy Pier beside Lake Michigan",
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "At the center of each event was the conTENDER Cup, with chefs competing for the judges' pick and guests voting for a separate crowd favorite. Around it were restaurant stalls, sauce tastings, music, and partner experiences. In Chicago, guests could visit the Sauce Vault or take home a Heinz bottle dipped in wax.",
              ],
            },
          ],
        },
        {
          kind: "trio",
          items: [
            { src: "/photos/tenderfest/la-chickens.jpg", alt: "TenderFest chickens and roller-skating performers on the red carpet in Beverly Hills" },
            { src: "/photos/tenderfest/la-stilt-walker.jpg", alt: "A stilt walker and chicken mascot beside a Heinz TenderFest sculpture at The Wallis" },
            { src: "/photos/tenderfest/la-vip.jpg", alt: "Two VIP guests tasting tenders in front of the Chimmelier stall in Los Angeles" },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: { src: "/photos/tenderfest/heinz-box.jpg", alt: "A TenderFest tasting box with four Heinz sauces" },
          right: { src: "/photos/tenderfest/chicago-performers.jpg", alt: "Two TenderFest performers posing on a flower-lined wall in Chicago" },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "We managed the production behind each stop, from vendor coordination and site plans to hosts, judges, crews, and sponsor installations. The brand and event format stayed consistent while the restaurants and lineup changed with the city. Chef Jaz of Jitlada won the Los Angeles Cup; Manny's Deli took the title in Chicago, where we worked with Live Nation.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/tenderfest/chicago-crowd.jpg",
          alt: "Fans cheering at the barrier during the conTENDER Cup in Chicago",
        },
              {
          kind: "ctaBand",
          heading: "2027 is going to be bigger than ever.",
          sub: "In 2026, TenderFest brought the conTENDER Cup to The Wallis in Beverly Hills and Navy Pier in Chicago, with chefs, restaurants, sauce tastings and partners including Heinz. In 2027, TenderFest goes on a full national tour.",
          primary: { label: "Follow @tenderfest", href: "https://www.instagram.com/tenderfest/" },
        },
      ],
    },
  },
  {
    slug: "camp",
    name: "CAMP",
    client: "PHNTM",
    scale: "platforms",
    venue: "Illuminarium · Las Vegas",
    year: "2024",
    yearLabel: "’24",
    scope: "Dining experience · Alchemist",
    heroImage: "/photos/camp.jpg",
    heroImageAlt:
      "CAMP, violinist in a projection-mapped waveform environment",
    outcome:
      "A dining experience with Alchemist, with changing projections, live performance and an interactive floor.",
    caseStudy: {
      title: "CAMP",
      lede: "A three-night dining experience with Alchemist, in a room that changed around each course.",
      eyebrowRight: "Illuminarium · Las Vegas",
      meta: [
        {
          key: "Platform",
          value: "CAMP",
        },
        {
          key: "Chef partner",
          value: "Alchemist, Copenhagen",
        },
        {
          key: "Location",
          value: "Illuminarium, Las Vegas",
        },
        {
          key: "Date",
          value: "February 8–10, 2024",
        },
        {
          key: "Services",
          value: "Experience design · Room and furniture design · Interactive content · Show direction · Kitchen and hospitality production",
        },
        {
          key: "Collaborators",
          value: "Alchemist · Illuminarium · DarkMatter · Allsets / HotStrike",
        },
      ],
      when: [
        {
          label: "Debut",
          value: "Super Bowl · Las Vegas",
        },
        {
          label: "Dates",
          value: "February 8–10, 2024",
        },
        {
          label: "Returns",
          value: "2027",
        },
      ],
      cta: {
        primary: { label: "See past editions", href: "https://www.instagram.com/its.just.camp/" },
        secondary: { label: "@its.just.camp", href: "https://www.instagram.com/its.just.camp/" },
      },
      heroAspectRatio: "3 / 2",
      heroImage: "/photos/camp/hero.jpg",
      heroImageAlt:
        "A cloaked violinist alone in a circle of light, the room mapped with rippling sound waves",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "CAMP's first edition brought Copenhagen's Alchemist to Las Vegas for three nights over Super Bowl weekend. PHNTM developed the guest experience and produced the event at Illuminarium, designing the room, custom tables and show around the restaurant's menu.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "924730880",
          hash: "8f10e2b219",
          title: "CAMP · film",
        },
        {
          kind: "bleed",
          src: "/photos/camp/bleed-trio.jpg",
          alt: "A string trio plays at the center of a room mapped in red and blue waveforms, diners all around",
          caption: {
            index: "02",
            text: "The room becomes the performance: music, light, and the meal as one.",
          },
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/camp/feature-chef.jpg",
            alt: "A chef leans in to talk with guests at their candlelit table",
          },
          fill: {
            src: "/photos/camp/feature-wine.jpg",
            alt: "Wine poured across a long table set with crystal and plated courses",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Using Illuminarium's existing projection system, we adapted Alchemist's visuals and sound to the space and developed an interactive floor with DarkMatter. Underwater scenes and cherry blossoms surrounded the tables, while parts of the floor responded to guests and servers moving through the room.",
              ],
            },
            {
              runs: [
                "We timed the changing scenes, live music and dance performances to the kitchen's service. We also coordinated kitchen production, hospitality and travel for the Alchemist team. The evening moved from cocktails in the lounge to dinner, ending with a glowing cocktail served in the dark.",
              ],
            },
          ],
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/camp/duo-lava.jpg",
            alt: "Diners along a bar as the room glows molten red and orange",
          },
          right: {
            src: "/photos/camp/duo-galaxy.jpg",
            alt: "The dining room set within a deep violet starfield projection",
          },
        },
              {
          kind: "ctaBand",
          heading: "CAMP relaunches in 2027.",
          sub: "CAMP pairs a celebrated restaurant with a room built around its menu: projection, sound, live music, dance and an interactive floor, all timed to the kitchen's service. Its debut brought Alchemist to Las Vegas for Super Bowl weekend. In 2027 it returns bigger than ever, with dinner served as a show.",
          primary: { label: "Follow @its.just.camp", href: "https://www.instagram.com/its.just.camp/" },
        },
      ],
    },
  },

  // ===== VENUES =====
  {
    slug: "riot-games-arena",
    name: "Riot Games Arena",
    client: "Riot Games",
    scale: "venues",
    venue: "Los Angeles · Permanent",
    year: "2023",
    yearLabel: "’23",
    scope: "Los Angeles · Permanent",
    heroImage: "/photos/riot-games-arena.webp",
    heroImageAlt: "Riot Games Arena, League of Legends broadcast stage",
    outcome: "Arena and studio design for League of Legends and Valorant in Los Angeles.",
    caseStudy: {
      title: "Riot Games Arena",
      lede: "An arena and broadcast studios designed to host League of Legends and Valorant.",
      eyebrowRight: "Los Angeles",
      meta: [
        {
          key: "Client",
          value: "Riot Games",
        },
        {
          key: "Location",
          value: "Los Angeles",
        },
        {
          key: "Date",
          value: "September 2022–June 2023",
        },
        {
          key: "Services",
          value: "Arena and studio design · Lighting design and programming · LED integration · Fabrication management · Installation and technical handover",
        },
        {
          key: "Collaborators",
          value: "Riot Games creative and production teams",
        },
      ],
      heroImage: "/photos/riot-games-arena/hero.jpg",
      heroImageAlt:
        "The arena split blue and red for Cloud9 versus 100 Thieves, a full crowd watching",
      sections: [
        {
          kind: "block",
          label: "",
          prose: [
            {
              size: "big",
              runs: [
                "Riot Games needed its Los Angeles arena to host both the League of Legends Championship Series and Valorant’s VCT Americas. Each league needed its own stage layout, lighting and on-screen identity. PHNTM redesigned the arena and its supporting studios so the space could accommodate both.",
              ],
            },
          ],
        },
        {
          kind: "film",
          videoId: "856603251",
          hash: "b0a224c185",
          title: "Riot Games Arena, film",
        },
        {
          kind: "bleed",
          src: "/photos/riot-games-arena/bleed-valorant.jpg",
          alt: "The Valorant stage configuration, player desks under a white play-button screen in red",
          caption: {
            index: "02",
            text: "League of Legends one night, Valorant the next, out of the same room.",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "Working with Riot’s creative team, we developed the designs and technical drawings, then managed fabrication and installation of the stage, lighting and LED systems. Player desks could change position, and separate lighting and video setups gave each league a distinct look. The work also covered the analyst studio and designs for the features room.",
              ],
            },
          ],
        },
        {
          kind: "feature",
          tall: {
            src: "/photos/riot-games-arena/feature-desk.jpg",
            alt: "The analyst desk lit in neon under the VCT Americas mark",
          },
          fill: {
            src: "/photos/riot-games-arena/feature-couch.jpg",
            alt: "The League broadcast couch set, hosts mid-show",
          },
        },
        {
          kind: "duo",
          variant: "h",
          left: {
            src: "/photos/riot-games-arena/duo-league.jpg",
            alt: "The League broadcast set, hosts running a streamer tier list on the wall screen",
          },
          right: {
            src: "/photos/riot-games-arena/duo-vct.jpg",
            alt: "The VCT Americas Playoffs stage, blue and red, the mark on the floor",
          },
        },
        {
          kind: "block",
          label: "",
          prose: [
            {
              runs: [
                "The LCS opened its 2023 season in the new arena on January 26. We supplied drawings, programming files and operating documentation for Riot’s crew, then continued with VCT programming and additional installations through June.",
              ],
            },
          ],
        },
        {
          kind: "bleed",
          src: "/photos/riot-games-arena/bleed-red-crowd.jpg",
          alt: "The Valorant layout mid-show, 100 Thieves versus FURIA, the crowd bathed in red",
          position: "center 40%",
          caption: {
            index: "07",
            text: "The same room, hours later, running Valorant for a different crowd.",
          },
        },
      ],
    },
  },
];

// Display order for the Moments group on the work grid. Slugs not listed here
// fall to the end. Platforms and Venues keep their array order.
const MOMENTS_ORDER: string[] = [
  "usmnt-wc26-roster-reveal",
  "cartier-met-gala",
  "chase-sapphire-speedway",
  "coca-cola-y3000-sphere",
  "reebok-the-other-side",
  "dakar-rally-closing-ceremony",
  "free-larry-hoover",
  "aku-world",
  "gq-super-bowl-party",
  "bose-stevie-soundbar",
  "donda-2",
  "fanatics-socials",
  "electric-forest-festival",
  "rabbit-r1-launch",
  "sunday-service",
  "redbull-enigma-185",
  "coca-cola-coachella",
  "yeezy-gap",
];

export const projects: Project[] = (() => {
  const orderMap = new Map(MOMENTS_ORDER.map((slug, i) => [slug, i]));
  const moments = _projectsRaw
    .filter((p) => p.scale === "moments")
    .sort(
      (a, b) =>
        (orderMap.get(a.slug) ?? Number.MAX_SAFE_INTEGER) -
        (orderMap.get(b.slug) ?? Number.MAX_SAFE_INTEGER)
    );
  const others = _projectsRaw.filter((p) => p.scale !== "moments");
  return [...moments, ...others];
})();

export const projectsBySlug: Record<string, Project> = Object.fromEntries(
  projects.map((p) => [p.slug, p])
);

export const partners = [
  "Coca-Cola",
  "Cartier",
  "Riot Games",
  "Red Bull",
  "Bose",
  "Reebok",
  "Chase",
  "GQ",
  "Fanatics",
  "U.S. Soccer",
  "Live Nation",
  "Yeezy Gap",
  "Martin Garrix",
  "Dakar Rally",
  "Flickr",
  "FIFA",
];

export const openRoles = [
  {
    title: "Head of Hospitality",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20Head%20of%20Hospitality",
  },
  {
    title: "AI Tools Director",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20AI%20Tools%20Director",
  },
  {
    title: "Business Affairs Coordinator",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20Business%20Affairs%20Coordinator",
  },
  {
    title: "Marketing Director",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20Marketing%20Director",
  },
  {
    title: "HR Director",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20HR%20Director",
  },
  {
    title: "Executive Producers",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20Executive%20Producers",
  },
  {
    title: "Client Services Leads",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20Client%20Services%20Leads",
  },
  {
    title: "Interactive Director",
    location: "Remote / US",
    type: "Contract",
    mailto:
      "mailto:careers@phntm.com?subject=PHNTM%20Application%3A%20Interactive%20Director",
  },
];

export function nextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i === -1) return projects[0];
  return projects[(i + 1) % projects.length];
}

export function projectsForScale(scale: Scale): Project[] {
  return projects.filter((p) => p.scale === scale);
}
