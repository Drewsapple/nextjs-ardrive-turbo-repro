import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  webpack: (config, { isServer, webpack }) => {
    // Only configure polyfills for client-side bundles
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        crypto: require.resolve("crypto-browserify"),
        stream: require.resolve("stream-browserify"),
        buffer: require.resolve("buffer"),
        process: require.resolve("process/browser"),
        fs: false,
        net: false,
        tls: false,
      };

      // Provide global process and Buffer
      config.plugins.push(
        new webpack.ProvidePlugin({
          process: "process/browser",
          Buffer: ["buffer", "Buffer"],
        })
      );

      // Handle node: protocol imports (e.g., node:stream, node:crypto)
      // This is needed for ArDrive Turbo SDK compatibility
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /^node:/,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (resource: any) => {
            const module = resource.request.replace(/^node:/, "");
            const fallbackMap: Record<string, string> = {
              crypto: "crypto-browserify",
              stream: "stream-browserify",
              buffer: "buffer",
              process: "process/browser",
            };
            resource.request = fallbackMap[module] || module;
          }
        )
      );
    }

    return config;
  },
};

export default nextConfig;
