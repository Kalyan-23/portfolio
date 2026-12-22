import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {projects,matchProjects,fromHash} from './finder.js';
import {skillsIn,splitSentences,summarize} from './demos.js';
import {answer} from './assistant.js';
const text = path => readFileSync(new URL(path,import.meta.url),'utf8');
const html = text('index.html');

test('All eight projects are reachable from the page and README',()=>{
  assert.equal(projects.length,8);
  for (const p of projects) {
    const hash='#demo/'+p.slug;
    assert.equal(fromHash(hash).key,p.key);
    assert.ok(html.includes('data-example="'+p.key+'"'));
    assert.ok(text('README.md').includes('https://kalyan-23.github.io/portfolio/'+hash));
  }
  assert.equal(fromHash('#demo/nonexistent'),undefined);
});
test('Search matches skills, titles and technology combinations',()=>{
  assert.deepEqual(matchProjects('Java').map(p=>p.key),['ResumeIQ']);
  assert.equal(matchProjects('Python').length,4);
  assert.equal(matchProjects('React MongoDB').length,2);
  assert.equal(matchProjects('unlisted').length,0);
});
test('Local assets, navigation, resume and certificate links',()=>{
  const urls=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
  for(const url of urls) {
    if (url.startsWith('#')) assert.ok(html.includes('id="'+url.slice(1)+'"'),url);
    else if(!url.includes(':')) assert.ok(existsSync(url.split('?')[0]),url);
  }
  for(const [,url] of text('style.css').matchAll(/url\('?(.*?)'?\)/g)) assert.ok(existsSync(url),url);
  assert.equal(html.match(/class="certificate-link pill"/g).length,4);
  assert.ok(html.includes('href="https://kalyan-23.github.io/portfolio/"'));
  assert.ok(html.includes('Krishna-Kalyan-Allampalli-Resume.pdf'));
  assert.ok(html.includes('id="particles"'));
});
test('Local assistant and demos',()=>{
  assert.equal(answer('Tell me about Krishna').key,'intro');
  assert.equal(answer('Mistral project').key,'Mistral');
  assert.deepEqual(skillsIn('Java, React and Python'),['React','Java','Python']);
  const phrases=splitSentences('We rent bikes. Most riders commute. They ride in the morning.');
  for(let method=0;method<4;method++)assert.equal(splitSentences(summarize(phrases,2,method)).length,2);
});

test('Java and JavaScript are basic skills and still open related projects',()=>{
  for (const language of ['Java','JavaScript']) {
    assert.ok(html.includes('</i>'+language+' <small class="proficiency">Basic</small>'));
    assert.match(answer('How well does he know '+language+'?').text,/basic skills/i);
    assert.ok(matchProjects(language).length);
  }
  assert.match(answer('Technical skills').text,/basic skills in Java and JavaScript/);
});
