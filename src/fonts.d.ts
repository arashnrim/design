/**
 * Downloads General Sans into `directory`, unless it's already there, and
 * returns the paths to its files. Throws if it can't, so that a site never goes
 * live without its font. Don't commit the files!
 */
export declare function fetchGeneralSans(
  directory: string,
): Promise<{ normal: string; italic: string }>;
