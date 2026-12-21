package desktop

import (
	"bytes"
	"image"
	"image/color"
	"image/draw"
	"image/jpeg"
)

// Draw the proposed target on the local approval image only.
func mark(f frame, a action) ([]byte, error) {
	src, err := jpeg.Decode(bytes.NewReader(f.image))
	if err != nil {
		return nil, errChanged
	}
	img := image.NewRGBA(src.Bounds())
	draw.Draw(img, img.Bounds(), src, image.Point{}, draw.Src)
	for x := -16; x <= 16; x++ {
		for y := -16; y <= 16; y++ {
			r := x*x + y*y
			switch {
			case r >= 8*8 && r < 13*13:
				img.SetRGBA(a.X+x, a.Y+y, color.RGBA{105, 74, 252, 255})
			case r >= 6*6 && r < 16*16:
				img.SetRGBA(a.X+x, a.Y+y, color.RGBA{255, 255, 255, 255})
			}
		}
	}
	var buf bytes.Buffer
	err = jpeg.Encode(&buf, img, &jpeg.Options{Quality: 90})
	return buf.Bytes(), err
}

func sameArea(old, new frame, a action) bool {
	if old.size != new.size {
		return false
	}
	x, err := jpeg.Decode(bytes.NewReader(old.image))
	if err != nil {
		return false
	}
	y, err := jpeg.Decode(bytes.NewReader(new.image))
	if err != nil {
		return false
	}
	r := image.Rect(a.X-60, a.Y-30, a.X+61, a.Y+31).Intersect(x.Bounds())
	if r.Empty() || x.Bounds() != y.Bounds() {
		return false
	}
	// Allow a blinking caret and small compositor/JPEG variations only.
	var changed int
	for j := r.Min.Y; j < r.Max.Y; j++ {
		for i := r.Min.X; i < r.Max.X; i++ {
			r1, g1, b1, _ := x.At(i, j).RGBA()
			r2, g2, b2, _ := y.At(i, j).RGBA()
			if max(r1, r2)-min(r1, r2) > 24<<8 || max(g1, g2)-min(g1, g2) > 24<<8 || max(b1, b2)-min(b1, b2) > 24<<8 {
				changed++
			}
		}
	}
	return changed <= 32
}
