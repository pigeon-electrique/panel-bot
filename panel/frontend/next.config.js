/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration pour l'export statique
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  // Désactiver les rewrites en production (servi par Fastify)
  // Les API calls iront directement au backend via les routes relatives
}

module.exports = nextConfig