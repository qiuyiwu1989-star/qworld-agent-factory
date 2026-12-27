# QWorld Agent Factory

A local-first 3D workbench for inspecting agent handoffs. Follow a request from assignment to delivery, open the artifact, then export your own review notes.

[Download the offline HTML](https://github.com/qiuyiwu1989-star/qworld-agent-factory/releases/latest/download/qworld-agent-factory.html) · [中文](../README.md)

![Robots exchanging a prototype](replay.gif)

Open the downloaded file in a desktop browser. The current interface is in Chinese. Select **回放交接** to replay an example, **打开样稿** to try the route selector, and **本机成果盘** to inspect local files.

All agent identities and handoffs are fictional. The animation illustrates recorded steps and conveys no live presence. Directory watching uses file names, sizes and modification times. It cannot identify an author. Files are handled locally. The demo has no remote agent connection, dispatch or approval service.

## Build and verify

With Node.js 22 or newer, run `npm ci` followed by `npm run check`. Open `dist/index.html`. For the optional browser tests, run `npx playwright-core install chromium` and `npm run test:browser`, or set `CHROME` to an existing Chromium executable.

Begin with [the example team and events](../examples/team.js), [the scene](../src/scene.js) and [the interface](../src/view.js). Keep personal logs, access credentials and real customer data out of issues and commits.

The source is publicly visible. No project-wide open-source license has been selected. See the [Three.js license](../licenses/three.txt) for third-party terms.
