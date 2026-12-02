/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org" }],
  },
  // The TV launcher supplies only this computer's private IPv4 addresses.
  // No wildcards or external hosts are allowed for development assets.
  allowedDevOrigins: (process.env.REEL_DEV_LAN_HOSTS || '').split(',').filter(ip => /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)[\d.]+$/.test(ip) && ip.split('.').length === 4 && ip.split('.').every(n => /^\d{1,3}$/.test(n) && Number(n) <= 255)),
};
export default nextConfig;
