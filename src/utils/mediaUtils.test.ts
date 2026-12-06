import test from 'node:test';
import assert from 'node:assert/strict';
import { getAspectRatioClass, isVideoMediaUrl, resolveMediaSrc } from './mediaUtils';

test('isVideoMediaUrl detects mp4 and webm regardless of case or query string', () => {
  assert.equal(isVideoMediaUrl('./media/demo.mp4'), true);
  assert.equal(isVideoMediaUrl('media/loop.WEBM?v=2'), true);
  assert.equal(isVideoMediaUrl('media/avatar.webp'), false);
  assert.equal(isVideoMediaUrl('media/photo.avif'), false);
  assert.equal(isVideoMediaUrl('media/anim.gif'), false);
  assert.equal(isVideoMediaUrl(undefined), false);
});

test('resolveMediaSrc normalizes local paths cleanly against baseUrl for GitHub Pages', () => {
  assert.equal(resolveMediaSrc(undefined, './'), undefined);
  assert.equal(resolveMediaSrc('   ', './'), undefined);
  assert.equal(resolveMediaSrc('media/loop.mp4', './'), './media/loop.mp4');
  assert.equal(resolveMediaSrc('./media/loop.mp4', './'), './media/loop.mp4');
  assert.equal(resolveMediaSrc('/media/art.avif', './'), './media/art.avif');
  assert.equal(resolveMediaSrc('media/art.webp', '/subpath/'), '/subpath/media/art.webp');
  assert.equal(
    resolveMediaSrc('https://example.com/clip.webm', './'),
    'https://example.com/clip.webm',
  );
});

test('getAspectRatioClass maps configured ratios to Tailwind aspect utilities', () => {
  assert.equal(getAspectRatioClass(undefined), 'aspect-[4/3]');
  assert.equal(getAspectRatioClass('4/3'), 'aspect-[4/3]');
  assert.equal(getAspectRatioClass('16/9'), 'aspect-video');
  assert.equal(getAspectRatioClass('1/1'), 'aspect-square');
  assert.equal(getAspectRatioClass('3/4'), 'aspect-[3/4]');
});
