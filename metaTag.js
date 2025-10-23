export function getTags({ title, description,
  imageUrl = "https://firebasestorage.googleapis.com/v0/b/muslim-terminal.appspot.com/o/screenshots%2Fintercom.png?alt=media&token=c6270f7f-c307-4e7d-9ee4-cba7135595de",
  siteName = 'Interconnect Overseas Recruitment', locale = 'en_US', type = 'website' }) {
  return {
    title,
    description,
    keywords: ['Human Resource', 'Labour Exportation Uganda'],
    authors: [{ name: 'Interconnect Overseas Recruitment' }],
    openGraph: {
      title,
      description,
      url: "https://interconnectoverseas.com/",
      siteName,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: description,
        },
      ],
      locale,
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}