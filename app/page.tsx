import PixelGame from '@/components/PixelGame';

export default function Home() {
  const siteUrl = 'https://www.flipprx.app';
  const ogBannerUrl = `${siteUrl}/og-flipprx-v2.png`;
  const iconUrl = `${siteUrl}/icon-512.png`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'FLIPPRX',
        url: `${siteUrl}/`,
        logo: {
          '@type': 'ImageObject',
          url: iconUrl,
          width: 512,
          height: 512,
        },
        sameAs: [
          'https://x.com/flipprx',
          'https://github.com/cryptoprx/flipprxpixel',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: 'FLIPPRX',
        alternateName: 'FLIPPRX Pixel Platformer',
        description:
          'Free 16-bit retro pixel platformer on Web, PWA, and Android. Flip the Grid across 10 stages with FLIP, TURBO, and TANK.',
        publisher: { '@id': `${siteUrl}/#organization` },
        inLanguage: 'en-US',
      },
      {
        '@type': ['VideoGame', 'WebApplication'],
        '@id': `${siteUrl}/#game`,
        name: 'FLIPPRX',
        alternateName: 'FLIPPRX 2.0 — Flip the Grid',
        description:
          'FLIPPRX is a free 16-bit retro pixel platformer featuring 3 playable heroes (FLIP, TURBO, and TANK), 4 synth-chart biomes, 10 sequential arcade stages, trading candlestick platforms, FUD Bear-Bots, and multi-phase Boss Battles against Emperor Viper and Overlord Rektus.',
        url: `${siteUrl}/`,
        image: [ogBannerUrl, iconUrl],
        screenshot: {
          '@type': 'ImageObject',
          url: ogBannerUrl,
          width: 1200,
          height: 630,
          caption: 'FLIPPRX 2.0 gameplay showcase with 3 heroes, trading candlestick pillars, and bosses',
        },
        author: { '@id': `${siteUrl}/#organization` },
        publisher: { '@id': `${siteUrl}/#organization` },
        genre: ['Platformer', 'Retro', 'Arcade', 'Action', 'Pixel Art'],
        gamePlatform: ['Web Browser', 'Mobile Web', 'Progressive Web App', 'Android'],
        playMode: 'SinglePlayer',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Web, Android, iOS, Windows, macOS, Linux',
        browserRequirements: 'Requires HTML5 Canvas and JavaScript',
        softwareVersion: '2.0',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: `${siteUrl}/`,
        },
        character: [
          {
            '@type': 'Person',
            name: 'FLIP',
            description:
              'Classic balanced hero armed with Invincible Shadow Dash and Double Jump.',
          },
          {
            '@type': 'Person',
            name: 'TURBO',
            description:
              'High-speed runner featuring Turbo Air-Slide and automatic FLIP Token Magnet.',
          },
          {
            '@type': 'Person',
            name: 'TANK',
            description:
              'Heavy powerhouse equipped with Meteor Slam shockwaves that crush armored crates and deal double boss damage.',
          },
          {
            '@type': 'Person',
            name: 'Emperor Viper',
            description:
              'Mid-campaign Cyber Liquidation boss firing multi-angle venom barrages.',
          },
          {
            '@type': 'Person',
            name: 'Overlord Rektus',
            description:
              'Final Stage 10 Citadel boss with an enraged Phase 2 arena meltdown.',
          },
        ],
        numberOfPlayers: {
          '@type': 'QuantitativeValue',
          minValue: 1,
          maxValue: 1,
        },
        inLanguage: 'en-US',
        datePublished: '2025-01-16',
        dateModified: '2026-12-22',
        keywords:
          'FLIPPRX, retro pixel platformer, free browser game, 16-bit arcade game, Android platformer, boss battle game, HTML5 game, PWA game',
      },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <section className="sr-only" aria-label="About FLIPPRX Pixel Platformer">
        <h1>FLIPPRX — Free 16-Bit Retro Pixel Platformer</h1>
        <p>
          Flip the Grid in FLIPPRX 2.0, a fast-paced 16-bit pixel art arcade platformer playable
          free on Desktop Web, Mobile PWA, and Android. Conquer all 10 sequential stages across 4
          vibrant synth-chart biomes — Green District, Dump Canyon, Darknet Alley, and the Citadel
          of Rektus.
        </p>
        <h2>3 Playable Heroes</h2>
        <ul>
          <li>
            <strong>FLIP</strong>: Shadow Dash and Double Jump for precision platforming.
          </li>
          <li>
            <strong>TURBO</strong>: High-speed movement with Turbo Air-Slide and FLIP Token Magnet.
          </li>
          <li>
            <strong>TANK</strong>: Meteor Slam ground-pound shockwave that crushes crates and deals
            massive boss damage.
          </li>
        </ul>
        <h2>Boss Battles &amp; Controls</h2>
        <p>
          Battle FUD Bear-Bots, Cyber Liquidation Vipers, Emperor Viper, and Overlord Rektus to
          launch the Bull Beacon Rocket. Play with Arrow Keys or WASD, Space to Jump, Shift or X to
          Dash/Slam, F to fire the Water Blaster, or full responsive mobile touch controls.
        </p>
      </section>
      <PixelGame />
    </main>
  );
}
