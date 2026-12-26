package desktop

import "testing"

func TestUniqueApp(t *testing.T) {
	targets := []macTarget{
		{name: "Notlar", app: application{path: "/System/Applications/Notes.app"}},
		{name: "Music", app: application{path: "/Applications/Music.app"}},
		{name: "Music", app: application{path: "/Users/test/Applications/Music.app"}},
	}
	for suggestion, want := range map[string]int{"Notes": 0, "notlar": 0, "MUSIC": -1, "Not": -1, "": -1, "/System/Applications/Notes.app": -1} {
		if got := uniqueApp(targets, suggestion); got != want {
			t.Errorf("%q selected %d, want %d", suggestion, got, want)
		}
	}
}
