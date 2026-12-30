#set page(paper: "a4", margin: 1in)
#set text(font: "Liberation Sans", size: 11pt, lang: "en")
#set par(spacing: 11pt, leading: 5pt)
#let letter = json("letter.json")
#for paragraph in letter.paragraphs {
  paragraph.split("\n").join(linebreak())
  parbreak()
}
#show link: underline
#letter.links.map(((label, url)) => {
  label + ": "
  link(url, url.replace(regex("^https?://(www[.])?"), ""))
}).join(linebreak())
