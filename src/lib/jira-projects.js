/** Normalise a Jira project list into plain rows. */

export function normalizeProjects(data) {
  const raw = Array.isArray(data) ? data : data?.projects ?? [];
  return raw
    .filter((project) => project && project.key)
    .map((project) => ({
      key: String(project.key),
      name: project.name ?? project.key,
      projectType: project.projectTypeKey ?? null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}