import { expect, test } from 'vitest'
import { compose } from './letter'

const letter = {
  company: 'A&B',
  role: 'Dev',
  first: 'One',
  second: 'Two',
  third: 'Three',
  profile: {
    name: 'Alex',
    background: 'My experience.',
    closing: 'Thanks.',
    portfolio: 'https://example.org',
  },
}

test('uses the exact template and omits missing links', () => {
  expect(compose(letter)).toEqual({
    size: 11,
    paragraphs: [
      'Dear A&B Hiring Team,',
      'I am writing to apply for the Dev at A&B. My experience.',
      'One',
      'Two',
      'Three',
      'Thanks.',
      'Yours Faithfully,\nAlex',
    ],
    links: [['Portfolio', 'https://example.org/']],
  })
})

test('label and order the closing links', () => {
  const profile = {
    ...letter.profile,
    github: 'https://github.com/alex',
    linkedin: 'https://linkedin.com/in/alex',
  }
  expect(compose({ ...letter, profile }).links).toEqual([
    ['Linkedin', profile.linkedin],
    ['Github', profile.github],
    ['Portfolio', 'https://example.org/'],
  ])
})
