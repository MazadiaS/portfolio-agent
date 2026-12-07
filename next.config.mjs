/** @type {import('next').NextConfig} */
const nextConfig = {
  // Make sure the knowledge base ships with the serverless function on Vercel.
  outputFileTracingIncludes: {
    "/api/chat": ["./knowledge/**/*"],
  },
};

export default nextConfig;
