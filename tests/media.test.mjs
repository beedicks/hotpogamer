import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function mount(mediaDevices) {
  const effects = [];
  const react = {
    useState: initial => [initial, () => {}],
    useRef: current => ({ current }),
    useEffect: fn => effects.push(fn),
    createElement: () => null
  };
  const source = readFileSync(new URL('../src/components/Player/CameraSetupModal.tsx', import.meta.url),'utf8');
  const js = ts.transpileModule(source, {compilerOptions:{
    module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.React
  }}).outputText;
  const exports = {};
  vm.runInNewContext(js, {exports, require: () => ({...react, default:react}), navigator:{mediaDevices}});
  exports.CameraSetupModal({});
  return effects;
}

test('temporary permission tracks close even if enumeration fails', async () => {
  let stopped = 0;
  const effects = mount({
    getUserMedia: async () => ({getTracks: () => [{stop: () => stopped++}]}),
    enumerateDevices: async () => { throw Error('missing device'); }
  });
  effects[0]();
  await new Promise(setImmediate);
  assert.equal(stopped, 1);
});

test('closing while preview is pending releases the late stream', async () => {
  let finish, stopped = 0;
  const effects = mount({getUserMedia: () => new Promise(resolve => {finish = resolve;})});
  const close = effects[1]();
  close();
  finish({getTracks: () => [{stop: () => stopped++}]});
  await new Promise(setImmediate);
  assert.equal(stopped, 1);
});

test('a replaced Twitch listener cannot remove the current listener', () => {
  const source = readFileSync(new URL('../src/utils/twitchConnector.ts', import.meta.url), 'utf8');
  const js = ts.transpileModule(source, {compilerOptions:{
    module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022
  }}).outputText;
  const exports = {};
  vm.runInNewContext(js, {exports});
  const connector = exports.twitchConnector;
  const seen = [];
  const old = connector.setOnCommand(() => seen.push('old'));
  const current = connector.setOnCommand(e => seen.push(e.command));
  old();
  connector.simulateCommand('test', 'pass');
  current();
  connector.simulateCommand('test', 'steal');
  assert.deepEqual(seen, ['pass']);
});
