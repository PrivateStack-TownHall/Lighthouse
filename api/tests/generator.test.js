import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { generate, loadLibrary, OUTPUTS } from '../kit/library/generate.mjs';

const kitRoot = fileURLToPath(new URL('../kit/', import.meta.url));
let lib;
let config;
before(async () => {
  lib = await loadLibrary(kitRoot);
  config = JSON.parse(await readFile(new URL('../kit/library/examples/example-cms.config.json', import.meta.url), 'utf8'));
});

test('example packages use the neutral project identity', async () => {
  for (const filename of ['example-cms.config.json', 'example-cms-nest-next.config.json']) {
    const request = JSON.parse(await readFile(new URL(`../kit/library/examples/${filename}`, import.meta.url), 'utf8'));
    assert.equal(request.project.name, 'Example CMS');
    const result = generate(request, lib);
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    assert.match(result.files['PROJECT_CONTRACT.md'], /# Project Contract: Example CMS/);
    assert.equal(JSON.parse(result.files['lighthouse.config.json']).project.slug, 'example-cms');
  }
});

test('frontend-only generates every selected document without local backend scaffolding', () => {
  for (const frontend of ['react-vite', 'nextjs']) {
    const request = { ...config, preset: 'custom', project: { ...config.project, type: 'frontend', folders: { ui: 'client', api: null } },
      stack: { language: 'typescript', frontend, css: 'tailwindcss', backend: null, orm: null, database: null, tools: ['axios', 'tanstack-query'] }, outputs: OUTPUTS };
    const result = generate(request, lib);
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    for (const output of OUTPUTS.filter((id) => id.endsWith('.md'))) assert.ok(result.files[output], output);
    assert.ok(result.files['PROMPTS/01-scaffold.md']);
    assert.match(result.files['ARCHITECTURE.md'], /client\//);
    if (frontend === 'react-vite') {
      assert.match(result.files['ARCHITECTURE.md'], /[├└]─ ui\/\s+# primitives/);
      assert.doesNotMatch(result.files['ARCHITECTURE.md'], /[├└]─ client\/\s+# primitives/);
    }
    assert.match(result.files['SYSTEM_DESIGN.md'], /components\/ui\//);
    assert.doesNotMatch(Object.values(result.files).filter((value) => typeof value === 'string').join('\n'), /api\/src|db:migrate|DATABASE_URL=|JWT_SECRET=/);
    assert.ok(Object.keys(result.files).filter((file) => file.startsWith('PROMPTS/')).every((file) => !/database|api-foundation|\d+-auth/.test(file)));
    assert.deepEqual(generate(request, lib).files, result.files);
    const manifest = JSON.parse(result.files['lighthouse.manifest.json']);
    assert.ok(manifest.docs.every((doc) => !['express', 'nestjs', 'prisma', 'sequelize', 'postgresql', 'bcryptjs', 'jsonwebtoken'].includes(doc.id)));
  }
});

test('FR-015 port assignments drive API-only documents and reject ambiguous values', () => {
  const request = { ...config, preset: 'custom', project: { ...config.project, type: 'api', category: undefined, nn: undefined, folders: { api: 'core', ui: null } },
    stack: { language: 'typescript', frontend: null, css: null, backend: 'nestjs', orm: 'prisma', database: 'postgresql', tools: [] },
    customRules: [{ text: 'API: 3200\nDB: 2200', overrides: ['FR-015'], reason: 'Custom number' }], outputs: OUTPUTS };
  const result = generate(request, lib);
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  assert.match(result.files['PROJECT_CONTRACT.md'], /Base URL: `http:\/\/localhost:3200\/api`/);
  assert.match(result.files['PROJECT_CONTRACT.md'], /API 3200 · DB 2200/);
  assert.match(result.files['MASTER_PROMPT.md'], /PORT=3200/);
  assert.match(result.files['MASTER_PROMPT.md'], /localhost:2200/);
  assert.match(result.files['PROMPTS/01-scaffold.md'], /Use API 3200 and database 2200/);
  assert.match(result.files['docs/PORTS.md'], /Assigned by FR-015 override/);
  assert.doesNotMatch(result.files['SYSTEM_DESIGN.md'], /:3CNN|:2CNN/);
  for (const text of ['API: nope\nDB: 2200', 'API: 3200\nDB: 3200', 'API: 70000\nDB: 2200']) {
    const invalid = generate({ ...request, customRules: [{ ...request.customRules[0], text }] }, lib);
    assert.equal(invalid.ok, false, text);
  }
});

test('FR-015 assigns only the ports applicable to web and frontend projects', () => {
  const web = generate({ ...config, preset: 'custom', customRules: [{ text: 'API: 3109\nUI: 5109\nDB: 2109', overrides: ['FR-015'], reason: 'Assigned ports' }] }, lib);
  assert.equal(web.ok, true, JSON.stringify(web.errors));
  assert.match(web.files['PROJECT_CONTRACT.md'], /API 3109 · UI 5109 · DB 2109/);
  assert.match(web.files['PROMPTS/01-scaffold.md'], /Use API 3109, UI 5109 and database 2109/);
  assert.match(web.files['docs/PORTS.md'], /Assigned by FR-015 override/);
  const frontend = generate({ ...config, preset: 'custom', project: { ...config.project, type: 'frontend', category: undefined, nn: undefined, folders: { ui: 'robot', api: null } },
    stack: { language: 'typescript', frontend: 'react-vite', css: 'tailwindcss', backend: null, orm: null, database: null, tools: [] },
    customRules: [{ text: 'UI: 5307', overrides: ['FR-015'], reason: 'Assigned frontend port' }], outputs: OUTPUTS }, lib);
  assert.equal(frontend.ok, true, JSON.stringify(frontend.errors));
  assert.match(frontend.files['PROJECT_CONTRACT.md'], /Frontend development port: `5307`/);
  assert.match(frontend.files['docs/PORTS.md'], /Assigned: 5307/);
  assert.doesNotMatch(frontend.files['ARCHITECTURE.md'], /components\/robot\//);
});

test('project identity follows each configuration without carrying another project name', () => {
  const first = generate({ ...config, project: { ...config.project, name: 'Pearl Forager', slug: 'pearl-forager', description: 'Pearl discovery workspace' } }, lib);
  const second = generate({ ...config, project: { ...config.project, name: 'AIssistante', slug: 'aissistante', description: 'Robot assistant interface' } }, lib);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.match(first.files['PROJECT_CONTRACT.md'], /Pearl discovery workspace/);
  assert.doesNotMatch(first.files['PROJECT_CONTRACT.md'], /Robot assistant interface/);
  assert.match(second.files['PROJECT_CONTRACT.md'], /Robot assistant interface/);
  assert.doesNotMatch(second.files['PROJECT_CONTRACT.md'], /Pearl discovery workspace/);
});

test('custom folders appear in full-stack and backend-only output without changing API routes', () => {
  for (const type of ['web-app', 'api']) {
    const request = { ...config, project: { ...config.project, type, category: type === 'api' ? 2 : 1, folders: { api: 'service', ui: type === 'api' ? null : 'client' } },
      stack: { ...config.stack, ...(type === 'api' && { frontend: null, css: null, tools: [] }) } };
    const result = generate(request, lib);
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    assert.match(result.files['ARCHITECTURE.md'], /service\//);
    assert.match(result.files['PROJECT_CONTRACT.md'], /service\/src/);
    assert.match(result.files['PROJECT_CONTRACT.md'], /\/api\/health/);
    assert.doesNotMatch(result.files['PROJECT_CONTRACT.md'], /\/service\/health/);
    if (type === 'web-app') {
      assert.match(result.files['ARCHITECTURE.md'], /client\//);
      assert.match(result.files['MASTER_PROMPT.md'], /npm create vite@latest client/);
    }
    else assert.doesNotMatch(result.files['PROMPTS/01-scaffold.md'], /API at the root|UI:/);
  }
});

test('folder paths, reserved names and case-insensitive collisions are rejected', () => {
  for (const folder of ['../outside', '/tmp', 'two/parts', '', 'CON', 'docs', 'contract-kit']) {
    const result = generate({ ...config, project: { ...config.project, folders: { api: folder, ui: 'client' } } }, lib);
    assert.equal(result.ok, false, folder);
    assert.ok(result.errors.some((message) => message.startsWith('`project.folders.api`')));
  }
  const collision = generate({ ...config, project: { ...config.project, folders: { api: 'App', ui: 'app' } } }, lib);
  assert.equal(collision.ok, false);
  const invalidFrontend = generate({ ...config, project: { ...config.project, type: 'frontend' } }, lib);
  assert.equal(invalidFrontend.ok, false);
  assert.ok(invalidFrontend.errors.some((message) => message.startsWith('`stack.backend`')));
});

test('swapping canonical folder names rewrites scaffold commands only once', () => {
  const result = generate({ ...config, project: { ...config.project, folders: { api: 'ui', ui: 'api' } } }, lib);
  assert.equal(result.ok, true);
  assert.match(result.files['PROMPTS/01-scaffold.md'], /npm create vite@latest api/);
  assert.match(result.files['PROJECT_CONTRACT.md'], /ui\/src\/common/);
  assert.match(result.files['PROJECT_CONTRACT.md'], /api\/src\/lib/);
  assert.match(result.files['PROJECT_CONTRACT.md'], /\/api\/health/);
  assert.doesNotMatch(Object.values(result.files).join('\n'), /__LIGHTHOUSE_(API|UI)_FOLDER__/);
});

test('nested prompt templates use portable slash keys and generate real prompt files', () => {
  assert.ok(lib.templates['prompts/step.md']);
  assert.ok(lib.templates['prompts/00-INDEX.md']);
  assert.ok(Object.keys(lib.templates).every((key) => !key.includes('\\')));
  assert.ok(Object.values(lib.docs).every((doc) => !doc.path.includes('\\')));
  const result = generate({ ...config, outputs: ['PROMPTS/'] }, lib);
  assert.equal(result.ok, true);
  assert.match(result.files['PROMPTS/00-INDEX.md'], /01-scaffold\.md/);
  assert.ok(Object.keys(result.files).some((path) => path.startsWith('PROMPTS/') && path.includes('feature-')));
});

test('System Design and Development Standards generate independently for web and API projects', () => {
  for (const apiOnly of [false, true]) {
    const selected = apiOnly ? {
      ...config,
      project: { ...config.project, type: 'api', category: 2 },
      stack: { ...config.stack, frontend: null, css: null, tools: [] },
    } : config;
    for (const output of ['SYSTEM_DESIGN.md', 'DEVELOPMENT_STANDARDS.md']) {
      const request = { ...selected, outputs: [output] };
      const result = generate(request, lib);
      assert.equal(result.ok, true, JSON.stringify(result.errors));
      assert.deepEqual(Object.keys(result.files).filter((path) => !path.startsWith('docs/')).sort(), [output, 'lighthouse.config.json', 'lighthouse.manifest.json'].sort());
      assert.ok(result.files['docs/DEFINITION_OF_DONE.md']);
      const content = result.files[output];
      assert.ok(content.includes(selected.project.name));
      assert.doesNotMatch(content, /\{\{[a-zA-Z0-9_.]+\}\}/);
      if (output === 'SYSTEM_DESIGN.md') {
        assert.match(content, /erDiagram/);
        assert.match(content, /POST.*\/api\/auth\/login/);
        assert.match(content, /The controller reads/);
        assert.match(content, /FEATURE_1/);
        assert.ok(content.includes(selected.project.features[0].name));
      } else {
        assert.match(content, /FR-001/);
        assert.match(content, /Naming conventions/);
        assert.match(content, /Implementation responsibilities/);
      }
      assert.deepEqual(generate(request, lib).files, result.files);
    }
  }
});

test('standalone packages include their specifications across supported project modes', () => {
  const requests = [
    { ...config, project: { ...config.project, features: undefined } },
    { ...config, stack: { ...config.stack, language: 'typescript', backend: 'nestjs', orm: 'prisma', frontend: 'nextjs' } },
    { ...config, project: { ...config.project, type: 'api', category: 2, features: [] }, stack: { ...config.stack, frontend: null, css: null, tools: [] } },
    { ...config, project: { ...config.project, type: 'frontend', category: undefined, nn: undefined, features: [] }, stack: { ...config.stack, backend: null, orm: null, database: null } },
    { ...config, stack: { ...config.stack, database: 'mysql', css: 'bootstrap' } },
    { ...config, stack: { ...config.stack, database: 'mongodb', orm: 'mongoose' } },
  ];
  for (const request of requests) {
    const result = generate({ ...request, outputs: OUTPUTS }, lib);
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    for (const path of ['docs/PROJECT_CONTRACT.md', 'docs/ARCHITECTURE.md', 'docs/STACK.md', 'docs/DEFINITION_OF_DONE.md', 'docs/PORTS.md']) assert.ok(result.files[path], path);
    for (const [path, content] of Object.entries(result.files)) {
      assert.doesNotMatch(content, /contract[- ]kit|\bthe kit\b|\bv1(?:\.\d+)?\b|3[-–]7|must-have features|release-v1|feature-template/i, path);
      if (path.endsWith('.md')) for (const match of content.matchAll(/`(docs\/[A-Z_]+\.md)`/g)) assert.ok(result.files[match[1]], `${path} requires ${match[1]}`);
    }
    const dod = result.files['docs/DEFINITION_OF_DONE.md'];
    assert.ok(dod.includes(request.project.description));
    assert.match(dod, /feature list is optional/i);
    assert.match(dod, /Verification record/);
    assert.doesNotMatch(dod, /\[x\]/i);
    if (request.project.type === 'frontend') assert.doesNotMatch(dod, /Database setup|Authentication and role restrictions/);
    if (request.project.type === 'api') assert.doesNotMatch(dod, /Keyboard access|loading, empty/);
    assert.deepEqual(generate({ ...request, outputs: OUTPUTS }, lib).files, result.files);
    const manifest = JSON.parse(result.files['lighthouse.manifest.json']);
    assert.ok(manifest.files.includes('docs/DEFINITION_OF_DONE.md'));
  }
});

test('feature lists are optional and do not impose a count or generic resource', () => {
  for (const features of [undefined, [], config.project.features.slice(0, 1), Array.from({ length: 8 }, (_, i) => ({ name: `Item ${i}`, resource: `items-${i}`, description: `Requested outcome ${i}` }))]) {
    const result = generate({ ...config, project: { ...config.project, features }, outputs: OUTPUTS }, lib);
    assert.equal(result.ok, true, JSON.stringify(result.errors));
    if (!features?.length) {
      assert.ok(result.files['PROMPTS/06-implementation.md']);
      assert.doesNotMatch(result.files['PROJECT_CONTRACT.md'], /\/api\/<resource>/);
    }
  }
  const malformed = generate({ ...config, project: { ...config.project, features: [{ name: 'Incomplete' }] } }, lib);
  assert.equal(malformed.ok, false);
  assert.ok(malformed.errors.some((message) => message.includes('needs a name and a description')));
});

test('prompt-only exports carry their own references and revised FR-021', () => {
  const result = generate({ ...config, project: { ...config.project, features: [] }, outputs: ['PROMPTS/'] }, lib);
  assert.equal(result.ok, true);
  assert.equal(result.files['PROJECT_CONTRACT.md'], undefined);
  assert.ok(result.files['docs/PROJECT_CONTRACT.md']);
  assert.match(result.files['PROMPTS/02-api-foundation.md'], /Create `api\/src\/common\//);
  assert.match(result.files['PROMPTS/05-ui-foundation.md'], /Implement `ui\/src\/services\/api/);
  assert.match(result.files['docs/PROJECT_CONTRACT.md'], /FR-021.*acceptance criteria.*feature lists are optional/);
  assert.ok(result.files['PROMPTS/07-verification.md']);
});

test('all 20 stack combinations and all presets generate exact folders, uniform response contract, db scripts, and Neon/AI env', () => {
  const orms = [
    { orm: 'prisma', database: 'postgresql' },
    { orm: 'sequelize', database: 'postgresql' },
    { orm: 'mongoose', database: 'mongodb' },
  ];
  const backends = ['express', 'nestjs'];
  const frontends = ['react-vite', 'nextjs'];

  let baselineEnvelope = null;

  const verifyBackend = (result, { backend, orm, database, language }) => {
    const arch = result.files['ARCHITECTURE.md'];
    const contract = result.files['PROJECT_CONTRACT.md'];
    const scaffold = result.files['PROMPTS/01-scaffold.md'];
    const master = result.files['MASTER_PROMPT.md'];

    // 1. Uniform response contract across every backend/ORM combination
    const envMatch = contract.match(/### 4\.1 Response envelope[\s\S]*?(?=\n### 4\.2)/);
    assert.ok(envMatch, `${backend}+${orm}: missing 4.1 Response envelope`);
    if (baselineEnvelope === null) baselineEnvelope = envMatch[0];
    else assert.equal(envMatch[0], baselineEnvelope, `${backend}+${orm}: response contract diverged`);
    assert.match(envMatch[0], /hasNextPage.*hasPrevPage/);
    assert.match(envMatch[0], /Delete endpoints return HTTP `200`/);

    // 2. Exact ORM folder layout (never falls back to ormMismatch note)
    assert.doesNotMatch(arch, /adapt persistence placement/);
    assert.match(arch, /constants\//);
    if (orm === 'prisma') {
      assert.match(arch, /├─ prisma\//);
      assert.match(arch, /schema\.prisma/);
    } else if (orm === 'sequelize') {
      assert.match(arch, /├─ \.sequelizerc/);
      assert.match(arch, /├─ config\//);
      assert.match(arch, /config\.cjs/);
      assert.match(arch, /├─ models\//);
      assert.match(arch, /├─ migrations\//);
      assert.match(arch, /├─ seeders\//);
    } else if (orm === 'mongoose') {
      assert.match(arch, /├─ schemas\//);
      assert.match(arch, /\.schema\.(js|ts)/);
      assert.match(arch, /├─ seeders\//);
    }

    // 3. Language-specific types/ folder on backend
    if (language === 'typescript') assert.match(arch, /types\/index\.ts/);
    else assert.doesNotMatch(arch, /types\/index\.ts/);

    // 4. Mandatory db:* scripts and env (Neon PG 17 + AI placeholders)
    for (const script of ['db:create', 'db:migrate', 'db:seed', 'db:setup', 'db:reset']) {
      assert.ok(scaffold.includes(script), `${backend}+${orm}: missing ${script}`);
    }
    for (const aiVar of ['AI_ENABLED=', 'AI_PROVIDER=', 'GEMINI_API_KEY=', 'OPENAI_API_KEY=', 'ANTHROPIC_API_KEY=', 'OLLAMA_BASE_URL=']) {
      assert.ok(master.includes(aiVar), `${backend}+${orm}: missing ${aiVar}`);
    }
    if (database === 'postgresql') {
      assert.match(master, /DIRECT_URL=/);
      assert.match(master, /SKIP_DB_CREATE=/);
    } else {
      assert.doesNotMatch(master, /DIRECT_URL=/);
    }
  };

  const verifyFrontend = (result, { frontend, language }) => {
    const arch = result.files['ARCHITECTURE.md'];
    const ext = language === 'typescript' ? 'ts' : 'js';
    assert.match(arch, new RegExp(`services\\/[\\s\\S]*api\\.${ext}`));
    assert.doesNotMatch(arch, /lib\/api-client/);
    assert.match(arch, /hooks\//);
    assert.match(arch, /constants\//);
    assert.match(arch, /styles\/tokens\.css/);
    assert.match(arch, /├─ tests\//);
    if (frontend === 'react-vite') {
      assert.match(arch, /├─ routes\//);
      assert.match(arch, /createBrowserRouter/);
      assert.match(arch, /├─ pages\//);
    } else {
      assert.match(arch, /├─ app\//);
      assert.doesNotMatch(arch, /├─ routes\//);
      assert.doesNotMatch(arch, /├─ pages\//);
      assert.doesNotMatch(arch, /├─ server\//);
    }
    if (language === 'typescript') assert.match(arch, /types\/index\.ts/);
    else assert.doesNotMatch(arch, /types\/index\.(ts|js)/);
  };

  // 12 Full-stack combinations (+ JS & TS for Express)
  for (const frontend of frontends) {
    for (const backend of backends) {
      for (const { orm, database } of orms) {
        const languages = backend === 'nestjs' ? ['typescript'] : ['javascript', 'typescript'];
        for (const language of languages) {
          const req = {
            ...config, preset: 'custom',
            project: { ...config.project, type: 'web-app', category: 1, nn: 5 },
            stack: { language, frontend, css: 'tailwindcss', backend, orm, database, tools: ['axios', 'tanstack-query'] },
            outputs: OUTPUTS,
          };
          const res = generate(req, lib);
          assert.equal(res.ok, true, `${frontend}+${backend}+${orm}+${language}: ${JSON.stringify(res.errors)}`);
          verifyBackend(res, { backend, orm, database, language });
          verifyFrontend(res, { frontend, language });
          const uiFlag = frontend === 'nextjs' ? 'NEXT_PUBLIC_AI_ENABLED=false' : 'VITE_AI_ENABLED=false';
          assert.ok(res.files['PROMPTS/01-scaffold.md'].includes(uiFlag), `${frontend}: missing ${uiFlag}`);
        }
      }
    }
  }

  // 6 Backend-only combinations
  for (const backend of backends) {
    for (const { orm, database } of orms) {
      const language = backend === 'nestjs' ? 'typescript' : 'javascript';
      const req = {
        ...config, preset: 'custom',
        project: { ...config.project, type: 'api', category: 2, nn: 6 },
        stack: { language, frontend: null, css: null, backend, orm, database, tools: [] },
        outputs: OUTPUTS,
      };
      const res = generate(req, lib);
      assert.equal(res.ok, true, `api:${backend}+${orm}: ${JSON.stringify(res.errors)}`);
      verifyBackend(res, { backend, orm, database, language });
    }
  }

  // 2 Frontend-only combinations (both JS and TS)
  for (const frontend of frontends) {
    for (const language of ['javascript', 'typescript']) {
      const req = {
        ...config, preset: 'custom',
        project: { ...config.project, type: 'frontend', category: undefined, nn: undefined },
        stack: { language, frontend, css: 'tailwindcss', backend: null, orm: null, database: null, tools: ['axios'] },
        outputs: OUTPUTS,
      };
      const res = generate(req, lib);
      assert.equal(res.ok, true, `fe:${frontend}+${language}: ${JSON.stringify(res.errors)}`);
      verifyFrontend(res, { frontend, language });
      assert.doesNotMatch(Object.values(res.files).join('\n'), /GEMINI_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY/);
    }
  }

  // All presets generate cleanly with no preset mismatch warning
  assert.ok(Object.keys(lib.presets).length >= 9, 'expected at least 9 presets');
  for (const preset of Object.values(lib.presets)) {
    const isApi = preset.stack.frontend === null;
    const req = {
      ...config, preset: preset.id,
      project: { ...config.project, type: isApi ? 'api' : 'web-app', category: isApi ? 2 : 1, nn: 9 },
      stack: preset.stack,
      outputs: OUTPUTS,
    };
    const res = generate(req, lib);
    assert.equal(res.ok, true, `preset ${preset.id}: ${JSON.stringify(res.errors)}`);
    assert.ok(!res.problems.some((x) => x.message.includes('differs from preset')), `preset ${preset.id} mismatch`);
  }
});

test('roles use ADMIN and MEMBER only, monitoring is ADMIN-only, project.ports overrides or falls back, and DoD stays concise', () => {
  const withPorts = generate({
    ...config, preset: 'custom',
    project: { ...config.project, category: undefined, nn: undefined, ports: { api: '3400', ui: '5400', db: '2400' } },
    outputs: OUTPUTS,
  }, lib);
  assert.equal(withPorts.ok, true, JSON.stringify(withPorts.errors));
  assert.match(withPorts.files['PROJECT_CONTRACT.md'], /API 3400 · UI 5400 · DB 2400/);
  assert.match(withPorts.files['MASTER_PROMPT.md'], /PORT=3400/);
  assert.match(withPorts.files['MASTER_PROMPT.md'], /localhost:2400/);
  assert.match(withPorts.files['docs/PORTS.md'], /Assigned in Project Information/);
  assert.match(withPorts.files['PROJECT_CONTRACT.md'], /\| Observability \| GET \| `\/api\/monitoring` \| ADMIN \|/);
  assert.match(withPorts.files['PROJECT_CONTRACT.md'], /Roles: `ADMIN`, `MEMBER`/);
  assert.doesNotMatch(withPorts.files['PROJECT_CONTRACT.md'], /\bSTAFF\b/);
  assert.doesNotMatch(withPorts.files['PROMPTS/04-auth.md'], /\bSTAFF\b|\bUSER\b/);
  assert.match(withPorts.files['PROMPTS/04-auth.md'], /403 for MEMBER and 200 for ADMIN/);
  assert.match(withPorts.files['docs/DEFINITION_OF_DONE.md'], /## Project-specific Definition of Done/);

  // Leaving project.ports empty falls back cleanly to default FR-015 scheme (3CNN / 5CNN / 2CNN)
  const fallback = generate({
    ...config, preset: 'custom',
    project: { ...config.project, category: undefined, nn: undefined, ports: { api: '', ui: '', db: '' } },
    outputs: OUTPUTS,
  }, lib);
  assert.equal(fallback.ok, true, JSON.stringify(fallback.errors));
  assert.match(fallback.files['PROJECT_CONTRACT.md'], /API 3CNN · UI 5CNN · DB 2CNN/);

  // Invalid or duplicate project.ports are rejected cleanly
  for (const ports of [{ api: '99999' }, { api: '3400', ui: '3400' }, { api: 'abc' }]) {
    const bad = generate({ ...config, preset: 'custom', project: { ...config.project, ports } }, lib);
    assert.equal(bad.ok, false, JSON.stringify(ports));
  }
  const staffRole = generate({
    ...config,
    project: { ...config.project, features: [{ name: 'Reports', resource: 'reports', description: 'Reports', access: { read: ['STAFF'] } }] },
  }, lib);
  assert.equal(staffRole.ok, false);
});
