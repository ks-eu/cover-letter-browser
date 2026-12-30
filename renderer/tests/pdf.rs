use std::io::Write;
use std::process::{Command, Stdio};
fn inspect(pdf: &[u8], tool: &str, args: &[&str]) -> String {
    let mut child = Command::new(tool)
        .args(args)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
        .unwrap();
    child.stdin.take().unwrap().write_all(pdf).unwrap();
    let out = child.wait_with_output().unwrap();
    assert!(out.status.success());
    String::from_utf8(out.stdout).unwrap()
}

fn input(links: &[(&str, &str)]) -> Vec<u8> {
    serde_json::to_vec(&serde_json::json!({
        "paragraphs": ["Dear Team,", "#panic() is text", "One", "Two", "Three", "Thanks.", "Yours Faithfully,\nAlex"],
        "links": links
    })).unwrap()
}

#[test]
fn business_letter() {
    let result = renderer::generate_pdf(&input(&[])).unwrap();
    let info = inspect(&result.pdf, "pdfinfo", &["-"]);
    assert!(info.contains("(A4)"));
    let bbox = inspect(&result.pdf, "pdftotext", &["-bbox", "-", "-"]);
    assert!(bbox.contains("xMin=\"72."), "{bbox}");
    let text = inspect(&result.pdf, "pdftotext", &["-", "-"]);
    assert_eq!(
        text.split_whitespace().collect::<Vec<_>>().join(" "),
        "Dear Team, #panic() is text One Two Three Thanks. Yours Faithfully, Alex"
    );
    assert!(text.contains("Faithfully,\nAlex"));
}

#[test]
fn links() {
    let result = renderer::generate_pdf(&input(&[
        ("Linkedin", "https://linkedin.com/in/example"),
        ("Github", "https://github.com/example"),
        ("Portfolio", "https://example.org"),
    ]))
    .unwrap();
    let text = inspect(&result.pdf, "pdftotext", &["-", "-"]);
    assert!(
        text.contains(
            "Linkedin: linkedin.com/in/example\nGithub: github.com/example\nPortfolio: example.org"
        ),
        "{text}"
    );
    let urls = inspect(&result.pdf, "pdfinfo", &["-url", "-"]);
    assert!(urls.contains("https://github.com/example"));
    assert!(urls.contains("https://example.org"));
    assert!(renderer::generate_pdf(&input(&[("Github", "javascript:alert(1)")])).is_err());
}

#[test]
fn page_limit() {
    let mut data: serde_json::Value = serde_json::from_slice(&input(&[])).unwrap();
    data["paragraphs"][2] = serde_json::Value::String("Lots of words. ".repeat(800));
    let result = renderer::generate_pdf(&serde_json::to_vec(&data).unwrap()).unwrap();
    let info = inspect(&result.pdf, "pdfinfo", &["-"]);
    assert!(
        info.lines()
            .any(|line| line.starts_with("Pages:") && line.split_whitespace().last() != Some("1"))
    );
    assert!(result.pages > 1);
}

#[test]
fn font_size_changes_layout() {
    let mut data: serde_json::Value = serde_json::from_slice(&input(&[])).unwrap();
    data["paragraphs"][2] = serde_json::Value::String("Many words. ".repeat(130));
    let render = |size| {
        let mut letter = data.clone();
        letter["size"] = serde_json::json!(size);
        renderer::generate_pdf(&serde_json::to_vec(&letter).unwrap())
    };
    assert_eq!(render(9.0).unwrap().pages, 1);
    assert!(render(18.0).unwrap().pages > 1);
    assert!(render(0.0).is_err());
}
