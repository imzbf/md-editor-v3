import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { after, before, test } from 'node:test';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { chromium } from 'playwright-core';
import { build } from 'vite';

let browser;
let files;
let html;

before(async () => {
  // 用真实源码构建，所有请求由测试进程响应，无需启动服务或访问 CDN。
  const { output } = await build({
    logLevel: 'error',
    plugins: [vue(), vueJsx()],
    resolve: { alias: { '~~': resolve('packages'), '~': resolve('packages/MdEditor') } },
    build: { write: false, rollupOptions: { input: 'tests/fixture.mjs' } }
  });
  files = new Map(output.map((file) => ['/' + file.fileName, file]));
  const entry = output.find((file) => file.isEntry);
  const style = output.find((file) => file.fileName.endsWith('.css'));
  html = `<!doctype html><link rel="stylesheet" href="/${style.fileName}"><main></main><div id="host"></div><script type="module" src="/${entry.fileName}"></script>`;
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
});
after(() => browser?.close());

async function open(t, mode) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const exceptions = [];
  page.on('pageerror', (e) => exceptions.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') exceptions.push(msg.text());
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(exceptions, []);
  });
  await page.route('**/*', (route) => {
    const { pathname, hostname } = new URL(route.request().url());
    if (pathname.endsWith('/dist/echarts.min.js')) {
      return route.fulfill({ path: resolve('node_modules/echarts/dist/echarts.min.js') });
    }
    if (hostname !== 'localhost') return route.abort();
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: html });
    if (pathname === '/image.svg')
      return route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"></svg>'
      });
    const file = files.get(pathname);
    if (!file) return route.abort();
    return route.fulfill({
      contentType: file.type === 'chunk' ? 'text/javascript' : 'text/css',
      body: file.code ?? file.source
    });
  });
  await page.goto('http://localhost/?' + mode);
  await page.waitForFunction(() => !!window.fixture?.editors.a);
  if (!['detached', 'shadow', 'catalog', 'echarts-preview'].includes(mode)) {
    await page.waitForFunction(() => !!fixture.view());
  }
  return page;
}

const entered = (page) =>
  page.waitForFunction(
    () =>
      document.fullscreenElement === document.documentElement &&
      document.querySelector('#a.md-editor-fullscreen') &&
      document.body.style.overflow === 'hidden'
  );
const exited = (page) =>
  page.waitForFunction(
    () =>
      !document.fullscreenElement &&
      !document.querySelector('.md-editor-fullscreen') &&
      !document.body.style.overflow
  );

test('无工具栏且未预加载脚本时首次调用即可进入全屏，外部退出后可再次进入', async (t) => {
  const page = await open(t, 'ref');
  await page.evaluate(() => fixture.editors.a.toggleFullscreen());
  await entered(page);
  await page.evaluate(() => document.exitFullscreen());
  await exited(page);
  await page.evaluate(() => fixture.editors.a.toggleFullscreen(true));
  await entered(page);
  await page.evaluate(() => fixture.editors.a.toggleFullscreen(false));
  await exited(page);
  assert.deepEqual(await page.evaluate(() => fixture.errors), []);
});

for (const action of ['取消', '卸载']) {
  test('原生全屏请求完成前' + action + '会退出迟到的全屏', async (t) => {
    const page = await open(t, 'ref');
    await page.evaluate((action) => {
      // 确认浏览器确实处理过请求，避免在请求尚未生效时误判为已退出。
      document.addEventListener('fullscreenchange', () => {
        fixture.changed = true;
      });
      fixture.editors.a.toggleFullscreen(true);
      if (action === '卸载') fixture.unmount();
      else fixture.editors.a.toggleFullscreen(false);
    }, action);
    await page.waitForFunction(() => fixture.changed);
    await exited(page);
  });
}

test('两个实例同时请求时只有第一个能进入或退出全屏', async (t) => {
  const page = await open(t, 'two');
  await page.waitForFunction(() => !!fixture.editors.b?.getEditorView());
  await page.evaluate(() => {
    fixture.editors.a.toggleFullscreen(true);
    fixture.editors.b.toggleFullscreen(true);
  });
  await entered(page);
  assert.equal(await page.locator('#b.md-editor-fullscreen').count(), 0);
  await page.evaluate(() => fixture.editors.b.toggleFullscreen(false));
  await entered(page);
  await page.evaluate(() => fixture.editors.a.toggleFullscreen(false));
  await exited(page);
  await page.evaluate(() => fixture.editors.b.toggleFullscreen(true));
  await page.waitForSelector('#b.md-editor-fullscreen');
});

