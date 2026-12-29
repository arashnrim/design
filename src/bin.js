#!/usr/bin/env node
import { fetchGeneralSans } from "./fonts.js";

await fetchGeneralSans(process.argv[2]);
