import type { NextConfig } from "next";
import { listingRewrites } from "./lib/listing-routes";

const nextConfig: NextConfig = {
	devIndicators: false,
	cacheComponents: true,
	partialPrefetching: true,
	images: {
		unoptimized: true,
	},
	async rewrites() {
		return { beforeFiles: listingRewrites(), afterFiles: [], fallback: [] };
	},
};

export default nextConfig;
