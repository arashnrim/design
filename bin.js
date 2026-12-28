#!/usr/bin/env node
// For sites that don't use Astro: `design-fonts <directory>`
import { fetchGeneralSans } from "./general-sans.js";

await fetchGeneralSans(process.argv[2]);
