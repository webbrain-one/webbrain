//! Private stdin/stdout worker. No audio files, model paths or network access.
//! The parent verifies and decompresses the pinned model files before upload.
use std::io::{self, Read, Write};
use tinyasr::{Event, Files, Models, Session, Transcription, Word, lid};

const MAX_AUDIO: usize = 5 * 60 * 16_000 * 2;

// Each field is a little-endian u32 length followed by exactly that many bytes.
fn field(input: &mut impl Read, max: usize) -> io::Result<Vec<u8>> {
    let mut size = [0; 4];
    input.read_exact(&mut size)?;
    let len = u32::from_le_bytes(size) as usize;
    if len > max {
        return Err(io::ErrorKind::InvalidData.into());
    }
    let mut data = vec![0; len];
    input.read_exact(&mut data)?;
    Ok(data)
}

fn audio(input: &mut impl Read, max: usize) -> io::Result<Vec<f32>> {
    let bytes = field(input, max)?;
    if bytes.is_empty() || bytes.len() % 2 != 0 {
        return Err(io::ErrorKind::InvalidData.into());
    }
    Ok(bytes
        .chunks_exact(2)
        .map(|s| i16::from_le_bytes([s[0], s[1]]) as f32 / 32768.0)
        .collect())
}

fn reply(out: &mut impl Write, data: &[u8]) -> io::Result<()> {
    out.write_all(&(data.len() as u32).to_le_bytes())?;
    out.write_all(data)?;
    out.flush()
}

fn append_words(text: &mut String, words: impl IntoIterator<Item = Word>) {
    for word in words {
        if !text.is_empty() && !word.join && !text.ends_with('\n') && !word.text.starts_with('\n') {
            text.push(' ');
        }
        text.push_str(&word.text);
    }
}

// S starts a fixed-language session. Each P pushes one PCM frame and returns
// zero or more (kind, length, UTF-8) records. E drops any unfinished speech.
fn live(
    model: &Models,
    input: &mut impl Read,
    out: &mut impl Write,
) -> Result<(), Box<dyn std::error::Error>> {
    let code = String::from_utf8(field(input, 32)?)?;
    let mut session = Session::new(model, &code, Default::default())?;
    reply(out, b"listening")?;
    let mut op = [0];
    loop {
        input.read_exact(&mut op)?;
        match op[0] {
            b'E' => return Ok(()),
            b'P' => {
                let mut events = Vec::new();
                for event in session.push(&audio(input, 16_000 * 2)?) {
                    let mut text = String::new();
                    let kind = match event {
                        Event::Partial { open, tail } => {
                            append_words(&mut text, open.into_iter().chain(tail));
                            b'P'
                        }
                        Event::Commit(words) => {
                            append_words(&mut text, words);
                            b'C'
                        }
                        Event::Eou { .. } | Event::Replace(_) => continue,
                    };
                    events.push(kind);
                    events.extend_from_slice(&(text.len() as u32).to_le_bytes());
                    events.extend_from_slice(text.as_bytes());
                }
                reply(out, &events)?;
            }
            _ => return Err("unexpected session operation".into()),
        }
    }
}

fn run() -> Result<(), Box<dyn std::error::Error>> {
    let mut input = io::stdin().lock();
    let mut out = io::stdout().lock();
    let threads = std::thread::available_parallelism().map_or(1, |n| n.get().min(4));
    let vad = field(&mut input, 4 << 20)?;
    let para = field(&mut input, 2 << 20)?;
    let mut detector = lid::Model::from_bytes(&field(&mut input, 8 << 20)?)?;
    detector.set_vad(&vad)?;
    detector.set_threads(threads);
    let codes = String::from_utf8(field(&mut input, 4096)?)?;
    let candidates: Vec<_> = codes.split(',').collect();
    reply(&mut out, b"ready")?;
    let mut model = None;
    let mut op = [0];
    while input.read_exact(&mut op).is_ok() {
        match op[0] {
            b'D' => {
                let samples = audio(&mut input, MAX_AUDIO)?;
                match detector.detect(&samples, &candidates) {
                    Some((code, probability)) => {
                        let mut buf = probability.to_le_bytes().to_vec();
                        buf.extend_from_slice(code.as_bytes());
                        reply(&mut out, &buf)?;
                    }
                    None => reply(&mut out, &[])?,
                }
            }
            b'L' => {
                drop(model.take());
                let mut next = Models::load(Files {
                    asr: &field(&mut input, 80 << 20)?,
                    vad: &vad,
                })?;
                next.set_threads(threads);
                next.set_para(Some(&para))?;
                model = Some(next);
                reply(&mut out, b"loaded")?;
            }
            b'S' => {
                let active = model.as_mut().ok_or("missing model")?;
                // Paragraph formatting retains all previous sentences for a
                // final pass. Live commands need no transcript history.
                active.set_para(None)?;
                live(active, &mut input, &mut out)?;
                active.set_para(Some(&para))?;
                reply(&mut out, b"ended")?;
            }
            b'T' => {
                let code = String::from_utf8(field(&mut input, 32)?)?;
                let samples = audio(&mut input, MAX_AUDIO)?;
                let mut file =
                    Transcription::new(model.as_ref().ok_or("missing model")?, &code, 4)?;
                let mut text = String::new();
                let mut drain = |file: &mut Transcription<'_>| {
                    append_words(&mut text, file.flatten());
                };
                for chunk in samples.chunks(80_000) {
                    file.push(chunk);
                    drain(&mut file);
                }
                file.finish();
                drain(&mut file);
                reply(&mut out, text.trim().as_bytes())?;
            }
            _ => return Err("unknown operation".into()),
        }
    }
    Ok(())
}

fn main() {
    // Do not emit recordings, model details, or transcripts to diagnostics.
    if run().is_err() {
        std::process::exit(1);
    }
}
