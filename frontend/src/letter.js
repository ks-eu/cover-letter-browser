export function compose({company, role, first, second, third, profile}) {
  const {background, closing, name, github, linkedin, portfolio} = profile
  return {
    paragraphs: [
      `Dear ${company.trim()} Hiring Team,`,
      `I am writing to apply for the ${role.trim()} at ${company.trim()}. ${background.trim()}`,
      first.trim(), second.trim(), third.trim(), closing.trim(),
      'Yours Faithfully,\n' + name.trim()
    ],
    links: [github, linkedin, portfolio].map(url => url?.trim()).filter(Boolean)
  }
}
