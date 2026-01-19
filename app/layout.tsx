import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'GDP per Capita Comparison Tool (Nominal vs PPP) | CapitaGraph',
    description: 'Compare GDP per capita across countries using both Nominal and Purchasing Power Parity (PPP) metrics. Interactive charts, historical data from 1980-2023, and side-by-side country comparisons to understand global economic wealth distribution.',
    keywords: [
        'GDP per capita',
        'nominal GDP',
        'PPP',
        'purchasing power parity',
        'country comparison',
        'economic data',
        'world economy',
        'GDP chart',
        'income comparison',
        'living standards',
        'economic indicators',
        'global wealth',
        'country GDP ranking',
        'economic visualization'
    ],
    authors: [{ name: 'CapitaGraph' }],
    creator: 'CapitaGraph',
    publisher: 'CapitaGraph',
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
    openGraph: {
        type: 'website',
        locale: 'en_US',
        siteName: 'CapitaGraph',
        title: 'GDP per Capita Comparison Tool (Nominal vs PPP) | CapitaGraph',
        description: 'Interactive tool to compare GDP per capita across countries. Visualize Nominal GDP vs PPP data with charts and historical trends from 1980 to 2023.',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'GDP per Capita Comparison Tool | CapitaGraph',
        description: 'Compare GDP per capita (Nominal vs PPP) across countries with interactive charts and historical data.',
    },
    alternates: {
        canonical: '/',
    },
    category: 'Economics',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <head>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'WebApplication',
                            name: 'CapitaGraph',
                            description: 'Compare GDP per capita across countries using Nominal and PPP metrics with interactive visualizations.',
                            applicationCategory: 'BusinessApplication',
                            operatingSystem: 'Any',
                            offers: {
                                '@type': 'Offer',
                                price: '0',
                                priceCurrency: 'USD',
                            },
                            featureList: [
                                'GDP per capita comparison',
                                'Nominal vs PPP visualization',
                                'Historical data from 1980-2023',
                                'Interactive country selection',
                                'Side-by-side country comparison'
                            ],
                        }),
                    }}
                />
            </head>
            <body className={inter.className}>{children}</body>
        </html>
    );
}
