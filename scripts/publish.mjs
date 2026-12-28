// Publishes dist/ngx-signal-forms-pl when its version is not on npm yet, then tags it for
// Changesets. Used by `npm run release` in the release workflow (trusted publishing, no token).
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const LIBRARY = 'ngx-signal-forms-pl';
const run = (command) => execSync(command, { stdio: 'inherit' });

const { version } = JSON.parse(readFileSync(`projects/${LIBRARY}/package.json`, 'utf8'));
const response = await fetch(`https://registry.npmjs.org/${LIBRARY}`);
if (!response.ok && response.status !== 404) {
  throw new Error(`npm registry answered with ${response.status}`);
}

if (response.status === 404) {
  // A trusted publisher can be added only to a package that already exists.
  console.log(
    `${LIBRARY} is not on npm yet. Publish the first version by hand, see CONTRIBUTING.md.`,
  );
} else {
  // Always built, because the mirror step of the workflow publishes the same directory.
  run('npm run build');
  if (version in (await response.json()).versions) {
    console.log(`${LIBRARY}@${version} is already on npm.`);
  } else {
    run('npm test');
    run(`npm publish ./dist/${LIBRARY}`);
  }
  // Does nothing when the tag exists. A new tag makes changesets/action create a GitHub release
  // and set the `published` output, which starts the mirror step.
  run('npx changeset git-tag');
}