test('卸载时保留宿主全屏，宿主退出后再释放编辑器全屏', async (t) => {
  const page = await open(t, 'toolbar');
  await page.locator('#a-toolbar-wrapper button').click();
  await entered(page);
  await page.evaluate(() => document.querySelector('#host').requestFullscreen());
  await page.evaluate(() => fixture.unmount());
  await page.waitForFunction(() => !document.body.style.overflow);
  assert.equal(await page.evaluate(() => document.fullscreenElement?.id), 'host');
  await page.evaluate(() => document.exitFullscreen());
  await exited(page);
});

test('未插入页面的预览容器也能初始化图片', async (t) => {
  const page = await open(t, 'detached');
  await page.waitForFunction(() => fixture.root.querySelector('img.medium-zoom-image'));
});

for (const mode of ['echarts-editor', 'echarts-preview']) {
  test(`${mode} 拒绝时间轴和树图中的类数组，正常数组仍按默认策略渲染`, async (t) => {
    const page = await open(t, mode);
    const arrayLike = (item) => ({ length: 1, 0: item });
    const timeline = { show: false, axisType: 'category', data: ['a'] };
    const frame = { tooltip: { renderMode: 'html', formatter: '<b>text</b>' } };
    const node = { name: 'leaf', value: 1, link: 'about:blank' };
    const baseOption = { timeline, series: { id: 'tree', type: 'sunburst' } };
    const invalid = [
      { timeline, options: arrayLike(frame) },
      { series: { type: 'treemap', data: [{ children: arrayLike(node) }] } },
      { baseOption, options: [{ series: { id: 'tree', data: arrayLike(node) } }] },
      {
        baseOption,
        media: [{ option: { series: { id: 'tree', levels: arrayLike(node) } } }]
      }
    ];
    const valid = {
      timeline,
      options: [frame],
      dataset: { source: [{ length: 1, link: 'about:blank' }] },
      series: {
        type: 'treemap',
        levels: [{ link: 'about:blank' }],
        data: [{ children: [node, { name: 'safe', value: 2, link: '/safe' }] }]
      }
    };
    const sources = [...invalid, valid].map((option) => JSON.stringify(option));
    const markdown = sources
      .map((source) => '~~~echarts\n' + source + '\n~~~')
      .join('\n\n');
    // setOption 报错也会恢复源码，需确认只有合法配置进入了初始化。
    await page.waitForFunction(() => !!window.echarts);
    await page.evaluate((value) => {
      const init = echarts.init.bind(echarts);
      fixture.chartSources = [];
      echarts.init = (element, ...args) => {
        fixture.chartSources.push(element.textContent);
        return init(element, ...args);
      };
      fixture.change(value);
    }, markdown);

    const blocks = page.locator('.md-editor-echarts');
    await blocks.last().locator('canvas').waitFor();
    assert.deepEqual(await page.evaluate(() => fixture.chartSources), [sources.at(-1)]);
    assert.deepEqual(
      await page.locator('.md-editor-echarts:not([data-processed])').allTextContents(),
      sources.slice(0, -1)
    );
    if (mode === 'echarts-editor') {
      assert.deepEqual(
        await page.evaluate(() => fixture.errors),
        invalid.map(() => 'echarts')
      );
    }
    const option = await blocks
      .last()
      .evaluate((el) => echarts.getInstanceByDom(el).getOption());
    assert.equal(option.tooltip[0].renderMode, 'richText');
    assert.deepEqual(option.dataset[0].source, valid.dataset.source);
    assert.equal(option.series[0].levels[0].link, '');
    assert.deepEqual(
      option.series[0].data[0].children.map((item) => item.link),
      ['', '/safe']
    );
  });
}

test('Shadow DOM 中的图片可放大并按 Escape 关闭', async (t) => {
  const page = await open(t, 'shadow');
  await page.locator('main img.medium-zoom-image').click();
  await page.waitForSelector('.medium-zoom-overlay');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.medium-zoom-overlay', { state: 'detached' });
});

