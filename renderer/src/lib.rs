use std::sync::LazyLock;
use typst::diag::{FileError, FileResult};
use typst::foundations::{Bytes, Datetime, Duration};
use typst::syntax::{FileId, RootedPath, Source, VirtualPath, VirtualRoot};
use typst::text::{Font, FontBook};
use typst::utils::LazyHash;
use typst::{Library, LibraryExt, World};
use typst_kit::fonts::FontStore;

static TEMPLATE: LazyLock<Source> = LazyLock::new(|| {
    Source::new(
        file_id("letter.typ"),
        include_str!("../../letter.typ").into(),
    )
});
static DATA_ID: LazyLock<FileId> = LazyLock::new(|| file_id("letter.json"));
static LIBRARY: LazyLock<LazyHash<Library>> = LazyLock::new(|| LazyHash::new(Library::default()));
static FONTS: LazyLock<FontStore> = LazyLock::new(|| {
    let mut fonts = FontStore::new();
    let font = Font::new(
        Bytes::new(include_bytes!("../fonts/LiberationSans-Regular.ttf").as_slice()),
        0,
    )
    .expect("valid bundled font");
    fonts.push((font.clone(), font.info().clone()));
    fonts
});

#[derive(serde::Deserialize)]
struct Letter {
    size: Option<f64>,
    paragraphs: [String; 7],
    links: Vec<(String, String)>,
}

pub fn generate_pdf(input: &[u8]) -> Result<Rendered, String> {
    let letter: Letter = serde_json::from_slice(input).map_err(|_| "Invalid letter.")?;
    if letter
        .size
        .is_some_and(|size| !(8.0..=18.0).contains(&size))
    {
        return Err("Choose a size from 8 to 18 pt.".into());
    }
    if letter.paragraphs.iter().any(|s| s.trim().is_empty()) {
        return Err("Complete the letter first.".into());
    }
    for (_, url) in letter.links {
        check_link(&url)?;
    }
    let world = LetterWorld {
        data: Bytes::new(input.to_vec()),
    };
    let document = typst::compile(&world)
        .output
        .map_err(|_| "Could not typeset letter.")?;
    let pdf = typst_pdf::pdf(&document, &typst_pdf::PdfOptions::default())
        .map_err(|_| "Could not generate PDF.")?;
    Ok(Rendered {
        pdf,
        pages: document.pages().len(),
    })
}
fn file_id(path: &str) -> FileId {
    RootedPath::new(
        VirtualRoot::Project,
        VirtualPath::new(path).expect("valid virtual path"),
    )
    .intern()
}

struct LetterWorld {
    data: Bytes,
}

impl World for LetterWorld {
    fn library(&self) -> &LazyHash<Library> {
        &LIBRARY
    }

    fn book(&self) -> &LazyHash<FontBook> {
        FONTS.book()
    }

    fn main(&self) -> FileId {
        TEMPLATE.id()
    }

    fn source(&self, id: FileId) -> FileResult<Source> {
        if id == self.main() {
            Ok(TEMPLATE.clone())
        } else {
            Err(FileError::AccessDenied)
        }
    }

    fn file(&self, id: FileId) -> FileResult<Bytes> {
        if id == *DATA_ID {
            Ok(self.data.clone())
        } else {
            self.source(id)
                .map(|source| Bytes::from_string(source.text().to_owned()))
        }
    }

    fn font(&self, index: usize) -> Option<Font> {
        FONTS.font(index)
    }

    fn today(&self, _: Option<Duration>) -> Option<Datetime> {
        None
    }
}
fn check_link(link: &str) -> Result<(), &'static str> {
    let uri = link
        .parse::<http::Uri>()
        .map_err(|_| "invalid web address")?;
    if !matches!(uri.scheme_str(), Some("http" | "https")) || uri.host().is_none_or(str::is_empty) {
        return Err("expected an absolute HTTP or HTTPS link");
    }
    Ok(())
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen::prelude::wasm_bindgen]
pub fn render_pdf(json: &str) -> Result<Rendered, String> {
    generate_pdf(json.as_bytes())
}
#[cfg_attr(
    target_arch = "wasm32",
    wasm_bindgen::prelude::wasm_bindgen(getter_with_clone)
)]
pub struct Rendered {
    pub pdf: Vec<u8>,
    pub pages: usize,
}
