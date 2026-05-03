/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/chat-cards',
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}
export default nextConfig