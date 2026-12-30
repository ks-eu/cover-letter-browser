export function compose({ company, role, first, second, third, profile }) {
  const { background, closing, name, github, linkedin, portfolio } = profile
  const employer = company.trim()
  return {
    paragraphs: [
      `Dear ${employer} Hiring Team,`,
      `I am writing to apply for the ${role.trim()} at ${employer}. ${background.trim()}`,
      first.trim(),
      second.trim(),
      third.trim(),
      closing.trim(),
      'Yours Faithfully,\n' + name.trim(),
    ],
    links: [
      ['Linkedin', linkedin],
      ['Github', github],
      ['Portfolio', portfolio],
    ]
      .filter(([, url]) => url?.trim())
      .map(([label, url]) => [label, new URL(url.trim()).href]),
  }
}
