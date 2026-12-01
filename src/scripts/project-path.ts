const PROJECT_PATH = /^\/projects\/([a-z0-9-]+)\/?$/;

export function projectSlugFromPath(pathname: string): string | null {
  const match = PROJECT_PATH.exec(pathname);
  return match ? match[1] : null;
}
