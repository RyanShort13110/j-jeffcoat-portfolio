import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeContent, mediaPath } from '../src/lib/content.mjs';
test('missing or invalid lists normalize without throwing', () => {
  const n=normalizeContent(null,{items:null},{items:0,tools:{}},{items:false,education:null,recommendations:null});
  assert.deepEqual(n.visible,{about:false,work:false,expertise:false,experience:false,metrics:false,contact:false});
  assert.ok(n.profile.headline);
});
test('blank entries disappear, valid ones remain', () => {
  const n=normalizeContent({metrics:[null,{value:'5',label:' '},{value:'100%',label:'Retention'}]},{items:[{},null,{title:'Work'}]},{items:[{}, {title:'Skill'}],tools:[null,' ',' GA4 ']},{items:[{}, {role:'Manager'}],education:[{}],recommendations:[{}, {quote:'Quote',name:'Name'}]});
  assert.equal(n.profile.metrics.length,1);assert.equal(n.work.items.length,1);assert.deepEqual(n.expertise.tools,['GA4']);assert.equal(n.experience.items.length,1);assert.equal(n.experience.recommendations.length,1);
});
test('deleted assets and unsafe links are rejected', () => {
  const n=normalizeContent({portrait:'/uploads/missing.jpg',resume:'/uploads/no.pdf',linkedin:'javascript:alert(1)',email:'not email'},{items:[{title:'Work',image:'/uploads/deleted.png',link:'javascript:alert(1)'}]},{},{},()=>false);
  assert.equal(n.profile.portrait,'');assert.equal(n.profile.resume,'');assert.equal(n.profile.linkedin,'');assert.equal(n.profile.email,'');assert.equal(n.work.items[0].image,'');assert.equal(n.work.items[0].link,'');
});
test('uploaded paths with spaces are encoded, traversal rejected', () => {
  assert.equal(mediaPath('/uploads/new photo.jpg','image',p=>p==='/uploads/new photo.jpg'),'/uploads/new%20photo.jpg');
  assert.equal(mediaPath('/uploads/new%20photo.jpg','image',p=>p==='/uploads/new photo.jpg'),'/uploads/new%20photo.jpg');
  assert.equal(mediaPath('/uploads/r.pdf','pdf',()=>true),'/uploads/r.pdf');
  assert.equal(mediaPath('/uploads/%2e%2e/r.pdf','pdf',()=>true),'');
});

test('CMS portrait and resume resolve while their files exist and hide when deleted', () => {
  const profile = {portrait:'/uploads/jennifer-jeffcoat-headshot.webp',resume:'/uploads/jennifer-jeffcoat-resume.pdf'};
  const exists = path => Object.values(profile).includes(path);
  const populated=normalizeContent(profile,{},{},{},exists);
  assert.equal(populated.profile.portrait,profile.portrait);
  assert.equal(populated.profile.resume,profile.resume);
  assert.ok(populated.profile.portraitAlt);
  assert.equal(populated.visible.about,true);
  assert.equal(populated.visible.experience,true);
  assert.equal(populated.visible.contact,true);
  const removed=normalizeContent(profile,{},{},{},()=>false);
  assert.equal(removed.profile.portrait,'');
  assert.equal(removed.profile.resume,'');
  assert.equal(removed.visible.about,false);
  assert.equal(removed.visible.experience,false);
  assert.equal(removed.visible.contact,false);
});
