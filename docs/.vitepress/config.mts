import { defineConfig } from 'vitepress';

const repo = 'https://github.com/tommasomeli/prisma-generator-nestjs-dto';

export default defineConfig({
    title: 'Prisma Generator NestJS DTO',
    description: 'NestJS DTOs and Zod schemas from your Prisma schema, for Prisma 5-7 and Prisma ORM 8.',
    // Served from GitHub Pages under the repository name.
    base: '/prisma-generator-nestjs-dto/',
    cleanUrls: true,
    lastUpdated: true,
    // Internal design notes stay in the repository, out of the site.
    srcExclude: ['prisma-8-plan.md'],
    themeConfig: {
        nav: [
            { text: 'Guide', link: '/guide/getting-started' },
            { text: 'Reference', link: '/reference/configuration' },
            { text: 'Changelog', link: `${repo}/blob/main/CHANGELOG.md` }
        ],
        sidebar: [
            {
                text: 'Guide',
                items: [
                    { text: 'Getting started', link: '/guide/getting-started' },
                    { text: 'Prisma ORM 8', link: '/guide/prisma-8' },
                    { text: 'Zod mode', link: '/guide/zod' },
                    { text: 'Plugin system', link: '/guide/plugins' }
                ]
            },
            {
                text: 'Reference',
                items: [
                    { text: 'Configuration', link: '/reference/configuration' },
                    { text: 'Annotations', link: '/reference/annotations' },
                    { text: 'Extra features', link: '/reference/extra-features' },
                    { text: 'External config file', link: '/reference/config-file' },
                    { text: 'Manifest output', link: '/reference/manifest' }
                ]
            },
            { text: 'Comparison', link: '/comparison' }
        ],
        socialLinks: [
            { icon: 'github', link: repo },
            { icon: 'npm', link: 'https://www.npmjs.com/package/@tommasomeli/prisma-generator-nestjs-dto' }
        ],
        editLink: { pattern: `${repo}/edit/main/docs/:path` },
        search: { provider: 'local' },
        footer: { message: 'Released under the MIT License.' }
    }
});
