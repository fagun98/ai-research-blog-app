import brandConfig from "@/config/brand.json";
import { DEFAULT_SITE_URL } from "@/lib/site";

export const EXAMPLE_PATH = "blog-starter";
export const CMS_NAME = "Supabase";

export const BRAND_CONFIG = brandConfig;
export const BRAND_NAME = brandConfig.brandName;
export const TAGLINE = brandConfig.tagline;
export const SITE_DESCRIPTION = brandConfig.description;
export const HOME_OG_IMAGE_URL =
  brandConfig.coverImage || "/assets/blog/default-cover.jpg";
export const DEFAULT_COVER = "/assets/blog/default-cover.jpg";
export const SITE_URL_FALLBACK = DEFAULT_SITE_URL;
