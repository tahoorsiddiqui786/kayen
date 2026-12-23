//! KAYEN Native Rust Compute Kernel (`kayen_rust_core`)
//! Shared pure-Rust math for both FastAPI (`maturin develop --features python`)
//! and future browser WebAssembly (`wasm-pack`).

fn srgb_to_linear(channel: u8) -> f64 {
    let v = (channel as f64) / 255.0;
    if v <= 0.04045 {
        v / 12.92
    } else {
        ((v + 0.055) / 1.055).powf(2.4)
    }
}

pub fn parse_hex_rgb(hex: &str) -> (u8, u8, u8) {
    let clean = hex.trim().trim_start_matches('#');
    let expanded = if clean.len() == 3 {
        clean.chars().flat_map(|c| [c, c]).collect::<String>()
    } else {
        clean.chars().take(6).collect::<String>()
    };
    let val = u32::from_str_radix(&expanded, 16).unwrap_or(0);
    (((val >> 16) & 0xFF) as u8, ((val >> 8) & 0xFF) as u8, (val & 0xFF) as u8)
}

/// Bjorn Ottosson's perceptual OKLab transform matching Next.js TS & FastAPI Python.
pub fn hex_to_oklab_native(hex: &str) -> (f64, f64, f64) {
    let (r8, g8, b8) = parse_hex_rgb(hex);
    let r = srgb_to_linear(r8);
    let g = srgb_to_linear(g8);
    let b = srgb_to_linear(b8);

    let l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b).cbrt();
    let m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b).cbrt();
    let s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b).cbrt();

    (
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    )
}

/// Fast in-place RGBA horizontal luminance pixel-sort (basis for 4K WASM/PyO3 Glitch Lab).
pub fn pixel_sort_rgba_row(row: &mut [u8], min_luma: u8, max_luma: u8) {
    let count = row.len() / 4;
    let mut start: Option<usize> = None;

    for i in 0..=count {
        let in_band = if i < count {
            let base = i * 4;
            let luma = ((row[base] as u16 * 54 + row[base + 1] as u16 * 183 + row[base + 2] as u16 * 19) >> 8) as u8;
            luma >= min_luma && luma <= max_luma
        } else {
            false
        };

        match (start, in_band) {
            (None, true) => start = Some(i),
            (Some(s), false) if i > s + 1 => {
                let mut span: Vec<[u8; 4]> = (s..i)
                    .map(|idx| {
                        let b = idx * 4;
                        [row[b], row[b + 1], row[b + 2], row[b + 3]]
                    })
                    .collect();
                span.sort_unstable_by_key(|px| {
                    px[0] as u16 * 54 + px[1] as u16 * 183 + px[2] as u16 * 19
                });
                for (offset, px) in span.into_iter().enumerate() {
                    let b = (s + offset) * 4;
                    row[b..b + 4].copy_from_slice(&px);
                }
                start = None;
            }
            (Some(_), false) => start = None,
            _ => {}
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn oklab_handles_black_white_and_acid_green() {
        let (lb, _, _) = hex_to_oklab_native("#000000");
        let (lw, _, _) = hex_to_oklab_native("#FFFFFF");
        let (lg, ag, _) = hex_to_oklab_native("#00FF66");
        assert!(lb < 0.001);
        assert!((lw - 1.0).abs() < 0.001);
        assert!(lg > 0.7 && ag < -0.15);
    }

    #[test]
    fn pixel_sort_orders_luminance_band_in_place() {
        // 3 pixels: bright (200), dark (60), mid (120) — all inside [40..220]
        let mut row = vec![
            200, 200, 200, 255,
            60, 60, 60, 255,
            120, 120, 120, 255,
        ];
        pixel_sort_rgba_row(&mut row, 40, 220);
        assert_eq!(row[0], 60);
        assert_eq!(row[4], 120);
        assert_eq!(row[8], 200);
    }
}

