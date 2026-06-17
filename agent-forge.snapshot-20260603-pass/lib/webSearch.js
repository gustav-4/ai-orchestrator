export async function getLatestNpmVersion(packageName) {
  const res = await fetch(`https://registry.npmjs.org/${packageName}`);

  if (!res.ok) {
    throw new Error("Failed to fetch npm registry data");
  }

  const data = await res.json();
  return data["dist-tags"].latest;
}

export async function fetchJson(url) {
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}`);
  }

  return await res.json();
}