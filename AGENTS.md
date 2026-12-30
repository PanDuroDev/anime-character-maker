# Rules for working on this project

For people and for AI helpers. Read this and the [plan](https://github.com/PanDuroDev/anime-character-maker/issues/16) before you begin.

## Choose the work

1. One task is one issue, one branch, and one pull request.
2. Take only tasks with the label `ready`, in the order of the plan. Two tasks run at the same time only when the plan says so.
3. Do what stands under "Do", and nothing from "Not here". An idea beyond the task becomes a new issue.
4. If an open pull request exists for the task, continue there. Do not open a second one.
5. Only the owner closes or deletes issues by hand, merges, and releases, unless the owner tells you to do it.

## Write the code

1. **The character document is the truth.** The 3D scene is built from it, never the other way round.
2. **Every change of the character is a command** with do and undo. One drag is one step.
3. **Nothing leaves the computer.** No network requests, no tracking, no fonts or scripts from the internet. Opened files are not trusted: a model may not load addresses from outside.
4. **No empty promises.** A button that does nothing is switched off, and a text on the screen is true.
5. Use what three.js, three-vrm, and the browser already have before adding a package. A new package needs a reason in the pull request and an MIT, Apache 2.0, BSD, or ISC license.
6. Write it in TypeScript. Rust is for files and for work that was measured to be too slow.
7. Free what you create: geometries, materials, textures, listeners.
8. Code, comments, commits, and issues are in English.

## Assets

Only work made for this project or CC0, with maker, source, and license beside the file. Nothing from games, series, or other character editors. Characters are adults.

## Before you say it is finished

Run all of these, and repair what fails:

```bash
npm ci
npm run typecheck
npm test
npm run build
```

- New logic has a test that fails without it.
- You tried the change in the running app, with the preview character and with a real VRM file. If you cannot run the app, say so in the pull request. Do not write that something works when you did not see it.
- A change that can be seen has a picture in the pull request.
- Update `docs/` and both README files when what they say is no longer true.
- `package-lock.json` belongs into the commit when packages change.

## Pull requests

- Branch names: `feat/...`, `fix/...`, or `docs/...`, made from the newest `main`.
- Keep it a draft until every point under "Done when" is met. Write `Closes #number` only then.
- Do not change `.github/workflows/release.yml` without asking the owner.
- Never put keys, passwords, private paths, or email addresses into files, commits, or comments.

## Releases

Only when the owner asks, with a comment on [Releases](https://github.com/PanDuroDev/anime-character-maker/issues/1). How it works stands there.