test('目录跳过隐藏标题，首项隐藏时回退到可见标题', async (t) => {
  const page = await open(t, 'catalog');
  const active = page.locator('.md-editor-catalog-active > span');
  await page.waitForSelector('#Second');
  await page.evaluate(() => {
    document.querySelector('#Second').hidden = true;
    window.scrollTo(0, 400);
    document.dispatchEvent(new Event('scroll'));
  });
  assert.equal(await active.textContent(), 'First');
  await page.evaluate(() => {
    document.querySelector('#First').style.visibility = 'hidden';
    document.dispatchEvent(new Event('scroll'));
  });
  await page.waitForFunction(
    () =>
      document.querySelector('.md-editor-catalog-active > span')?.textContent === 'Last'
  );
});

for (const change of ['输入', '换稿', '移动光标']) {
  test('格式化等待期间' + change + '后只对原文档写回', async (t) => {
    const page = await open(t, 'format');
    await page.locator('#a-toolbar-wrapper button').click();
    await page.waitForFunction(() => !!fixture.resolve);
    if (change === '换稿') {
      await page.evaluate(() => fixture.change('new'));
      await page.waitForFunction(() => fixture.text() === 'new');
    } else {
      await page.evaluate(() => fixture.editors.a.focus('end'));
      if (change === '输入') await page.keyboard.type('!');
    }
    await page.evaluate(() => fixture.resolve('formatted'));
    const expected =
      change === '换稿' ? 'new' : change === '输入' ? 'original!' : 'formatted';
    assert.equal(await page.evaluate(() => fixture.text()), expected);
    assert.deepEqual(
      await page.evaluate(() => fixture.changes),
      change === '换稿' ? [] : [expected]
    );
  });
}

test('全屏扩展拒绝请求后可重试，监听随归属释放', async (t) => {
  const page = await open(t, 'ref');
  await page.evaluate(() => {
    const listeners = new Set();
    window.screenfull = {
      isEnabled: true,
      isFullscreen: false,
      on: (_, fn) => listeners.add(fn),
      off: (_, fn) => listeners.delete(fn),
      request: () => Promise.reject(new Error('denied'))
    };
    fixture.listenerCount = () => listeners.size;
    fixture.editors.a.toggleFullscreen(true);
  });
  await page.waitForFunction(() => fixture.errors.length === 1);
  assert.deepEqual(await page.evaluate(() => fixture.errors), ['fullscreen']);
  assert.equal(await page.evaluate(() => fixture.listenerCount()), 0);
  await page.evaluate(() => {
    delete window.screenfull;
    fixture.editors.a.toggleFullscreen(true);
  });
  await entered(page);
});

test('格式化失败保留选区且只向当前编辑器报错', async (t) => {
  const page = await open(t, 'format');
  await page.evaluate(() => {
    fixture.view().dispatch({ selection: { anchor: 2, head: 5 } });
    fixture.editors.a.execCommand('prettier');
  });
  await page.waitForFunction(() => !!fixture.reject);
  await page.evaluate(() => fixture.reject(new Error('invalid document')));
  await page.waitForFunction(() => fixture.errors.length > 0);
  assert.deepEqual(
    await page.evaluate(() => {
      const { from, to } = fixture.view().state.selection.main;
      return [fixture.text(), from, to, fixture.errors, fixture.changes];
    }),
    ['original', 2, 5, ['prettier'], []]
  );
});

test('未加载 Prettier 时不对超长旧稿触发额外错误', async (t) => {
  const page = await open(t, 'limit');
  await page.waitForFunction(() => !!fixture.view());
  await page.evaluate(() => fixture.editors.a.execCommand('prettier'));
  await page.waitForFunction(() => fixture.errors.length > 0);
  assert.deepEqual(await page.evaluate(() => [fixture.errors, fixture.changes]), [
    ['prettier'],
    []
  ]);
});

test('无内容变化的格式化不会重置选区或触发超长错误', async (t) => {
  const page = await open(t, 'format-limit');
  await page.evaluate(() => {
    fixture.view().dispatch({ selection: { anchor: 1, head: 4 } });
    fixture.editors.a.execCommand('prettier');
  });
  await page.waitForFunction(() => !!fixture.resolve);
  await page.evaluate(() => fixture.resolve(fixture.text()));
  assert.deepEqual(
    await page.evaluate(() => {
      const { from, to } = fixture.view().state.selection.main;
      return [from, to, fixture.errors, fixture.changes];
    }),
    [1, 4, [], []]
  );
});
