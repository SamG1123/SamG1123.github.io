const projectGrid = document.getElementById('projectGrid');
const projectsStatus = document.getElementById('projectsStatus');
const githubUsername = 'SamG1123';

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
};

const fetchPublicRepositories = async () => {
  const repositories = [];
  let page = 1;

  while (true) {
    const pageRepositories = await fetchJson(
      `https://api.github.com/users/${githubUsername}/repos?type=public&sort=updated&per_page=100&page=${page}`,
    );
    if (!Array.isArray(pageRepositories)) {
      throw new Error('GitHub returned an unexpected repository list.');
    }
    repositories.push(...pageRepositories);
    if (pageRepositories.length < 100) break;
    page += 1;
  }

  return repositories.filter((repository) => !repository.fork);
};

const makeLink = (href, text) => {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.textContent = text;
  return link;
};

const createProjectCard = (repository, overrides) => {
  const override = overrides[repository.name.toLowerCase()] || {};
  const row = document.createElement('li');
  row.className = 'repo';

  const head = document.createElement('div');
  head.className = 'repo__head';
  const title = document.createElement('h2');
  title.textContent = override.title || repository.name;
  const meta = document.createElement('p');
  meta.className = 'repo__meta';
  const language = document.createElement('span');
  language.textContent = repository.language || 'No main language';
  const updated = document.createElement('time');
  updated.dateTime = repository.pushed_at || repository.updated_at;
  updated.textContent = `Updated ${new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(new Date(updated.dateTime))}`;
  meta.append(language, updated);
  head.append(title, meta);

  const body = document.createElement('div');
  body.className = 'repo__body';
  const descriptionText = override.description || repository.description;
  if (descriptionText) {
    const description = document.createElement('p');
    description.textContent = descriptionText;
    body.append(description);
  }
  const links = document.createElement('p');
  links.className = 'repo__links';
  links.append(makeLink(repository.html_url, 'Source on GitHub'));
  if (repository.homepage) links.append(makeLink(repository.homepage, 'Live site'));
  body.append(links);
  row.append(head, body);

  if (override.image) {
    const figure = document.createElement('figure');
    figure.className = 'shot repo__shot';
    const image = document.createElement('img');
    image.alt = `Screenshot of ${title.textContent}`;
    image.loading = 'lazy';
    image.src = override.image;
    image.addEventListener('error', () => {
      figure.remove();
    }, { once: true });
    figure.append(image);
    row.append(figure);
  }
  return row;
};

const loadProjects = async () => {
  projectGrid.setAttribute('aria-busy', 'true');
  projectsStatus.textContent = 'Loading projects from GitHub…';

  try {
    const [repositories, configuration] = await Promise.all([
      fetchPublicRepositories(),
      fetchJson('projects.json'),
    ]);
    if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) {
      throw new Error('The project descriptions and image settings are not valid.');
    }

    const overrides = Object.fromEntries(Object.entries(configuration).map(([name, details]) => {
      if (!details || typeof details !== 'object' || Array.isArray(details)) {
        throw new Error(`Project settings for "${name}" must be an object.`);
      }
      if (details.description !== undefined && typeof details.description !== 'string') {
        throw new Error(`The description for "${name}" must be text.`);
      }
      if (details.title !== undefined && typeof details.title !== 'string') {
        throw new Error(`The title for "${name}" must be text.`);
      }
      if (details.hidden !== undefined && typeof details.hidden !== 'boolean') {
        throw new Error(`"hidden" for "${name}" must be true or false.`);
      }
      if (details.image !== undefined && typeof details.image !== 'string') {
        throw new Error(`The image for "${name}" must be a URL or file path.`);
      }
      return [name.toLowerCase(), details];
    }));
    // Written-up projects (listed in projects.json) first, in that file's order; then the rest by latest push.
    const writtenUp = Object.keys(overrides);
    const rank = (repository) => {
      const index = writtenUp.indexOf(repository.name.toLowerCase());
      return index === -1 ? Infinity : index;
    };
    const lastActivity = (repository) => repository.pushed_at || repository.updated_at || '';
    const shown = repositories
      .filter((repository) => !overrides[repository.name.toLowerCase()]?.hidden)
      .sort((a, b) => (rank(a) - rank(b)) || lastActivity(b).localeCompare(lastActivity(a)));

    const fragment = document.createDocumentFragment();
    shown.forEach((repository) => {
      fragment.append(createProjectCard(repository, overrides));
    });
    projectGrid.replaceChildren(fragment);
    projectGrid.setAttribute('aria-busy', 'false');
    projectsStatus.textContent = `${shown.length} public ${shown.length === 1 ? 'project' : 'projects'}, synced from GitHub`;
  } catch (error) {
    projectGrid.setAttribute('aria-busy', 'false');
    const rateLimited = /\(403\)|\(429\)/.test(error.message);
    projectsStatus.textContent = rateLimited
      ? 'GitHub is limiting requests from this connection, so the list can’t load right now. Try again in a few minutes, or browse the repositories on GitHub.'
      : `Couldn’t load projects from GitHub (${error.message}). Reload the page to try again, or browse the repositories on GitHub.`;
  }
};

loadProjects();
