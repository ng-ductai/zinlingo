const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  test = require('node:test');
for (const language of ['vi', 'en'])
  test('study flow ' + language, async () => {
    const nodes = {};
    const context = {
      assert,
      localStorage: { language },
      window: {},
      document: {
        documentElement: {},
        querySelector: (s) =>
          (nodes[s] ??= {
            setAttribute() {},
            showModal() {
              this.open = true;
            },
            querySelector() {
              return true;
            },
          }),
      },
      setInterval() {},
      fetch: async () => ({ ok: true, json: async () => ({ name: null }) }),
    };
    const source = ['translations', 'account', 'lessons', 'app']
      .map((f) =>
        fs.readFileSync(__dirname + '/../public/' + f + '.js', 'utf8')
      )
      .join('\n');
    await vm.runInNewContext(source, context);
    vm.runInNewContext(
      `
 assert.ok(main.innerHTML.includes(language==='vi'?'Bắt đầu học':'Start learning'))
 assert.ok(main.innerHTML.includes(language==='vi'?'Du lịch':'Travel'))
 accountPanel(true);assert.ok(card.innerHTML.includes('password'))
 ` + fs.readFileSync(__dirname + '/study.fixture', 'utf8'),
      context
    );
  });
